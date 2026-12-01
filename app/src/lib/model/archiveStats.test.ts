// Statistik aus dem KGS-Archiv: wins and losses by colour, opponent's rank,
// type, size, tempo, ending, and the latest form.
import { describe, expect, it } from 'vitest';
import { archiveStats, winPercent } from './archiveStats';
import type { GameSummary } from './types';

function game(
	timestamp: string,
	black: [string, string],
	white: [string, string],
	score: GameSummary['score'],
	extra: Partial<GameSummary> = {}
): GameSummary {
	return {
		timestamp,
		type: 'ranked',
		rules: { size: 19, komi: 6.5, timeSystem: 'byo_yomi', mainTime: 1800 },
		players: {
			black: { name: black[0], rank: black[1] },
			white: { name: white[0], rank: white[1] }
		},
		score,
		...extra
	} as GameSummary;
}

describe('archive statistics', () => {
	const games = [
		game('2026-11-30T20:00:00Z', ['andy1975', '1k'], ['kim', '1d'], 'B+RESIGN'), // won vs stronger
		game('2026-11-29T20:00:00Z', ['bert', '2k'], ['Andy1975', '1k'], 12.5), // black +12.5: lost
		game('2026-11-28T20:00:00Z', ['andy1975', '1k'], ['carl', '1k'], 'W+TIME', { type: 'free' }),
		game('2026-11-27T20:00:00Z', ['dora', '3k'], ['andy1975', '1k'], -3.5, {
			rules: { size: 13, komi: 6.5 }
		}),
		game('2026-11-26T20:00:00Z', ['andy1975', '1k'], ['x', '2k'], 'UNFINISHED'),
		game('2026-11-25T20:00:00Z', ['andy1975', '1k'], ['y', '2k'], 'B+RESIGN', { type: 'review' })
	];

	it('counts only finished games of the player, newest form first', () => {
		const stats = archiveStats(games, 'ANDY1975');
		expect(stats.total).toEqual({ wins: 2, losses: 2 });
		expect(stats.form).toEqual(['W', 'L', 'L', 'W']);
		expect(stats.byColor).toEqual({
			black: { wins: 1, losses: 1 },
			white: { wins: 1, losses: 1 }
		});
	});

	it('sorts by opponent strength, type, size, tempo and ending', () => {
		const stats = archiveStats(games, 'andy1975');
		// 1d is one rank above 1k (KGS skips zero).
		expect(stats.byOpponent).toEqual({
			stronger: { wins: 1, losses: 0 },
			equal: { wins: 0, losses: 1 },
			weaker: { wins: 1, losses: 1 }
		});
		expect(stats.byType).toEqual({ ranked: { wins: 2, losses: 1 }, other: { wins: 0, losses: 1 } });
		expect(stats.bySize).toEqual({ '19': { wins: 1, losses: 2 }, '13': { wins: 1, losses: 0 } });
		expect(stats.bySpeed.normal).toEqual({ wins: 1, losses: 2 });
		expect(stats.endings).toEqual({
			resign: { wins: 1, losses: 0 },
			time: { wins: 0, losses: 1 },
			points: { wins: 1, losses: 1 },
			forfeit: { wins: 0, losses: 0 }
		});
		expect(winPercent(stats.total)).toBe(50);
		expect(winPercent({ wins: 0, losses: 0 })).toBeNull();
	});
});
