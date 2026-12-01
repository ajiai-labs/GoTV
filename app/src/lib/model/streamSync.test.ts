// "Auf Stream abstimmen": the delay is the time between a move arriving from
// KGS/OGS and the click when the video shows it.
import { describe, expect, it } from 'vitest';
import { parseSgf } from './sgf';
import { MoveArrivals, RECENT_MOVES, delayForVideo, liveMoveNumber } from './streamSync';

describe('stream sync', () => {
	it('counts only moves that arrived while open', () => {
		const arrivals = new MoveArrivals();
		arrivals.note('ogs-7', 40, 1000);
		expect(arrivals.latest('ogs-7')).toEqual({ move: 40, at: 1000, fresh: false });
		arrivals.note('ogs-7', 40, 5000); // same move again: keeps its time
		arrivals.note('ogs-7', 41, 9000);
		expect(arrivals.latest('ogs-7')).toEqual({ move: 41, at: 9000, fresh: true });
	});

	it('gives the delay in whole seconds, 0 to 120', () => {
		expect(delayForVideo(9000, 32_400)).toBe(23);
		expect(delayForVideo(9000, 8000)).toBe(0); // video ahead: no delay
		expect(delayForVideo(0, 500_000)).toBe(120);
	});

	it('reads the move number from the board', () => {
		expect(liveMoveNumber({ tree: parseSgf('(;SZ[9];B[aa];W[bb];B[cc])') })).toBe(3);
		expect(liveMoveNumber({ moveNum: 12 })).toBe(12);
	});

	it('offers the last moves that arrived live, at most five and 120 s back', () => {
		const arrivals = new MoveArrivals();
		arrivals.note('k', 40, 0); // at opening: not live
		arrivals.note('k', 41, 10_000);
		arrivals.note('k', 43, 20_000); // two at once: both arrived now
		for (let m = 44; m <= 46; m++) arrivals.note('k', m, 20_000 + (m - 43) * 15_000);
		const recent = arrivals.recent('k', 70_000);
		expect(recent.map((item) => item.move)).toEqual([42, 43, 44, 45, 46]);
		expect(recent).toHaveLength(RECENT_MOVES);
		expect(recent[0].at).toBe(20_000);
		// Two minutes later the old ones are past the largest delay.
		expect(arrivals.recent('k', 160_000).map((item) => item.move)).toEqual([45, 46]);
	});
});
