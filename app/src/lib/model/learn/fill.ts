// Counting at a real board (4-3a, 4-5a, the final test): the dead stones come
// off and join the other side's prisoners, black's prisoners go into white's
// territory and white's into black's, then the free points are counted. That
// gives the same lead as territory plus prisoners (4-5).
//
// The territory is fixed once, after the dead stones are gone: a stone laid
// into an area would make it nobody's for areasOf (Codex, 18.12.2026).
import type { Reason } from './judge.ts';
import { fromRows, hasPoint, other } from './position.ts';
import type { FillTask } from './tasks.ts';
import { territory, withoutDead } from './territory.ts';
import type { BoardState, PlayerColor, Point } from '../types.ts';

export type FillState = {
	board: BoardState;
	fields: { black: Array<Point>; white: Array<Point> };
	prisoners: { black: number; white: number };
	// the dead stones still on the board
	dead: Array<Point>;
	// prisoners of each side laid into the other territory
	placed: { black: number; white: number };
	// questions follow the filling (else it ends there)
	asks: boolean;
	phase: 'dead' | 'fill' | 'count' | 'done';
};

export function startFill(task: FillTask): FillState {
	const { board } = fromRows(task.rows);
	const dead = [...(task.dead ?? [])];
	const cleared = withoutDead(board, dead);
	const state: FillState = {
		board,
		fields: { black: territory(cleared, 'black'), white: territory(cleared, 'white') },
		prisoners: { ...task.prisoners },
		dead,
		placed: { black: 0, white: 0 },
		asks: !!task.questions?.length,
		phase: 'fill'
	};
	return { ...state, phase: nextPhase(state) };
}

// Black's prisoners first, then white's; null when all are in.
export function toPlace(state: FillState): PlayerColor | null {
	if (state.phase !== 'fill') return null;
	if (state.placed.black < state.prisoners.black) return 'black';
	if (state.placed.white < state.prisoners.white) return 'white';
	return null;
}

export function tapDead(state: FillState, p: Point): { state: FillState; reason: Reason } {
	const stone = state.board[p.y][p.x];
	if (state.phase === 'dead' && !stone) return { state, reason: { key: 'learn.fill.noStone' } };
	if (state.phase !== 'dead' || !stone || !hasPoint(state.dead, p))
		return { state, reason: { key: 'learn.fill.notDead' } };
	const board = state.board.map((row, y) =>
		row.map((c, x) => (x === p.x && y === p.y ? undefined : c))
	);
	const taker = other(stone);
	const next: FillState = {
		...state,
		board,
		dead: state.dead.filter((q) => q.x !== p.x || q.y !== p.y),
		prisoners: { ...state.prisoners, [taker]: state.prisoners[taker] + 1 }
	};
	return { state: { ...next, phase: nextPhase(next) }, reason: { key: 'learn.fill.dead' } };
}

export function placePrisoner(state: FillState, p: Point): { state: FillState; reason: Reason } {
	const side = toPlace(state);
	if (!side) return { state, reason: { key: 'learn.fill.taken' } };
	if (state.board[p.y][p.x]) return { state, reason: { key: 'learn.fill.taken' } };
	// black's prisoners are white stones, into white's territory
	const into = other(side);
	if (!hasPoint(state.fields[into], p)) return { state, reason: { key: 'learn.fill.notTheirs' } };
	const board = state.board.map((row, y) => row.map((c, x) => (x === p.x && y === p.y ? into : c)));
	const placed = { ...state.placed, [side]: state.placed[side] + 1 };
	const next: FillState = { ...state, board, placed };
	return { state: { ...next, phase: nextPhase(next) }, reason: { key: 'learn.fill.placed' } };
}

// The free points left in each territory.
export function fillCount(state: FillState): { black: number; white: number } {
	const free = (points: ReadonlyArray<Point>) =>
		points.filter((p) => !state.board[p.y][p.x]).length;
	return { black: free(state.fields.black), white: free(state.fields.white) };
}

// Black's lead counted like 4-5: territory (dead stones off) plus prisoners,
// the dead stones being prisoners too, minus komi.
export function leadByPrisoners(task: FillTask): number {
	const state = startFill(task);
	const deadOf = (color: PlayerColor) =>
		state.dead.filter((p) => state.board[p.y][p.x] === color).length;
	const black = state.fields.black.length + task.prisoners.black + deadOf('white');
	const white = state.fields.white.length + task.prisoners.white + deadOf('black');
	return black - white - (task.komi ?? 0);
}

function nextPhase(state: FillState): FillState['phase'] {
	if (state.dead.length) return 'dead';
	if (toPlace({ ...state, phase: 'fill' })) return 'fill';
	return state.asks ? 'count' : 'done';
}
