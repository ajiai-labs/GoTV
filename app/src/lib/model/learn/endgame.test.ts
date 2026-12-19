import { describe, expect, it } from 'vitest';
import { isOver } from './endgame.ts';
import { fromRows } from './position.ts';
import { taskById, type ShowTask } from './tasks.ts';
import { territory, withoutDead } from './territory.ts';

const dead = [
	{ x: 1, y: 1 },
	{ x: 7, y: 7 }
];

describe('dead stones at the end', () => {
	it('an area with a dead stone in it is the owner’s once the stone is named dead', () => {
		const position = fromRows((taskById('4-3') as ShowTask).boards[0].rows);
		expect(isOver(position)).toBe(false);
		const cleared = { board: withoutDead(position.board, dead), ko: null };
		expect(isOver(cleared)).toBe(true);
		expect(territory(cleared.board, 'black')).toContainEqual({ x: 1, y: 1 });
		expect(territory(cleared.board, 'white')).toContainEqual({ x: 7, y: 7 });
		// the board itself stays as it was
		expect(position.board[1][1]).toBe('white');
	});

	it('a dead stone taken off does not hide an open cut', () => {
		// 4-4 with black's cut at G8 still open, and a dead black stone at H3
		const rows = [
			'....XXO..',
			'....XO...',
			'....XO...',
			'...XXO...',
			'...XOO...',
			'...XXO...',
			'....XO.X.',
			'...XXO...',
			'...XOO...'
		];
		const cleared = { board: withoutDead(fromRows(rows).board, [{ x: 7, y: 6 }]), ko: null };
		expect(isOver(cleared)).toBe(false);
	});
});
