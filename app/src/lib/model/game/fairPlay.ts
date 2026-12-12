// Fair Play (AGENTS.md, "Regeln"): KataGo never for a game that is still
// being played. "Lokal betrachten" asks this before it allows KataGo.
import type { GameChannel, GameScore, GameTree } from '../types.ts';
import { getGameLine } from './tree.ts';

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
	// Adjourned: it can go on - never KataGo (Codex, 06.12.2026).
	if (game.adjourned) return true;
	// Over at KGS: finished. Its game header may still say UNFINISHED - KGS
	// sends that for every game that starts (user's video, 06.12.2026: no
	// KataGo after his own game had ended).
	if (game.over) return false;
	const review = ['review', 'rengo_review', 'demonstration'].includes(game.type);
	// Unfinished, e.g. an archive game loaded as a review: it can go on. But
	// KGS sends summary.score UNFINISHED also for a FINISHED archive game
	// loaded as a review (kgs-protocol.log 09.12.2026: archive "S+Aufgabe",
	// review "UNFINISHED") - there the archive's final result counts.
	const summaryOpen =
		game.summary?.score === 'UNFINISHED' && !(review && hasFinalScore(archiveScore));
	if (game.score === 'UNFINISHED' || summaryOpen) return true;
	if (review) {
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

// KGS adjourned this game (a broken connection): it shows, but nobody may
// move until it is loaded again. Not the header's UNFINISHED - KGS sends that
// for every running game (06.12.2026). KGS's flag; otherwise a game with
// moves where nobody may act and no clock runs - "no action" alone was wrong:
// KGS sends a player no action while the opponent is to move, and every new
// game where the opponent began looked adjourned (user, 08.12.2026). In a
// running game the clock of the side to move runs.
export function isAdjournedGame(
	game: Pick<GameChannel, 'over' | 'adjourned'> &
		Partial<Pick<GameChannel, 'actions' | 'clocks' | 'tree' | 'moveNum'>>
): boolean {
	if (game.over) return false;
	if (game.adjourned === true) return true;
	const clocks = Object.values(game.clocks ?? {}).filter((clock) => !!clock);
	if (!clocks.length || clocks.some((clock) => clock.running || clock.paused)) return false;
	if (!Array.isArray(game.actions) || game.actions.length > 0) return false;
	const moves = game.tree
		? getGameLine(game.tree, game.tree.activeNode).length - 1
		: (game.moveNum ?? 0);
	return moves >= 1;
}

// The address of a record GoTV fetches from KGS's archive, in any spelling -
// also the absolute one of a local server (Codex review, 12.12.2026). Another
// website's address that looks alike is none.
export function isKgsRecordUrl(url: string | null | undefined): boolean {
	if (!url) return false;
	try {
		const here = globalThis.location?.origin ?? 'http://127.0.0.1';
		const { origin, hostname, pathname } = new URL(url.trim(), here);
		const local = origin === here || ['127.0.0.1', 'localhost', '[::1]'].includes(hostname);
		return local && pathname.includes('/kgs-sgf/');
	} catch {
		return false;
	}
}

function isFinalSgfResult(result: string): boolean {
	return /^\s*(?:[BW]\+.*|0|Draw|Jigo)\s*$/is.test(result);
}

// Did this game end, by its own record? For records from KGS's archive: the
// list said "finished", but only the record shown decides. Exactly one result,
// as the local servers want it (sgf_store.py, sgf_store.rs).
export function isFinishedRecord(tree: GameTree): boolean {
	const results = tree.nodes[tree.rootNode].props.filter((prop) => prop.name === 'RE');
	return results.length === 1 && isFinalSgfResult(results[0].text ?? '');
}
