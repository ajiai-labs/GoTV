// KataGo analysis in the browser: the KataGo engine of Web KaTrain (MIT),
// bundled as a Web Worker in public/katago/ (see tools/katago-worker/).
// It runs on WebGPU where the browser has it, else WASM or plain JS - on
// any graphics card, also on a tablet, without a server. Values come back
// from black's point of view.
import { errorMessage } from '../util/error';
import { getMainLine, getColorToPlay } from './ReplayVariation';
import { computeGameNodeStates, getGameLine } from './game/tree';
import {
	guessesSide,
	keyMoveTask,
	type TrainSide,
	type TrainTarget,
	type TrainTask
} from './training.ts';
import { gamePhase, type GamePhase } from './myGames';
import type { GameTree, PlayerColor } from './types';
import { config } from '../config';
import { t } from '#lib/i18n/index.svelte.ts';
export const KATAGO_BASE_URL = config.basePath + '/katago/';
export const DEFAULT_MODEL_URL = KATAGO_BASE_URL + 'models/katago-small.bin.gz';
export const DEFAULT_VISITS = 100;
export const TOP_MOVES = 5;
// The worker stops after 0.8 s unless told otherwise; the chosen visits
// should be reached, up to this limit (slow devices without WebGPU).
export const MAX_ANALYSIS_MS = 30000;
export type KataGoMove = {
	x: number;
	y: number;
	winRate: number;
	scoreLead: number;
	visits: number;
	pointsLost: number;
	order: number;
	// The line KataGo expects after this move, this move first ("Q16").
	pv: Array<string>;
	// KataGo suggests passing (x and y are -1): kept in the list and as the
	// reference for colours and points, never drawn on the board (05.12.2026).
	pass?: boolean;
};
// Longest expected line taken over as a variation.
export const MAX_PV_MOVES = 12;
const COLUMNS = 'ABCDEFGHJKLMNOPQRSTUVWXYZ';
// Board point as on the board labels: no "I" column, row 1 at the bottom.
export function formatPoint(x: number, y: number, size: number): string {
	// A pass (KataGo's suggestion, 05.12.2026) has no point.
	if (x < 0 || y < 0) return t('replay.pass');
	return (COLUMNS[x] || '?') + String(size - y);
}
// "Q16" -> {x, y}; null for "pass" or anything off the board.
export function parseGtpMove(
	text: string,
	size: number
):
	| {
			x: number;
			y: number;
	  }
	| null
	| undefined {
	const match = /^([A-HJ-Z])(\d{1,2})$/i.exec(String(text).trim());

	if (!match) {
		return null;
	}

	const x = COLUMNS.indexOf(match[1].toUpperCase());
	const y = size - Number(match[2]);
	return x >= 0 && x < size && y >= 0 && y < size
		? {
				x,
				y
			}
		: null;
}
// The expected line as board points, up to the first pass.
export function getPvPoints(
	move: KataGoMove,
	size: number
): Array<{
	x: number;
	y: number;
}> {
	const points = [];

	for (const text of move.pv.slice(0, MAX_PV_MOVES)) {
		const point = parseGtpMove(text, size);

		if (!point) {
			break;
		}

		points.push(point);
	}

	return points.length
		? points
		: [
				{
					x: move.x,
					y: move.y
				}
			];
}
// A part of the board KataGo's search keeps to (inclusive, board points).
export type KataGoRegion = { xMin: number; xMax: number; yMin: number; yMax: number };

export type AnalyzeOptions = {
	// Search only these moves first (rate a move KataGo did not suggest).
	onlyMoves?: Array<{ x: number; y: number }>;
	// Search only inside this region (05.12.2026).
	region?: KataGoRegion | null;
	// Keep the search tree of this position, so a next request with more
	// visits goes on from here ("Weiterrechnen", 05.12.2026).
	reuse?: boolean;
	// A background search's own worker group: in one group the newest request
	// replaces the older one - the training's task search and its rating of
	// your move must not cancel each other (Codex, 05.12.2026).
	group?: string;
};

export type KataGoAnalysis = {
	winRate: number;
	// black's chance to win, 0..1
	scoreLead: number;
	// black's lead in points
	visits: number;
	moves: Array<KataGoMove>;
	toPlay: PlayerColor;
	backend: string | null | undefined;
	// Who owns each point at the end, -1 (white) .. +1 (black), row by row
	// (Gebietskarte, 05.12.2026); missing when the worker sent none.
	ownership?: Array<number> | null;
};
type Board = Array<Array<PlayerColor | null | undefined>>;
type Position = {
	board: Board;
	// The two boards before: the worker needs them to know the ko point -
	// without them it took an immediate ko recapture for legal (Codex,
	// 05.12.2026).
	previousBoard?: Board;
	previousPreviousBoard?: Board;
	currentPlayer: PlayerColor;
	moveHistory: Array<{
		x: number;
		y: number;
		player: PlayerColor;
	}>;
	komi: number;
	rules: string;
};
const RULES: Record<string, string> = {
	japanese: 'japanese',
	chinese: 'chinese',
	aga: 'aga',
	new_zealand: 'new-zealand'
};
// The position at nodeId as the worker expects it.
export function getKataGoPosition(tree: GameTree, nodeId: number): Position {
	const rulesProp: any = tree.nodes[tree.rootNode].props.find((prop) => prop.name === 'RULES');
	const komi = rulesProp && typeof rulesProp.komi === 'number' ? rulesProp.komi : 6.5;
	const rules =
		(rulesProp && RULES[String(rulesProp.rules)]) || (komi > 7 ? 'chinese' : 'japanese');
	const line = getGameLine(tree, nodeId);
	const moveHistory = [];

	for (const id of line.slice(0, line.indexOf(nodeId) + 1)) {
		for (const prop of tree.nodes[id].props) {
			if (prop.name === 'MOVE' && (prop.color === 'black' || prop.color === 'white')) {
				const loc = prop.loc;
				moveHistory.push(
					loc && loc !== 'PASS'
						? {
								x: loc.x,
								y: loc.y,
								player: prop.color
							}
						: {
								x: -1,
								y: -1,
								player: prop.color
							}
				);
			}
		}
	}

	return {
		board: tree.computedState[nodeId].board,
		...boardsBefore(tree, nodeId),
		currentPlayer: getColorToPlay(tree, nodeId),
		moveHistory,
		komi,
		rules
	};
}

function boardsBefore(
	tree: GameTree,
	nodeId: number
): { previousBoard?: Board; previousPreviousBoard?: Board } {
	const parent = tree.nodes[nodeId]?.parent;
	const grandparent = typeof parent === 'number' ? tree.nodes[parent]?.parent : null;
	const previousBoard = typeof parent === 'number' ? tree.computedState[parent]?.board : undefined;
	const previousPreviousBoard =
		typeof grandparent === 'number' ? tree.computedState[grandparent]?.board : undefined;
	return {
		...(previousBoard ? { previousBoard } : {}),
		...(previousPreviousBoard ? { previousPreviousBoard } : {})
	};
}
export function toAnalysis(
	payload: Record<string, any>,
	toPlay: PlayerColor,
	backend: string | null | undefined
): KataGoAnalysis {
	// In KataGo's own ranking (`order`), not trusting the order of the list;
	// a pass stays - in the endgame it can be the best move.
	const rank = (move: any) => (typeof move.order === 'number' ? move.order : Infinity);
	const moves = [...(payload.moves || [])]
		.filter((move: any) => typeof move.x === 'number' && typeof move.y === 'number')
		.sort((a: any, b: any) => rank(a) - rank(b))
		.slice(0, TOP_MOVES)
		.map((move: any) => ({
			...(move.x < 0 || move.y < 0 ? { pass: true } : {}),
			x: move.x < 0 || move.y < 0 ? -1 : move.x,
			y: move.x < 0 || move.y < 0 ? -1 : move.y,
			winRate: move.winRate,
			scoreLead: move.scoreLead,
			visits: move.visits,
			pointsLost: move.pointsLost,
			order: move.order,
			pv: Array.isArray(move.pv) ? move.pv.map(String) : []
		}));
	return {
		winRate: payload.rootWinRate,
		scoreLead: payload.rootScoreLead,
		visits: payload.rootVisits,
		moves,
		toPlay,
		backend: backend || null,
		ownership: toOwnership(payload.ownership)
	};
}

// The worker sends a Float32Array (or an array): a plain array of numbers.
function toOwnership(value: unknown): Array<number> | null {
	if (!value || typeof (value as ArrayLike<number>).length !== 'number') return null;
	const list = Array.from(value as ArrayLike<number>, Number);
	return list.length && list.every(Number.isFinite) ? list : null;
}
// The game's next move after nodeId on the main line, if any.
export function getGameNextMove(
	tree: GameTree,
	nodeId: number
):
	| {
			x: number;
			y: number;
			color: PlayerColor;
	  }
	| null
	| undefined {
	const mainLine = getMainLine(tree);
	const index = mainLine.indexOf(nodeId);

	if (index < 0 || index + 1 >= mainLine.length) {
		return null;
	}

	const move: any = tree.nodes[mainLine[index + 1]].props.find((prop) => prop.name === 'MOVE');

	if (!move || !move.loc || move.loc === 'PASS') {
		return null;
	}

	return {
		x: move.loc.x,
		y: move.loc.y,
		color: move.color
	};
}
// "Was wäre hier besser gewesen?": how the game's move compares with
// KataGo's best one. null when the game move is KataGo's first choice.
export function compareGameMove(
	analysis: KataGoAnalysis,
	gameMove:
		| {
				x: number;
				y: number;
		  }
		| null
		| undefined
):
	| {
			best: KataGoMove;
			played: KataGoMove | null | undefined;
	  }
	| null
	| undefined {
	if (!gameMove || !analysis.moves.length) {
		return null;
	}

	const best = analysis.moves[0];

	if (best.x === gameMove.x && best.y === gameMove.y) {
		return null;
	}

	const played = analysis.moves.find((move) => move.x === gameMove.x && move.y === gameMove.y);
	return {
		best,
		played: played || null
	};
}
type Pending = {
	resolve: (arg0: any) => any;
	reject: (arg0: Error) => any;
	toPlay: PlayerColor;
	// "background": the whole-game check, not cancelled by moving around.
	kind: 'analyze' | 'batch' | 'background';
	// the worker group of a background request
	group?: string;
};
// One position of a whole game, black's view, straight from the network
// (no search): fast enough for every move of a game.
export type PositionEval = {
	nodeId: number;
	move: number;
	winRate: number;
	scoreLead: number;
};
export type GameMistake = {
	move: number;
	// move number of the mistake
	nodeId: number;
	// position after the mistake
	beforeNodeId: number;
	// position before it (where KataGo shows better)
	color: PlayerColor;
	pointsLost: number;
	winRateLost: number; // 0..1, the player's own chance to win
};
// Positions per worker request while evaluating a whole game.
export const GAME_BATCH_SIZE = 24;
// Candidates re-checked with a search, and its size.
export const VERIFY_CANDIDATES = 10;
export const VERIFY_VISITS = 60;
// Finde den Profizug: from this move on (the opening has many equal moves),
// at most this many tasks per game.
const PRO_TASK_START = 10;
const PRO_TASK_LIMIT = 12;
// Worker groups of the training (Züge finden): the task search, the rating
// of your move.
export const SEARCH_GROUP = 'training-search';
export const RATING_GROUP = 'training-rating';
const VERIFY_ATTEMPTS = 3;
// KataGo leaves the graphics memory when nobody needs it (user, 14.12.2026:
// b18 kept 1.1 GB through his own KGS games). The worker ends this long after
// the last answer: soon when no analysis is open (a run over many games fetches
// the next one meanwhile), later while one is on the screen - you may think
// about a position, and loading the net again takes a moment.
export const IDLE_RELEASE_MS = 10_000;
export const OPEN_RELEASE_MS = 120_000;
// The same position, the same key: board, side to move, komi and the moves
// that led there (ko). The worker reuses its search tree only for it.
function positionKey(position: Position): string {
	// The rules too: the same stones under other rules are another question
	// (Codex review, 05.12.2026).
	return JSON.stringify([
		position.board,
		position.currentPlayer,
		position.komi,
		position.rules,
		position.moveHistory
	]);
}

// The key of the position at nodeId - equal for the same stones, side to
// move, komi and history, whatever tree or node id it comes from.
export function positionKeyOf(tree: GameTree, nodeId: number): string {
	return positionKey(getKataGoPosition(tree, nodeId));
}

// One worker per page, created on first use (nothing loads before the
// viewer switches the analysis on) and ended when it is no longer needed.
export class KataGoEngine {
	_worker: Worker | null | undefined = null;
	_nextId: number = 1;
	_pending: Record<number, Pending> = {};
	_modelUrl: string = DEFAULT_MODEL_URL;
	backend: string | null | undefined = null;

	// Counts every change of the net: small → B → small has the same address
	// again, but answers from between belong to B (Codex follow-up, 05.12.2026).
	_modelEpoch: number = 0;

	setModelUrl(url: string) {
		this._modelUrl = url;
		this._modelEpoch++;
	}

	getModelUrl(): string {
		return this._modelUrl;
	}

	getEndCount(): number {
		return this._ended;
	}

	getModelEpoch(): number {
		return this._modelEpoch;
	}

	// Your own KGS game runs: KataGo answers nothing, wherever it is asked, and
	// leaves the graphics memory (Sol's review, 29.12.2026: Nachspielen still
	// searched). Set by the layout; what was being computed ends as canceled.
	_locked: boolean = false;

	setLocked(locked: boolean) {
		if (locked === this._locked) return;
		this._locked = locked;
		if (!locked) return;
		this._failAll(new Error('canceled'));
		if (this._worker) this._endWorker();
	}

	_openCount: number = 0;
	// How often KataGo was ended: its search trees are gone then.
	_ended: number = 0;
	_releaseTimer: ReturnType<typeof setTimeout> | null = null;

	// An analysis is on the screen; the returned function closes it again.
	open(): () => void {
		let closed = false;
		this._openCount++;
		this._planRelease();
		return () => {
			if (closed) return;
			closed = true;
			this._openCount--;
			this._planRelease();
		};
	}

	// Called whenever something was asked, answered, canceled or closed: the
	// wait starts again.
	_planRelease() {
		if (this._releaseTimer) clearTimeout(this._releaseTimer);
		this._releaseTimer = null;
		if (!this._worker) return;
		this._releaseTimer = setTimeout(
			() => {
				this._releaseTimer = null;
				// Still computing: its answer plans the release again.
				if (!Object.keys(this._pending).length) this._endWorker();
			},
			this._openCount ? OPEN_RELEASE_MS : IDLE_RELEASE_MS
		);
	}

	// Ending the worker gives its graphics memory back; the next request
	// starts a new one.
	_endWorker() {
		this._ended++;
		this._worker?.terminate();
		this._worker = null;
	}

	_getWorker(): Worker {
		if (!this._worker) {
			const worker = new Worker(KATAGO_BASE_URL + 'katago-worker.js');
			worker.onmessage = this._onMessage;

			worker.onerror = (e: Record<string, any>) => {
				if (this._worker !== worker) return;
				// It may have failed before it could listen: the next request needs
				// a new one, this one would never answer (Codex review, 14.12.2026).
				this._endWorker();
				this._failAll(new Error(e.message || t('replay.katago.startFailed')));
			};

			this._worker = worker;
		}

		this._planRelease();
		return this._worker;
	}

	_failAll(err: Error) {
		for (const id of Object.keys(this._pending)) {
			this._pending[Number(id)].reject(err);
		}

		this._pending = {};
		this._planRelease();
	}

	_onMessage = (ev: Record<string, any>) => {
		const msg = ev.data || {};

		if (msg.type !== 'katago:analyze_result' && msg.type !== 'katago:eval_batch_result') {
			return; // progress updates and backend notices are not shown
		}

		const pending = this._pending[msg.id];

		if (!pending) {
			return;
		}

		delete this._pending[msg.id];
		this._planRelease();

		if (msg.backend) {
			this.backend = msg.backend;
		}

		if (pending.kind === 'batch' && msg.ok && Array.isArray(msg.evals)) {
			pending.resolve(msg.evals);
		} else if (pending.kind !== 'batch' && msg.ok && msg.analysis) {
			pending.resolve(toAnalysis(msg.analysis, pending.toPlay, msg.backend));
		} else {
			pending.reject(
				new Error(msg.canceled ? 'canceled' : msg.error || t('replay.katago.analysisFailed'))
			);
		}
	};

	// Analyses one position; a newer request cancels the older one.
	analyze(
		tree: GameTree,
		nodeId: number,
		visits: number = DEFAULT_VISITS,
		background: boolean = false,
		options: AnalyzeOptions = {}
	): Promise<KataGoAnalysis> {
		if (this._locked) return Promise.reject(new Error(t('replay.training.ownGame')));
		const worker = this._getWorker();

		const position = getKataGoPosition(tree, nodeId);

		if (!background) {
			this.cancel();
		}

		const id = this._nextId++;
		const group = background ? (options.group ?? 'background') : 'interactive';
		return new Promise((resolve, reject) => {
			this._pending[id] = {
				resolve,
				reject,
				toPlay: position.currentPlayer,
				kind: background ? 'background' : 'analyze',
				group
			};
			worker.postMessage({
				type: 'katago:analyze',
				id,
				analysisGroup: group,
				modelUrl: new URL(this._modelUrl, window.location.href).href,
				backend: 'webgpu',
				board: position.board,
				previousBoard: position.previousBoard,
				previousPreviousBoard: position.previousPreviousBoard,
				currentPlayer: position.currentPlayer,
				moveHistory: position.moveHistory,
				komi: position.komi,
				rules: position.rules,
				topK: TOP_MOVES,
				visits,
				maxTimeMs: MAX_ANALYSIS_MS,
				// Only these first moves (a move the user wants rated) …
				...(options.onlyMoves?.length
					? {
							allowMoves: [
								{
									player: position.currentPlayer,
									moves: options.onlyMoves.map(({ x, y }) => ({ x, y })),
									untilDepth: 1
								}
							]
						}
					: {}),
				// … or only inside this part of the board (a local fight).
				// A plain copy: a region from Svelte state is a proxy, which
				// postMessage cannot clone (user video, 07.12.2026).
				...(options.region
					? {
							regionOfInterest: {
								xMin: options.region.xMin,
								xMax: options.region.xMax,
								yMin: options.region.yMin,
								yMax: options.region.yMax
							}
						}
					: {}),
				// The worker goes on with its tree when the same position comes again.
				...(options.reuse ? { reuseTree: true, positionId: positionKey(position) } : {})
			});
		});
	}

	// One move rated by KataGo, also one it did not suggest ("Zug bewerten",
	// the game's move): the search may only start with it. In the background
	// group, so the analysis shown keeps running.
	async evaluateMove(
		tree: GameTree,
		nodeId: number,
		point: { x: number; y: number },
		visits: number = DEFAULT_VISITS,
		group?: string
	): Promise<KataGoMove | null> {
		const analysis = await this.analyze(tree, nodeId, visits, true, {
			onlyMoves: [point],
			group
		});
		return analysis.moves.find((move) => move.x === point.x && move.y === point.y) ?? null;
	}

	_evalBatch(
		positions: Array<Record<string, any>>,
		rules: string,
		group?: string
	): Promise<Array<Record<string, any>>> {
		if (this._locked) return Promise.reject(new Error(t('replay.training.ownGame')));
		const worker = this._getWorker();

		const id = this._nextId++;
		return new Promise((resolve, reject) => {
			this._pending[id] = {
				resolve,
				reject,
				toPlay: 'black',
				kind: 'batch',
				group
			};
			worker.postMessage({
				type: 'katago:eval_batch',
				id,
				modelUrl: new URL(this._modelUrl, window.location.href).href,
				backend: 'webgpu',
				positions,
				rules
			});
		});
	}

	// Every position of the game's main line, in batches; onProgress gets
	// the number of positions done. shouldStop() ends it early (null result).
	async evaluateGame(
		tree: GameTree,
		onProgress: (done: number, total: number) => any,
		shouldStop: () => boolean,
		// Named, cancelGroup ends it at once, without waiting for the batch.
		group?: string
	): Promise<Array<PositionEval> | null | undefined> {
		const mainLine = getMainLine(tree);
		const results: Array<PositionEval> = [];

		for (let start = 0; start < mainLine.length; start += GAME_BATCH_SIZE) {
			if (shouldStop()) {
				return null;
			}

			const nodeIds = mainLine.slice(start, start + GAME_BATCH_SIZE);
			const positions = nodeIds.map((nodeId) => {
				const position = getKataGoPosition(tree, nodeId);
				return {
					board: position.board,
					previousBoard: position.previousBoard,
					previousPreviousBoard: position.previousPreviousBoard,
					currentPlayer: position.currentPlayer,
					moveHistory: position.moveHistory,
					komi: position.komi
				};
			});
			const rules = getKataGoPosition(tree, tree.rootNode).rules;
			let evals: Array<Record<string, any>>;
			try {
				evals = await this._evalBatch(positions, rules, group);
			} catch (err) {
				if (shouldStop()) return null;
				throw err;
			}
			nodeIds.forEach((nodeId, index) => {
				const value = evals[index] || {};
				results.push({
					nodeId,
					move: start + index,
					winRate: Number(value.rootWinRate),
					scoreLead: Number(value.rootScoreLead)
				});
			});
			onProgress(results.length, mainLine.length);
		}

		return results;
	}

	// Re-checks the candidates of findMistakes with a real search: the
	// network alone swings in ko fights. The loss is what the played move
	// gives up against KataGo's best move in the position before it.
	// "Züge finden", key moves: goes through the game's line with a search in
	// the background and reports every position with one clearly best move -
	// the game's, KataGo's or either (model/training.ts keyMoveTask). Tasks
	// come one by one (onTask), so practice can start while it still searches.
	async findStrongMoves(
		tree: GameTree,
		options: {
			onTask: (task: TrainTask) => unknown;
			onProgress: (done: number, total: number) => unknown;
			shouldStop: () => boolean;
			visits?: number;
			startMove?: number;
			limit?: number;
			// only this part of the game (Eröffnung / Mittelspiel / Endspiel)
			phase?: GamePhase | null;
			// whose moves, and what counts (the game's move, KataGo's, either)
			side?: TrainSide;
			target?: TrainTarget;
			// move numbers that are tasks already (prepared ones)
			skip?: Array<number>;
		}
	): Promise<number | null> {
		const { onTask, onProgress, shouldStop } = options;
		const visits = options.visits ?? VERIFY_VISITS;
		const limit = options.limit ?? PRO_TASK_LIMIT;
		const mainLine = getMainLine(tree);
		const shown = {
			...tree,
			computedState: computeGameNodeStates(tree, tree.rootNode)
		};
		const first = Math.min(options.startMove ?? PRO_TASK_START, Math.max(0, mainLine.length - 2));
		const size = shown.computedState[tree.rootNode]?.board.length ?? 19;
		// The positions to look at: before move index + 1, in the chosen phase.
		const indexes: Array<number> = [];
		const side = options.side ?? 'both';
		for (let index = first; index + 1 < mainLine.length; index++) {
			if (options.phase && gamePhase(index + 1, size) !== options.phase) continue;
			if (options.skip?.includes(index + 1)) continue;
			// Only the chosen side's moves (before the search and its limit).
			const next = getGameNextMove(shown, mainLine[index]);
			if (next && !guessesSide(side, next.color)) continue;
			indexes.push(index);
		}
		const total = indexes.length;
		let found = 0;
		for (const [step, index] of indexes.entries()) {
			if (shouldStop()) return null;
			onProgress(step, total);
			const nodeId = mainLine[index];
			const move = getGameNextMove(shown, nodeId);
			if (!move) continue;
			let analysis: KataGoAnalysis | null = null;
			for (let attempt = 0; attempt < VERIFY_ATTEMPTS && !analysis; attempt++) {
				try {
					analysis = await this.analyze(shown, nodeId, visits, true, { group: SEARCH_GROUP });
				} catch (err) {
					if (shouldStop()) return null;
					if (errorMessage(err) !== 'canceled') throw err;
				}
			}
			if (shouldStop()) return null;
			if (!analysis) continue;
			const task = keyMoveTask(
				analysis,
				nodeId,
				index + 1,
				move.color,
				{ x: move.x, y: move.y },
				options.target ?? 'game'
			);
			if (task) {
				onTask(task);
				found++;
				if (found >= limit) break;
			}
		}
		onProgress(total, total);
		return found;
	}

	async verifyMistakes(
		tree: GameTree,
		candidates: Array<GameMistake>,
		onProgress: (done: number, total: number) => any,
		shouldStop: () => boolean,
		visits: number = VERIFY_VISITS,
		// In one worker group the newer request cancels the older: the training
		// over many games must not collide with the game open on the board.
		group?: string
	): Promise<Array<GameMistake> | null | undefined> {
		const verified = [];

		for (let i = 0; i < candidates.length; i++) {
			if (shouldStop()) {
				return null;
			}

			const candidate = candidates[i];

			// A search for the shown position (moving through the game) can
			// cancel this background search: try again, up to three times. A
			// candidate that never got its search is left out - and not counted
			// as checked (Codex review, 05.12.2026).
			for (let attempt = 0; attempt < VERIFY_ATTEMPTS; attempt++) {
				if (shouldStop()) {
					return null;
				}
				try {
					const before = await this.analyze(tree, candidate.beforeNodeId, visits, true, { group });
					const played = getGameNextMove(tree, candidate.beforeNodeId);
					const best = before.moves[0];
					const listed =
						played && before.moves.find((move) => move.x === played.x && move.y === played.y);
					let pointsLost;

					if (!best || (played && best.x === played.x && best.y === played.y)) {
						pointsLost = 0;
					} else if (listed) {
						pointsLost = Math.max(0, listed.pointsLost - best.pointsLost);
					} else {
						const after = await this.analyze(tree, candidate.nodeId, visits, true, { group });
						const change = after.scoreLead - best.scoreLead; // black's view

						pointsLost = Math.max(0, candidate.color === 'black' ? -change : change);
					}

					// Stopped while this search ran: its answer is not used.
					if (shouldStop()) return null;
					verified.push({ ...candidate, pointsLost });
					break;
				} catch (err) {
					if (shouldStop()) return null;
					if (errorMessage(err) !== 'canceled') {
						throw err;
					}
				}
			}

			onProgress(i + 1, candidates.length);
		}

		return verified;
	}

	// Ends the background requests of the groups starting with this name (the
	// training stops: your own game began).
	cancelGroup(prefix: string) {
		const worker = this._worker;
		let batch = false;
		for (const id of Object.keys(this._pending)) {
			const pending = this._pending[Number(id)];
			if (pending.kind === 'analyze' || !pending.group?.startsWith(prefix)) continue;
			if (pending.kind === 'batch') batch = true;
			if (pending.kind === 'background') {
				worker?.postMessage({
					type: 'katago:cancel',
					id: Number(id),
					analysisGroup: pending.group
				});
			}
			pending.reject(new Error('canceled'));
			delete this._pending[Number(id)];
		}
		// The worker cannot break off a batch and answers one after the other:
		// the next run would wait behind it, and the graphics card would go on
		// computing while your own game begins. Nothing else asked of it: end it,
		// the next request starts a new one.
		if (batch && !Object.keys(this._pending).length) this._endWorker();
		this._planRelease();
	}

	cancel() {
		const worker = this._worker;

		for (const id of Object.keys(this._pending)) {
			if (this._pending[Number(id)].kind !== 'analyze') {
				continue; // a running game evaluation finishes its batch
			}

			if (worker) {
				worker.postMessage({
					type: 'katago:cancel',
					id: Number(id),
					analysisGroup: 'interactive'
				});
			}

			this._pending[Number(id)].reject(new Error('canceled'));

			delete this._pending[Number(id)];
		}

		this._planRelease();
	}
}
let sharedEngine: KataGoEngine | null | undefined = null;
export function getKataGoEngine(): KataGoEngine {
	if (!sharedEngine) {
		sharedEngine = new KataGoEngine();
	}

	return sharedEngine;
}
// The moves that hurt their player most: ranked by the win chance they
// gave away (a big point loss in a decided game hardly matters), counted
// only from minPoints on. Black's view in the evals, so a black move loses
// what black's values drop, a white move what they rise.
export function findMistakes(
	evals: Array<PositionEval>,
	tree: GameTree,
	limit: number = 5,
	minPoints: number = 2
): Array<GameMistake> {
	const mistakes = [];

	for (let i = 1; i < evals.length; i++) {
		const before = evals[i - 1];
		const after = evals[i];

		if (
			!isFinite(before.scoreLead) ||
			!isFinite(after.scoreLead) ||
			!isFinite(before.winRate) ||
			!isFinite(after.winRate)
		) {
			continue;
		}

		const move: any = tree.nodes[after.nodeId].props.find((prop) => prop.name === 'MOVE');

		if (!move || (move.color !== 'black' && move.color !== 'white')) {
			continue;
		}

		const sign = move.color === 'black' ? -1 : 1;
		const pointsLost = sign * (after.scoreLead - before.scoreLead);
		const winRateLost = sign * (after.winRate - before.winRate);

		if (pointsLost >= minPoints) {
			mistakes.push({
				move: after.move,
				nodeId: after.nodeId,
				beforeNodeId: before.nodeId,
				color: move.color,
				pointsLost,
				winRateLost: Math.max(0, winRateLost)
			});
		}
	}

	return mistakes
		.sort((a, b) => b.winRateLost - a.winRateLost || b.pointsLost - a.pointsLost)
		.slice(0, limit);
}
