// "Auf Stream abstimmen" (01.12.2026): the board delay from one click. GoTV
// notes when each move of a broadcast board arrived from KGS/OGS; the user
// clicks the moment the video shows that move, and the delay is the time
// between. Only moves that arrived while the board was open count - the
// move on the board at opening may have been played long before.
import { DELAY_MAX_SECONDS, clampDelay } from './BoardDelay';
import { getMainLine } from './ReplayVariation';
import type { GameChannel } from './types';

export type MoveArrival = { move: number; at: number; fresh: boolean };

// The number of the latest move of a live board.
export function liveMoveNumber(game: Pick<GameChannel, 'moveNum' | 'tree'>): number {
	if (game.tree) return Math.max(0, getMainLine(game.tree).length - 1);
	return typeof game.moveNum === 'number' ? game.moveNum : 0;
}

// How many moves "Anderer Zug …" offers (user, 01.12.2026: when the video
// lags more than the time between two moves, the button already names a
// newer move when the older one comes on the video).
export const RECENT_MOVES = 5;
const RECENT_MAX_AGE_MS = DELAY_MAX_SECONDS * 1000;

export class MoveArrivals {
	private seen = new Map<string, MoveArrival>();
	private fresh = new Map<string, Array<MoveArrival>>();

	note(key: string, move: number, now: number) {
		const last = this.seen.get(key);
		if (!last) {
			this.seen.set(key, { move, at: now, fresh: false });
			return;
		}
		if (move <= last.move) return;
		this.seen.set(key, { move, at: now, fresh: true });
		// Several moves at once (a slow poll): each arrived now.
		const list = [...(this.fresh.get(key) ?? [])];
		for (let m = last.move + 1; m <= move; m++) list.push({ move: m, at: now, fresh: true });
		this.fresh.set(key, list.slice(-RECENT_MOVES));
	}

	latest(key: string): MoveArrival | null {
		return this.seen.get(key) ?? null;
	}

	// The last moves that arrived live, oldest first - only those the delay
	// can still reach (at most DELAY_MAX_SECONDS ago).
	recent(key: string, now: number): Array<MoveArrival> {
		return (this.fresh.get(key) ?? []).filter((item) => now - item.at <= RECENT_MAX_AGE_MS);
	}
}

// The delay in whole seconds that makes the board show the move when the
// video does (0-120 s).
export function delayForVideo(arrivedAt: number, now: number): number {
	return clampDelay((now - arrivedAt) / 1000);
}
