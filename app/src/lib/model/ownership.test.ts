// Gebietskarte: squares from KataGo's ownership.
import { describe, expect, it } from 'vitest';
import { ownershipSquares, ownershipTotals } from './ownership';
import type { BoardState } from './types';

const board = [
	['black', null, 'white'],
	[null, null, null],
	['white', null, 'black']
] as BoardState;

describe('ownership', () => {
	it('squares open points by owner and marks dead stones', () => {
		const ownership = [
			0.9,
			0.8,
			0.95, // black stone, black point, white stone owned by black: dead
			0.1,
			-0.6,
			0.3, // open, white, black
			-0.9,
			-0.4,
			-0.7 // white stone (alive), white point, black stone owned by white: dead
		];
		expect(ownershipSquares(ownership, board)).toEqual([
			{ x: 1, y: 0, owner: 'black', strength: 0.8, dead: false },
			{ x: 2, y: 0, owner: 'black', strength: 0.95, dead: true },
			{ x: 1, y: 1, owner: 'white', strength: 0.6, dead: false },
			{ x: 2, y: 1, owner: 'black', strength: 0.3, dead: false },
			{ x: 1, y: 2, owner: 'white', strength: 0.4, dead: false },
			{ x: 2, y: 2, owner: 'white', strength: 0.7, dead: true }
		]);
	});

	it('shows nothing without a fitting ownership', () => {
		expect(ownershipSquares(null, board)).toEqual([]);
		expect(ownershipSquares([1, 1], board)).toEqual([]);
	});

	it('adds up the points per side', () => {
		expect(ownershipTotals([0.9, 0.6, -1, -0.5, 0])).toEqual({ black: 2, white: 2 });
	});
});
