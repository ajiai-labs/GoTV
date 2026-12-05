import { describe, expect, it } from 'vitest';
import { parseSgf } from './sgf.ts';
import { layoutTree } from './treeLayout.ts';
import { getMainLine, playVariationLine } from './ReplayVariation.ts';

describe('layoutTree', () => {
	it('puts the main line in the top row and each variation below its move', () => {
		// main: B aa, W bb, B cc; a variation instead of W bb (W dd, B ee) and
		// one instead of B cc (B ff).
		const tree = parseSgf('(;SZ[9];B[aa](;W[bb](;B[cc])(;B[ff]))(;W[dd];B[ee]))');
		const layout = layoutTree(tree);
		const at = (col: number, row: number) =>
			layout.cells.find((cell) => cell.col === col && cell.row === row);
		expect(layout.cols).toBe(4);
		// Row 0: root, B aa, W bb, B cc.
		expect([0, 1, 2, 3].map((col) => at(col, 0)?.color ?? null)).toEqual([
			null,
			'black',
			'white',
			'black'
		]);
		// W dd (move 2) and B ee in row 1; B ff (move 3) would overlap them
		// there and goes to row 2.
		expect(at(2, 1)?.color).toBe('white');
		expect(at(3, 1)?.color).toBe('black');
		expect(at(3, 2)?.color).toBe('black');
		expect(layout.cells).toHaveLength(7);
		expect(layout.rows).toBe(3);
	});

	it('lays a long game without variations in one row', () => {
		const moves = Array.from(
			{ length: 300 },
			(_, i) =>
				(i % 2 ? ';W[' : ';B[') + 'abcdefghi'[i % 9] + 'abcdefghi'[Math.floor(i / 9) % 9] + ']'
		).join('');
		const layout = layoutTree(parseSgf('(;SZ[9]' + moves + ')'));
		expect(layout.rows).toBe(1);
		expect(layout.cols).toBe(301);
	});

	it('shows a line laid after the last game move in its own row (Codex, 05.12.2026)', () => {
		const tree = parseSgf('(;SZ[9];B[aa];W[bb])');
		const end = getMainLine(tree)[2];
		const laid = playVariationLine(tree, end, [
			{ x: 4, y: 4 },
			{ x: 5, y: 5 }
		])!;
		const layout = layoutTree(laid.tree);
		expect(layout.rows).toBe(2);
		expect(layout.cells.filter((cell) => cell.row === 0)).toHaveLength(3);
		expect(layout.cells.filter((cell) => cell.row === 1).map((cell) => cell.col)).toEqual([3, 4]);
	});
});
