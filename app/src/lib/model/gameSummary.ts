// Who played better (user, 05.12.2026): after "Ganze Partie auswerten", per
// colour the mistakes KataGo confirmed with a search and the points they
// cost. Not an average over all moves: the network alone (the curve)
// overrates the side to move in fights - its values jump from move to move
// (EM final 2026, moves 150-155: 38, 13, 43, 15 points), an average of
// that says nothing.
import type { GameMistake } from './KataGoEngine.ts';
import type { PlayerColor } from './types.ts';

export type PlayerSummary = { color: PlayerColor; count: number; points: number };

export function mistakeSummaries(
	mistakes: Array<Pick<GameMistake, 'color' | 'pointsLost'>>
): Record<PlayerColor, PlayerSummary> {
	const summary = (color: PlayerColor): PlayerSummary => {
		const own = mistakes.filter((mistake) => mistake.color === color);
		return {
			color,
			count: own.length,
			points: own.reduce((sum, mistake) => sum + mistake.pointsLost, 0)
		};
	};
	return { black: summary('black'), white: summary('white') };
}

// The mistake shown before / after the current move, for "voriger/nächster
// Fehler": a mistake is shown at the position before it (move - 1).
export function neighbourMistakes<T extends { move: number }>(
	mistakes: Array<T>,
	currentMove: number
): { previous: T | null; next: T | null } {
	const sorted = [...mistakes].sort((a, b) => a.move - b.move);
	return {
		previous: sorted.findLast((mistake) => mistake.move - 1 < currentMove) ?? null,
		next: sorted.find((mistake) => mistake.move - 1 > currentMove) ?? null
	};
}
