// What a move did, seen on the board alone - each of it provable, none of it
// about the future ("has one liberty", never "will be captured").
import type { PlayerColor, Point } from '../types.ts';
import {
	groupAt,
	neighbours,
	other,
	play,
	samePoint,
	type Group,
	type Position
} from './position.ts';

export type MoveFacts = {
	after: Position;
	captured: Array<Point>;
	// the opponent's groups the move left with one liberty
	atari: Array<Group>;
	// an own group that had one liberty has more now
	rescued: { from: number; to: number; group: Group } | null;
	// own groups that had one liberty and still have
	missedAtari: Array<Group>;
	selfAtari: boolean;
	// how many own groups the stone made one (0: none)
	connected: number;
	filledEye: boolean;
};

// Every group of a colour, each once.
export function groupsOf({ board }: Position, color: PlayerColor): Array<Group> {
	const groups: Array<Group> = [];
	board.forEach((row, y) =>
		row.forEach((at, x) => {
			if (at !== color || groups.some((g) => g.stones.some((s) => samePoint(s, { x, y })))) return;
			const group = groupAt(board, { x, y });
			if (group) groups.push(group);
		})
	);
	return groups;
}

export function moveFacts(before: Position, p: Point, color: PlayerColor): MoveFacts | null {
	const played = play(before, p, color);
	if (!played.ok) return null;
	const after = played.position;
	const own = groupAt(after.board, p) as Group;
	const size = before.board.length;
	const touching = groupsOf(before, color).filter((group) =>
		group.liberties.some((liberty) => samePoint(liberty, p))
	);
	const inAtari = groupsOf(before, color).filter((group) => group.liberties.length === 1);
	const now = inAtari.map((group) => groupAt(after.board, group.stones[0]) as Group);
	const saved = now.filter((group) => group.liberties.length > 1);
	return {
		after,
		captured: played.captured,
		atari: groupsOf(after, other(color)).filter(
			(group) =>
				group.liberties.length === 1 &&
				group.stones.some((stone) => neighbours(stone, size).some((q) => samePoint(q, p)))
		),
		rescued: saved.length ? { from: 1, to: saved[0].liberties.length, group: saved[0] } : null,
		missedAtari: now.filter((group) => group.liberties.length === 1),
		selfAtari: own.liberties.length === 1 && !inAtari.some((group) => touches(group, own)),
		connected: touching.length > 1 ? touching.length : 0,
		// A point with only own stones of one group around it.
		filledEye:
			touching.length === 1 && neighbours(p, size).every((q) => before.board[q.y][q.x] === color)
	};
}

const touches = (group: Group, own: Group) =>
	group.stones.some((stone) => own.stones.some((s) => samePoint(s, stone)));
