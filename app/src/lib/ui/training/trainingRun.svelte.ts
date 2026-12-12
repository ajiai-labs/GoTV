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
import { MOMENT_COUNT, pickMoments } from '#lib/model/learningMoments.ts';
import { ownMistakeCandidates } from '#lib/model/myGames.ts';
import { positionSgf } from '#lib/model/positionSgf.ts';
import { saveEvaluation } from '#lib/model/savedEvaluations.ts';
import { parseSgf } from '#lib/model/sgf.ts';
import {
	loadTrainedGames,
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
	// exercises added by this run
	added = $state(0);
	failed = $state(0);
	// KataGo itself did not work: no use in trying the other games
	error: string | null = $state(null);
	stopped: Stopped = $state(null);
	finished = $state(false);

	#stop = false;

	stop() {
		if (!this.running) return;
		this.#stop = true;
		this.stopped = 'user';
		getKataGoEngine().cancelGroup(GROUP);
	}

	async start(
		entries: Array<TrainingEntry>,
		me: string,
		ownGameRunning: () => boolean,
		pauseMs: number = PAUSE_MS
	) {
		if (this.running || !entries.length) return;
		this.#stop = false;
		this.running = true;
		this.finished = false;
		this.stopped = null;
		this.error = null;
		this.added = 0;
		this.failed = 0;
		this.total = entries.length;
		const stop = () => {
			if (!this.#stop && ownGameRunning()) {
				this.#stop = true;
				this.stopped = 'ownGame';
			}
			return this.#stop;
		};
		try {
			await restoreKataGoNet();
			for (const [index, entry] of entries.entries()) {
				if (index) await new Promise((done) => setTimeout(done, pauseMs));
				if (stop()) break;
				this.current = index + 1;
				this.opponent =
					entry.summary.players[entry.color === 'black' ? 'white' : 'black']?.name ?? '?';
				const text = await fetchRecord(entry.url);
				if (text === null) {
					this.failed++;
					continue;
				}
				if (!(await this.#evaluate(entry, me, text, stop))) break;
			}
			this.finished = !this.#stop;
		} catch (err) {
			console.warn('[training] KataGo failed:', err);
			this.error = err instanceof Error ? err.message : String(err);
		} finally {
			this.running = false;
		}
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
			this.failed++;
			return true;
		}
		const engine = getKataGoEngine();
		const net = kataGoNet.name;
		const revision = kataGoNet.revision;
		const evals = await engine.evaluateGame(tree, () => {}, stop);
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
		const confirmed = verified.filter((mistake) => mistake.pointsLost >= MIN_POINTS);
		const mine = confirmed.filter((mistake) => mistake.color === entry.color);
		const key = 'url:' + entry.url;
		const now = Date.now();
		// The same evaluation opens with the game on Nachspielen.
		saveEvaluation(key, tree, net, { evals, confirmed, checked: verified.length });
		const players = entry.summary.players;
		const before = keptMoments.list.length;
		keptMoments.addMade(
			pickMoments(mine, entry.color, MOMENT_COUNT).map((mistake) => ({
				game: key,
				url: entry.url,
				title: `${players.black?.name ?? '?'} – ${players.white?.name ?? '?'}`,
				move: mistake.move - 1,
				color: mistake.color,
				pointsLost: mistake.pointsLost,
				savedAt: now,
				sgf: positionSgf(tree, mistake.move - 1)
			}))
		);
		this.added += Math.max(0, keptMoments.list.length - before);
		this.games = saveTrainedGame(trainedGame(entry, me, net, mine, now));
		return true;
	}

	// Tests: as after a fresh start.
	reset() {
		this.#stop = false;
		this.running = false;
		this.finished = false;
		this.stopped = null;
		this.error = null;
		this.current = this.total = this.added = this.failed = 0;
		this.games = loadTrainedGames();
	}
}

async function fetchRecord(url: string): Promise<string | null> {
	try {
		const response = await fetch(url);
		return response.ok ? await response.text() : null;
	} catch {
		return null;
	}
}

export const trainingRun = new TrainingRun();
