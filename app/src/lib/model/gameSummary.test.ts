import { describe, expect, it } from 'vitest';
import { parseSgf } from './sgf.ts';
import { getMainLine } from './ReplayVariation.ts';
import { neighbourMistakes, playerSummaries } from './gameSummary.ts';

describe('playerSummaries', () => {
	it('averages the points each colour lost and counts the big losses', () => {
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg];B[dd];W[ee])');
		const line = getMainLine(tree);
		// black's lead after each move: B -1 (lost 1.5), W +3 (lost 4),
		// B +3.5 (gained), W +5 (lost 1.5)
		const leads = [0.5, -1, 3, 3.5, 5];
		const evals = line.map((nodeId, move) => ({
			nodeId,
			move,
			winRate: 0.5,
			scoreLead: leads[move]
		}));
		const result = playerSummaries(evals, tree);
		expect(result.black).toEqual({ color: 'black', moves: 2, averageLoss: 0.75, bigLosses: 0 });
		expect(result.white).toEqual({ color: 'white', moves: 2, averageLoss: 2.75, bigLosses: 1 });
	});
});

describe('neighbourMistakes', () => {
	it('finds the mistakes before and after the shown move', () => {
		const mistakes = [{ move: 40 }, { move: 12 }, { move: 90 }];
		expect(neighbourMistakes(mistakes, 0)).toEqual({ previous: null, next: { move: 12 } });
		// At the position before move 40: the next one is 90.
		expect(neighbourMistakes(mistakes, 39)).toEqual({ previous: { move: 12 }, next: { move: 90 } });
		expect(neighbourMistakes(mistakes, 200)).toEqual({ previous: { move: 90 }, next: null });
	});
});
