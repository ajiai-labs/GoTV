import { describe, expect, it } from 'vitest';
import type { KataGoMove } from '../KataGoEngine.ts';
import { pickAnswer } from './kataGo.ts';

const move = (
	x: number,
	y: number,
	scoreLead: number,
	visits: number,
	order: number
): KataGoMove => ({
	x,
	y,
	winRate: 0.99,
	scoreLead,
	visits,
	pointsLost: 0,
	order,
	pv: []
});
const pass = (scoreLead: number, visits: number, order: number): KataGoMove => ({
	...move(-1, -1, scoreLead, visits, order),
	pass: true
});
const everywhere = Array.from({ length: 81 }, (_, i) => ({ x: i % 9, y: Math.floor(i / 9) }));

describe('KataGo in the endgame lesson plays for points, not for the win (Nutzer 18.12.2026)', () => {
	it('picks the move that keeps the most points even if KataGo ranks another first', () => {
		// After black G8, black wins by 99 % whatever white does: KataGo's own
		// first choice may then lose stones for nothing. Lead is black's view.
		const moves = [move(7, 1, 11.18, 87, 0), move(7, 2, 10.63, 38, 1), move(6, 2, 11.0, 55, 2)];
		expect(pickAnswer(moves, everywhere, 'white')).toEqual({ x: 7, y: 2 });
		expect(pickAnswer(moves, everywhere, 'black')).toEqual({ x: 7, y: 1 });
	});

	it('trusts no score from a move KataGo hardly looked at', () => {
		const moves = [move(6, 1, 0.16, 167, 0), move(2, 2, -5, 1, 1)];
		expect(pickAnswer(moves, everywhere, 'white')).toEqual({ x: 6, y: 1 });
	});

	it('skips a pass and moves outside the open points, null when nothing is left', () => {
		const open = [{ x: 7, y: 2 }];
		const moves = [pass(10, 100, 0), move(7, 1, 9, 80, 1), move(7, 2, 10.5, 40, 2)];
		expect(pickAnswer(moves, open, 'white')).toEqual({ x: 7, y: 2 });
		expect(pickAnswer([pass(10, 100, 0)], open, 'white')).toBeNull();
	});
});
