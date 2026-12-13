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
import {
	isMomentKept,
	loadKeptMoments,
	MOMENT_COUNT,
	pickMoments
} from '#lib/model/learningMoments.ts';
import { ownMistakeCandidates } from '#lib/model/myGames.ts';
import { positionSgf } from '#lib/model/positionSgf.ts';
import { saveEvaluation } from '#lib/model/savedEvaluations.ts';
import { isFinishedRecord } from '#lib/model/game/fairPlay.ts';
import { getNodeMove } from '#lib/model/ReplayVariation.ts';
import { parseSgf } from '#lib/model/sgf.ts';
import type { ImportFile } from '#lib/model/trainingImport.ts';
import {
	importedGame,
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
// The curve of the whole game is quick, the searches after it take most of a
// game's time (measured 13.12.2026, graphics card: 0.3 s against 1.6 s).
const CURVE_SHARE = 0.15;
// Not "training…": a training round that ends cancels those groups.
const GROUP = 'own-games';

type Stopped = 'user' | 'ownGame' | null;

// A game of the run: from KGS's archive, or an imported file with its choice.
type RunEntry = TrainingEntry | { file: ImportFile };
const isImport = (entry: RunEntry): entry is { file: ImportFile } => 'file' in entry;

// What the evaluation needs of either kind.
type Game = {
	key: string;
	url: string | null;
	side: 'black' | 'white' | 'both';
	title: string;
	material: boolean;
	// the result was confirmed by you (an imported file): not checked again
	confirmed: boolean;
	save: (
		me: string,
		net: { name: string | null; id: string | null },
		mine: Array<GameMistake>,
		now: number
	) => TrainedGame;
};

function gameOf(entry: RunEntry): Game {
	if (isImport(entry)) {
		const { file } = entry;
		return {
			key: file.key,
			url: null,
			side: file.choice.side,
			title: `${file.black} – ${file.white}`,
			material: !file.choice.mine || file.choice.side === 'both',
			confirmed: file.confirmed,
			save: (me, net, mine, now) => importedGame(file, file.choice, me, net, mine, now)
		};
	}
	const players = entry.summary.players;
	return {
		key: 'url:' + entry.url,
		url: entry.url,
		side: entry.color,
		title: `${players.black?.name ?? '?'} – ${players.white?.name ?? '?'}`,
		material: false,
		confirmed: false,
		save: (me, net, mine, now) => trainedGame(entry, me, net, mine, now)
	};
}

const MOMENTS_KEY = 'gotv.reviewMoments';
const EVALUATIONS_KEY = 'gotv.gameEvaluations';

// undefined: storage cannot be read at all
function readStored(key: string): string | null | undefined {
	try {
		return localStorage.getItem(key);
	} catch {
		return undefined;
	}
}

function writeStored(key: string, value: string | null) {
	try {
		if (value === null) localStorage.removeItem(key);
		else localStorage.setItem(key, value);
	} catch {
		// nothing more to do
	}
}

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
	// what it is at: waiting for KGS's record, or KataGo (user, 13.12.2026:
	// "das dauert so lange" - nothing said why)
	phase: 'fetch' | 'evaluate' = $state('evaluate');
	// how much of the current game is done, 0 to 1
	fraction = $state(0);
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
	// what this run evaluates: own KGS games or imported files
	kind: 'kgs' | 'import' = $state('kgs');

	#abort = new AbortController();
	// when the current game began, its record included
	#began = 0;

	// games of this run done, the current one in part
	get done(): number {
		return Math.max(0, this.current - 1) + this.fraction;
	}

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
		entries: Array<RunEntry>,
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
		this.fraction = 0;
		this.opponent = '';
		this.url = null;
		this.total = entries.length;
		this.kind = entries.some(isImport) ? 'import' : 'kgs';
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
			// a record still on its way for a run that ended early
			this.#abort.abort();
			this.running = false;
			this.url = null;
		}
	}

	async #run(
		entries: Array<RunEntry>,
		me: string,
		stop: () => boolean,
		pauseMs: number,
		timeoutMs: number
	): Promise<void> {
		const { signal } = this.#abort;
		await restoreKataGoNet();
		// The next record comes while KataGo is at the current game. Still one
		// request after the other, with a pause between them.
		let ahead: Promise<string | null> | null = null;
		for (const [index, entry] of entries.entries()) {
			if (stop()) return;
			this.current = index + 1;
			this.fraction = 0;
			this.#began = performance.now();
			if (isImport(entry)) {
				this.url = entry.file.key;
				this.opponent = `${entry.file.black} – ${entry.file.white}`;
				if (!(await this.#evaluate(gameOf(entry), me, entry.file.text, stop))) return;
				continue;
			}
			this.url = entry.url;
			this.opponent =
				entry.summary.players[entry.color === 'black' ? 'white' : 'black']?.name ?? '?';
			this.phase = 'fetch';
			const text: string | null = await (ahead ?? fetchRecord(entry.url, signal, timeoutMs));
			if (stop()) return;
			const next = entries[index + 1];
			ahead =
				next && !isImport(next)
					? pause(pauseMs, signal).then(() => fetchRecord(next.url, signal, timeoutMs))
					: null;
			if (text === null) this.failed = [...this.failed, entry.url];
			else if (!(await this.#evaluate(gameOf(entry), me, text, stop))) return;
		}
		this.finished = true;
	}

	// One game; false when it was stopped (nothing of it is stored then).
	async #evaluate(entry: Game, me: string, text: string, stop: () => boolean): Promise<boolean> {
		let tree;
		try {
			tree = parseSgf(text);
		} catch {
			this.failed = [...this.failed, entry.key];
			return true;
		}
		// The list said finished; only the record decides (fair play).
		if (!entry.confirmed && !isFinishedRecord(tree)) {
			this.failed = [...this.failed, entry.key];
			return true;
		}
		this.phase = 'evaluate';
		const engine = getKataGoEngine();
		const net = { name: kataGoNet.name, id: kataGoNet.id };
		const revision = kataGoNet.revision;
		const evals = await engine.evaluateGame(
			tree,
			(done, total) => (this.fraction = (CURVE_SHARE * done) / total),
			stop,
			GROUP
		);
		if (!evals) return false;
		// The most striking moves of the game, as "Ganze Partie auswerten" does,
		// and the own ones - an opponent's mistakes must not push those out.
		const all = findMistakes(evals, tree, evals.length);
		const candidates: Array<GameMistake> = [
			...new Set([
				...all.slice(0, VERIFY_CANDIDATES),
				...(entry.side === 'both'
					? [
							...ownMistakeCandidates(all, 'black', VERIFY_CANDIDATES),
							...ownMistakeCandidates(all, 'white', VERIFY_CANDIDATES)
						]
					: ownMistakeCandidates(all, entry.side, VERIFY_CANDIDATES))
			])
		];
		const verified = await engine.verifyMistakes(
			tree,
			candidates,
			(done, total) => (this.fraction = CURVE_SHARE + ((1 - CURVE_SHARE) * done) / total),
			stop,
			undefined,
			GROUP
		);
		if (!verified || stop()) return false;
		// Another net chosen meanwhile: the result would be a mix of both.
		if (kataGoNet.revision !== revision) {
			this.fraction = 0;
			this.#began = performance.now();
			return this.#evaluate(entry, me, text, stop);
		}
		// Moves that did not get their search: not a finished evaluation.
		if (verified.length < candidates.length) {
			this.failed = [...this.failed, entry.key];
			return true;
		}
		const confirmed = verified.filter((mistake) => mistake.pointsLost >= MIN_POINTS);
		const mine = confirmed.filter(
			(mistake) => entry.side === 'both' || mistake.color === entry.side
		);
		const key = entry.key;
		const now = Date.now();
		const before = keptMoments.list.length;
		// When the run cannot store everything, the exercises go back to how
		// they were - new ones must not have pushed old ones out (Codex review).
		const previous = readStored(MOMENTS_KEY);
		const previousCurves = readStored(EVALUATIONS_KEY);
		// A pass cannot be played on the board as an exercise.
		const made = pickMoments(
			mine.filter((mistake) => getNodeMove(tree, mistake.nodeId)),
			entry.side,
			MOMENT_COUNT
		).map((mistake) => ({
			game: key,
			url: entry.url,
			title: entry.title,
			move: mistake.move - 1,
			color: mistake.color,
			pointsLost: mistake.pointsLost,
			savedAt: now,
			sgf: positionSgf(tree, mistake.move - 1),
			finished: true,
			...(entry.material ? { material: true } : {})
		}));
		keptMoments.addMade(made);
		const added = Math.max(0, keptMoments.list.length - before);
		// "Ausgewertet" comes last, when exercises and curve are stored - the
		// browser's storage can be full (Codex review, 12.12.2026).
		const kept = loadKeptMoments();
		const stored =
			made.every((moment) => isMomentKept(kept, moment.game, moment.move)) &&
			// The same evaluation opens with the game on Nachspielen.
			saveEvaluation(key, tree, net.name, { evals, confirmed, checked: verified.length });
		if (stored) saveTrainedGame(entry.save(me, net, mine, now));
		this.games = loadTrainedGames();
		if (
			!this.games.some((game) => game.url === (entry.url ?? entry.key) && game.evaluatedAt === now)
		) {
			this.full = true;
			if (previous !== undefined) writeStored(MOMENTS_KEY, previous);
			// the curve too: it must not have pushed out an older one (Codex review)
			if (previousCurves !== undefined) writeStored(EVALUATIONS_KEY, previousCurves);
			keptMoments.reload();
			return false;
		}
		this.added += added;
		savePace(net, performance.now() - this.#began, evals.length);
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
		this.current = this.total = this.added = this.fraction = 0;
		this.phase = 'evaluate';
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
	if (signal.aborted) return null;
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
