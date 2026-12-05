// KataGo's values on the board: win rate and lead for the player to move.
import { describe, expect, it } from 'vitest';
import type { KataGoMove } from './KataGoEngine';
import { kataGoLabels, moveTone, pointsBehind } from './kataGoLabels';
import type { BoardState } from './types';

function move(x: number, y: number, winRate: number, scoreLead: number, pointsLost: number) {
	return { x, y, winRate, scoreLead, pointsLost, visits: 10, order: 0, pv: [] } as KataGoMove;
}

const empty = Array.from({ length: 9 }, () => Array(9).fill(null)) as BoardState;
const moves = [move(2, 2, 0.52, 1.3, 0), move(4, 4, 0.5, 0.2, 1.1), move(6, 6, 0.45, -3.9, 5.2)];

describe('KataGo labels', () => {
	it('shows win rate and lead for black to move', () => {
		expect(kataGoLabels(moves, empty, { values: true, toMove: 'black', locale: 'en-GB' })).toEqual([
			{ x: 2, y: 2, text: '52', sub: '+1.3', tone: 'best' },
			{ x: 4, y: 4, text: '50', sub: '+0.2', tone: 'fair' },
			{ x: 6, y: 6, text: '45', sub: '−3.9', tone: 'poor' }
		]);
	});

	it('turns the values round for white to move', () => {
		const [best] = kataGoLabels(moves, empty, { values: true, toMove: 'white', locale: 'de-DE' });
		expect(best).toMatchObject({ text: '48', sub: '−1,3' });
	});

	it('colours by the points each move loses for the side to move', () => {
		// White to move, black's leads: best -2.0 for white, then 1.4, 2.2
		// and 4.7 points worse (the case from the user's screen, 05.12.2026).
		const white = [
			move(1, 1, 0.54, 2.0, 0),
			move(2, 2, 0.57, 3.4, 0),
			move(3, 3, 0.59, 4.2, 0),
			move(5, 5, 0.63, 6.7, 0)
		];
		const tones = kataGoLabels(white, empty, {
			values: true,
			toMove: 'white',
			locale: 'en-GB'
		}).map((label) => label.tone);
		expect(tones).toEqual(['best', 'fair', 'fair', 'poor']);
	});

	it('keeps the ranks 1-5 when the values are off, and leaves stones alone', () => {
		const board = empty.map((row) => [...row]) as BoardState;
		board[4][4] = 'white';
		expect(kataGoLabels(moves, board, { values: false, toMove: 'black', locale: 'en-GB' })).toEqual(
			[
				{ x: 2, y: 2, text: '1' },
				{ x: 6, y: 6, text: '3' }
			]
		);
	});

	it('colours by points lost against the best move', () => {
		expect([moveTone(0, 0), moveTone(1, 0.6), moveTone(2, 2.5), moveTone(3, 4)]).toEqual([
			'best',
			'good',
			'fair',
			'poor'
		]);
	});

	it('rings the game move and adds moves rated on request', () => {
		const rated = [move(8, 8, 0.4, -2.2, 0), move(2, 2, 0.52, 1.3, 0)]; // second is a candidate
		const labels = kataGoLabels(moves, empty, {
			values: true,
			toMove: 'black',
			locale: 'en-GB',
			rated,
			gameMove: { x: 8, y: 8 }
		});
		expect(labels).toHaveLength(4);
		expect(labels[3]).toEqual({
			x: 8,
			y: 8,
			text: '40',
			sub: '−2.2',
			tone: 'poor',
			rated: true,
			ring: true
		});
		// A ringed candidate keeps its values.
		const ringed = kataGoLabels(moves, empty, {
			values: false,
			toMove: 'black',
			locale: 'en-GB',
			gameMove: { x: 4, y: 4 }
		});
		expect(ringed[1]).toEqual({ x: 4, y: 4, text: '2', ring: true });
	});

	it('counts the points behind the best move for the side to move', () => {
		expect(pointsBehind(moves[0], moves[2], 'black')).toBeCloseTo(5.2);
		expect(pointsBehind(moves[2], moves[0], 'white')).toBeCloseTo(5.2);
	});
});
