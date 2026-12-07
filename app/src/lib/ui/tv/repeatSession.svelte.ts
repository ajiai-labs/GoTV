// "Meine Fehler wiederholen" (Codex idea, 07.12.2026): "Heute üben" takes
// the kept positions that are due, three at a time, one after the other on
// the Nachspielen page. After each answer "Nochmal" (again in a few minutes)
// or "Sitzt" (later again, a little later each time).
import { dueMoments, repeatMoment, type KeptMoment } from '#lib/model/learningMoments.ts';
import { keptMoments } from './keptMoments.svelte.ts';

export const REPEAT_COUNT = 3;

export type RepeatResult = 'again' | 'known';

// One question for the replay view.
export type RepeatTask = {
	// the position: its index on the game's line
	move: number;
	// "Aufgabe 2 von 3"
	number: number;
	total: number;
	onResult: (result: RepeatResult) => unknown;
};

class RepeatSession {
	queue: Array<KeptMoment> = $state.raw([]);
	index = $state(0);
	results: Array<RepeatResult> = $state.raw([]);
	active = $state(false);
	// counts the rounds (a new round opens a new replay view)
	serial = $state(0);

	// The due positions (or the one picked in the list) as this round.
	start(only: KeptMoment | null = null, now: number = Date.now()) {
		this.queue = only ? [only] : dueMoments(keptMoments.list, now).slice(0, REPEAT_COUNT);
		this.index = 0;
		this.results = [];
		this.active = true;
		this.serial++;
	}

	get current(): KeptMoment | null {
		return this.active ? (this.queue[this.index] ?? null) : null;
	}

	get finished(): boolean {
		return this.active && this.index >= this.queue.length;
	}

	answer(result: RepeatResult, now: number = Date.now()) {
		const moment = this.current;
		if (!moment) return;
		// Still kept (it may have been forgotten meanwhile in another place).
		const kept = keptMoments.list.find(
			(item) => item.game === moment.game && item.move === moment.move
		);
		if (kept) keptMoments.update(repeatMoment(kept, result, now));
		this.results = [...this.results, result];
		this.index++;
	}

	end() {
		this.active = false;
		this.queue = [];
		this.index = 0;
		this.results = [];
	}
}

export const repeatSession = new RepeatSession();
