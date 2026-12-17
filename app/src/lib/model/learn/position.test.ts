import { describe, expect, it } from 'vitest';
import { fromRows, groupAt, play, toRows } from './position.ts';

describe('learn: positions', () => {
	it('counts a liberty two stones share only once', () => {
		// The corner point touches both black stones.
		const { board } = fromRows(['.X.', 'XX.', '...']);
		expect(groupAt(board, { x: 1, y: 0 })?.liberties).toHaveLength(5);
		const centre = fromRows(['...', '.X.', '...']).board;
		expect(groupAt(centre, { x: 1, y: 1 })?.liberties).toHaveLength(4);
		expect(groupAt(fromRows(['.X.', '...', '...']).board, { x: 1, y: 0 })?.liberties).toHaveLength(
			3
		);
		expect(groupAt(fromRows(['X..', '...', '...']).board, { x: 0, y: 0 })?.liberties).toHaveLength(
			2
		);
		expect(groupAt(centre, { x: 0, y: 0 })).toBeNull();
	});

	it('takes stones without liberties off the board, and leaves the old position alone', () => {
		const before = fromRows(['OX.', '...', '...']);
		const after = play(before, { x: 0, y: 1 }, 'black');
		expect(after).toMatchObject({ ok: true, captured: [{ x: 0, y: 0 }] });
		if (after.ok) expect(toRows(after.position)).toEqual(['.X.', 'X..', '...']);
		expect(toRows(before)).toEqual(['OX.', '...', '...']);
	});

	it('refuses a taken point and suicide, but not a move that captures', () => {
		expect(play(fromRows(['X..', '...', '...']), { x: 0, y: 0 }, 'white')).toEqual({
			ok: false,
			error: 'taken'
		});
		expect(play(fromRows(['.X.', 'X..', '...']), { x: 0, y: 0 }, 'white')).toEqual({
			ok: false,
			error: 'suicide'
		});
		// No liberty of its own, but the black stone beside it goes.
		expect(play(fromRows(['.XO', 'XO.', 'O..']), { x: 0, y: 0 }, 'white')).toMatchObject({
			ok: true
		});
	});

	it('ko: not back at once, but after a move elsewhere', () => {
		const ko = fromRows(['.XO..', 'XO.O.', '.XO..', '.....', '.....']);
		const taken = play(ko, { x: 2, y: 1 }, 'black');
		if (!taken.ok) throw new Error('not taken');
		expect(taken.captured).toEqual([{ x: 1, y: 1 }]);
		expect(play(taken.position, { x: 1, y: 1 }, 'white')).toEqual({ ok: false, error: 'ko' });
		const threat = play(taken.position, { x: 4, y: 4 }, 'white');
		if (!threat.ok) throw new Error('no threat');
		const answer = play(threat.position, { x: 4, y: 3 }, 'black');
		if (!answer.ok) throw new Error('no answer');
		expect(play(answer.position, { x: 1, y: 1 }, 'white')).toMatchObject({ ok: true });
	});
});
