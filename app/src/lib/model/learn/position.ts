// "Go lernen" (docs/plan-go-lernen.md): small positions as plain data - the
// stones and, after a ko capture, the point that may not be retaken at once.
// Groups count each liberty once (getStoneGroup in game/board.ts counts a
// shared one per touching stone, which is enough for "none left").
import type { BoardState, PlayerColor, Point } from '../types.ts';

export type Position = { board: BoardState; ko: Point | null };
export type Group = { color: PlayerColor; stones: Array<Point>; liberties: Array<Point> };
export type PlayResult =
	| { ok: true; position: Position; captured: Array<Point> }
	| { ok: false; error: 'taken' | 'suicide' | 'ko' };

export const samePoint = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
export const hasPoint = (list: ReadonlyArray<Point>, p: Point) => list.some((q) => samePoint(p, q));
export const other = (color: PlayerColor): PlayerColor => (color === 'black' ? 'white' : 'black');

// Rows from the top: X black, O white, anything else empty.
export function fromRows(rows: ReadonlyArray<string>): Position {
	return {
		board: rows.map((row) =>
			[...row].map((c) => (c === 'X' ? 'black' : c === 'O' ? 'white' : undefined))
		),
		ko: null
	};
}

export function toRows({ board }: Position): Array<string> {
	return board.map((row) =>
		row.map((c) => (c === 'black' ? 'X' : c === 'white' ? 'O' : '.')).join('')
	);
}

export function neighbours({ x, y }: Point, size: number): Array<Point> {
	return [
		{ x, y: y - 1 },
		{ x: x + 1, y },
		{ x, y: y + 1 },
		{ x: x - 1, y }
	].filter((p) => p.x >= 0 && p.y >= 0 && p.x < size && p.y < size);
}

export function groupAt(board: BoardState, start: Point): Group | null {
	const color = board[start.y]?.[start.x];
	if (!color) return null;
	const size = board.length;
	const seen = new Set<number>([start.y * size + start.x]);
	const stones: Array<Point> = [];
	const liberties: Array<Point> = [];
	const open = [start];
	for (let stone = open.pop(); stone; stone = open.pop()) {
		stones.push(stone);
		for (const p of neighbours(stone, size)) {
			const id = p.y * size + p.x;
			if (seen.has(id)) continue;
			const at = board[p.y][p.x];
			if (at && at !== color) continue;
			seen.add(id);
			if (at) open.push(p);
			else liberties.push(p);
		}
	}
	return { color, stones, liberties };
}

export function play(position: Position, p: Point, color: PlayerColor): PlayResult {
	if (position.board[p.y]?.[p.x]) return { ok: false, error: 'taken' };
	if (position.ko && samePoint(position.ko, p)) return { ok: false, error: 'ko' };
	const size = position.board.length;
	const put = (board: BoardState, points: Array<Point>, value: PlayerColor | undefined) =>
		board.map((row, y) => row.map((c, x) => (hasPoint(points, { x, y }) ? value : c)));
	const placed = put(position.board, [p], color);
	const captured: Array<Point> = [];
	for (const q of neighbours(p, size)) {
		if (hasPoint(captured, q) || placed[q.y][q.x] !== other(color)) continue;
		const group = groupAt(placed, q);
		if (group && !group.liberties.length) captured.push(...group.stones);
	}
	const board = captured.length ? put(placed, captured, undefined) : placed;
	const own = groupAt(board, p);
	if (!own?.liberties.length) return { ok: false, error: 'suicide' };
	// One stone took one stone and stands alone with that one liberty: ko.
	const ko =
		captured.length === 1 && own.stones.length === 1 && own.liberties.length === 1
			? captured[0]
			: null;
	return { ok: true, position: { board, ko }, captured };
}
