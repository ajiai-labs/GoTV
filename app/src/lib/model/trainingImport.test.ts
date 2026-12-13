import { afterEach, describe, expect, it } from 'vitest';
import {
	choiceOf,
	choiceValue,
	importCounts,
	loadMyNames,
	readImport,
	rememberMyName
} from './trainingImport.ts';

const GAME = '(;SZ[13]PB[Kiesel]PW[Ponnuki]DT[2026-12-01]RE[W+2.5];B[aa];W[bb])';

describe('imported games (13.12.2026)', () => {
	afterEach(() => localStorage.clear());

	it('reads the players, knows you by your names, and what cannot be evaluated', () => {
		const seen = new Set<string>();
		const mine = readImport('a.sgf', GAME, new Set(), seen, ['ponnuki']);
		expect(mine).toMatchObject({
			black: 'Kiesel',
			white: 'Ponnuki',
			date: '2026-12-01',
			size: 13,
			status: 'ready',
			choice: { mine: true, side: 'white' }
		});
		// Someone else's game: study material, both colours.
		const other = readImport('b.sgf', GAME.replace('Ponnuki', 'Bert'), new Set(), seen, []);
		expect(other.choice).toEqual({ mine: false, side: 'both' });
		// The same file again, one evaluated before, no result, not SGF.
		const files = [
			mine,
			other,
			readImport('c.sgf', GAME, new Set(), seen, []),
			readImport(
				'd.sgf',
				GAME.replace('Kiesel', 'X'),
				new Set([readImport('x', GAME.replace('Kiesel', 'X'), new Set(), new Set(), []).key]),
				seen,
				[]
			),
			readImport('e.sgf', GAME.replace('RE[W+2.5]', 'RE[?]'), new Set(), seen, []),
			readImport('f.sgf', 'kein SGF', new Set(), seen, [])
		];
		expect(importCounts(files)).toEqual({
			ready: 2,
			done: 1,
			twice: 1,
			unfinished: 1,
			empty: 0,
			broken: 1
		});
	});

	it('remembers your names once each', () => {
		rememberMyName('Ponnuki');
		rememberMyName('ponnuki');
		rememberMyName('?');
		expect(loadMyNames()).toEqual(['Ponnuki']);
	});

	it('turns a choice into one value and back', () => {
		for (const value of ['mine-black', 'mine-white', 'study-both', 'study-white'] as const) {
			expect(choiceValue(choiceOf(value))).toBe(value);
		}
	});

	it('tells a game won without play from one without a result; Asian results count (13.12.2026)', () => {
		const read = (text: string) => readImport('x.sgf', text, new Set(), new Set(), []);
		// The user's file: KGS, won by forfeit, no move.
		expect(read('(;SZ[19]PW[andy1975]PB[register]AB[pd][dp]RE[W+Forfeit])')).toMatchObject({
			status: 'empty',
			result: 'W+Forfeit'
		});
		expect(read('(;SZ[19]PB[a]PW[b];B[pd];W[dp])').status).toBe('unfinished');
		expect(read('(;SZ[19]PB[a]PW[b]RE[黑中盘胜];B[pd];W[dp])')).toMatchObject({
			status: 'ready',
			confirmed: true
		});
	});
});
