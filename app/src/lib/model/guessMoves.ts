// "Nächsten Zug raten" (user, 05.12.2026, after Sabaki and AI Sensei): play
// through a whole game guessing the next move of one side (or both) before
// it appears; at the end a hit rate - how often you played like the game,
// and how often like one of KataGo's three best moves (when KataGo is on).
import type { KataGoMove } from './KataGoEngine.ts';
import type { PlayerColor, Point } from './types.ts';

export type GuessSide = PlayerColor | 'both';

export type GuessResult = {
	// the move number of the game move that was guessed
	move: number;
	color: PlayerColor;
	played: Point;
	guess: Point;
	hit: boolean;
	// place of the guess among KataGo's suggestions (0 = best), null: not
	// listed or no analysis yet
	kataGoRank: number | null;
};

export function guessesTurn(side: GuessSide, color: PlayerColor): boolean {
	return side === 'both' || side === color;
}

export function judgeGuess(
	move: number,
	color: PlayerColor,
	played: Point,
	guess: Point,
	kataGo: Array<KataGoMove> | null
): GuessResult {
	const rank = kataGo ? kataGo.findIndex((m) => m.x === guess.x && m.y === guess.y) : -1;
	return {
		move,
		color,
		played,
		guess,
		hit: played.x === guess.x && played.y === guess.y,
		kataGoRank: rank >= 0 ? rank : null
	};
}

export const KATAGO_TOP = 3;

export function guessSummary(results: Array<GuessResult>): {
	total: number;
	hits: number;
	kataGoTop: number;
	percent: number;
} {
	const hits = results.filter((result) => result.hit).length;
	return {
		total: results.length,
		hits,
		kataGoTop: results.filter((r) => r.kataGoRank !== null && r.kataGoRank < KATAGO_TOP).length,
		percent: results.length ? Math.round((hits / results.length) * 100) : 0
	};
}
