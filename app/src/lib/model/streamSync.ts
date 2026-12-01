// "Auf Stream abstimmen" (01.12.2026): the board delay from one click. GoTV
// notes when each move of a broadcast board arrived from KGS/OGS; the user
// clicks the moment the video shows that move, and the delay is the time
// between. Only moves that arrived while the board was open count - the
// move on the board at opening may have been played long before.
import { clampDelay } from './BoardDelay';
import { getMainLine } from './ReplayVariation';
import type { GameChannel } from './types';

export type MoveArrival = { move: number; at: number; fresh: boolean };

// The number of the latest move of a live board.
export function liveMoveNumber(game: Pick<GameChannel, 'moveNum' | 'tree'>): number {
	if (game.tree) return Math.max(0, getMainLine(game.tree).length - 1);
	return typeof game.moveNum === 'number' ? game.moveNum : 0;
}

export class MoveArrivals {
	private seen = new Map<string, MoveArrival>();

	note(key: string, move: number, now: number) {
		const last = this.seen.get(key);
		if (!last) this.seen.set(key, { move, at: now, fresh: false });
		else if (move > last.move) this.seen.set(key, { move, at: now, fresh: true });
	}

	latest(key: string): MoveArrival | null {
		return this.seen.get(key) ?? null;
	}
}

// The delay in whole seconds that makes the board show the move when the
// video does (0-120 s).
export function delayForVideo(arrivedAt: number, now: number): number {
	return clampDelay((now - arrivedAt) / 1000);
}
