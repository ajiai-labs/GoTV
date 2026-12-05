// Fehler-Drill: how good a move placed before a decisive mistake was.
import { describe, expect, it } from 'vitest';
import type { KataGoAnalysis } from './KataGoEngine';
import { judgeDrillMove, nodeMove } from './mistakeDrill';
import { parseSgf } from './sgf';

const BEFORE: KataGoAnalysis = {
	winRate: 0.4,
	scoreLead: -1,
	visits: 100,
	toPlay: 'white',
	backend: 'wasm',
	moves: [
		{ x: 4, y: 4, winRate: 0.35, scoreLead: -1.5, visits: 60, pointsLost: 0, order: 0, pv: [] },
		{ x: 2, y: 6, winRate: 0.4, scoreLead: -0.3, visits: 30, pointsLost: 1.2, order: 1, pv: [] }
	]
};
const MISTAKE = { nodeId: 2, pointsLost: 6 };

describe('mistake drill', () => {
	it('reads the move of a node', () => {
		const tree = parseSgf('(;SZ[9];B[cc](;W[gg])(;W[ee]))');
		expect(nodeMove(tree, 3)).toEqual({ x: 4, y: 4, color: 'white' });
		expect(nodeMove(tree, 0)).toBeNull();
	});

	it("rates a move among KataGo's candidates", () => {
		const move = { x: 4, y: 4, color: 'white' as const };
		expect(judgeDrillMove(MISTAKE, 3, move, BEFORE, null)).toEqual({
			verdict: 'best',
			pointsLost: 0
		});
		const second = { x: 2, y: 6, color: 'white' as const };
		expect(judgeDrillMove(MISTAKE, 3, second, BEFORE, null)?.verdict).toBe('good');
	});

	it('compares a listed move with the best move, not with the position value (05.12.2026)', () => {
		// KataGo's pointsLost measures against the position's value: here even
		// its best move "loses" 4. The drill must still call it the best.
		const shifted: KataGoAnalysis = {
			...BEFORE,
			moves: BEFORE.moves.map((move) => ({ ...move, pointsLost: move.pointsLost + 4 }))
		};
		const best = { x: 4, y: 4, color: 'white' as const };
		expect(judgeDrillMove(MISTAKE, 3, best, shifted, null)).toEqual({
			verdict: 'best',
			pointsLost: 0
		});
		const second = { x: 2, y: 6, color: 'white' as const };
		expect(judgeDrillMove(MISTAKE, 3, second, shifted, null)?.pointsLost).toBeCloseTo(1.2);
	});

	it("rates any other move from the position after it (leads are black's)", () => {
		const move = { x: 0, y: 0, color: 'white' as const };
		expect(judgeDrillMove(MISTAKE, 3, move, BEFORE, null)).toBeNull(); // needs the position after
		// White's best keeps black at -1.5; after this move black leads by 2.5: 4 points lost.
		const after = { ...BEFORE, scoreLead: 2.5 };
		expect(judgeDrillMove(MISTAKE, 3, move, BEFORE, after)).toEqual({
			verdict: 'better',
			pointsLost: 4
		});
		const worse = { ...BEFORE, scoreLead: 8 };
		expect(judgeDrillMove(MISTAKE, 3, move, BEFORE, worse)?.verdict).toBe('notBetter');
	});

	it('says when the game move was played again', () => {
		const move = { x: 6, y: 6, color: 'white' as const };
		expect(judgeDrillMove(MISTAKE, 2, move, BEFORE, null)).toEqual({
			verdict: 'gameMove',
			pointsLost: 6
		});
	});
});
