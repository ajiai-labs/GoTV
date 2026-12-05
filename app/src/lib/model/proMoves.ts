// "Finde den Profizug" (user, 05.12.2026, after Fox; e.g. while the
// automatic opponent search waits): positions of a finished game where the
// move played was KataGo's best and every other move it looked at is clearly
// worse - a real decision, not one of many good moves. Then: find it.
import type { KataGoAnalysis, KataGoMove } from './KataGoEngine.ts';
import { pointsBehind } from './kataGoLabels.ts';
import type { PlayerColor, Point } from './types.ts';

// The next best move must be this many points worse.
export const STRONG_GAP = 3;
// The game move may be this far behind KataGo's best and still count as best.
const NEAR_BEST = 0.5;
// A guess this close to the game move counts as "also good".
const ALSO_GOOD = 1;

export type ProTask = {
	// the position before the move to find
	nodeId: number;
	// move number of the move to find
	move: number;
	color: PlayerColor;
	point: Point;
	// how much worse the next best move is
	gap: number;
	// KataGo's moves there (for judging a guess)
	moves: Array<KataGoMove>;
};

const at = (move: Point, point: Point) => move.x === point.x && move.y === point.y;

export function strongMoveTask(
	analysis: KataGoAnalysis,
	nodeId: number,
	move: number,
	color: PlayerColor,
	played: Point,
	minGap: number = STRONG_GAP
): ProTask | null {
	const moves = analysis.moves.filter((m) => !m.pass);
	const best = moves[0];
	const listed = moves.find((m) => at(m, played));
	if (!best || !listed || pointsBehind(best, listed, color) > NEAR_BEST) return null;
	const others = moves.filter((m) => !at(m, played));
	// Only one move looked at: no known alternative to compare with.
	if (!others.length) return null;
	const gap = Math.min(...others.map((other) => pointsBehind(listed, other, color)));
	if (gap < minGap) return null;
	return { nodeId, move, color, point: played, gap, moves };
}

export type ProVerdict =
	| { kind: 'found' }
	| { kind: 'good'; behind: number }
	| { kind: 'worse'; behind: number }
	| { kind: 'unlisted' };

export function judgeProGuess(task: ProTask, guess: Point): ProVerdict {
	if (at(task.point, guess)) return { kind: 'found' };
	const game = task.moves.find((m) => at(m, task.point));
	const listed = task.moves.find((m) => at(m, guess));
	if (!game || !listed) return { kind: 'unlisted' };
	const behind = pointsBehind(game, listed, task.color);
	return behind <= ALSO_GOOD ? { kind: 'good', behind } : { kind: 'worse', behind };
}

export function proScore(verdicts: Array<ProVerdict>): {
	found: number;
	good: number;
	total: number;
} {
	return {
		found: verdicts.filter((v) => v.kind === 'found').length,
		good: verdicts.filter((v) => v.kind === 'good').length,
		total: verdicts.length
	};
}
