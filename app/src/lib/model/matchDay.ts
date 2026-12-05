// Spieltag in der Brettübersicht (user, 05.12.2026): the team's score on the
// boards ("Mannschaft 2 : 1") and, afterwards, the finished games as one ZIP
// - each as SGF, with a list of the results. Only results and finished
// games: nothing here helps a game that still runs (DGoB-Bundesliga rules).
import { getWinningColor } from './game/display';
import { isInTeam } from './myTeam';
import { writeSgf } from './SgfWriter';
import { safeFileName } from './tournamentArchive';
import type { GameChannel, PlayerColor } from './types';
import { makeZip } from '../util/zip';

export type TeamScore = {
	wins: number;
	losses: number;
	// Over without a winner (jigo, no result).
	open: number;
	running: number;
};

// The colour a team member plays in this game; none if no member plays, or
// two members play each other.
export function teamColor(
	game: Pick<GameChannel, 'players'>,
	players: Array<string>
): PlayerColor | null {
	const black = isInTeam(players, game.players?.black?.name);
	const white = isInTeam(players, game.players?.white?.name);
	if (black === white) return null;
	return black ? 'black' : 'white';
}

// The team's score over these games, or null when none is a team game.
export function teamScore(games: Array<GameChannel>, players: Array<string>): TeamScore | null {
	const score: TeamScore = { wins: 0, losses: 0, open: 0, running: 0 };
	let any = false;
	for (const game of games) {
		const color = teamColor(game, players);
		if (!color) continue;
		any = true;
		if (!game.over) {
			score.running++;
			continue;
		}
		const winner = getWinningColor(game.score);
		if (!winner) score.open++;
		else if (winner === color) score.wins++;
		else score.losses++;
	}
	return any ? score : null;
}

export type MatchDayGame = {
	// "Brett 1", "Eigene Partie" - the start of the file name.
	label: string;
	game: GameChannel;
	// The result as shown, e.g. "W+Aufgabe".
	result: string;
};

// The finished games as one ZIP: a folder per day, "Brett 1 Weiß - Schwarz.sgf"
// and a list of the results. Games without moves are left out; none left:
// null.
export function matchDayArchive(
	games: Array<MatchDayGame>,
	folder: string,
	listName: string
): Uint8Array<ArrayBuffer> | null {
	const encoder = new TextEncoder();
	const base = safeFileName(folder);
	const entries = [];
	const lines = [];
	for (const { label, game, result } of games) {
		if (!game.over || !game.tree) continue;
		const white = game.players?.white?.name ?? '?';
		const black = game.players?.black?.name ?? '?';
		const name = safeFileName(`${label} ${white} - ${black}`);
		entries.push({ name: `${base}/${name}.sgf`, data: encoder.encode(writeSgf(game.tree)) });
		lines.push(`${label}: ${white} - ${black}  ${result}`);
	}
	if (!entries.length) return null;
	entries.push({
		name: `${base}/${safeFileName(listName)}.txt`,
		data: encoder.encode(lines.join('\n') + '\n')
	});
	return makeZip(entries);
}
