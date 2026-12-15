// "Züge finden" (user, 05.12.2026): one training tool for a finished game.
// Guess every move of the game or only its key moves, for one side or both,
// in the whole game or one phase; a hit is the game's move, KataGo's best, or
// either. Every answer is rated by KataGo: how far behind its best move, how
// much win chance it gives away, and whether it beat the game's move.
import type { KataGoAnalysis, KataGoMove } from './KataGoEngine.ts';
import { pointsBehind } from './kataGoLabels.ts';
import { gamePhase, type GamePhase } from './myGames.ts';
import type { PlayerColor, Point } from './types.ts';

export type TrainSource = 'every' | 'key';
export type TrainTarget = 'game' | 'kataGo' | 'either';
export type TrainSide = PlayerColor | 'both';

// Within this many points of KataGo's best a move counts as KataGo's. One
// point: two quick searches differ by as much (user's video, 15.12.2026: 0.7
// points behind was a red miss). Rounded as shown, so "1,0" is a hit.
export const KATAGO_HIT = 1;
const nearBest = (rating: MoveRating) =>
	Math.round(Math.abs(rating.behindBest) * 10) / 10 <= KATAGO_HIT || rating.behindBest < 0;
// The next best move must be this many points worse for a key move.
export const KEY_GAP = 3;
// The game move may be this far behind KataGo's best and still be "best".
const NEAR_BEST = 0.5;

const at = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

export function guessesSide(side: TrainSide, color: PlayerColor): boolean {
	return side === 'both' || side === color;
}

// The moves of one phase, by the number of the move to guess (1 = first move).
// null: the game has none (a short game has no endgame).
export function phaseMoves(
	moves: number,
	size: number,
	phase: GamePhase | null
): { first: number; last: number } | null {
	let first = 0;
	let last = 0;
	for (let move = 1; move <= moves; move++) {
		if (phase && gamePhase(move, size) !== phase) continue;
		if (!first) first = move;
		last = move;
	}
	return first ? { first, last } : null;
}

// KataGo on a move: the mover's view.
export type MoveRating = {
	point: Point;
	best: Point;
	// points behind KataGo's best move (0 for the best)
	behindBest: number;
	// win chance of the move and of KataGo's best, 0..1, for the mover
	winRate: number;
	bestWinRate: number;
	// against the game's move: > 0 better, < 0 worse (null: no game move)
	vsGame: number | null;
	// the moves KataGo rated (their lines for "Folge zeigen")
	moves: { own: KataGoMove; game: KataGoMove | null; best: KataGoMove };
};

export function rateMove(
	best: KataGoMove,
	game: KataGoMove | null,
	rated: KataGoMove,
	color: PlayerColor
): MoveRating {
	const mover = (winRate: number) => (color === 'black' ? winRate : 1 - winRate);
	const sign = color === 'black' ? 1 : -1;
	// Two searches can disagree a little: never better than KataGo's best.
	const bestWinRate = mover(best.winRate);
	return {
		point: { x: rated.x, y: rated.y },
		best: { x: best.x, y: best.y },
		behindBest: pointsBehind(best, rated, color),
		winRate: Math.min(mover(rated.winRate), bestWinRate),
		bestWinRate,
		vsGame: game ? sign * (rated.scoreLead - game.scoreLead) : null,
		moves: { own: rated, game, best }
	};
}

// A move tried after the answer (user, 13.12.2026: "so viele Züge durchtesten
// wie möglich"): rated like the answer, never counted - only the first move
// counts for the score and the repetition.
export type TrainTry = {
	point: Point;
	rating: MoveRating | null;
	status: 'pending' | 'done' | 'failed';
	// looked better than KataGo's best, so both were searched again deeper
	checked?: boolean;
	// tried after "Lösung zeigen": placing the solution is not finding it
	afterReveal?: boolean;
};

// A move this close to KataGo's best (or better) found the solution.
export function findsSolution(rating: MoveRating | null): boolean {
	return !!rating && nearBest(rating);
}

// Not found, but clearly better than the game's move (the mistake).
export function beatsGame(rating: MoveRating | null): boolean {
	return !!rating && !nearBest(rating) && rating.vsGame !== null && rating.vsGame >= KATAGO_HIT;
}

// The area around KataGo's best move, as a first hint: 7 x 7 points, inside
// the board.
export function hintRegion(
	best: Point,
	size: number
): { xMin: number; xMax: number; yMin: number; yMax: number } {
	const span = Math.min(7, size);
	const from = (value: number) => Math.max(0, Math.min(size - span, value - Math.floor(span / 2)));
	const x = from(best.x);
	const y = from(best.y);
	return { xMin: x, xMax: x + span - 1, yMin: y, yMax: y + span - 1 };
}

export type TrainAnswer = {
	// the move to guess and the position before it
	move: number;
	nodeId: number;
	color: PlayerColor;
	// null: skipped
	guess: Point | null;
	// null: the game passed
	gamePoint: Point | null;
	rating: MoveRating | null;
	ratingStatus: 'pending' | 'done' | 'failed' | 'none';
};

// Was it a hit? null: not decided yet (KataGo still rating).
export function answerHit(answer: TrainAnswer, target: TrainTarget): boolean | null {
	if (!answer.guess) return false;
	const gameHit = !!answer.gamePoint && at(answer.guess, answer.gamePoint);
	if (target === 'game') return gameHit;
	if (target === 'either' && gameHit) return true;
	// Not rated (yet, or KataGo could not): neither a hit nor a miss - the
	// same rule everywhere (Codex review, 13.12.2026).
	if (answer.ratingStatus !== 'done' || !answer.rating) return null;
	return nearBest(answer.rating);
}

export function trainSummary(
	answers: Array<TrainAnswer>,
	target: TrainTarget
): { hits: number; decided: number; open: number; skipped: number; percent: number } {
	let hits = 0;
	let decided = 0;
	let open = 0;
	let skipped = 0;
	for (const answer of answers) {
		if (!answer.guess) skipped++;
		const hit = answerHit(answer, target);
		if (hit === null) open++;
		else {
			decided++;
			if (hit) hits++;
		}
	}
	return {
		hits,
		decided,
		open,
		skipped,
		percent: decided ? Math.round((hits / decided) * 100) : 0
	};
}

// A key move: one move clearly best. For the target "game" the game's move
// must be it (KataGo agrees); for "kataGo" KataGo's best, whatever the game
// played (so the game's mistakes become tasks too); "either": one of both.
// A pass ranked first leaves the position out (Codex, 05.12.2026).
export type TrainTask = {
	nodeId: number;
	move: number;
	color: PlayerColor;
	gamePoint: Point | null;
	best: Point;
	// how much worse the next best move is
	gap: number;
	moves: Array<KataGoMove>;
};

export function keyMoveTask(
	analysis: KataGoAnalysis,
	nodeId: number,
	move: number,
	color: PlayerColor,
	gamePoint: Point | null,
	target: TrainTarget,
	minGap: number = KEY_GAP
): TrainTask | null {
	if (!analysis.moves.length || analysis.moves[0].pass) return null;
	const moves = analysis.moves.filter((m) => !m.pass);
	const best = moves[0];
	const gap = (top: KataGoMove) => {
		const others = moves.filter((m) => !at(m, top));
		return others.length ? Math.min(...others.map((other) => pointsBehind(top, other, color))) : 0;
	};
	const game = gamePoint ? moves.find((m) => at(m, gamePoint)) : undefined;
	const gameGap = game && pointsBehind(best, game, color) <= NEAR_BEST ? gap(game) : 0;
	const bestGap = gap(best);
	const useGame = target !== 'kataGo' && gameGap >= minGap;
	const useKataGo = target !== 'game' && bestGap >= minGap;
	if (!useGame && !useKataGo) return null;
	return {
		nodeId,
		move,
		color,
		gamePoint,
		best: { x: best.x, y: best.y },
		gap: useGame ? gameGap : bestGap,
		moves: analysis.moves
	};
}

// Prepared key moves in a new order each time (user, 06.12.2026: closing
// and opening again always started with the same task): the ones not yet
// answered first, each group shuffled. Answered (or skipped) tasks are
// remembered per game; once all were done, all count as new again.
const DONE_KEY = 'gotv.trainingDone';
const DONE_GAMES = 30;

export function orderPrepared<T extends { move: number }>(
	tasks: Array<T>,
	done: Array<number>,
	random: () => number = Math.random
): Array<T> {
	const shuffle = (list: Array<T>) => {
		const out = [...list];
		for (let i = out.length - 1; i > 0; i--) {
			const j = Math.floor(random() * (i + 1));
			[out[i], out[j]] = [out[j], out[i]];
		}
		return out;
	};
	const fresh = tasks.filter((task) => !done.includes(task.move));
	const seen = tasks.filter((task) => done.includes(task.move));
	return [...shuffle(fresh), ...shuffle(seen)];
}

type DoneStore = Record<string, { moves: Array<number>; at: number }>;

function readDone(): DoneStore {
	try {
		const raw: unknown = JSON.parse(localStorage.getItem(DONE_KEY) || '{}');
		return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as DoneStore) : {};
	} catch {
		return {};
	}
}

export function loadDoneMoves(game: string): Array<number> {
	const moves = readDone()[game]?.moves;
	return Array.isArray(moves) ? moves.filter((move) => Number.isInteger(move)) : [];
}

// `all`: the moves of every prepared task - when each is done, start afresh.
export function markMoveDone(game: string, move: number, all: Array<number> = []) {
	const store = readDone();
	const moves = [...new Set([...(store[game]?.moves ?? []), move])];
	const complete = all.length > 0 && all.every((item) => moves.includes(item));
	const next: DoneStore = { ...store, [game]: { moves: complete ? [] : moves, at: Date.now() } };
	const kept = Object.entries(next)
		.sort((a, b) => b[1].at - a[1].at)
		.slice(0, DONE_GAMES);
	try {
		localStorage.setItem(DONE_KEY, JSON.stringify(Object.fromEntries(kept)));
	} catch {
		// not remembered without storage
	}
}
