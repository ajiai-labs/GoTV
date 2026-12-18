// Territory on a finished board, counted exactly: an empty area that touches
// stones of one colour only is that colour's. Dead stones are named by the
// task, never guessed. Japanese counting (as on KGS): territory and prisoners.
import type { BoardState, PlayerColor, Point } from '../types.ts';
import { hasPoint, neighbours, type Position } from './position.ts';

export type Area = { points: Array<Point>; owner: PlayerColor | null };

export function areasOf(board: BoardState): Array<Area> {
	const size = board.length;
	const seen = new Set<number>();
	const areas: Array<Area> = [];
	for (let i = 0; i < size * size; i++) {
		const start = { x: i % size, y: Math.floor(i / size) };
		if (seen.has(i) || board[start.y][start.x]) continue;
		seen.add(i);
		const points: Array<Point> = [];
		const colors = new Set<PlayerColor>();
		const open = [start];
		for (let p = open.pop(); p; p = open.pop()) {
			points.push(p);
			for (const q of neighbours(p, size)) {
				const color = board[q.y][q.x];
				if (color) colors.add(color);
				else if (!seen.has(q.y * size + q.x)) {
					seen.add(q.y * size + q.x);
					open.push(q);
				}
			}
		}
		areas.push({ points, owner: colors.size === 1 ? [...colors][0] : null });
	}
	return areas;
}

// The board after the dead stones are taken off at the end (a new board; the
// stones go to the prisoners of the other side). Counting and "is it over"
// run on it - an area with a dead stone in it is nobody's otherwise.
export function withoutDead(board: BoardState, dead: ReadonlyArray<Point>): BoardState {
	return board.map((row, y) => row.map((c, x) => (hasPoint(dead, { x, y }) ? undefined : c)));
}

export function territory(board: BoardState, color: PlayerColor): Array<Point> {
	return areasOf(board).flatMap((area) => (area.owner === color ? area.points : []));
}

// Both sides' borders are shut: no empty area of any size between them. A
// single point touching both (nobody's) may be left over.
export function isSettled(board: BoardState): boolean {
	return areasOf(board).every((area) => area.owner || area.points.length === 1);
}

export function areaAt(board: BoardState, p: Point): Area | null {
	return areasOf(board).find((area) => hasPoint(area.points, p)) ?? null;
}

// Points of both sides: territory, and the stones each has taken.
export function score(
	position: Position,
	prisoners: { black: number; white: number }
): { black: number; white: number } {
	return {
		black: territory(position.board, 'black').length + prisoners.black,
		white: territory(position.board, 'white').length + prisoners.white
	};
}
