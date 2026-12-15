import { describe, expect, it } from 'vitest';
import {
	answerHit,
	beatsGame,
	findsSolution,
	hintRegion,
	keyMoveTask,
	loadDoneMoves,
	markMoveDone,
	orderPrepared,
	phaseMoves,
	rateMove,
	trainSummary,
	type TrainAnswer
} from './training.ts';
import type { KataGoAnalysis, KataGoMove } from './KataGoEngine.ts';

const move = (
	x: number,
	y: number,
	scoreLead: number,
	winRate = 0.5,
	pass = false
): KataGoMove => ({
	x,
	y,
	winRate,
	scoreLead,
	visits: 20,
	pointsLost: 0,
	order: 0,
	pv: [],
	...(pass ? { pass: true } : {})
});
const analysis = (moves: Array<KataGoMove>): KataGoAnalysis => ({
	winRate: 0.5,
	scoreLead: 0,
	visits: 60,
	toPlay: 'black',
	backend: 'wasm',
	moves
});
const answer = (patch: Partial<TrainAnswer>): TrainAnswer => ({
	move: 5,
	nodeId: 4,
	color: 'black',
	guess: { x: 1, y: 1 },
	gamePoint: { x: 3, y: 3 },
	rating: null,
	ratingStatus: 'none',
	...patch
});

describe('Züge finden', () => {
	it('knows the moves of a phase (19x19: up to 50, up to 150, after)', () => {
		expect(phaseMoves(200, 19, null)).toEqual({ first: 1, last: 200 });
		expect(phaseMoves(200, 19, 'opening')).toEqual({ first: 1, last: 50 });
		expect(phaseMoves(200, 19, 'middle')).toEqual({ first: 51, last: 150 });
		expect(phaseMoves(120, 19, 'endgame')).toBeNull();
	});

	it("rates a move for the mover: points behind, win chance, ahead of the game's", () => {
		// White to play: leads and win rates are black's.
		const rating = rateMove(
			move(3, 3, -5, 0.3),
			move(15, 3, -2, 0.45),
			move(2, 2, -3, 0.4),
			'white'
		);
		expect(rating.behindBest).toBe(2);
		expect(rating.vsGame).toBe(1);
		expect(rateMove(move(3, 3, 5), move(4, 4, 4), move(2, 2, 1), 'black').vsGame).toBe(-3);
		expect(rating.winRate).toBeCloseTo(0.6);
		expect(rating.bestWinRate).toBeCloseTo(0.7);
	});

	it('counts a hit by the target: the game move, KataGo, or either', () => {
		const onKataGo = answer({
			rating: rateMove(move(1, 1, 5), null, move(1, 1, 5), 'black'),
			ratingStatus: 'done'
		});
		expect(answerHit(onKataGo, 'game')).toBe(false);
		expect(answerHit(onKataGo, 'kataGo')).toBe(true);
		expect(answerHit(onKataGo, 'either')).toBe(true);
		const onGame = answer({ guess: { x: 3, y: 3 }, ratingStatus: 'pending' });
		expect(answerHit(onGame, 'game')).toBe(true);
		expect(answerHit(onGame, 'either')).toBe(true);
		expect(answerHit(onGame, 'kataGo')).toBeNull(); // still rating
		// KataGo could not rate it: open, not a miss (Codex, 13.12.2026).
		const failed = answer({ guess: { x: 5, y: 5 }, ratingStatus: 'failed' });
		expect(answerHit(failed, 'kataGo')).toBeNull();
		expect(answerHit(failed, 'game')).toBe(false);
		const skipped = answer({ guess: null });
		expect(trainSummary([onKataGo, onGame, skipped], 'either')).toEqual({
			hits: 2,
			decided: 3,
			open: 0,
			skipped: 1,
			percent: 67
		});
	});

	it('within one point of the best is a hit: two searches differ by as much (user, 15.12.2026)', () => {
		const rated = (behind: number, game = -3) =>
			answer({
				rating: rateMove(move(3, 3, 0), move(4, 4, game), move(1, 1, -behind), 'black'),
				ratingStatus: 'done'
			});
		expect(answerHit(rated(0.7), 'kataGo')).toBe(true);
		expect(answerHit(rated(1.04), 'kataGo')).toBe(true); // shown as 1,0
		expect(answerHit(rated(1.2), 'kataGo')).toBe(false);
		expect(findsSolution(rated(0.7).rating)).toBe(true);
		// No hit, but a better move than the mistake in the game.
		expect(beatsGame(rated(1.5).rating)).toBe(true);
		expect(beatsGame(rated(2.5).rating)).toBe(false);
		expect(beatsGame(rated(0.7).rating)).toBe(false);
	});

	it('finds key moves by target, and leaves out a pass ranked first', () => {
		// The game played E5 (+1), KataGo's best C3 (+6), the rest +1 and less.
		const moves = [move(2, 2, 6), move(4, 4, 1), move(6, 6, 0)];
		const game = { x: 4, y: 4 };
		expect(keyMoveTask(analysis(moves), 4, 5, 'black', game, 'game')).toBeNull();
		expect(keyMoveTask(analysis(moves), 4, 5, 'black', game, 'kataGo')).toMatchObject({
			best: { x: 2, y: 2 },
			gap: 5
		});
		expect(keyMoveTask(analysis(moves), 4, 5, 'black', { x: 2, y: 2 }, 'game')?.gap).toBe(5);
		const pass = [move(-1, -1, 7, 0.5, true), ...moves];
		expect(keyMoveTask(analysis(pass), 4, 5, 'black', game, 'either')).toBeNull();
	});
});

describe('prepared key moves in a new order (06.12.2026)', () => {
	it('puts the tasks not done yet first, each group shuffled', () => {
		const tasks = [1, 2, 3, 4, 5].map((move) => ({ move }));
		const order = orderPrepared(tasks, [1, 2], () => 0);
		expect(
			order
				.slice(0, 3)
				.map((task) => task.move)
				.sort()
		).toEqual([3, 4, 5]);
		expect(
			order
				.slice(3)
				.map((task) => task.move)
				.sort()
		).toEqual([1, 2]);
		// Another random source, another order of the fresh ones.
		const other = orderPrepared(tasks, [1, 2], () => 0.99);
		expect(other.slice(0, 3).map((task) => task.move)).not.toEqual(
			order.slice(0, 3).map((task) => task.move)
		);
	});

	it('remembers done tasks per game and starts afresh when all were done', () => {
		window.localStorage.clear();
		markMoveDone('url:a.sgf', 22, [22, 24]);
		expect(loadDoneMoves('url:a.sgf')).toEqual([22]);
		expect(loadDoneMoves('url:b.sgf')).toEqual([]);
		markMoveDone('url:a.sgf', 24, [22, 24]);
		expect(loadDoneMoves('url:a.sgf')).toEqual([]);
		window.localStorage.clear();
	});

	it('a hint shows the area of the best move, inside the board (13.12.2026)', () => {
		expect(hintRegion({ x: 0, y: 18 }, 19)).toEqual({ xMin: 0, xMax: 6, yMin: 12, yMax: 18 });
		expect(hintRegion({ x: 9, y: 9 }, 19)).toEqual({ xMin: 6, xMax: 12, yMin: 6, yMax: 12 });
		expect(hintRegion({ x: 3, y: 3 }, 5)).toEqual({ xMin: 0, xMax: 4, yMin: 0, yMax: 4 });
	});
});
