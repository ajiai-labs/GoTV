import { afterEach, describe, expect, it } from 'vitest';
import { getMainLine } from './ReplayVariation.ts';
import { parseSgf } from './sgf.ts';
import { lineOf, loadEvaluation, saveEvaluation } from './savedEvaluations.ts';

const SGF = '(;SZ[9];B[ee];W[cc];B[gg];W[])';

describe('saved evaluations', () => {
	afterEach(() => localStorage.clear());

	it('keeps a whole-game evaluation by move numbers and gives it back for the same game', () => {
		const tree = parseSgf(SGF);
		const main = getMainLine(tree);
		expect(lineOf(tree)).toBe('4,4.2,2.6,6.-');
		saveEvaluation(
			'url:a.sgf',
			tree,
			'b18.bin.gz',
			{
				evals: main.map((nodeId, move) => ({ nodeId, move, winRate: 0.5, scoreLead: move })),
				confirmed: [
					{
						move: 2,
						nodeId: main[2],
						beforeNodeId: main[1],
						color: 'white',
						pointsLost: 6,
						winRateLost: 0.2
					}
				],
				checked: 3
			},
			1234
		);
		// The same game read again: other node ids, same moves.
		const again = parseSgf('(;SZ[9]C[hi];B[ee];W[cc];B[gg];W[])');
		const ids = getMainLine(again);
		const saved = loadEvaluation('url:a.sgf', again);
		expect(saved).toMatchObject({ savedAt: 1234, net: 'b18.bin.gz', checked: 3 });
		expect(saved?.evals.map((item) => item.nodeId)).toEqual(ids);
		expect(saved?.confirmed[0]).toMatchObject({
			move: 2,
			nodeId: ids[2],
			beforeNodeId: ids[1],
			pointsLost: 6
		});
	});

	it('gives nothing for another game under the same key or an unknown game', () => {
		const tree = parseSgf(SGF);
		saveEvaluation('text:x', tree, null, { evals: [], confirmed: [], checked: 0 });
		expect(loadEvaluation('text:x', parseSgf('(;SZ[9];B[ee];W[dd])'))).toBeNull();
		expect(loadEvaluation('text:y', tree)).toBeNull();
		expect(loadEvaluation('text:x', tree)).toMatchObject({ net: null });
	});

	it('keeps the newest 20 games', () => {
		const tree = parseSgf(SGF);
		for (let i = 0; i < 25; i++)
			saveEvaluation(`g${i}`, tree, null, { evals: [], confirmed: [], checked: 0 });
		expect(loadEvaluation('g24', tree)).not.toBeNull();
		expect(loadEvaluation('g4', tree)).toBeNull();
		expect(loadEvaluation('g5', tree)).not.toBeNull();
	});
});
