// "Aufgaben aus meinen Partien erstellen" (KataGo-Training, 12.12.2026): the
// latest own finished games one after the other - record, evaluation, the own
// costliest mistakes as exercises for "Heute üben". Each game is finished and
// stored before the next begins, so it can be stopped at any time and goes on
// later. It runs on while you look at other pages of GoTV; your own running
// game stops it. Starts only on a click, never by itself.
import {
	VERIFY_CANDIDATES,
	findMistakes,
	getKataGoEngine,
	type GameMistake
} from '#lib/model/KataGoEngine.ts';
import { loadKeptMoments, MOMENT_COUNT, pickMoments } from '#lib/model/learningMoments.ts';
import { ownMistakeCandidates } from '#lib/model/myGames.ts';
import { positionSgf } from '#lib/model/positionSgf.ts';
import { saveEvaluation } from '#lib/model/savedEvaluations.ts';
import { isFinishedRecord } from '#lib/model/game/fairPlay.ts';
import { getNodeMove } from '#lib/model/ReplayVariation.ts';
import { parseSgf } from '#lib/model/sgf.ts';
import {
	loadTrainedGames,
	savePace,
	saveTrainedGame,
	trainedGame,
	type TrainedGame,
	type TrainingEntry
} from '#lib/model/trainingGames.ts';
import { kataGoNet, restoreKataGoNet } from '#lib/ui/tv/kataGoNet.svelte.ts';
import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';

const MIN_POINTS = 2;
// Between two games: KGS's server gets one quiet request after the other.
export const PAUSE_MS = 1000;
// A record is a few KB; the local server itself gives up after 20 s.
const FETCH_TIMEOUT_MS = 30000;
// Not "training…": a training round that ends cancels those groups.
const GROUP = 'own-games';

type Stopped = 'user' | 'ownGame' | null;

class TrainingRun {
	games: Array<TrainedGame> = $state.raw(
		typeof localStorage === 'undefined' ? [] : loadTrainedGames()
	);
	running = $state(false);
	// the game being evaluated (1 …) of this run
	current = $state(0);
	total = $state(0);
	opponent = $state('');
	url: string | null = $state(null);
	// exercises added by this run
	added = $state(0);
	failed: Array<string> = $state.raw([]);
	// KataGo itself did not work: no use in trying the other games
	error: string | null = $state(null);
	stopped: Stopped = $state(null);
	finished = $state(false);
	// The browser's storage took no more: the run ended, says so.
	full = $state(false);
	// Another GoTV window is at it: not twice at the same time.
	elsewhere = $state(false);

	#abort = new AbortController();

	constructor() {
		globalThis.window?.addEventListener('storage', (event) => {
			if (event.key === null || event.key === 'gotv.trainingGames') {
				this.games = loadTrainedGames();
			}
		});
	}

	stop() {
		this.#halt('user');
	}

	// Your own game began (+layout.svelte watches for it): it comes first. The
	// search and a record on its way end at once, not at the next check.
	ownGameBegan() {
		this.#halt('ownGame');
	}

	#halt(reason: 'user' | 'ownGame') {
		if (!this.running || this.stopped) return;
		this.stopped = reason;
		this.#abort.abort();
		getKataGoEngine().cancelGroup(GROUP);
	}

	async start(
		entries: Array<TrainingEntry>,
		me: string,
		ownGameRunning: () => boolean,
		pauseMs: number = PAUSE_MS,
		timeoutMs: number = FETCH_TIMEOUT_MS
	) {
		if (this.running || !entries.length) return;
		this.#abort = new AbortController();
		this.running = true;
		this.finished = false;
		this.stopped = null;
		this.error = null;
		this.elsewhere = false;
		this.full = false;
		this.added = 0;
		this.failed = [];
		this.current = 0;
		this.opponent = '';
		this.url = null;
		this.total = entries.length;
		const stop = () => {
			if (ownGameRunning()) this.#halt('ownGame');
			return !!this.stopped;
		};
		try {
			const free = await oneWindow(() => this.#run(entries, me, stop, pauseMs, timeoutMs));
			this.elsewhere = !free;
		} catch (err) {
			console.warn('[training] KataGo failed:', err);
			this.error = err instanceof Error ? err.message : String(err);
		} finally {
			this.running = false;
			this.url = null;
		}
	}

	async #run(
		entries: Array<TrainingEntry>,
		me: string,
		stop: () => boolean,
		pauseMs: number,
		timeoutMs: number
	): Promise<void> {
		const { signal } = this.#abort;
		await restoreKataGoNet();
		for (const [index, entry] of entries.entries()) {
			if (index) await pause(pauseMs, signal);
			if (stop()) return;
			this.current = index + 1;
			this.url = entry.url;
			this.opponent =
				entry.summary.players[entry.color === 'black' ? 'white' : 'black']?.name ?? '?';
			const text = await fetchRecord(entry.url, signal, timeoutMs);
			if (stop()) return;
			if (text === null) this.failed = [...this.failed, entry.url];
			else if (!(await this.#evaluate(entry, me, text, stop))) return;
		}
		this.finished = true;
	}

	// One game; false when it was stopped (nothing of it is stored then).
	async #evaluate(
		entry: TrainingEntry,
		me: string,
		text: string,
		stop: () => boolean
	): Promise<boolean> {
		let tree;
		try {
			tree = parseSgf(text);
		} catch {
			this.failed = [...this.failed, entry.url];
			return true;
		}
		// The list said finished; only the record decides (fair play).
		if (!isFinishedRecord(tree)) {
			this.failed = [...this.failed, entry.url];
			return true;
		}
		const engine = getKataGoEngine();
		const net = { name: kataGoNet.name, id: kataGoNet.id };
		const revision = kataGoNet.revision;
		const began = performance.now();
		const evals = await engine.evaluateGame(tree, () => {}, stop, GROUP);
		if (!evals) return false;
		// The most striking moves of the game, as "Ganze Partie auswerten" does,
		// and the own ones - an opponent's mistakes must not push those out.
		const all = findMistakes(evals, tree, evals.length);
		const candidates: Array<GameMistake> = [
			...new Set([
				...all.slice(0, VERIFY_CANDIDATES),
				...ownMistakeCandidates(all, entry.color, VERIFY_CANDIDATES)
			])
		];
		const verified = await engine.verifyMistakes(
			tree,
			candidates,
			() => {},
			stop,
			undefined,
			GROUP
		);
		if (!verified || stop()) return false;
		// Another net chosen meanwhile: the result would be a mix of both.
		if (kataGoNet.revision !== revision) return this.#evaluate(entry, me, text, stop);
		// Moves that did not get their search: not a finished evaluation.
		if (verified.length < candidates.length) {
			this.failed = [...this.failed, entry.url];
			return true;
		}
		const confirmed = verified.filter((mistake) => mistake.pointsLost >= MIN_POINTS);
		const mine = confirmed.filter((mistake) => mistake.color === entry.color);
		const key = 'url:' + entry.url;
		const now = Date.now();
		const players = entry.summary.players;
		const before = keptMoments.list.length;
		keptMoments.addMade(
			// A pass cannot be played on the board as an exercise.
			pickMoments(
				mine.filter((mistake) => getNodeMove(tree, mistake.nodeId)),
				entry.color,
				MOMENT_COUNT
			).map((mistake) => ({
				game: key,
				url: entry.url,
				title: `${players.black?.name ?? '?'} – ${players.white?.name ?? '?'}`,
				move: mistake.move - 1,
				color: mistake.color,
				pointsLost: mistake.pointsLost,
				savedAt: now,
				sgf: positionSgf(tree, mistake.move - 1),
				finished: true
			}))
		);
		const added = Math.max(0, keptMoments.list.length - before);
		// "Ausgewertet" comes last, when exercises and curve are stored - the
		// browser's storage can be full (Codex review, 12.12.2026).
		const stored =
			JSON.stringify(loadKeptMoments()) === JSON.stringify(keptMoments.list) &&
			// The same evaluation opens with the game on Nachspielen.
			saveEvaluation(key, tree, net.name, { evals, confirmed, checked: verified.length });
		if (stored) saveTrainedGame(trainedGame(entry, me, net, mine, now));
		this.games = loadTrainedGames();
		if (!this.games.some((game) => game.url === entry.url && game.evaluatedAt === now)) {
			this.full = true;
			keptMoments.reload();
			return false;
		}
		this.added += added;
		savePace(net, performance.now() - began, evals.length);
		return true;
	}

	// Tests: as after a fresh start.
	reset() {
		this.running = false;
		this.finished = false;
		this.stopped = null;
		this.error = null;
		this.elsewhere = false;
		this.full = false;
		this.failed = [];
		this.url = null;
		this.current = this.total = this.added = 0;
		this.games = loadTrainedGames();
	}
}

// The whole run in one window only (two would evaluate the same games); false
// when another one is at it.
async function oneWindow(run: () => Promise<void>): Promise<boolean> {
	const locks = globalThis.navigator?.locks;
	if (!locks) {
		await run();
		return true;
	}
	return locks.request('gotv-training', { ifAvailable: true }, async (lock) => {
		if (!lock) return false;
		await run();
		return true;
	});
}

function pause(ms: number, signal: AbortSignal): Promise<void> {
	return new Promise((done) => {
		const timer = setTimeout(done, ms);
		signal.addEventListener('abort', () => {
			clearTimeout(timer);
			done();
		});
	});
}

// Null: not there, not readable, or no answer in time - the run goes on with
// the next game instead of hanging (DeepSeek review, 12.12.2026). Remembered
// for this session only; a click asks for the game again.
async function fetchRecord(
	url: string,
	signal: AbortSignal,
	timeoutMs: number
): Promise<string | null> {
	const abort = new AbortController();
	const end = () => abort.abort();
	const timer = setTimeout(end, timeoutMs);
	signal.addEventListener('abort', end);
	try {
		const response = await fetch(url, { signal: abort.signal });
		return response.ok ? await response.text() : null;
	} catch {
		return null;
	} finally {
		clearTimeout(timer);
		signal.removeEventListener('abort', end);
	}
}

export const trainingRun = new TrainingRun();
