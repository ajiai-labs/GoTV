// The last moves of a game: KataGo answers on the open border; once every
// border is shut white passes, and two passes end the game.
import type { PlayerColor, Point } from '../types.ts';
import { other, play, type Position } from './position.ts';
import { areasOf, isSettled, territory } from './territory.ts';

// The free points of areas that are nobody's yet.
export function openPoints({ board }: Position): Array<Point> {
	return areasOf(board).flatMap((area) =>
		!area.owner && area.points.length > 1 ? area.points : []
	);
}

// Without KataGo (your own game runs, or it fails): the move that leaves the
// opponent the least room to come in - by counting alone, two moves deep.
export function simpleAnswer(position: Position, color: PlayerColor): Point | null {
	if (isSettled(position.board)) return null;
	const margin = (p: Position, side: PlayerColor) =>
		territory(p.board, side).length - territory(p.board, other(side)).length;
	let best: { point: Point; value: number } | null = null;
	for (const point of openPoints(position)) {
		const played = play(position, point, color);
		if (!played.ok) continue;
		const captured = played.captured.length;
		const value =
			margin(played.position, color) +
			captured -
			(isSettled(played.position.board) ? 0 : 0.5) +
			nearBorder(played.position, point);
		if (!best || value > best.value) best = { point, value };
	}
	return best?.point ?? null;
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
