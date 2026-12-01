// "Spannende Partien": byo-yomi or time trouble from KGS' clocks, never an engine.
import { describe, expect, it } from 'vitest';
import { gameTension } from './tension';

describe('game tension', () => {
	it('finds byo-yomi, Canadian overtime and time trouble', () => {
		expect(
			gameTension({ clocks: { black: { time: 25, periodsLeft: 3 }, white: { time: 900 } } })
		).toBe('overtime');
		expect(gameTension({ clocks: { white: { time: 200, stonesLeft: 7 } } })).toBe('overtime');
		expect(gameTension({ clocks: { black: { time: 45 }, white: { time: 600 } } })).toBe('lowTime');
		expect(gameTension({ clocks: { black: { time: 1200 }, white: { time: 600 } } })).toBeNull();
		expect(gameTension({ over: true, clocks: { black: { time: 10, periodsLeft: 1 } } })).toBeNull();
		expect(gameTension({})).toBeNull(); // not joined yet: no clocks
	});
});
