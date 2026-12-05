import { describe, expect, it } from 'vitest';
import { mistakeSummaries, neighbourMistakes } from './gameSummary.ts';

describe('mistakeSummaries', () => {
	it('counts the confirmed mistakes of each colour and their points', () => {
		const result = mistakeSummaries([
			{ color: 'white', pointsLost: 4.2 },
			{ color: 'black', pointsLost: 2.5 },
			{ color: 'white', pointsLost: 3 }
		]);
		expect(result.black).toEqual({ color: 'black', count: 1, points: 2.5 });
		expect(result.white).toEqual({ color: 'white', count: 2, points: 7.2 });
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
