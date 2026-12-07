import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getMainLine, getNodeMove } from './ReplayVariation.ts';
import { getSgfPlayerNames, parseSgf } from './sgf.ts';
import { positionSgf } from './positionSgf.ts';

const final = readFileSync('../public/tv/em-finale-2026.sgf', 'utf8');

describe('positionSgf', () => {
	it('keeps the line up to the position and the game move there, nothing else', () => {
		const tree = parseSgf(
			'(;SZ[9]KM[6.5]PB[Ann]PW[Bo]C[hello];B[ee]C[good];W[cc](;B[gg];W[dd])(;B[cg]))'
		);
		const sgf = positionSgf(tree, 1);
		expect(sgf).not.toBeNull();
		expect(sgf).not.toContain('C[');
		expect(sgf).not.toContain('cg');
		const copy = parseSgf(sgf as string);
		const main = getMainLine(copy);
		// root, B ee, W cc (the game's move after position 1)
		expect(main).toHaveLength(3);
		expect(getNodeMove(copy, main[2])).toEqual({ x: 2, y: 2 });
		expect(getSgfPlayerNames(copy)).toEqual({ black: 'Ann', white: 'Bo' });
		expect(sgf).toContain('SZ[9]');
		expect(sgf).toContain('KM[6.5]');
	});

	it('takes the whole line when the position is the last move', () => {
		const tree = parseSgf('(;SZ[9];B[ee];W[cc])');
		expect(getMainLine(parseSgf(positionSgf(tree, 2) as string))).toHaveLength(3);
		expect(positionSgf(tree, 3)).toBeNull();
		expect(positionSgf(tree, -1)).toBeNull();
	});

	it('stays small for a whole tournament game', () => {
		const tree = parseSgf(final);
		const sgf = positionSgf(tree, 150) as string;
		expect(sgf.length).toBeLessThan(2500);
		expect(getMainLine(parseSgf(sgf))).toHaveLength(152);
	});
});
