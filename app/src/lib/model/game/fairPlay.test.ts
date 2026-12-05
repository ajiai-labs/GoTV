import { describe, expect, it } from 'vitest';
import { hasFinalScore, isRunningMatch } from './fairPlay.ts';

describe('fair play: is the game still being played?', () => {
	it('a running game is, a finished one is not', () => {
		expect(isRunningMatch({ type: 'ranked', over: false })).toBe(true);
		expect(isRunningMatch({ type: 'ranked', over: true, score: 'B+RESIGN' })).toBe(false);
	});

	it('a review or demonstration without a final result may be a clone of a running game', () => {
		expect(isRunningMatch({ type: 'demonstration', over: false })).toBe(true);
		expect(isRunningMatch({ type: 'review', over: false, score: 'UNFINISHED' })).toBe(true);
		expect(isRunningMatch({ type: 'review', over: false, score: 3.5 })).toBe(false);
		expect(isRunningMatch({ type: 'rengo_review', over: false, score: 'W+TIME' })).toBe(false);
	});

	it('knows which scores end a game', () => {
		expect(hasFinalScore(0.5)).toBe(true);
		expect(hasFinalScore('NO_RESULT')).toBe(true);
		expect(hasFinalScore('UNKNOWN')).toBe(false);
		expect(hasFinalScore(undefined)).toBe(false);
	});

	it('a loaded archive game carries its result in the game summary (Codex, 05.12.2026)', () => {
		const summary = { timestamp: 't', type: 'ranked' as const, rules: { size: 19 }, players: {} };
		expect(
			isRunningMatch({ type: 'review', over: false, summary: { ...summary, score: 'B+RESIGN' } })
		).toBe(false);
		expect(isRunningMatch({ type: 'review', over: false, summary })).toBe(true);
	});
});
