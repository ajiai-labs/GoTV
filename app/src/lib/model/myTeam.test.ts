// "Meine Mannschaft" (user, 01.12.2026): four KGS names (you and three mates),
// a switch in the settings, a match-day switch for one day, the running games
// of the mates.
import { describe, expect, it } from 'vitest';
import {
	addPlayer,
	cleanPlayers,
	findTeamGames,
	isInTeam,
	isMatchDay,
	loadMyTeam,
	removePlayer,
	today
} from './myTeam';
import type { GameChannel } from './types';

function game(id: number, black: string, white: string, extra: Partial<GameChannel> = {}) {
	return {
		id,
		type: 'ranked',
		players: { black: { name: black }, white: { name: white } },
		...extra
	} as GameChannel;
}

function storageWith(value: unknown) {
	return { getItem: () => JSON.stringify(value) } as unknown as Storage;
}

describe('my team', () => {
	it('keeps up to four valid KGS names, each once', () => {
		expect(
			cleanPlayers([' anna ', 'ANNA', 'bert', '', 'zu langer name', '1abc', 'c', 'd', 'e'])
		).toEqual(['anna', 'bert', 'c', 'd']);
	});

	it('takes a player in once, and no fifth', () => {
		expect(addPlayer(['anna'], 'Bert')).toEqual(['anna', 'Bert']);
		expect(addPlayer(['anna', 'Bert'], 'bert')).toEqual(['anna', 'Bert']);
		expect(addPlayer(['a', 'b', 'c', 'd'], 'e')).toEqual(['a', 'b', 'c', 'd']);
		expect(removePlayer(['anna', 'Bert'], 'BERT')).toEqual(['anna']);
		expect(isInTeam(['anna'], 'ANNA')).toBe(true);
		expect(isInTeam(['anna'], null)).toBe(false);
	});

	it('has the match day on for the day it was turned on only', () => {
		const day = new Date(2026, 11, 6, 14, 0);
		expect(today(day)).toBe('2026-12-06');
		const team = { enabled: true, players: ['anna'], matchDay: '2026-12-06' };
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

	it('leaves your own game to the preview of the overview', () => {
		const games = [game(1, 'me', 'x'), game(2, 'anna', 'y')];
		expect(findTeamGames(games, ['ME', 'anna'], 'me').map((item) => item.game.id)).toEqual([2]);
	});

	it('reads a broken entry as an empty team, turned off', () => {
		const storage = { getItem: () => '{broken' } as unknown as Storage;
		expect(loadMyTeam(storage)).toEqual({ enabled: false, players: [], matchDay: null });
	});

	it('keeps the switch, and turns it on for names saved before it existed', () => {
		expect(loadMyTeam(storageWith({ enabled: false, players: ['anna'] })).enabled).toBe(false);
		expect(loadMyTeam(storageWith({ players: ['anna'], matchDay: null })).enabled).toBe(true);
		expect(loadMyTeam(storageWith({ players: [] })).enabled).toBe(false);
	});
});
