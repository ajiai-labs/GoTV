// Fair Play (AGENTS.md, "Regeln"): KataGo never for a game that is still
// being played. "Lokal betrachten" asks this before it allows KataGo.
import type { GameChannel, GameScore } from '../types.ts';

const OPEN_SCORES: Array<GameScore> = ['UNKNOWN', 'UNFINISHED'];

// A result that ends the game (points, resignation, time, forfeit, or no
// result at all) - not "unknown" or "unfinished".
export function hasFinalScore(score: GameScore | null | undefined): boolean {
	return score !== undefined && score !== null && !OPEN_SCORES.includes(score);
}

// Still being played: not over, and for a review or demonstration no final
// result - such a channel can be a clone of a running game, to which KGS
// keeps passing the original's moves (Codex review, 05.12.2026).
// `archiveScore`: the result the archive showed for a game GoTV asked KGS to
// load as this review (AppState.archiveResults) - KGS need not repeat it in
// the review channel (user's video, 06.12.2026: "W+Aufgabe" in the archive,
// "läuft noch" in the analysis).
export function isRunningMatch(
	game: Pick<GameChannel, 'over' | 'type' | 'score' | 'summary' | 'adjourned'>,
	archiveScore?: GameScore | null
): boolean {
	// Unfinished or adjourned: it can go on - never KataGo, whatever else is
	// known (Codex, 06.12.2026).
	if (game.adjourned || game.score === 'UNFINISHED' || game.summary?.score === 'UNFINISHED') {
		return true;
	}
	if (game.over) return false;
	if (['review', 'rengo_review', 'demonstration'].includes(game.type)) {
		// A game loaded from the archive has its result in the game summary
		// (Codex follow-up, 05.12.2026).
		return (
			!hasFinalScore(game.score) &&
			!hasFinalScore(game.summary?.score) &&
			!hasFinalScore(archiveScore)
		);
	}
	return true;
}
