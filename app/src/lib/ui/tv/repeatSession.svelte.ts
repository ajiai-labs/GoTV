// "Meine Fehler wiederholen" (Codex idea, 07.12.2026): "Heute üben" takes
// the kept positions that are due, three at a time, one after the other on
// the Nachspielen page. After each answer "Nochmal" (again in a few minutes)
// or "Sitzt" (later again, a little later each time).
import {
	type Attempt,
	dueMoments,
	fromDifferentGames,
	phaseOfMoment,
	repeatMoment,
	type KeptMoment
} from '#lib/model/learningMoments.ts';
import type { GamePhase } from '#lib/model/myGames.ts';
import { keptMoments } from './keptMoments.svelte.ts';
import type { TrainingSnapshot } from './training.svelte.ts';

export const REPEAT_COUNT = 3;

export type RepeatResult = 'again' | 'known';

// One question for the replay view.
export type RepeatTask = {
	// the position: its index on the game's line
	move: number;
	// "Aufgabe 2 von 3"
	number: number;
	total: number;
	onResult: (result: RepeatResult, attempt?: Attempt) => unknown;
	// "Zur Partie": the whole game at this position, where it has an address.
	onOpenGame?: () => unknown;
	// Where the exercise stood when you left it for the game (13.12.2026).
	resume?: TrainingSnapshot | null;
	// the exercise's state, whenever it changes (kept for "Zur Partie")
	onState?: (snapshot: TrainingSnapshot | null) => unknown;
};

class RepeatSession {
	queue: Array<KeptMoment> = $state.raw([]);
	index = $state(0);
	// answers of this round the browser could not store
	notSaved = $state(0);
	// The exercise left for "Zur Partie": its place in the round and state.
	left: { serial: number; index: number; snapshot: TrainingSnapshot } | null = null;
	results: Array<RepeatResult> = $state.raw([]);
	// what the round's answers were, by part of the game (for the teacher)
	attempts: Array<{ phase: GamePhase; hit: boolean }> = $state.raw([]);
	active = $state(false);
	// counts the rounds (a new round opens a new replay view)
	serial = $state(0);

	// Only this part of the game (null: mixed), remembered for the next round.
	phase: GamePhase | null = $state(null);

	// The positions due in the chosen part of the game.
	due(now: number = Date.now()): Array<KeptMoment> {
		return dueMoments(keptMoments.list, now).filter(
			(moment) => !this.phase || phaseOfMoment(moment) === this.phase
		);
	}

	// The round "Übung starten" would begin now (Heute üben shows it).
	preview(now: number = Date.now()): Array<KeptMoment> {
		return fromDifferentGames(this.due(now)).slice(0, REPEAT_COUNT);
	}

	// The due positions as this round - or the one picked in the list, or a
	// selection from the overview (all of it, in this order).
	start(only: KeptMoment | Array<KeptMoment> | null = null, now: number = Date.now()) {
		this.queue = Array.isArray(only) ? fromDifferentGames(only) : only ? [only] : this.preview(now);
		this.index = 0;
		this.results = [];
		this.attempts = [];
		this.notSaved = 0;
		this.active = true;
		this.serial++;
	}

	get current(): KeptMoment | null {
		return this.active ? (this.queue[this.index] ?? null) : null;
	}

	get finished(): boolean {
		return this.active && this.index >= this.queue.length;
	}

	answer(result: RepeatResult, now: number = Date.now(), attempt?: Attempt) {
		const moment = this.current;
		if (!moment) return;
		if (attempt && attempt.rated !== false) {
			this.attempts = [...this.attempts, { phase: phaseOfMoment(moment), hit: attempt.hit }];
		}
		// Still kept (it may have been forgotten meanwhile in another place).
		const kept = keptMoments.list.find(
			(item) => item.game === moment.game && item.move === moment.move
		);
		if (kept) {
			const next = repeatMoment(kept, result, now, attempt);
			keptMoments.update(next);
			// Not stored (full storage): said in the round's summary (Codex review).
			const saved = keptMoments.list.find(
				(item) => item.game === next.game && item.move === next.move
			);
			if (!saved || saved.due !== next.due) this.notSaved++;
		}
		this.results = [...this.results, result];
		this.index++;
	}

	// No answer, nothing stored: it stays due. Always possible, also where the
	// position cannot be shown (Codex review, 12.12.2026).
	skip() {
		if (this.current) this.index++;
	}

	end() {
		this.active = false;
		this.queue = [];
		this.index = 0;
		this.results = [];
		this.attempts = [];
	}
}

export const repeatSession = new RepeatSession();
