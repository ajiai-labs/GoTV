import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	averageOff,
	countMoves,
	loadCountRounds,
	mergeCountRounds,
	pointsOff,
	readCountRounds,
	saveCountRound,
	signedLead,
	verdictOf
} from './countPractice.ts';

describe('countMoves', () => {
	it('picks three different places in game order, never the opening', () => {
		for (const random of [() => 0, () => 0.5, () => 0.999]) {
			const moves = countMoves(240, 19, random);
			expect(moves).toHaveLength(3);
			expect(moves[0]).toBeGreaterThanOrEqual(96);
			expect(moves[0]).toBeLessThan(moves[1]);
			expect(moves[1]).toBeLessThan(moves[2]);
			expect(moves[2]).toBeLessThanOrEqual(240);
		}
	});

	it('takes no game that ended before there was anything to count', () => {
		expect(countMoves(99, 19)).toEqual([]);
		const short = countMoves(100, 19, () => 0);
		expect(short[0]).toBe(60);
		expect(new Set(short).size).toBe(3);
		expect(countMoves(21, 9)).toEqual([]);
		expect(countMoves(40, 9)).toHaveLength(3);
	});
});

describe('the distance to KataGo', () => {
	it('counts from one side to the other', () => {
		expect(signedLead('black', 5)).toBe(5);
		expect(signedLead('white', 5)).toBe(-5);
		expect(pointsOff(signedLead('black', 5), 7.5)).toBe(2.5);
		// Black by 3 where White leads by 4: seven points off
		expect(pointsOff(signedLead('black', 3), -4)).toBe(7);
	});

	it('says how good it was', () => {
		expect(verdictOf(5, 7.9)).toBe('close');
		expect(verdictOf(5, 12)).toBe('fair');
		expect(verdictOf(5, 30)).toBe('far');
		// The wrong side ahead is said, unless it is as good as even
		expect(verdictOf(3, -8)).toBe('wrongSide');
		expect(verdictOf(1, -1.5)).toBe('close');
	});
});

describe('the rounds kept', () => {
	const stored = new Map<string, string>();
	const storage = {
		getItem: (key: string) => stored.get(key) ?? null,
		setItem: (key: string, value: string) => void stored.set(key, value)
	};
	afterEach(() => {
		stored.clear();
		vi.unstubAllGlobals();
	});

	it('keeps the latest 50 and joins those of two devices', () => {
		vi.stubGlobal('localStorage', storage);
		for (let at = 1; at <= 55; at++) saveCountRound({ at, off: [at] });
		const rounds = loadCountRounds();
		expect(rounds).toHaveLength(50);
		expect(rounds[0].at).toBe(55);
		expect(
			mergeCountRounds(
				[{ at: 1, off: [2] }],
				[
					{ at: 1, off: [2] },
					{ at: 3, off: [4] }
				]
			)
		).toEqual([
			{ at: 3, off: [4] },
			{ at: 1, off: [2] }
		]);
	});

	it('leaves out what is broken', () => {
		expect(readCountRounds([{ at: 1, off: [2] }, { at: 'x' }, null, { at: 2, off: [] }])).toEqual([
			{ at: 1, off: [2] }
		]);
		expect(readCountRounds('no')).toEqual([]);
	});

	it('averages the answers', () => {
		expect(averageOff([])).toBeNull();
		expect(
			averageOff([
				{ at: 1, off: [2, 4] },
				{ at: 2, off: [9] }
			])
		).toBe(5);
	});
});
