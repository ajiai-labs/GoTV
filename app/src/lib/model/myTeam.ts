// "Meine Mannschaft" (user, 01.12.2026, Go-Bundesliga): the four KGS names of
// a team - your own and those of your three mates; each plays with their own
// account, there is no team account. Turned on in the settings
// ("Mannschaftsfunktion aktivieren"); then every player profile can take a
// player into the team. While "Spieltag" is on (a switch on Beobachten) and
// you are logged in with one of the four names, GoTV brings every running
// game of the mates into the Brettübersicht by itself; your own game is there
// as its preview anyway (gotv.boardsOwnGame). The switch holds for the day it
// was turned on - the next day it is off again, so a forgotten switch does
// not pull a mate's evening game in. Turned off, the function keeps the names.
import { isGamePlaying } from './game';
import type { GameChannel } from './types';

export const MY_TEAM_KEY = 'gotv.myTeam';
// Four boards: you and three mates (user, 01.12.2026).
export const MY_TEAM_MAX = 4;
// KGS names: letters and digits, at most 10.
const KGS_NAME = /^[A-Za-z][A-Za-z0-9]{0,9}$/;

export type MyTeam = {
	// "Mannschaftsfunktion aktivieren" (settings).
	enabled: boolean;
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
		const players = cleanPlayers(Array.isArray(value.players) ? value.players : []);
		return {
			// Saved before the switch existed: on when names were entered.
			enabled: typeof value.enabled === 'boolean' ? value.enabled : players.length > 0,
			players,
			matchDay: typeof value.matchDay === 'string' ? value.matchDay : null
		};
	} catch {
		return { enabled: false, players: [], matchDay: null }; // storage disabled or broken entry
	}
}

export function saveMyTeam(team: MyTeam, storage: Storage = window.localStorage) {
	try {
		storage.setItem(MY_TEAM_KEY, JSON.stringify(team));
	} catch {
		// not remembered without storage
	}
}

export function isInTeam(players: Array<string>, name: string | null | undefined): boolean {
	const wanted = name?.toLowerCase();
	return !!wanted && players.some((player) => player.toLowerCase() === wanted);
}

// Taken in from a profile: at the end, unless already in or the team is full.
export function addPlayer(players: Array<string>, name: string): Array<string> {
	if (isInTeam(players, name) || players.length >= MY_TEAM_MAX) return players;
	return cleanPlayers([...players, name]);
}

export function removePlayer(players: Array<string>, name: string): Array<string> {
	return players.filter((player) => player.toLowerCase() !== name.toLowerCase());
}

// "Spieltag" is on today only.
export function isMatchDay(team: MyTeam, now: Date = new Date()): boolean {
	return team.matchDay === today(now);
}

export type TeamGame = { player: string; game: GameChannel };

// The running games of the team mates (KGS list of active games), in the
// order of the team list; a game of two mates once. Never private games
// (KGS keeps observers out) or finished ones (joining those logs out).
// Without `me`: your own game is the overview's own preview, never a board.
export function findTeamGames(
	activeGames: Array<GameChannel>,
	players: Array<string>,
	me?: string | null
): Array<TeamGame> {
	const found: Array<TeamGame> = [];
	for (const player of players) {
		if (isInTeam([player], me)) continue;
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
