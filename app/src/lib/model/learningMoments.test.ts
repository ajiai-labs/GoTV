import { afterEach, describe, expect, it } from 'vitest';
import {
	forgetMoment,
	isMomentKept,
	keepMoment,
	loadKeptMoments,
	pickMoments,
	type KeptMoment
} from './learningMoments.ts';
import type { GameMistake } from './KataGoEngine.ts';

const mistake = (move: number, color: 'black' | 'white', pointsLost: number): GameMistake => ({
	move,
	nodeId: move,
	beforeNodeId: move - 1,
	color,
	pointsLost,
	winRateLost: 0.1
});

const CONFIRMED = [
	mistake(40, 'black', 3),
	mistake(41, 'white', 12),
	mistake(90, 'black', 8),
	mistake(120, 'black', 2.5),
	mistake(150, 'black', 20),
	mistake(151, 'white', 4)
];

describe('learning moments', () => {
	afterEach(() => localStorage.clear());

	it('picks the three costliest mistakes of a side, in the order of the game', () => {
		expect(pickMoments(CONFIRMED, 'black').map((m) => m.move)).toEqual([40, 90, 150]);
		expect(pickMoments(CONFIRMED, 'white').map((m) => m.move)).toEqual([41, 151]);
		expect(pickMoments(CONFIRMED, 'both').map((m) => m.move)).toEqual([41, 90, 150]);
	});

	it('keeps a position once per game, newest first, and forgets it', () => {
		const moment: KeptMoment = {
			game: 'url:/tv/em.sgf',
			url: '/tv/em.sgf',
			title: 'Kravets – Jabarin',
			move: 126,
			color: 'black',
			pointsLost: 27.5,
			savedAt: 1
		};
		keepMoment(moment);
		keepMoment({ ...moment, move: 142, savedAt: 2 });
		keepMoment({ ...moment, savedAt: 3 });
		expect(loadKeptMoments().map((m) => [m.move, m.savedAt])).toEqual([
			[126, 3],
			[142, 2]
		]);
		expect(isMomentKept(loadKeptMoments(), 'url:/tv/em.sgf', 142)).toBe(true);
		forgetMoment('url:/tv/em.sgf', 142);
		expect(isMomentKept(loadKeptMoments(), 'url:/tv/em.sgf', 142)).toBe(false);
	});

	it('ignores broken stored entries', () => {
		localStorage.setItem('gotv.reviewMoments', JSON.stringify([{ game: 1 }, 'x', null]));
		expect(loadKeptMoments()).toEqual([]);
		localStorage.setItem('gotv.reviewMoments', '{kaputt');
		expect(loadKeptMoments()).toEqual([]);
	});
});
