import { describe, expect, it } from 'vitest';
import type { PlayerColor, Point } from '../types.ts';
import { solveLife, type LifeProblem } from './lifeSolver.ts';
import { fromRows, groupAt, other, play, toRows, type Position } from './position.ts';
import { eyeSpace, KATAGO_ROWS, row, SHAPES } from './shapes.fixtures.ts';

const afterMove = (problem: LifeProblem, point: Point): LifeProblem => {
	const played = play({ board: problem.board, ko: null }, point, problem.toPlay);
	if (!played.ok) throw new Error('not playable');
	return { ...problem, board: played.position.board, toPlay: other(problem.toPlay) };
};

describe('learn: life and death, worked out', () => {
	it.each(SHAPES)('%s', (_name, space, black, white) => {
		expect(solveLife(eyeSpace(9, space, 'black')).status).toBe(black);
		expect(solveLife(eyeSpace(9, space, 'white')).status).toBe(white);
	});

	it('the three lives with the middle move only', () => {
		const three = eyeSpace(7, row(3), 'black');
		expect([0, 1, 2].map((x) => solveLife(afterMove(three, { x, y: 0 })).status)).toEqual([
			'dead',
			'lives',
			'dead'
		]);
		expect(solveLife(three).line[0]).toEqual({ color: 'black', point: { x: 1, y: 0 } });
		expect(solveLife(eyeSpace(7, row(3), 'white')).line[0].point).toEqual({ x: 1, y: 0 });
	});

	// White moves next in these positions: what KataGo says of the group.
	it('agrees with KataGo on the positions measured (15.12.2026)', () => {
		for (const { size, length, first, ownership } of KATAGO_ROWS) {
			if (first === null) continue; // black's move still to come: KataGo weighs both
			const { status } = solveLife(
				afterMove(eyeSpace(size, row(length), 'black'), { x: first, y: 0 })
			);
			expect(status, `${size}x${size}, ${length}, move ${first}`).toBe(
				ownership > 0 ? 'lives' : 'dead'
			);
		}
	});

	it('an eye that is a ko makes the answer "ko", whoever begins', () => {
		// Below one sure eye; the corner is an eye only while black wins the ko.
		const problem: LifeProblem = {
			board: fromRows(['.XO....', 'XO.....', 'XO.....', 'XXO....', '.XO....', 'XXO....', 'OO.....'])
				.board,
			region: [
				{ x: 0, y: 0 },
				{ x: 1, y: 0 },
				{ x: 0, y: 4 }
			],
			target: { x: 0, y: 1 },
			toPlay: 'white'
		};
		expect(solveLife(problem)).toEqual({ status: 'ko', line: [] });
		expect(solveLife({ ...problem, toPlay: 'black' }).status).toBe('ko');
		// The same corner won by black (the stone beside it connected): alive.
		const won = { ...problem, board: problem.board.map((row) => [...row]) };
		won.board[1][1] = 'black';
		// Open to the outside there, nothing is claimed.
		expect(solveLife(won).status).toBe('unclear');
		won.board[1][2] = 'white';
		expect(solveLife(won).status).toBe('lives');
	});

	it('a ko that stands already: the point may not be retaken at once', () => {
		// White has just taken at (1,0); black would need that point at once.
		const problem: LifeProblem = {
			board: fromRows(['O.O....', 'XO.....', 'XO.....', 'XXO....', '.XO....', 'XXO....', 'OO.....'])
				.board,
			region: [
				{ x: 0, y: 0 },
				{ x: 1, y: 0 },
				{ x: 0, y: 4 }
			],
			target: { x: 0, y: 1 },
			toPlay: 'black',
			ko: { x: 1, y: 0 }
		};
		const { line } = solveLife(problem);
		expect(line[0]?.point).not.toEqual({ x: 1, y: 0 });
	});

	it('stones left inside are no proof of anything', () => {
		// Two eyes, and a third space white may sit in: alive, but the search
		// ends with a white stone inside - it must not call that a seki.
		const problem: LifeProblem = {
			board: fromRows(['.X.X.OO', 'XXXXXO.', 'OOOOOO.', '.......', '.......', '.......', '.......'])
				.board,
			region: [
				{ x: 0, y: 0 },
				{ x: 2, y: 0 },
				{ x: 4, y: 0 }
			],
			target: { x: 1, y: 0 },
			toPlay: 'white'
		};
		expect(['lives', 'unclear']).toContain(solveLife(problem).status);
	});

	it('does not answer for an open space, a big one, or no group', () => {
		const three = eyeSpace(7, row(3), 'black');
		expect(solveLife({ ...three, region: three.region.slice(1) }).status).toBe('unclear');
		expect(solveLife({ ...three, target: { x: 0, y: 0 } }).status).toBe('unclear');
		const big = eyeSpace(9, [...row(5), ...row(5).map(([x]) => [x, 1] as const)], 'black');
		expect(solveLife(big).status).toBe('unclear');
	});

	it('every line can be played, and ends as it says', () => {
		for (const [name, space] of SHAPES) {
			for (const toPlay of ['black', 'white'] as const) {
				const problem = eyeSpace(9, space, toPlay);
				const { status, line } = solveLife(problem);
				let position: Position = { board: problem.board, ko: null };
				for (const move of line) {
					const played = play(position, move.point, move.color);
					if (!played.ok)
						throw new Error(`${name}: ${played.error}\n${toRows(position).join('\n')}`);
					position = played.position;
				}
				const stands = position.board[problem.target.y][problem.target.x] === 'black';
				expect(stands, `${name}, ${toPlay}: ${status}`).toBe(status === 'lives');
			}
		}
	});

	it('finds what a plain search of every game finds (small random spaces)', () => {
		let checked = 0;
		let seed = 7;
		const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
		for (let i = 0; i < 60; i++) {
			const space: Array<readonly [number, number]> = [[3, 3]];
			while (space.length < 2 + Math.floor(random() * 3)) {
				const [x, y] = space[Math.floor(random() * space.length)];
				const [dx, dy] = [
					[1, 0],
					[-1, 0],
					[0, 1],
					[0, -1]
				][Math.floor(random() * 4)];
				if (!space.some(([px, py]) => px === x + dx && py === y + dy)) space.push([x + dx, y + dy]);
			}
			const toPlay: PlayerColor = random() < 0.5 ? 'black' : 'white';
			const problem = eyeSpace(9, space, toPlay);
			const { status } = solveLife(problem);
			if (status === 'ko' || status === 'unclear') continue;
			checked++;
			expect(plain(problem), `${JSON.stringify(space)} ${toPlay}`).toBe(status === 'lives');
		}
		expect(checked).toBeGreaterThan(40);
	});
});

// The plain way: every game, no position twice (so no ko either), no memory.
function plain(problem: LifeProblem): boolean {
	const attacker = other((groupAt(problem.board, problem.target) as { color: PlayerColor }).color);
	const alive = (
		position: Position,
		side: PlayerColor,
		seen: Array<string>,
		passes: number
	): boolean => {
		if (!position.board[problem.target.y][problem.target.x]) return false;
		if (passes >= 2) return true;
		const defends = side !== attacker;
		for (const point of problem.region) {
			const played = play({ board: position.board, ko: null }, point, side);
			if (!played.ok) continue;
			const key = toRows(played.position).join('');
			if (seen.includes(key)) continue;
			if (alive(played.position, other(side), [...seen, key], 0) === defends) return defends;
		}
		return alive(position, other(side), seen, passes + 1);
	};
	const start = { board: problem.board, ko: null };
	return alive(start, problem.toPlay, [toRows(start).join('')], 0);
}
