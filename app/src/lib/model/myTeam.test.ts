// "Meine Mannschaft" (user, 01.12.2026): up to five KGS names, a match-day
// switch for one day, the running games of the mates.
import { describe, expect, it } from 'vitest';
import { cleanPlayers, findTeamGames, isMatchDay, loadMyTeam, today } from './myTeam';
import type { GameChannel } from './types';

function game(id: number, black: string, white: string, extra: Partial<GameChannel> = {}) {
	return {
		id,
		type: 'ranked',
		players: { black: { name: black }, white: { name: white } },
		...extra
	} as GameChannel;
}

describe('my team', () => {
	it('keeps up to five valid KGS names, each once', () => {
		expect(
			cleanPlayers([' anna ', 'ANNA', 'bert', '', 'zu langer name', '1abc', 'c', 'd', 'e', 'f'])
		).toEqual(['anna', 'bert', 'c', 'd', 'e']);
	});

	it('has the match day on for the day it was turned on only', () => {
		const day = new Date(2026, 11, 6, 14, 0);
		expect(today(day)).toBe('2026-12-06');
		const team = { players: ['anna'], matchDay: '2026-12-06' };
		expect(isMatchDay(team, day)).toBe(true);
		expect(isMatchDay(team, new Date(2026, 11, 7, 9, 0))).toBe(false);
	});

	it('finds running games of the mates, never finished or private ones', () => {
		const games = [
			game(1, 'zed', 'Bert'),
			game(2, 'anna', 'bert'), // two mates: once
			game(3, 'anna', 'x', { over: true }),
			game(4, 'anna', 'y', { private: true }),
			game(5, 'carl', 'z')
		];
		expect(
			findTeamGames(games, ['anna', 'bert']).map((item) => [item.player, item.game.id])
		).toEqual([
			['anna', 2],
			['bert', 1]
		]);
	});

	it('reads a broken entry as an empty team', () => {
		const storage = { getItem: () => '{broken' } as unknown as Storage;
		expect(loadMyTeam(storage)).toEqual({ players: [], matchDay: null });
	});
});
