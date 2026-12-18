// The last moves of a game: KataGo answers on the open border; once every
// border is shut and has no hole white passes, and two passes end the game.
import type { BoardState, PlayerColor, Point } from '../types.ts';
import { groupsOf } from './facts.ts';
import { groupAt, hasPoint, neighbours, other, play, type Position } from './position.ts';
import { areasOf, territory } from './territory.ts';

// Where something is still to be done: the free points of areas that are
// nobody's, and the last liberty of any group that can be taken.
export function openPoints(position: Position): Array<Point> {
	const { board } = position;
	const open = areasOf(board).flatMap((area) =>
		!area.owner && area.points.length > 1 ? area.points : []
	);
	for (const color of ['black', 'white'] as const) {
		for (const group of groupsOf(position, color)) {
			const [last, ...more] = group.liberties;
			if (more.length || hasPoint(open, last)) continue;
			if (play({ board, ko: null }, last, other(color)).ok) open.push(last);
		}
	}
	return open;
}

// A cut: a point where a stone that can't be taken at once leaves a group of
// the other colour beside it in atari. The border looks shut but has a hole
// (black E9 F9 against white F8 G9: black G8 puts G9 in atari).
export function cutPoints({ board }: Position): Array<Point> {
	const cuts: Array<Point> = [];
	board.forEach((row, y) =>
		row.forEach((at, x) => {
			if (!at && isCut(board, { x, y })) cuts.push({ x, y });
		})
	);
	return cuts;
}

function isCut(board: BoardState, point: Point): boolean {
	return (['black', 'white'] as const).some((color) => {
		const played = play({ board, ko: null }, point, color);
		if (!played.ok) return false;
		const after = played.position.board;
		if ((groupAt(after, point)?.liberties.length ?? 0) < 2) return false;
		return neighbours(point, board.length).some(
			(n) => after[n.y][n.x] === other(color) && groupAt(after, n)?.liberties.length === 1
		);
	});
}

// Where a move still matters: the open points, once those are gone the cuts.
export function movesLeft(position: Position): Array<Point> {
	const open = openPoints(position);
	return open.length ? open : cutPoints(position);
}

// Borders shut, no hole in them and nothing left to take: the board can be counted.
export const isOver = (position: Position): boolean => !movesLeft(position).length;

// Without KataGo (your own game runs, or it fails): the move that leaves the
// opponent the least room to come in - by counting alone, two moves deep.
export function simpleAnswer(position: Position, color: PlayerColor): Point | null {
	if (isOver(position)) return null;
	const margin = (p: Position, side: PlayerColor) =>
		territory(p.board, side).length - territory(p.board, other(side)).length;
	const open = openPoints(position);
	// Only cuts left: fill the one that joins the most own stones (G8, not
	// H9) - it shuts the hole whoever's it is.
	if (!open.length) return joiningCut(position, color);
	let best: { point: Point; value: number } | null = null;
	for (const point of open) {
		const played = play(position, point, color);
		if (!played.ok) continue;
		const captured = played.captured.length;
		const value =
			margin(played.position, color) +
			captured -
			(isOver(played.position) ? 0 : 0.5) +
			nearBorder(played.position, point);
		if (!best || value > best.value) best = { point, value };
	}
	return best?.point ?? null;
}

function joiningCut(position: Position, color: PlayerColor): Point | null {
	const own = (p: Point) =>
		neighbours(p, position.board.length).filter((n) => position.board[n.y][n.x] === color).length;
	let best: Point | null = null;
	for (const point of cutPoints(position)) {
		if (!play(position, point, color).ok) continue;
		if (!best || own(point) > own(best)) best = point;
	}
	return best;
}

// A stone at the place where both colours meet is worth more than one deep
// inside (there it only fills).
function nearBorder({ board }: Position, p: Point): number {
	const colors = new Set<PlayerColor>();
	for (let y = p.y - 1; y <= p.y + 1; y++)
		for (let x = p.x - 1; x <= p.x + 1; x++) {
			const color = board[y]?.[x];
			if (color && !(x === p.x && y === p.y)) colors.add(color);
		}
	return colors.size === 2 ? 1 : 0;
}
