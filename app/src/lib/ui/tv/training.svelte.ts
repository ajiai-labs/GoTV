// "Züge finden" (user, 05.12.2026): one training tool in the replay. Guess
// every move of the game (the other side plays by itself) or only its key
// moves (found by KataGo in the background); for one side or both, in the
// whole game (a part of the game to choose was dropped 07.12.2026 - user: not
// overload the tool; "Ab hier üben" starts anywhere). A hit is the game's move, KataGo's best, or
// either. Every answer is rated by KataGo - your move shaded on the board
// with its value, the game's move and KataGo's best beside it - and the
// position stays until "Weiter": nothing moves on while a question is open,
// so neither the arrows nor the tree give the answer away.
import {
	DEFAULT_VISITS,
	getKataGoEngine,
	getPvPoints,
	RATING_GROUP,
	SEARCH_GROUP,
	type KataGoAnalysis,
	type KataGoMove
} from '#lib/model/KataGoEngine.ts';
import { getMainLine, getNodeMove, playVariationMove } from '#lib/model/ReplayVariation.ts';
import { swingSquares, type SwingSquare } from '#lib/model/swing.ts';
import {
	guessesSide,
	loadDoneMoves,
	markMoveDone,
	orderPrepared,
	phaseMoves,
	findsSolution,
	hintRegion,
	rateMove,
	type MoveRating,
	type TrainAnswer,
	type TrainTry,
	type TrainSide,
	type TrainSource,
	type TrainTarget,
	type TrainTask
} from '#lib/model/training.ts';
import { DEEP_VISITS, pointKey, rateAll, type DeepState } from './trainingDeepen.ts';
import type { GameTree, PlayerColor, Point } from '#lib/model/types.ts';

export type TrainSettings = {
	source: TrainSource;
	target: TrainTarget;
	side: TrainSide;
};

const SETTINGS_KEY = 'gotv.training';
// The other side's moves play by themselves, one by one.
export const STEP_MS = 700;

export const DEFAULT_SETTINGS: TrainSettings = {
	source: 'every',
	target: 'game',
	side: 'black'
};

export function loadTrainSettings(): TrainSettings {
	try {
		const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') as Partial<TrainSettings>;
		return {
			source: saved.source === 'key' ? 'key' : 'every',
			target: saved.target === 'kataGo' || saved.target === 'either' ? saved.target : 'game',
			side: saved.side === 'white' || saved.side === 'both' ? saved.side : 'black'
		};
	} catch {
		return { ...DEFAULT_SETTINGS };
	}
}

function saveTrainSettings(settings: TrainSettings) {
	try {
		localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
	} catch {
		// not remembered without storage
	}
}

export type TrainQuestion = {
	// the position shown, the move to find (its number on the game's line)
	nodeId: number;
	move: number;
	color: PlayerColor;
	gamePoint: Point | null;
	// a key move: its task (KataGo's list of the position comes with it)
	task: TrainTask | null;
};

// The replay view, as the training sees it.
export type TrainHost = {
	tree: () => GameTree | null;
	node: () => number;
	jump: (nodeId: number) => unknown;
	// KataGo not allowed (a running game) or your own game began
	blocked: () => boolean;
	// KataGo's whole-board list of this position, when the panel has one
	shownMoves: (nodeId: number) => Array<KataGoMove> | null;
	size: () => number;
	// key moves of this game found beforehand (the bundled EM final)
	prepared: () => Array<{ move: number; gap: number }>;
	// the game's key for remembering done tasks (null: not remembered)
	gameKey: () => string | null;
	// The lab (13.12.2026): a move put on the board as a variation (not
	// stored with the game), and lab moves taken away again.
	// `created`: a new node (false: a move of the game or of a variation the
	// record had already - never taken off again)
	play?: (
		from: number,
		point: Point
	) => { nodeId: number; color: PlayerColor; created: boolean } | null;
	remove?: (nodeIds: Array<number>) => unknown;
};

// A move of the lab: where, from which position, and what KataGo says.
export type LabMove = {
	// this lab move (node numbers come again after "Zug zurück")
	id: number;
	nodeId: number;
	created: boolean;
	parent: number;
	point: Point;
	color: PlayerColor;
	status: 'pending' | 'done' | 'failed';
	rating: MoveRating | null;
};

const at = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
const sameAnswer = (a: TrainAnswer, b: TrainAnswer) => a.move === b.move && a.nodeId === b.nodeId;

export type TrainingSnapshot = {
	nodeId: number;
	// the lab's moves in the order they were played (replayed on return)
	lab?: Array<{ nodeId: number; parent: number; point: Point; rating: MoveRating | null }>;
	tried?: number;
	hintsShown?: boolean;
	foundTry?: TrainTry | null;
	answer: TrainAnswer;
	answers: Array<TrainAnswer>;
	tries: Array<TrainTry>;
	hints: number;
	revealed: boolean;
	candidates: Array<Point>;
	analysis?: KataGoAnalysis | null;
	// searched deeper ("Genauer rechnen"): the best move of all then
	deepBest?: KataGoMove | null;
	// What the board showed (Codex review, 15.12.2026): the position, a line
	// and how far it was played.
	view?: {
		node: number;
		compare: 'own' | 'game' | 'best' | null;
		compareTry: number | null;
		lineStep: number | null;
	};
	// KataGo still rates the answer ("Überspringen" stays possible)
	pending?: boolean;
};

export class Training {
	settings = $state<TrainSettings>(
		typeof localStorage === 'undefined' ? { ...DEFAULT_SETTINGS } : loadTrainSettings()
	);
	// The round's settings (fixed while it runs); null: no round.
	round = $state.raw<TrainSettings | null>(null);
	range = $state.raw<{ first: number; last: number } | null>(null);
	question = $state.raw<TrainQuestion | null>(null);
	// The answer to the question on the board (until "Weiter").
	answer = $state.raw<TrainAnswer | null>(null);
	answers = $state.raw<Array<TrainAnswer>>([]);
	finished = $state(false);
	// the other side's move is about to be played
	waiting = $state(false);
	// your own game began: the round ended
	paused = $state(false);
	// the game has no moves
	empty = $state(false);
	// key moves
	search = $state<'idle' | 'searching' | 'done'>('idle');
	searchDone = $state(0);
	searchTotal = $state(0);
	// seconds the search still needs (from its pace so far)
	searchLeft = $state<number | null>(null);
	tasks = $state.raw<Array<TrainTask>>([]);
	taskIndex = $state<number | null>(null);
	// "Folge zeigen": a line after the answer (yours, the game's, KataGo's)
	compare = $state<'own' | 'game' | 'best' | null>(null);
	// After the answer: more moves tried in the same position, the line of one
	// of them, the hints taken (1: the area, 2: candidates) and whether
	// KataGo's best move is shown (found, or "Lösung zeigen").
	tries = $state.raw<Array<TrainTry>>([]);
	compareTry = $state<number | null>(null);
	// "Was ändert der bessere Zug?" (13.12.2026): the shown line move by move
	// (null: all of it), and where your move costs territory against KataGo's
	// best - asked for, after the solution only.
	lineStep = $state<number | null>(null);
	swing = $state.raw<{
		status: 'running' | 'ready' | 'failed';
		squares: Array<SwingSquare>;
	} | null>(null);
	#swingRun = 0;
	hints = $state(0);
	revealed = $state(false);
	// KataGo's list of the question's position (for the candidates hint)
	candidates = $state.raw<Array<Point>>([]);
	// KataGo's answer for the question's position, if the training asked itself
	analysis = $state.raw<KataGoAnalysis | null>(null);
	// "Genauer rechnen" for the question's position.
	deep = $state.raw<DeepState | null>(null);
	#deepRun = 0;
	#deepBest: KataGoMove | null = null;
	// The hints can be put away again (user, 13.12.2026); counted they stay.
	hintsShown = $state(true);
	// The try that found the solution: stays found when the try is removed.
	foundTry = $state.raw<TrainTry | null>(null);
	// The lab: whole lines after the answer, each move rated (13.12.2026).
	lab = $state.raw<Array<LabMove>>([]);
	#labRun = 0;
	#labId = 0;
	// every move tried in the question's position, also ones taken away
	tried = $state(0);
	// "Züge finden": where each task stood, for going back to it.
	#taskStates: Record<number, TrainingSnapshot> = {};

	#host: TrainHost;
	#timer: ReturnType<typeof setTimeout> | null = null;
	#run = 0;
	#rating = 0;
	// tasks prepared beforehand (move numbers), not searched again
	#prepared: Array<number> = [];

	constructor(host: TrainHost) {
		this.#host = host;
	}

	// The board's size (for the names of its points).
	get size(): number {
		return this.#host.size();
	}

	// KataGo's best move may show: the answer or a tried move found it, or
	// you asked for it.
	get solutionShown(): boolean {
		return (
			this.revealed ||
			!!this.foundTry ||
			findsSolution(this.answer?.rating ?? null) ||
			this.tries.some((item) => findsSolution(item.rating))
		);
	}

	// Found while trying (not with the answer).
	get foundByTrying(): TrainTry | null {
		if (findsSolution(this.answer?.rating ?? null)) return null;
		return (
			this.foundTry ??
			this.tries.find((item) => !item.afterReveal && findsSolution(item.rating)) ??
			null
		);
	}

	get hintArea() {
		const best = this.answer?.rating?.best;
		return best && this.hints >= 1 && this.hintsShown ? hintRegion(best, this.#host.size()) : null;
	}

	// Where an exercise stood (13.12.2026): the answer, the tried moves, the
	// hints and the solution - kept while you look at the game ("Zur Partie")
	// and given back when you return. A rating still on its way comes back
	// as "nicht bewertet" with "Erneut bewerten".
	snapshot(): TrainingSnapshot | null {
		if (!this.question || !this.answer) return null;
		const tries = this.tries.filter((item) => item.status !== 'pending');
		const shown = this.compareTry === null ? -1 : tries.indexOf(this.tries[this.compareTry]);
		const settled = (answer: TrainAnswer): TrainAnswer =>
			answer.ratingStatus === 'pending' ? { ...answer, ratingStatus: 'failed' } : answer;
		return {
			nodeId: this.question.nodeId,
			pending: this.answer.ratingStatus === 'pending',
			answer: settled(this.answer),
			answers: this.answers.map(settled),
			tries,
			view: {
				node: this.#ownNode(),
				compare: this.compare,
				compareTry: shown >= 0 ? shown : null,
				lineStep: this.lineStep
			},
			hints: this.hints,
			revealed: this.revealed,
			candidates: this.candidates,
			analysis: this.analysis,
			deepBest: this.#deepBest,
			hintsShown: this.hintsShown,
			foundTry: this.foundTry,
			// One still being rated is not kept: played again, it counts then.
			tried: this.tried - (this.tries.length - tries.length),
			// every move played (a later one needs its position); one still
			// being rated comes back as not rated (Codex review)
			lab: this.lab.map(({ nodeId, parent, point, rating }) => ({
				nodeId,
				parent,
				point,
				rating
			}))
		};
	}

	// The position shown, if the game or the lab has it - a variation of the
	// analysis is not kept.
	#ownNode(): number {
		const node = this.#host.node();
		const tree = this.#host.tree();
		const known = !!this.labAt(node) || (!!tree && getMainLine(tree).includes(node));
		return known ? node : (this.question?.nodeId ?? node);
	}

	restore(snapshot: TrainingSnapshot) {
		if (!this.question || this.question.nodeId !== snapshot.nodeId) return;
		this.answer = snapshot.answer;
		this.tries = snapshot.tries;
		this.hints = snapshot.hints;
		this.revealed = snapshot.revealed;
		this.candidates = snapshot.candidates;
		this.analysis = snapshot.analysis ?? null;
		// Rated on against the same list, not a new search.
		if (this.analysis) this.#moves[snapshot.nodeId] = this.analysis.moves;
		this.#deepBest = snapshot.deepBest ?? null;
		this.deep = this.#deepBest ? { status: 'done', done: 0, total: 0 } : null;
		this.hintsShown = snapshot.hintsShown ?? true;
		this.foundTry = snapshot.foundTry ?? null;
		// The lab's lines again, replayed in their order; a move's position is
		// the one its earlier lab move was replayed to.
		const lab: Array<LabMove> = [];
		const ids: Record<number, number> = {};
		for (const move of snapshot.lab ?? []) {
			const from = ids[move.parent] ?? move.parent;
			const played = this.#host.play?.(from, move.point);
			if (!played) break;
			lab.push({
				id: ++this.#labId,
				nodeId: played.nodeId,
				created: played.created,
				parent: from,
				point: move.point,
				color: played.color,
				status: move.rating ? 'done' : 'failed',
				rating: move.rating
			});
			ids[move.nodeId] = played.nodeId;
		}
		this.lab = lab;
		this.tried = snapshot.tried ?? snapshot.tries.length;
		// A restore within the same view (back to a task): the round's count
		// stays as it is now (Codex review).
		if (!this.answers.length) this.answers = snapshot.answers;
		// The board as it was left: a lab move under its new number, or a
		// position of the game.
		const { view } = snapshot;
		const node = view ? (ids[view.node] ?? view.node) : snapshot.nodeId;
		this.#host.jump(this.#host.tree()?.nodes[node] ? node : snapshot.nodeId);
		this.compare = view?.compare ?? null;
		this.compareTry = view?.compareTry ?? null;
		this.lineStep = view?.lineStep ?? null;
	}

	#clearTries() {
		this.#clearLab();
		this.tried = 0;
		this.foundTry = null;
		this.hintsShown = true;
		this.tries = [];
		this.compareTry = null;
		this.lineStep = null;
		this.swing = null;
		this.#swingRun++;
		this.hints = 0;
		this.revealed = false;
		this.candidates = [];
		this.analysis = null;
		this.deep = null;
		this.#deepBest = null;
		this.#deepRun++;
	}

	// A question waits for its answer: the board stays (no navigation).
	get open(): boolean {
		return !!this.question && !this.answer;
	}

	get running(): boolean {
		return !!this.round;
	}

	set(patch: Partial<TrainSettings>) {
		if (this.round) this.stop();
		this.settings = { ...this.settings, ...patch };
		saveTrainSettings(this.settings);
	}

	// The moves the round covers; null: the game has none.
	#range() {
		const tree = this.#host.tree();
		if (!tree) return null;
		return phaseMoves(getMainLine(tree).length - 1, this.#host.size(), null);
	}

	// "Ab hier" is possible: on the game's line, before its last move.
	canStartHere(): boolean {
		const tree = this.#host.tree();
		if (!tree || this.#host.blocked()) return false;
		const index = getMainLine(tree).indexOf(this.#host.node());
		const range = this.#range();
		return index >= 0 && !!range && index + 1 <= range.last;
	}

	#begin(): TrainSettings | null {
		this.stop();
		this.paused = false;
		this.empty = false;
		const settings = { ...this.settings };
		const range = this.#range();
		if (!range) {
			this.empty = true;
			return null;
		}
		this.round = settings;
		this.range = range;
		return settings;
	}

	// Every move: from the start of the chosen part, or from here.
	startEvery(fromStart: boolean) {
		const tree = this.#host.tree();
		if (!tree || this.#host.blocked()) return;
		if (!fromStart && !this.canStartHere()) return;
		if (!this.#begin() || !this.range) return;
		const main = getMainLine(tree);
		const index = main.indexOf(this.#host.node());
		if (fromStart || index + 1 < this.range.first) this.#host.jump(main[this.range.first - 1]);
		this.#step();
	}

	// The game's next move after the shown position, on the game's line.
	#next() {
		const tree = this.#host.tree();
		if (!tree) return null;
		const main = getMainLine(tree);
		const index = main.indexOf(this.#host.node());
		if (index < 0 || index + 1 >= main.length) return null;
		const nodeId = main[index + 1];
		const prop = tree.nodes[nodeId].props.find((item) => item.name === 'MOVE');
		const color = prop?.color === 'black' || prop?.color === 'white' ? prop.color : null;
		return { nodeId, move: index + 1, color, point: getNodeMove(tree, nodeId) ?? null };
	}

	// Plays the moves not guessed (the other side, passes) until a question.
	#step() {
		this.#clearTimer();
		const round = this.round;
		const range = this.range;
		if (!round || !range) return;
		const next = this.#next();
		if (!next || next.move > range.last) {
			this.question = null;
			this.finished = true;
			return;
		}
		if (next.point && next.color && guessesSide(round.side, next.color)) {
			this.question = {
				nodeId: this.#host.node(),
				move: next.move,
				color: next.color,
				gamePoint: next.point,
				task: null
			};
			this.answer = null;
			this.compare = null;
			this.#clearTries();
			return;
		}
		this.waiting = true;
		this.#timer = setTimeout(() => {
			this.#timer = null;
			this.waiting = false;
			if (!this.round) return;
			this.#host.jump(next.nodeId);
			this.#step();
		}, STEP_MS);
	}

	// Key moves: KataGo searches in the background; the first task comes as
	// soon as it is found. Prepared tasks (move numbers) come first - for
	// every target: a game move clearly best is KataGo's best too (user's
	// video, 06.12.2026: "Einem von beiden" searched from nothing).
	searchKeys(prepared: Array<{ move: number; gap: number }> = this.#host.prepared()) {
		const tree = this.#host.tree();
		if (!tree || this.#host.blocked()) return;
		const settings = this.#begin();
		if (!settings) return;
		const main = getMainLine(tree);
		this.#prepared = [];
		const ready: Array<TrainTask> = [];
		// A new order each time, the tasks not done yet first.
		const key = this.#host.gameKey();
		const ordered = orderPrepared(prepared, key ? loadDoneMoves(key) : []);
		for (const { move, gap } of ordered) {
			const nodeId = main[move - 1];
			const point = typeof main[move] === 'number' ? getNodeMove(tree, main[move]) : null;
			const prop = point ? tree.nodes[main[move]].props.find((p) => p.name === 'MOVE') : null;
			const color = prop?.color === 'black' || prop?.color === 'white' ? prop.color : null;
			if (typeof nodeId !== 'number' || !point || !color || !guessesSide(settings.side, color))
				continue;
			ready.push({ nodeId, move, color, gamePoint: point, best: point, gap, moves: [] });
			this.#prepared.push(move);
		}
		this.tasks = ready;
		if (ready.length) this.#present(0);
		const engine = getKataGoEngine();
		if (!engine) {
			this.search = 'done';
			if (!ready.length) this.finished = true;
			return;
		}
		const run = ++this.#run;
		const stopped = () => run !== this.#run || !this.round;
		this.search = 'searching';
		this.searchDone = 0;
		this.searchTotal = 0;
		this.searchLeft = null;
		const started = Date.now();
		void engine
			.findStrongMoves(tree, {
				onTask: (task) => {
					if (stopped()) return;
					this.tasks = [...this.tasks, task];
					// Waiting for the next task (or the first): here it is.
					if (!this.question && !this.finished) this.#present(this.tasks.length - 1);
				},
				onProgress: (done, total) => {
					if (stopped()) return;
					this.searchDone = done;
					this.searchTotal = total;
					const seconds = (Date.now() - started) / 1000;
					this.searchLeft = done >= 2 ? (seconds / done) * (total - done) : null;
				},
				shouldStop: stopped,
				side: settings.side,
				target: settings.target,
				skip: this.#prepared
			})
			.catch(() => null)
			.then(() => {
				if (stopped()) return;
				this.search = 'done';
				if (!this.question) this.finished = true;
			});
	}

	// "Meine Fehler wiederholen" (07.12.2026): the positions of kept mistakes
	// (move numbers of the move to find). Found is KataGo's move - the game's
	// move there was the mistake; no search for more, the settings stay.
	practise(moves: Array<number>) {
		const tree = this.#host.tree();
		if (!tree || this.#host.blocked()) return;
		this.stop();
		this.paused = false;
		this.empty = false;
		const main = getMainLine(tree);
		const tasks: Array<TrainTask> = [];
		for (const move of moves) {
			const nodeId = main[move - 1];
			const gameNode = main[move];
			const point = typeof gameNode === 'number' ? getNodeMove(tree, gameNode) : null;
			const prop =
				typeof gameNode === 'number'
					? tree.nodes[gameNode].props.find((p) => p.name === 'MOVE')
					: null;
			const color = prop?.color === 'black' || prop?.color === 'white' ? prop.color : null;
			if (typeof nodeId !== 'number' || !point || !color) continue;
			tasks.push({ nodeId, move, color, gamePoint: point, best: point, gap: 0, moves: [] });
		}
		this.round = { source: 'key', target: 'kataGo', side: 'both' };
		this.range = { first: 1, last: Math.max(1, main.length - 1) };
		this.search = 'done';
		this.tasks = tasks;
		if (tasks.length) this.#present(0);
		else this.finished = true;
	}

	#present(index: number) {
		const task = this.tasks[index];
		if (!task) return;
		this.taskIndex = index;
		this.#host.jump(task.nodeId);
		this.question = {
			nodeId: task.nodeId,
			move: task.move,
			color: task.color,
			gamePoint: task.gamePoint,
			task
		};
		this.answer = null;
		this.compare = null;
		this.#clearTries();
		const kept = this.#taskStates[index];
		if (kept) this.restore(kept);
	}

	// A click on the board (a point) or "Überspringen" (null).
	guess(point: Point | null) {
		const question = this.question;
		const tree = this.#host.tree();
		if (!question || this.answer || !tree) return;
		const engine = this.#host.blocked() ? null : getKataGoEngine();
		const answer: TrainAnswer = {
			move: question.move,
			nodeId: question.nodeId,
			color: question.color,
			guess: point,
			gamePoint: question.gamePoint,
			rating: null,
			ratingStatus: point && engine ? 'pending' : 'none'
		};
		this.answer = answer;
		this.answers = [...this.answers, answer];
		// A key move answered (or skipped) comes last next time.
		const key = this.#host.gameKey();
		if (question.task && key) markMoveDone(key, question.move, this.#prepared);
		if (point && engine) void this.#rate(tree, question, answer);
	}

	// KataGo on your move: its list of the position (from the task or the
	// panel, otherwise its own search), your move and the game's rated on
	// their own if not in it. Each answer has its own worker group, so the
	// ratings queue instead of cancelling each other or the task search.
	async #rate(tree: GameTree, question: TrainQuestion, answer: TrainAnswer) {
		const engine = getKataGoEngine();
		const point = answer.guess;
		if (!engine || !point) return;
		const group = `${RATING_GROUP}-${++this.#rating}`;
		const run = this.#run;
		const epoch = engine.getModelEpoch();
		let result: TrainAnswer;
		try {
			result = {
				...answer,
				rating: await this.#rateAt(tree, question, point, group),
				ratingStatus: 'done'
			};
		} catch {
			result = { ...answer, ratingStatus: 'failed' };
		}
		// Another net meanwhile, or the round ended: no answer of the old one.
		if (engine.getModelEpoch() !== epoch && result.ratingStatus === 'done') {
			result = { ...answer, ratingStatus: 'failed' };
		}
		if (run !== this.#run || !this.round) return;
		this.answers = this.answers.map((item) => (sameAnswer(item, answer) ? result : item));
		if (this.answer && sameAnswer(this.answer, answer)) this.answer = result;
	}

	// KataGo's list of the position (from the task, the panel, or its own
	// search), the move and the game's rated on their own if not in it.
	// (a cache, not shown: nothing reacts to it)
	#moves: Record<number, Array<KataGoMove>> = {};
	async #rateAt(
		tree: GameTree,
		question: TrainQuestion,
		point: Point,
		group: string
	): Promise<MoveRating> {
		const engine = getKataGoEngine();
		if (!engine) throw new Error('no engine');
		// After "Genauer rechnen": every later move as deep as the others.
		const isHere = () => this.question?.nodeId === question.nodeId;
		const deepBest = isHere() ? this.#deepBest : null;
		const visits = deepBest ? DEEP_VISITS : DEFAULT_VISITS;
		const known =
			!deepBest && question.task?.moves.length
				? question.task.moves
				: (this.#moves[question.nodeId] ?? this.#host.shownMoves(question.nodeId));
		const asked = known?.length
			? null
			: await engine.analyze(tree, question.nodeId, visits, true, { group });
		const moves = asked?.moves ?? known ?? [];
		this.#moves[question.nodeId] = moves;
		if (this.question === question) {
			if (asked) this.analysis = asked;
			this.candidates = moves
				.filter((m) => !m.pass)
				.slice(0, 3)
				.map(({ x, y }) => ({ x, y }));
		}
		const listed = deepBest ?? moves.find((m) => !m.pass);
		if (!listed) throw new Error('no moves');
		const find = (p: Point) =>
			(deepBest && at(deepBest, p) ? deepBest : undefined) ??
			moves.find((m) => !m.pass && at(m, p));
		const own =
			find(point) ?? (await engine.evaluateMove(tree, question.nodeId, point, visits, group));
		const gamePoint = question.gamePoint;
		const rated = deepBest ? this.answer?.rating?.moves.game : null;
		const game = !gamePoint
			? null
			: at(gamePoint, point)
				? own
				: (find(gamePoint) ??
					(rated && at(rated, gamePoint) ? rated : null) ??
					(await engine.evaluateMove(tree, question.nodeId, gamePoint, visits, group)));
		if (!own) throw new Error('not rated');
		// Searched as deep as the best, a better move is the best.
		const sign = question.color === 'black' ? 1 : -1;
		const better = deepBest && sign * own.scoreLead > sign * listed.scoreLead;
		return rateMove(better ? own : listed, game, own, question.color);
	}

	// "Genauer rechnen": KataGo's suggestions, your answer, the tried moves and
	// the game's move, each searched on its own and equally deep. Taken over all
	// at once at the end; on a failure the old values stay.
	async deepen() {
		const question = this.question;
		const tree = this.#host.tree();
		const listed = this.analysis?.moves;
		const engine = this.#host.blocked() ? null : getKataGoEngine();
		if (!question || !tree || !engine || !listed || !this.answer?.rating || !this.solutionShown)
			return;
		if (this.deep && this.deep.status !== 'failed') return;
		const run = ++this.#deepRun;
		const round = this.#run;
		const epoch = engine.getModelEpoch();
		const group = `${RATING_GROUP}-${++this.#rating}`;
		const current = () =>
			run === this.#deepRun &&
			round === this.#run &&
			this.question === question &&
			engine.getModelEpoch() === epoch &&
			!this.#host.blocked();
		const wanted = () =>
			[
				...listed.filter((move) => !move.pass),
				this.answer?.guess,
				...this.tries.map((item) => item.point),
				this.foundTry?.point,
				question.gamePoint
			].filter((point) => !!point);
		this.deep = { status: 'running', done: 0, total: 0 };
		try {
			const found = await rateAll(
				wanted,
				(point) => engine.evaluateMove(tree, question.nodeId, point, DEEP_VISITS, group),
				(done, total) => {
					if (current()) this.deep = { status: 'running', done, total };
					return current();
				}
			);
			if (found) this.#takeDeeper(question, found);
			else if (run === this.#deepRun) this.deep = null;
		} catch {
			if (current()) this.deep = { status: 'failed', done: 0, total: 0 };
			else if (run === this.#deepRun) this.deep = null;
		}
	}

	#takeDeeper(question: TrainQuestion, found: Map<string, KataGoMove>) {
		const analysis = this.analysis;
		const answer = this.answer;
		if (!analysis || !answer?.guess || !answer.rating) return;
		const shown = this.solutionShown;
		const sign = question.color === 'black' ? 1 : -1;
		const get = (point: Point) => found.get(pointKey(point))!;
		const moves = [
			...analysis.moves
				.filter((move) => !move.pass)
				.map(get)
				.sort((a, b) => sign * (b.scoreLead - a.scoreLead)),
			...analysis.moves.filter((move) => move.pass)
		];
		const best = [
			...moves.filter((move) => !move.pass),
			get(answer.guess),
			...this.tries.map((item) => get(item.point))
		].reduce((a, b) => (sign * b.scoreLead > sign * a.scoreLead ? b : a));
		const game = question.gamePoint ? get(question.gamePoint) : null;
		const rate = (point: Point) => rateMove(best, game, get(point), question.color);
		if (!at(answer.rating.best, best)) this.dropSwing();

		this.#moves[question.nodeId] = moves;
		this.#deepBest = best;
		this.analysis = {
			...analysis,
			moves,
			visits: best.visits,
			winRate: best.winRate,
			scoreLead: best.scoreLead
		};
		const next: TrainAnswer = { ...answer, rating: rate(answer.guess), ratingStatus: 'done' };
		this.answer = next;
		this.answers = this.answers.map((item) => (sameAnswer(item, answer) ? next : item));
		// A try still being rated is replaced: its late answer changes nothing.
		this.tries = this.tries.map(({ point, afterReveal }) => ({
			point,
			afterReveal,
			rating: rate(point),
			status: 'done',
			checked: true
		}));
		if (this.foundTry) {
			const rating = rate(this.foundTry.point);
			this.foundTry = findsSolution(rating) ? { ...this.foundTry, rating, checked: true } : null;
		}
		this.lab = this.lab.map((move) =>
			move.parent === question.nodeId && found.has(pointKey(move.point))
				? { ...move, rating: rate(move.point), status: 'done' }
				: move
		);
		this.lineStep = null;
		// Seen stays seen, also when the answer no longer finds it.
		if (shown && !this.solutionShown) this.revealed = true;
		this.deep = { status: 'done', done: found.size, total: found.size };
	}

	// KataGo's list, if the answer was rated without the training asking for it
	// (the analysis of the big board had it).
	async fetchAnalysis() {
		const question = this.question;
		const tree = this.#host.tree();
		if (!question || !tree || this.analysis || this.#host.blocked()) return;
		const group = `${RATING_GROUP}-${++this.#rating}`;
		const engine = getKataGoEngine();
		const asked = await engine
			?.analyze(tree, question.nodeId, DEFAULT_VISITS, true, { group })
			.catch(() => null);
		if (asked && this.question === question && !this.analysis) this.analysis = asked;
	}

	// "Erneut bewerten" after a failed rating.
	retryRating() {
		const question = this.question;
		const answer = this.answer;
		const tree = this.#host.tree();
		if (!question || !answer || !tree || answer.ratingStatus !== 'failed') return;
		const pending: TrainAnswer = { ...answer, ratingStatus: 'pending' };
		this.answer = pending;
		this.answers = this.answers.map((item) => (sameAnswer(item, answer) ? pending : item));
		void this.#rate(tree, question, pending);
	}

	// Another move in the question's position, after the answer: rated, never
	// counted. The same point twice is rated once.
	explore(point: Point) {
		const question = this.question;
		const tree = this.#host.tree();
		if (!question || !this.answer || !tree || this.#host.node() !== question.nodeId) return;
		if (this.answer.ratingStatus === 'pending') return;
		if (this.answer.guess && at(this.answer.guess, point)) return;
		if (this.tries.some((item) => at(item.point, point))) return;
		const engine = this.#host.blocked() ? null : getKataGoEngine();
		if (!engine) return;
		const afterReveal = this.revealed;
		const pending: TrainTry = { point, rating: null, status: 'pending', afterReveal };
		this.tried++;
		this.tries = [...this.tries, pending];
		const run = this.#run;
		const group = `${RATING_GROUP}-${++this.#rating}`;
		const epoch = engine.getModelEpoch();
		const settle = (next: TrainTry) => {
			if (run !== this.#run || this.question !== question) return;
			// Taken away meanwhile (×, "neu beginnen"), perhaps tried again since:
			// this result is for this try only (Codex review, 15.12.2026).
			if (!this.tries.includes(pending)) return;
			if (engine.getModelEpoch() !== epoch) next = { point, rating: null, status: 'failed' };
			next = { ...next, afterReveal };
			if (
				!this.foundTry &&
				!afterReveal &&
				next.status === 'done' &&
				findsSolution(next.rating) &&
				!findsSolution(this.answer?.rating ?? null)
			)
				this.foundTry = next;
			this.tries = this.tries.map((item) => (item === pending ? next : item));
		};
		void this.#rateAt(tree, question, point, group).then(
			async (rating) => {
				// Better than KataGo's best? Two quick searches can disagree:
				// both again, deeper, before praising it.
				// Until then it stays "being rated": no "Gefunden" that the deeper
				// search takes back (Codex review, 13.12.2026).
				const deeply = !!this.#deepBest && this.question === question;
				if (!deeply && rating.behindBest <= 0.05 && !at(rating.point, rating.best)) {
					const deeper = await this.#recheck(tree, question, rating, group).catch(() => null);
					settle(
						deeper
							? { point, rating: deeper, status: 'done', checked: true }
							: { point, rating, status: 'done' }
					);
					return;
				}
				settle({ point, rating, status: 'done', ...(deeply ? { checked: true } : {}) });
			},
			() => settle({ point, rating: null, status: 'failed' })
		);
	}

	// A tried move and KataGo's best, searched again with four times the visits.
	async #recheck(
		tree: GameTree,
		question: TrainQuestion,
		rating: MoveRating,
		group: string
	): Promise<MoveRating | null> {
		const engine = getKataGoEngine();
		if (!engine) return null;
		const deep = DEFAULT_VISITS * 4;
		const own = await engine.evaluateMove(tree, question.nodeId, rating.point, deep, group);
		const best = await engine.evaluateMove(tree, question.nodeId, rating.best, deep, group);
		if (!own || !best) return null;
		// The better of the two is KataGo's best now.
		const sign = question.color === 'black' ? 1 : -1;
		const top = sign * own.scoreLead > sign * best.scoreLead ? own : best;
		return rateMove(top, rating.moves.game, own, question.color);
	}

	// "Tipp": first the area of KataGo's best move, then three candidates.
	hint() {
		if (!this.answer?.rating) return;
		this.hints = Math.min(2, this.hints + 1);
		this.hintsShown = true;
	}

	// "Tipp ausblenden / zeigen": only the board; taken is taken.
	toggleHints() {
		this.hintsShown = !this.hintsShown;
	}

	// A tried move taken away (its stone and its line); a solution it found
	// stays found.
	removeTry(index: number) {
		if (!this.tries[index]) return;
		this.tries = this.tries.filter((_, i) => i !== index);
		if (this.compareTry === index) this.compareTry = null;
		else if (this.compareTry !== null && this.compareTry > index) this.compareTry--;
	}

	// The lab: a move anywhere after the answer - a line from a tried move or
	// any other position - rated by KataGo like the answer.
	labMove(point: Point) {
		if (!this.question || !this.answer || this.#host.blocked()) return;
		if (this.answer.ratingStatus === 'pending') return;
		const from = this.#host.node();
		const played = this.#host.play?.(from, point);
		if (played) this.#addLab(from, point, played, null);
	}

	// "Weiterspielen" from a tried move: it goes on the board, the next move
	// is the other side's.
	continueTry(index: number) {
		const item = this.tries[index];
		if (item) this.continueWith(item.point, item.rating);
	}

	// The same from any move of the question's position - your answer, a tried
	// one or KataGo's suggestion: the first move of a line in the lab.
	continueWith(point: Point, rating: MoveRating | null) {
		const question = this.question;
		if (!question || !this.answer || this.#host.blocked()) return;
		if (this.answer.ratingStatus === 'pending') return;
		const played = this.#host.play?.(question.nodeId, point);
		if (!played) return;
		this.compare = null;
		this.compareTry = null;
		this.lineStep = null;
		this.#addLab(question.nodeId, point, played, rating);
	}

	// The position on the board.
	get shownNode(): number {
		return this.#host.node();
	}

	#addLab(
		from: number,
		point: Point,
		played: { nodeId: number; color: PlayerColor; created: boolean },
		known: MoveRating | null
	) {
		// Played before: the same lab move shown again. Put in anew it counted as
		// the record's own and stayed in an export (Codex review, 15.12.2026).
		if (this.labAt(played.nodeId)) {
			this.#host.jump(played.nodeId);
			return;
		}
		const move: LabMove = {
			id: ++this.#labId,
			nodeId: played.nodeId,
			created: played.created,
			parent: from,
			point,
			color: played.color,
			status: known ? 'done' : 'pending',
			rating: known
		};
		this.lab = [...this.lab, move];
		this.#host.jump(played.nodeId);
		if (known) return;
		const tree = this.#host.tree();
		const engine = getKataGoEngine();
		if (!tree || !engine) {
			this.#settleLab(played.nodeId, null);
			return;
		}
		const run = this.#labRun;
		const spot: TrainQuestion = {
			nodeId: from,
			move: 0,
			color: played.color,
			gamePoint: null,
			task: null
		};
		const group = `${RATING_GROUP}-lab-${++this.#rating}`;
		void this.#rateAt(tree, spot, point, group).then(
			(rating) => {
				if (run === this.#labRun) this.#settleLab(move.id, rating);
			},
			() => {
				if (run === this.#labRun) this.#settleLab(move.id, null);
			}
		);
	}

	// By the lab move itself: a later answer never lands on a move that took
	// its node number after "Zug zurück" (Codex review).
	#settleLab(id: number, rating: MoveRating | null) {
		this.lab = this.lab.map((move) =>
			move.id === id ? { ...move, rating, status: rating ? 'done' : 'failed' } : move
		);
	}

	// Lab nodes go: what KataGo said about their positions goes too (their
	// numbers come again for other positions).
	#forget(nodeIds: Array<number>) {
		for (const id of nodeIds) delete this.#moves[id];
	}

	// The lab move on the board, if it shows one.
	labAt(node: number): LabMove | null {
		return this.lab.find((move) => move.nodeId === node) ?? null;
	}

	// "Zug zurück": the lab move shown goes (the last one of its line only).
	undoLab(node: number) {
		const here = this.labAt(node);
		if (!here || this.lab.some((move) => move.parent === here.nodeId)) return;
		// Only a node the lab made goes off the board (Codex review: a move of
		// a variation the record had already stays with it).
		if (here.created) {
			this.#host.remove?.([here.nodeId]);
			this.#forget([here.nodeId]);
		}
		this.lab = this.lab.filter((move) => move.id !== here.id);
		this.#host.jump(here.parent);
	}

	#clearLab() {
		this.#labRun++;
		const made = this.labNodes();
		if (made.length) {
			this.#host.remove?.(made);
			this.#forget(made);
		}
		this.lab = [];
	}

	// The nodes the lab added (taken out of an export or stored variations).
	labNodes(): Array<number> {
		return this.lab.filter((move) => move.created).map((move) => move.nodeId);
	}

	// "Aufgabe neu beginnen": tried moves, lab lines and the hints off the
	// board; the first answer, the hints taken and a seen solution stay.
	restart() {
		const question = this.question;
		if (!question) return;
		this.#clearLab();
		this.tries = [];
		this.compare = null;
		this.compareTry = null;
		this.lineStep = null;
		this.dropSwing();
		this.hintsShown = false;
		this.#host.jump(question.nodeId);
	}

	// "‹ Vorige Aufgabe" in "Züge finden" (key moves): back to it as it was.
	get canGoBack(): boolean {
		return this.round?.source === 'key' && (this.taskIndex ?? 0) > 0;
	}

	prev() {
		if (!this.canGoBack || this.taskIndex === null) return;
		this.#keepTaskState();
		this.#present(this.taskIndex - 1);
	}

	#keepTaskState() {
		const snapshot = this.snapshot();
		if (snapshot && this.taskIndex !== null) this.#taskStates[this.taskIndex] = snapshot;
	}

	// "Analyse" shows KataGo's moves: the solution is seen, as with "Lösung
	// zeigen".
	analysed() {
		if (this.answer) this.revealed = true;
	}

	reveal() {
		if (this.answer?.rating) this.revealed = true;
	}

	// "Zur Ausgangsstellung": the question's position again.
	backToQuestion() {
		const question = this.question;
		if (!question) return;
		this.compare = null;
		this.compareTry = null;
		this.#host.jump(question.nodeId);
	}

	// "Weiter": the game's move on the board and on to the next question.
	next() {
		const question = this.question;
		const tree = this.#host.tree();
		if (!question || !this.answer || !tree || !this.round) return;
		this.compare = null;
		if (this.round.source === 'key') this.#keepTaskState();
		this.#clearTries();
		if (this.round.source === 'every') {
			const after = getMainLine(tree)[question.move];
			this.question = null;
			this.answer = null;
			if (typeof after === 'number') this.#host.jump(after);
			this.#step();
			return;
		}
		const index = (this.taskIndex ?? -1) + 1;
		if (index < this.tasks.length) {
			this.#present(index);
			return;
		}
		this.question = null;
		this.answer = null;
		// The search goes on: the next task comes when found.
		if (this.search !== 'searching') this.finished = true;
	}

	// Show a line (or none): from its first move on, all of it.
	showLine(line: 'own' | 'game' | 'best' | null) {
		if (line) this.#toQuestion();
		this.compareTry = null;
		this.compare = line;
		this.lineStep = null;
	}

	showTry(index: number | null) {
		if (index !== null) this.#toQuestion();
		this.compare = null;
		this.compareTry = index;
		this.lineStep = null;
	}

	// Lines and the territory are drawn at the question's position only.
	#toQuestion() {
		const question = this.question;
		if (question && this.#host.node() !== question.nodeId) this.#host.jump(question.nodeId);
	}

	// The shown line up to this move (the move bar and the arrow keys).
	setLineStep(step: number) {
		const total = this.#linePoints().length;
		this.lineStep = step >= total ? null : Math.max(0, step);
	}

	// One move of the shown line more or less; past the end: all again.
	stepLine(delta: number) {
		const total = this.#linePoints().length;
		if (!total) return;
		const now = this.lineStep ?? total;
		const next = Math.max(1, Math.min(total, now + delta));
		this.lineStep = next >= total ? null : next;
	}

	get lineLength(): number {
		return this.#linePoints().length;
	}

	// Where your answer costs territory against KataGo's best: the ownership
	// after each of the two moves, from the question's position (as
	// "Wo gehen die Punkte verloren?" in the analysis). Only after the solution.
	toggleSwing() {
		if (this.swing) {
			this.dropSwing();
			return;
		}
		const question = this.question;
		const rating = this.answer?.rating;
		const guess = this.answer?.guess;
		const tree = this.#host.tree();
		const engine = this.#host.blocked() ? null : getKataGoEngine();
		if (!question || !rating || !guess || !tree || !engine || !this.solutionShown) return;
		const afterBest = playVariationMove(tree, question.nodeId, rating.best);
		const afterOwn = playVariationMove(tree, question.nodeId, guess);
		if (!afterBest || !afterOwn) return;
		this.#toQuestion();
		const run = ++this.#swingRun;
		this.swing = { status: 'running', squares: [] };
		const ask = (game: GameTree, node: number, part: string) =>
			engine.analyze(game, node, DEFAULT_VISITS, true, { group: `${RATING_GROUP}-swing-${part}` });
		Promise.all([
			ask(afterBest.tree, afterBest.nodeId, 'best'),
			ask(afterOwn.tree, afterOwn.nodeId, 'own')
		]).then(
			([best, own]) => {
				if (run !== this.#swingRun) return;
				const squares = swingSquares(
					best.ownership,
					own.ownership,
					this.#host.size(),
					question.color
				);
				this.swing = { status: 'ready', squares };
			},
			() => {
				if (run === this.#swingRun) this.swing = { status: 'failed', squares: [] };
			}
		);
	}

	// The territory map goes, and an answer still on its way with it.
	dropSwing() {
		this.swing = null;
		this.#swingRun++;
	}

	// The line after the answer (numbered stones from the position), up to
	// the step shown.
	comparePoints(): Array<Point> {
		const points = this.#linePoints();
		return this.lineStep === null ? points : points.slice(0, this.lineStep);
	}

	#linePoints(): Array<Point> {
		if (this.compareTry !== null) {
			const tried = this.tries[this.compareTry]?.rating;
			return tried ? getPvPoints(tried.moves.own, this.#host.size()) : [];
		}
		const rating = this.answer?.rating;
		if (!rating || !this.compare) return [];
		const move =
			this.compare === 'own'
				? rating.moves.own
				: this.compare === 'game'
					? rating.moves.game
					: rating.moves.best;
		return move ? getPvPoints(move, this.#host.size()) : [];
	}

	#clearTimer() {
		if (this.#timer) clearTimeout(this.#timer);
		this.#timer = null;
		this.waiting = false;
	}

	// Ends the round: timers, KataGo's searches and ratings for it.
	stop() {
		this.#clearTimer();
		this.#run++;
		const engine = getKataGoEngine();
		engine?.cancelGroup(SEARCH_GROUP);
		engine?.cancelGroup(RATING_GROUP);
		this.round = null;
		this.range = null;
		this.question = null;
		this.answer = null;
		this.answers = [];
		this.finished = false;
		this.search = 'idle';
		this.searchDone = 0;
		this.searchTotal = 0;
		this.searchLeft = null;
		this.tasks = [];
		this.taskIndex = null;
		this.compare = null;
		this.#clearTries();
		this.#moves = {};
		this.#taskStates = {};
	}

	// Your own game began (e.g. the automatic opponent search found one).
	pause() {
		if (!this.round) return;
		this.stop();
		this.paused = true;
	}
}
