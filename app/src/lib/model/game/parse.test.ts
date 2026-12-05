import { describe, expect, it } from 'vitest';
import { parseFlatRules, parseGameChannel, parseGameSummary } from './parse';

// A game list entry as KGS sends it: the rules are fields of the channel.
const ENTRY = {
	channelId: 7,
	gameType: 'ranked',
	roomId: 1,
	moveNum: 12,
	size: 13,
	komi: 0,
	handicap: 2,
	players: { white: { name: 'anna', rank: '2d' }, black: { name: 'bert', rank: '1k' } }
};

describe('rules of a game list entry', () => {
	it('keeps size and handicap with komi 0 (they used to be dropped)', () => {
		const game = parseGameChannel(null, ENTRY);
		expect(game.rules).toEqual({ size: 13, komi: 0, handicap: 2 });
	});

	it('takes the time system and the rule set, if KGS sends them', () => {
		const rules = parseFlatRules({
			...ENTRY,
			rules: 'chinese',
			timeSystem: 'byo_yomi',
			mainTime: 1800,
			byoYomiTime: 30,
			byoYomiPeriods: 5
		});
		expect(rules).toEqual({
			size: 13,
			komi: 0,
			handicap: 2,
			rules: 'chinese',
			timeSystem: 'byo_yomi',
			mainTime: 1800,
			byoYomiTime: 30,
			byoYomiPeriods: 5
		});
		// The rule set as text never replaces the rules object.
		const game = parseGameChannel(null, { ...ENTRY, rules: 'chinese', timeSystem: 'absolute' });
		expect(game.rules).toMatchObject({ size: 13, rules: 'chinese', timeSystem: 'absolute' });
	});

	it('keeps the time of a joined game when the list sends the entry again', () => {
		const joined = parseGameChannel(null, ENTRY);
		joined.rules = { ...joined.rules!, timeSystem: 'byo_yomi', mainTime: 600 };
		const again = parseGameChannel(joined, { ...ENTRY, moveNum: 13 });
		expect(again.rules).toMatchObject({ size: 13, timeSystem: 'byo_yomi', mainTime: 600 });
	});

	it('leaves entries without rules alone', () => {
		expect(parseFlatRules({ channelId: 1, gameType: 'challenge' })).toBeNull();
	});

	it('keeps the time rules of an archive summary when KGS sends them (review 01.12.2026)', () => {
		const summary = parseGameSummary({
			gameType: 'ranked',
			timestamp: '2026-11-30T20:00:00.000Z',
			size: 19,
			komi: 6.5,
			timeSystem: 'byo_yomi',
			mainTime: 600,
			byoYomiTime: 30,
			byoYomiPeriods: 5,
			players: {}
		});
		expect(summary.rules).toMatchObject({
			timeSystem: 'byo_yomi',
			mainTime: 600,
			byoYomiPeriods: 5
		});
		expect(parseGameSummary({ gameType: 'free', size: 9, komi: 5.5, players: {} }).rules).toEqual({
			size: 9,
			komi: 5.5
		});
	});
});

describe('parseGameSummary - a draw (Codex, 05.12.2026)', () => {
	it('keeps the score 0 (jigo) - else a finished archive game counts as running', () => {
		const summary = parseGameSummary({
			gameType: 'ranked',
			timestamp: '2026-12-05T10:00:00Z',
			size: 19,
			players: {},
			score: 0
		});
		expect(summary.score).toBe(0);
	});
});
