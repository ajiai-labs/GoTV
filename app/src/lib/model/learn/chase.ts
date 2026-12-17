// Chasing one group on the open board: can it be taken by giving atari again
// and again, or does it get away? "captured" is proved - in atari only
// extending or taking stones helps, and every such answer is tried.
// "escaped" says just this: it reaches three liberties against every atari.
// All else (nets, ko, too long) is "unclear".
import type { PlayerColor, Point } from '../types.ts';
import { groupsOf } from './facts.ts';
import type { Move } from './lifeSolver.ts';
import { groupAt, hasPoint, other, play, type Position } from './position.ts';

export type ChaseStatus = 'captured' | 'escaped' | 'unclear';
export type ChaseResult = { status: ChaseStatus; line: Array<Move> };

const FREE = 3;
const MAX_DEPTH = 40;

// Where the hunted side can still do something in atari: its last liberties,
// and the last liberty of any of the hunter's groups.
function savingMoves(position: Position, target: Point, hunted: PlayerColor): Array<Point> {
	const points = [...(groupAt(position.board, target)?.liberties ?? [])];
	for (const group of groupsOf(position, other(hunted))) {
		if (group.liberties.length === 1 && !hasPoint(points, group.liberties[0]))
			points.push(group.liberties[0]);
	}
	return points;
}

function hunt(
	position: Position,
	target: Point,
	hunted: PlayerColor,
	toPlay: PlayerColor,
	depth: number
): ChaseResult {
	const group = groupAt(position.board, target);
	if (!group || group.color !== hunted) return { status: 'captured', line: [] };
	if (group.liberties.length >= FREE) return { status: 'escaped', line: [] };
	if (depth >= MAX_DEPTH) return { status: 'unclear', line: [] };
	const flees = toPlay === hunted;
	// With two liberties and the move the hunted side has too many choices to
	// try them all: only getting away is claimed there, never the capture.
	const all = !flees || group.liberties.length === 1;
	const points = flees ? savingMoves(position, target, hunted) : group.liberties;
	const wanted: ChaseStatus = flees ? 'escaped' : 'captured';
	let unclear = false;
	let longest: ChaseResult | null = null;
	for (const point of points) {
		const played = play(position, point, toPlay);
		if (!played.ok) {
			// Allowed again after a threat elsewhere: not settled here.
			if (played.error === 'ko') unclear = true;
			continue;
		}
		const next = hunt(played.position, target, hunted, other(toPlay), depth + 1);
		const line = [{ color: toPlay, point }, ...next.line];
		if (next.status === wanted) return { status: wanted, line };
		if (next.status === 'unclear') unclear = true;
		if (!longest || line.length > longest.line.length) longest = { status: next.status, line };
	}
	if (unclear || !all) return { status: 'unclear', line: [] };
	// Nothing to do in atari: taken with the next move.
	if (flees) return longest ?? hunt(position, target, hunted, other(toPlay), depth + 1);
	// No atari holds it. Only when each of them ends in the open it is away.
	return longest?.status === 'escaped' ? longest : { status: 'unclear', line: [] };
}

export function solveChase(position: Position, target: Point, toPlay: PlayerColor): ChaseResult {
	const group = groupAt(position.board, target);
	if (!group) return { status: 'unclear', line: [] };
	return hunt(position, target, group.color, toPlay, 0);
}
