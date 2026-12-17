// "Umzäune 9 Punkte": the marked points are fenced in when black stones alone
// stand between them and the rest of the board.
import type { BoardState, Point } from '../types.ts';
import { hasPoint } from './position.ts';
import { LEARNER, type FenceTask } from './tasks.ts';
import { areaAt } from './territory.ts';

export type Field = FenceTask['boards'][number];

export const fieldPoints = ({ x, y, width, height }: Field): Array<Point> =>
	Array.from({ length: width * height }, (_, i) => ({
		x: x + (i % width),
		y: y + Math.floor(i / width)
	}));

export function isFenced(board: BoardState, field: Field): boolean {
	const points = fieldPoints(field);
	const area = areaAt(board, points[0]);
	// Exactly the marked points, all free: a stone on one of them is none.
	return (
		area?.owner === LEARNER &&
		area.points.length === points.length &&
		points.every((p) => hasPoint(area.points, p))
	);
}

// The fence with the fewest stones: every free neighbour of the field.
export function bestFence(field: Field, size: number): Array<Point> {
	const { x, y, width, height } = field;
	const out: Array<Point> = [];
	for (let i = 0; i < width; i++) {
		if (y > 0) out.push({ x: x + i, y: y - 1 });
		if (y + height < size) out.push({ x: x + i, y: y + height });
	}
	for (let i = 0; i < height; i++) {
		if (x > 0) out.push({ x: x - 1, y: y + i });
		if (x + width < size) out.push({ x: x + width, y: y + i });
	}
	return out;
}
