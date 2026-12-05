import { describe, expect, it } from 'vitest';
import { judgeProGuess, proScore, strongMoveTask } from './proMoves.ts';
import type { KataGoAnalysis, KataGoMove } from './KataGoEngine.ts';

const move = (x: number, y: number, scoreLead: number): KataGoMove => ({
	x,
	y,
	winRate: 0.5,
	scoreLead,
	visits: 20,
	pointsLost: 0,
	order: 0,
	pv: []
});
const analysis = (moves: Array<KataGoMove>): KataGoAnalysis => ({
	winRate: 0.5,
	scoreLead: 0,
	visits: 60,
	toPlay: 'black',
	backend: 'wasm',
	moves
});

describe('Finde den Profizug', () => {
	it('takes a position where the game move is best and the rest clearly worse', () => {
		// Black to play; leads are black's: the game move +5, the others +1.5 and 0.
		const task = strongMoveTask(
			analysis([move(3, 3, 5), move(15, 3, 1.5), move(2, 2, 0)]),
			7,
			8,
			'black',
			{ x: 3, y: 3 }
		);
		expect(task).toMatchObject({ nodeId: 7, move: 8, gap: 3.5, point: { x: 3, y: 3 } });
	});

	it('skips positions with several good moves or where the game move was not best', () => {
		const close = analysis([move(3, 3, 5), move(15, 3, 4), move(2, 2, 0)]);
		expect(strongMoveTask(close, 7, 8, 'black', { x: 3, y: 3 })).toBeNull();
		const notBest = analysis([move(15, 3, 6), move(3, 3, 1)]);
		expect(strongMoveTask(notBest, 7, 8, 'black', { x: 3, y: 3 })).toBeNull();
		const alone = analysis([move(3, 3, 5)]);
		expect(strongMoveTask(alone, 7, 8, 'black', { x: 3, y: 3 })).toBeNull();
	});

	it("measures from white's side for white", () => {
		// White to play: black's leads -5 (game move) and -1 (others) - 4 points worse for white.
		const task = strongMoveTask(analysis([move(3, 3, -5), move(15, 3, -1)]), 7, 8, 'white', {
			x: 3,
			y: 3
		});
		expect(task?.gap).toBe(4);
	});

	it('judges a guess', () => {
		const task = strongMoveTask(
			analysis([move(3, 3, 5), move(4, 3, 4.5), move(15, 3, 1), move(2, 2, 0)]),
			7,
			8,
			'black',
			{ x: 3, y: 3 },
			0.4
		)!;
		expect(judgeProGuess(task, { x: 3, y: 3 })).toEqual({ kind: 'found' });
		expect(judgeProGuess(task, { x: 4, y: 3 })).toEqual({ kind: 'good', behind: 0.5 });
		expect(judgeProGuess(task, { x: 15, y: 3 })).toEqual({ kind: 'worse', behind: 4 });
		expect(judgeProGuess(task, { x: 9, y: 9 })).toEqual({ kind: 'unlisted' });
		expect(
			proScore([{ kind: 'found' }, { kind: 'good', behind: 0.5 }, { kind: 'unlisted' }])
		).toEqual({ found: 1, good: 1, total: 3 });
	});
});
