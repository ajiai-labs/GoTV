import type { ownershipSquares } from '#lib/model/ownership.ts';
import type { BoardState, PlayerColor, Point } from '#lib/model/types.ts';

// Timed steps of a lesson ("Zeig es mir", the opponent's answer), cleared all
// at once when the task starts over or is left.
export function createTimers() {
	let timers: Array<ReturnType<typeof setTimeout>> = [];
	return {
		later(ms: number, run: () => void) {
			timers.push(setTimeout(run, ms));
		},
		clear() {
			timers.forEach(clearTimeout);
			timers = [];
		}
	};
}

// LessonTask -> LessonFrame: the words to explain.
export const WORDS_CONTEXT = 'learn-words';

// The answer of the opponent comes after a moment, so one sees both moves.
export const ANSWER_MS = 900;
export const SHOW_MS = 1100;

// What the mascot makes of it: solved, not yet, a hint or KataGo at work, or
// just there.
export type Mood = 'happy' | 'oops' | 'thinks' | 'calm';

// What a lesson shows on its board (props of Board.svelte).
export type LessonBoard = {
	board: BoardState;
	lastMove?: Point | null;
	glow?: ReadonlyArray<Point>;
	ghost?: PlayerColor | null;
	labels?: Array<Point & { text: string }>;
	ownership?: ReturnType<typeof ownershipSquares>;
	onpoint?: (point: Point) => void;
};

export type LessonProps<T> = {
	task: T;
	number: number;
	total: number;
	// solved (counted once, the first time)
	onDone: () => unknown;
	onNext: () => unknown;
	// the mixed round hears whether a hint or "Zeig es mir" was used
	onTip?: () => unknown;
	onShowMe?: () => unknown;
};
