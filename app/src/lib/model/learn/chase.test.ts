import { describe, expect, it } from 'vitest';
import { solveChase } from './chase.ts';
import { fromRows, play, type Position } from './position.ts';

const follow = (start: Position, line: ReturnType<typeof solveChase>['line']) => {
	let position = start;
	for (const move of line) {
		const played = play(position, move.point, move.color);
		if (!played.ok) throw new Error(played.error);
		position = played.position;
	}
	return position;
};

describe('learn: chasing a group', () => {
	// White's stone with two liberties; black chases it down to the edge.
	const ladder = ['.......', '..X....', '.XOX...', '.X.....', '.......', '.......', '.......'];

	it('in atari and the hunter to play: taken at once', () => {
		const position = fromRows(['.X...', 'XO...', '.X...', '.....', '.....']);
		expect(solveChase(position, { x: 1, y: 1 }, 'black')).toEqual({
			status: 'captured',
			line: [{ color: 'black', point: { x: 2, y: 1 } }]
		});
		// White to play gets out: three liberties.
		const away = solveChase(position, { x: 1, y: 1 }, 'white');
		expect(away).toMatchObject({ status: 'escaped', line: [{ point: { x: 2, y: 1 } }] });
	});

	it('a ladder catches, a stone in its way lets go', () => {
		const start = fromRows(ladder);
		const caught = solveChase(start, { x: 2, y: 2 }, 'white');
		expect(caught.status).toBe('captured');
		expect(caught.line.length).toBeGreaterThan(4);
		expect(follow(start, caught.line).board[2][2]).toBeUndefined();
		const broken = [...ladder];
		broken[5] = '.....O.';
		const free = solveChase(fromRows(broken), { x: 2, y: 2 }, 'white');
		expect(free.status).toBe('escaped');
		expect(follow(fromRows(broken), free.line).board[2][2]).toBe('white');
	});

	it('taking the hunter counts as getting away', () => {
		// The last liberty is at the edge, but a black stone can be taken.
		const position = fromRows(['OXO..', 'XOX..', '.X...', '.....', '.....']);
		const result = solveChase(position, { x: 1, y: 1 }, 'white');
		expect(result.status).not.toBe('captured');
	});

	it('three liberties are free; an empty point is nothing', () => {
		const open = fromRows(['.....', '.....', '..O..', '.....', '.....']);
		expect(solveChase(open, { x: 2, y: 2 }, 'black').status).toBe('escaped');
		expect(solveChase(open, { x: 0, y: 0 }, 'black').status).toBe('unclear');
	});

	it('does not claim what it did not try: a net is no ladder', () => {
		// White has the move and two liberties, every way out ends at two: it is
		// lost, but not by atari alone - so nothing is claimed.
		const net = fromRows([
			'.......',
			'..XX...',
			'.XO....',
			'.X.X...',
			'.......',
			'.......',
			'.......'
		]);
		expect(solveChase(net, { x: 2, y: 2 }, 'white').status).toBe('unclear');
	});
});
