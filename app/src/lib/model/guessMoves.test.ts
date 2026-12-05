import { describe, expect, it } from 'vitest';
import { guessesTurn, guessSummary, judgeGuess } from './guessMoves.ts';
import type { KataGoMove } from './KataGoEngine.ts';

const kataGo = (x: number, y: number): KataGoMove => ({
	x,
	y,
	winRate: 0.5,
	scoreLead: 0,
	visits: 10,
	pointsLost: 0,
	order: 0,
	pv: []
});

describe('guess the next move', () => {
	it('guesses the chosen side only, or both', () => {
		expect(guessesTurn('black', 'black')).toBe(true);
		expect(guessesTurn('black', 'white')).toBe(false);
		expect(guessesTurn('both', 'white')).toBe(true);
	});

	it('judges a guess against the game and KataGo', () => {
		const suggestions = [kataGo(3, 3), kataGo(15, 3), kataGo(2, 2), kataGo(9, 9)];
		const hit = judgeGuess(5, 'black', { x: 3, y: 3 }, { x: 3, y: 3 }, suggestions);
		expect(hit).toMatchObject({ hit: true, kataGoRank: 0 });
		const third = judgeGuess(7, 'black', { x: 3, y: 3 }, { x: 2, y: 2 }, suggestions);
		expect(third).toMatchObject({ hit: false, kataGoRank: 2 });
		const off = judgeGuess(9, 'black', { x: 3, y: 3 }, { x: 0, y: 0 }, null);
		expect(off).toMatchObject({ hit: false, kataGoRank: null });
	});

	it('counts hits and KataGo top-3 moves', () => {
		const suggestions = [kataGo(3, 3), kataGo(15, 3), kataGo(2, 2), kataGo(9, 9)];
		const results = [
			judgeGuess(1, 'black', { x: 3, y: 3 }, { x: 3, y: 3 }, suggestions),
			judgeGuess(3, 'black', { x: 3, y: 3 }, { x: 2, y: 2 }, suggestions),
			judgeGuess(5, 'black', { x: 3, y: 3 }, { x: 9, y: 9 }, suggestions),
			judgeGuess(7, 'black', { x: 3, y: 3 }, { x: 0, y: 0 }, null)
		];
		expect(guessSummary(results)).toEqual({ total: 4, hits: 1, kataGoTop: 2, percent: 25 });
		expect(guessSummary([])).toEqual({ total: 0, hits: 0, kataGoTop: 0, percent: 0 });
	});
});
