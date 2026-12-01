// "Spannende Partien" on the Beobachten tiles (user, 01.12.2026): which
// running game is in its final phase - from the clocks KGS sends for the
// games on screen anyway, never from an engine (no help for a running game).
import type { GameChannel } from '../types';

export type GameTension = 'overtime' | 'lowTime';

// Seconds of main (or absolute) time that count as time trouble.
export const LOW_TIME_S = 60;

export function gameTension(game: Pick<GameChannel, 'over' | 'clocks'>): GameTension | null {
	if (game.over || !game.clocks) return null;
	const clocks = Object.values(game.clocks).filter((clock) => !!clock);
	// KGS sends periods/stones left only once the main time is used up.
	if (clocks.some((clock) => (clock.periodsLeft ?? 0) > 0 || (clock.stonesLeft ?? 0) > 0)) {
		return 'overtime';
	}
	if (
		clocks.some(
			(clock) => typeof clock.time === 'number' && clock.time > 0 && clock.time <= LOW_TIME_S
		)
	) {
		return 'lowTime';
	}
	return null;
}
