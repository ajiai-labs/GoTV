// "Meine Mannschaft" (user, 01.12.2026, Go-Bundesliga): up to five KGS names
// of the team mates. While "Spieltag" is on, GoTV brings every running game
// of them into the Brettübersicht by itself; your own game is there as its
// preview anyway (gotv.boardsOwnGame). The switch holds for the day it was
// turned on - the next day it is off again, so a forgotten switch does not
// pull a mate's evening game in. (On 26.11.2026 a line-up by typed names was
// turned down - "die Fenster holt man sich über Beobachten"; the user asked
// for it now, for match days.)
import { isGamePlaying } from './game';
import type { GameChannel } from './types';

export const MY_TEAM_KEY = 'gotv.myTeam';
export const MY_TEAM_MAX = 5;
// KGS names: letters and digits, at most 10.
const KGS_NAME = /^[A-Za-z][A-Za-z0-9]{0,9}$/;

export type MyTeam = {
	players: Array<string>;
	// The day (YYYY-MM-DD, local) "Spieltag" was turned on, or null.
	matchDay: string | null;
};

export function today(now: Date = new Date()): string {
	const pad = (n: number) => String(n).padStart(2, '0');
	return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// Trimmed, valid KGS names, each once (any case), at most MY_TEAM_MAX.
export function cleanPlayers(names: Array<unknown>): Array<string> {
	const players: Array<string> = [];
	for (const name of names) {
		if (typeof name !== 'string') continue;
		const trimmed = name.trim();
		if (!KGS_NAME.test(trimmed)) continue;
		if (players.some((p) => p.toLowerCase() === trimmed.toLowerCase())) continue;
		players.push(trimmed);
		if (players.length === MY_TEAM_MAX) break;
	}
	return players;
}

export function isValidKgsName(name: string): boolean {
	return KGS_NAME.test(name.trim());
}

export function loadMyTeam(storage: Storage = window.localStorage): MyTeam {
	try {
		const value = JSON.parse(storage.getItem(MY_TEAM_KEY) ?? '{}') as Record<string, unknown>;
		return {
			players: cleanPlayers(Array.isArray(value.players) ? value.players : []),
			matchDay: typeof value.matchDay === 'string' ? value.matchDay : null
		};
	} catch {
		return { players: [], matchDay: null }; // storage disabled or broken entry
	}
}

export function saveMyTeam(team: MyTeam, storage: Storage = window.localStorage) {
	try {
		storage.setItem(MY_TEAM_KEY, JSON.stringify(team));
	} catch {
		// not remembered without storage
	}
}

// "Spieltag" is on today only.
export function isMatchDay(team: MyTeam, now: Date = new Date()): boolean {
	return team.matchDay === today(now);
}

export type TeamGame = { player: string; game: GameChannel };

// The running games of the team mates (KGS list of active games), in the
// order of the team list; a game of two mates once. Never private games
// (KGS keeps observers out) or finished ones (joining those logs out).
export function findTeamGames(
	activeGames: Array<GameChannel>,
	players: Array<string>
): Array<TeamGame> {
	const found: Array<TeamGame> = [];
	for (const player of players) {
		const wanted = player.toLowerCase();
		for (const game of activeGames) {
			if (game.over || game.private || !isGamePlaying(game)) continue;
			const names = [game.players?.white?.name, game.players?.black?.name];
			if (!names.some((name) => !!name && name.toLowerCase() === wanted)) continue;
			if (found.some((item) => item.game.id === game.id)) continue;
			found.push({ player, game });
		}
	}
	return found;
}
