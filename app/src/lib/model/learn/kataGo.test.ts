import { describe, expect, it } from 'vitest';
import type { KataGoMove } from '../KataGoEngine.ts';
import { pickAnswer } from './kataGo.ts';
import { fromRows, play, type Position } from './position.ts';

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
const empty = fromRows(Array.from({ length: 9 }, () => '.........'));

describe('KataGo in the endgame lesson plays for points, not for the win (Nutzer 18.12.2026)', () => {
	it('picks the move that keeps the most points even if KataGo ranks another first', () => {
		// After black G8, black wins by 99 % whatever white does: KataGo's own
		// first choice may then lose stones for nothing. Lead is black's view.
		const moves = [move(7, 1, 11.18, 87, 0), move(7, 2, 10.63, 38, 1), move(6, 2, 11.0, 55, 2)];
		expect(pickAnswer(moves, empty, 'white')).toEqual({ x: 7, y: 2 });
		expect(pickAnswer(moves, empty, 'black')).toEqual({ x: 7, y: 1 });
	});

	it('trusts no score from a move KataGo hardly looked at', () => {
		const moves = [move(6, 1, 0.16, 167, 0), move(2, 2, -5, 1, 1)];
		expect(pickAnswer(moves, empty, 'white')).toEqual({ x: 6, y: 1 });
	});

	it('skips a pass and moves outside the open points, null when nothing is left', () => {
		const open = [{ x: 7, y: 2 }];
		const moves = [pass(10, 100, 0), move(7, 1, 9, 80, 1), move(7, 2, 10.5, 40, 2)];
		expect(pickAnswer(moves, empty, 'white', open)).toEqual({ x: 7, y: 2 });
		expect(pickAnswer([pass(10, 100, 0)], empty, 'white', open)).toBeNull();
	});

	it('never puts its own stones in atari for nothing (H9 after the cut, 200 visits)', () => {
		// The cut position of 4-4 after white H7, black H8, white G7, black J8:
		// white H9 would leave G9 H9 with only J9 - black takes two stones.
		let position: Position = fromRows([
			'....XXO..',
			'....XOX..',
			'....XO...',
			'...XXO...',
			'...XOO...',
			'...XXO...',
			'....XO...',
			'...XXO...',
			'...XOO...'
		]);
		for (const [x, y, color] of [
			[7, 2, 'white'],
			[7, 1, 'black'],
			[6, 2, 'white'],
			[8, 1, 'black']
		] as const) {
			const played = play(position, { x, y }, color);
			if (!played.ok) throw new Error(played.error);
			position = played.position;
		}
		const moves = [move(8, 3, 12.21, 72, 0), move(7, 0, 12.1, 42, 1), move(8, 5, 12.3, 12, 2)];
		expect(pickAnswer(moves, position, 'white', everywhere)).toEqual({ x: 8, y: 3 });
	});

	it('scores this close are chance: the move that joins the most own groups (G8, not H9 - Nutzer 19.12.2026)', () => {
		// Black F9, white G9, black E9, bottom shut: black G8 or H9 would put G9
		// in atari. Measured 19.12.2026, 800 visits: G8, H9, H8, G7 within 0.2
		// points, H9 picked in 4 of 6 runs. G8 joins G9 to the wall.
		let position: Position = fromRows([
			'.........',
			'....XO...',
			'....XO...',
			'...XXO...',
			'...XOO...',
			'...XXO...',
			'....XO...',
			'....XO...',
			'....XO...'
		]);
		for (const [x, y, color] of [
			[5, 0, 'black'],
			[6, 0, 'white'],
			[4, 0, 'black']
		] as const) {
			const played = play(position, { x, y }, color);
			if (!played.ok) throw new Error(played.error);
			position = played.position;
		}
		const b6 = [move(7, 0, 1.73, 233, 0), move(6, 1, 1.88, 229, 1), move(7, 1, 1.76, 159, 2)];
		const b18 = [move(6, 1, 3.04, 437, 0), move(7, 0, 3.02, 148, 1), move(7, 1, 3.01, 85, 2)];
		expect(pickAnswer([...b6, move(6, 2, 2.11, 82, 3)], position, 'white', everywhere)).toEqual({
			x: 6,
			y: 1
		});
		expect(pickAnswer(b18, position, 'white', everywhere)).toEqual({ x: 6, y: 1 });
		// a real difference still wins: one point is no chance
		const clear = [move(6, 1, 3.04, 437, 0), move(7, 0, 1.9, 148, 1)];
		expect(pickAnswer(clear, position, 'white', everywhere)).toEqual({ x: 7, y: 0 });
	});
});
