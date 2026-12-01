// Statistik aus dem KGS-Archiv (user, 01.12.2026): wins and losses of a
// player from the archive KGS sends with the profile - by colour, by the
// opponent's rank, by game type, board size and tempo, how the games ended,
// and the latest form. Only the archive list (no extra requests).
import { getGameTimeSpeed, getWinningColor, type GameTimeSpeed } from './game/display';
import type { GameRole, GameSummary } from './types';
import { parseRankVal } from './user';

export type Tally = { wins: number; losses: number };

export type ArchiveStats = {
	total: Tally;
	byColor: Record<'black' | 'white', Tally>;
	// Against stronger / equally strong / weaker opponents (ranks at the time).
	byOpponent: Record<'stronger' | 'equal' | 'weaker', Tally>;
	byType: Record<'ranked' | 'other', Tally>;
	bySize: Record<string, Tally>;
	bySpeed: Partial<Record<GameTimeSpeed, Tally>>;
	// How the won / lost games ended.
	endings: Record<'resign' | 'time' | 'points' | 'forfeit', Tally>;
	// The latest results, newest first ('W' win, 'L' loss).
	form: Array<'W' | 'L'>;
};

const FORM_LENGTH = 10;

function tally(): Tally {
	return { wins: 0, losses: 0 };
}

function count(target: Tally, won: boolean) {
	if (won) target.wins++;
	else target.losses++;
}

// Ranks on one line: 1k right below 1d (KGS' values skip zero).
function rankLine(rank: string | undefined): number | null {
	if (!rank) return null;
	const value = parseRankVal(rank);
	if (value <= -9999) return null;
	return value > 0 ? value : value + 1;
}

function ending(score: GameSummary['score']): keyof ArchiveStats['endings'] {
	if (typeof score === 'number') return 'points';
	if (typeof score === 'string' && score.endsWith('RESIGN')) return 'resign';
	if (typeof score === 'string' && score.endsWith('TIME')) return 'time';
	return 'forfeit';
}

export function archiveStats(games: Array<GameSummary>, player: string): ArchiveStats {
	const stats: ArchiveStats = {
		total: tally(),
		byColor: { black: tally(), white: tally() },
		byOpponent: { stronger: tally(), equal: tally(), weaker: tally() },
		byType: { ranked: tally(), other: tally() },
		bySize: {},
		bySpeed: {},
		endings: { resign: tally(), time: tally(), points: tally(), forfeit: tally() },
		form: []
	};
	const name = player.toLowerCase();
	const sorted = [...games].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
	for (const game of sorted) {
		if (game.inPlay || game.type === 'review' || game.type === 'rengo_review') continue;
		const winner = getWinningColor(game.score);
		if (winner !== 'black' && winner !== 'white') continue; // unfinished, no result
		const role = (['black', 'white'] as Array<GameRole>).find(
			(r) => game.players?.[r]?.name?.toLowerCase() === name
		);
		if (role !== 'black' && role !== 'white') continue;
		const won = winner === role;
		count(stats.total, won);
		count(stats.byColor[role], won);
		count(stats.byType[game.type === 'ranked' ? 'ranked' : 'other'], won);
		const size = String(game.rules?.size ?? 19);
		count((stats.bySize[size] ??= tally()), won);
		if (game.rules?.timeSystem) {
			count((stats.bySpeed[getGameTimeSpeed(game.rules)] ??= tally()), won);
		}
		count(stats.endings[ending(game.score)], won);
		const mine = rankLine(game.players?.[role]?.rank);
		const theirs = rankLine(game.players?.[role === 'black' ? 'white' : 'black']?.rank);
		if (mine !== null && theirs !== null) {
			const side = theirs > mine ? 'stronger' : theirs < mine ? 'weaker' : 'equal';
			count(stats.byOpponent[side], won);
		}
		if (stats.form.length < FORM_LENGTH) stats.form.push(won ? 'W' : 'L');
	}
	return stats;
}

// Share of wins in percent, or null without games.
export function winPercent(item: Tally): number | null {
	const games = item.wins + item.losses;
	return games ? Math.round((item.wins / games) * 100) : null;
}
