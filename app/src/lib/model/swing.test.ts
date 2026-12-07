import { describe, expect, it } from 'vitest';
import { swingSquares } from './swing.ts';

describe('swingSquares', () => {
	// 2×2 board: black's view, +1 black owns, -1 white owns
	const best = [1, 1, -1, 0];
	const played = [1, -1, -1, 0.5];

	it('marks the points the game move loses for black to move', () => {
		expect(swingSquares(best, played, 2, 'black')).toEqual([
			{ x: 1, y: 0, value: 1 },
			{ x: 1, y: 1, value: -0.25 }
		]);
	});

	it('turns the sign for white to move', () => {
		expect(swingSquares(best, played, 2, 'white')).toEqual([
			{ x: 1, y: 0, value: -1 },
			{ x: 1, y: 1, value: 0.25 }
		]);
	});

	it('shows nothing without both maps or for a small difference', () => {
		expect(swingSquares(null, played, 2, 'black')).toEqual([]);
		expect(swingSquares(best, [1, 1], 2, 'black')).toEqual([]);
		expect(swingSquares([0.1, 0, 0, 0], [0, 0, 0, 0], 2, 'black')).toEqual([]);
	});
});
