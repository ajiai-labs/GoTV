// "Meine letzten 10 Partien mit KataGo" (user, 01.12.2026): the own last
// finished games from the KGS archive, each evaluated like "Ganze Partie
// auswerten" - where do I lose the most points: opening, middle game or
// endgame, and my three costliest mistakes to open. Only finished games
// (KataGo never helps a running one). The game records come from
// files.gokgs.com through the local server (/kgs-sgf/, no CORS there).
import type { GameMistake } from './KataGoEngine';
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
			if (!summary.score || summary.score === 'UNFINISHED' || summary.score === 'NO_RESULT')
				return [];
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

export type MyMistake = GameMistake & { summary: GameSummary; sgfUrl: string };

export type MyGamesReport = {
	games: number;
	byPhase: Record<GamePhase, { mistakes: number; points: number }>;
	worst: Array<MyMistake>;
};

export function summarizeMyGames(
	results: Array<{ summary: GameSummary; mistakes: Array<GameMistake> }>
): MyGamesReport {
	const byPhase: MyGamesReport['byPhase'] = {
		opening: { mistakes: 0, points: 0 },
		middle: { mistakes: 0, points: 0 },
		endgame: { mistakes: 0, points: 0 }
	};
	const all: Array<MyMistake> = [];
	for (const { summary, mistakes } of results) {
		for (const mistake of mistakes) {
			const phase = byPhase[gamePhase(mistake.move, summary.rules?.size ?? 19)];
			phase.mistakes++;
			phase.points += mistake.pointsLost;
			all.push({ ...mistake, summary, sgfUrl: localSgfUrl(summary) });
		}
	}
	return {
		games: results.length,
		byPhase,
		worst: all.sort((a, b) => b.pointsLost - a.pointsLost).slice(0, 3)
	};
}
