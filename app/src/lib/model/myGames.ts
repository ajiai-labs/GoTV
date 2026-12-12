// The own last finished games from the KGS archive: for "Meine Partien auf
// KGS" and KataGo-Training (trainingGames.ts, which took over the report "Meine
// letzten 10 Partien mit KataGo" of 01.12.2026). Only finished games
// (KataGo never helps a running one). The game records come from
// files.gokgs.com through the local server (/kgs-sgf/, no CORS there).
import type { GameMistake } from './KataGoEngine';
import { hasFinalScore } from './game/fairPlay.ts';
import { getKgsSgfUrl } from './game/tree';
import type { GameSummary, PlayerColor } from './types';

export const MY_GAMES_COUNT = 10;
// Move numbers where a phase ends (19×19; smaller boards scale down).
const OPENING_END = 50;
const MIDDLE_END = 150;

export type GamePhase = 'opening' | 'middle' | 'endgame';

export function recentOwnGames(
	games: Array<GameSummary>,
	me: string,
	count: number = MY_GAMES_COUNT
): Array<{ summary: GameSummary; color: PlayerColor }> {
	const name = me.toLowerCase();
	return [...games]
		.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
		.flatMap((summary) => {
			if (summary.inPlay || summary.private) return [];
			if (!['ranked', 'free', 'tournament', 'teaching'].includes(summary.type)) return [];
			// The same rule as everywhere (fairPlay.ts): "unknown" is not finished,
			// KataGo must not get such a game (ChatGPT review, 12.12.2026).
			if (!hasFinalScore(summary.score) || summary.score === 'NO_RESULT') return [];
			const color = (['black', 'white'] as const).find(
				(role) => summary.players?.[role]?.name?.toLowerCase() === name
			);
			return color ? [{ summary, color }] : [];
		})
		.slice(0, count);
}

// The own mistakes to check with a real search: picked among the own moves
// only, then the costliest (review 01.12.2026: cut first, ten big mistakes
// of the opponent pushed out a 15-point mistake of your own).
export function ownMistakeCandidates(
	mistakes: Array<GameMistake>,
	color: PlayerColor,
	count: number
): Array<GameMistake> {
	return mistakes.filter((mistake) => mistake.color === color).slice(0, count);
}

// The game record through the local server.
export function localSgfUrl(summary: GameSummary): string {
	return getKgsSgfUrl(summary).replace('https://files.gokgs.com/', '/kgs-sgf/');
}

export function gamePhase(move: number, size: number = 19): GamePhase {
	const scale = (size * size) / (19 * 19);
	if (move <= OPENING_END * scale) return 'opening';
	if (move <= MIDDLE_END * scale) return 'middle';
	return 'endgame';
}
