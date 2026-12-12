// One key per KGS game (12.12.2026): a finished game opened from its window,
// as a review or from KGS's archive shares bookmarks, variations, evaluation
// and exercises. The key is the one of its archive record
// ("url:/kgs-sgf/…"), found over the time stamp KGS gives every game.
import { hasFinalScore } from './fairPlay.ts';
import { localSgfUrl } from '../myGames.ts';
import type { GameChannel, GameSummary, Index } from '../types.ts';

// Null for a game that is not (yet) in an archive GoTV has read, has no final
// result or is private. An unfinished game must never get a record address:
// it would be offered for the analysis, though it can go on (fair play).
export function archiveRecordUrl(
	game: GameChannel,
	summariesByUser: Index<Array<GameSummary>>
): string | null {
	const timestamp = game.summary?.timestamp;
	if (!timestamp) return null;
	for (const summaries of Object.values(summariesByUser)) {
		const summary = summaries.find((entry) => entry.timestamp === timestamp);
		if (!summary) continue;
		if (summary.inPlay || summary.private || !hasFinalScore(summary.score)) return null;
		// The same moment, but other players: another game.
		const { white, black } = game.summary?.players ?? {};
		if (
			(white && summary.players.white?.name !== white.name) ||
			(black && summary.players.black?.name !== black.name)
		) {
			continue;
		}
		try {
			return localSgfUrl(summary);
		} catch {
			return null;
		}
	}
	return null;
}
