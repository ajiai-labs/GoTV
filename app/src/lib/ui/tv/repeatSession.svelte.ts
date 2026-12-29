// "Meine Fehler wiederholen" (Codex idea, 07.12.2026): "Heute üben" takes
// the kept positions that are due, three at a time, one after the other on
// the Nachspielen page. After each answer "Nochmal" (again in a few minutes)
// or "Sitzt" (later again, a little later each time).
import { untrack } from 'svelte';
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
import { answerHit } from '#lib/model/training.ts';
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

const keyOf = ({ game, move }: { game: string; move: number }) => `${move} ${game}`;

class RepeatSession {
	queue: Array<KeptMoment> = $state.raw([]);
	index = $state(0);
	// exercises of this round whose answer the browser could not store
	#unsaved: Record<number, true> = $state.raw({});
	// Where each exercise of the round stands (answer, tries, lab, hints):
	// back to it - from its game ("Zur Partie") or with "‹ Vorige Aufgabe" -
	// it is as it was (13.12.2026). Not reactive: read once per exercise.
	states: Record<number, TrainingSnapshot> = {};
	// Answers without a verdict yet, of rounds left for another game (Sol's
	// review, 29.12.2026: they were gone when you came back).
	#left = new Map<string, TrainingSnapshot>();
	// The first answers of the round, over all its exercises (15.12.2026: the
	// count began anew with each one): a hit or not, once KataGo rated it.
	hits: Record<number, boolean> = $state.raw({});
	// The exercise answered and rated: on it goes with "Sitzt" or "Später
	// wiederholen" only, so no answer is lost (user's video, 15.12.2026).
	#rated: number | null = $state(null);
	// The verdict per exercise of the round, and the exercise as it was
	// before it: a second "Sitzt" changes nothing, another verdict replaces
	// the first instead of counting twice (Codex idea, 13.12.2026).
	#chosen: Record<number, { result: RepeatResult; before: KeptMoment | null; attempt?: Attempt }> =
		{};
	#attempts: Record<number, { phase: GamePhase; hit: boolean }> = {};
	results: Array<RepeatResult> = $state.raw([]);
	// what the round's answers were, by part of the game (for the teacher)
	attempts: Array<{ phase: GamePhase; hit: boolean }> = $state.raw([]);
	active = $state(false);
	// counts the rounds (a new round opens a new replay view)
	serial = $state(0);

	// Only this part of the game (null: mixed), remembered for the next round.
	phase: GamePhase | null = $state(null);
	// The part of the game chosen when this round began.
	roundPhase: GamePhase | null = null;
	// The game chosen in the list beside the small board; null: what is due.
	picked: string | null = $state(null);
	// "Zählen" is chosen instead of exercises: in this game (null: any), and
	// the game its positions come from now.
	counting = $state(false);
	countRequest: { key: string } | null = $state.raw(null);
	countShown: string | null = $state(null);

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
		this.#leave();
		this.queue = Array.isArray(only) ? fromDifferentGames(only) : only ? [only] : this.preview(now);
		this.roundPhase = this.phase;
		this.picked = null;
		this.counting = false;
		this.index = 0;
		this.results = [];
		this.attempts = [];
		this.#unsaved = {};
		this.states = {};
		this.hits = {};
		this.#rated = null;
		this.#chosen = {};
		this.#attempts = {};
		this.active = true;
		this.serial++;
	}

	// The round ends or gives way to another: its open answers are kept.
	#leave() {
		if (!this.active) return;
		this.queue.forEach((item, index) => {
			const state = this.states[index];
			if (state && !this.results[index]) this.#left.set(keyOf(item), state);
			else if (this.results[index]) this.#left.delete(keyOf(item));
		});
	}

	// "×" in the list: out of the round as well, so nothing is counted for an
	// exercise that is no longer kept (Sol's review, 29.12.2026).
	forget(game: string, move: number) {
		keptMoments.forget(game, move);
		this.#left.delete(keyOf({ game, move }));
		const at = this.queue.findIndex((item) => item.game === game && item.move === move);
		if (!this.active || at < 0) return;
		const without = <T>(record: Record<number, T>): Record<number, T> =>
			Object.fromEntries(
				Object.entries(record).flatMap(([key, value]) => {
					const index = Number(key);
					return index === at ? [] : [[index > at ? index - 1 : index, value]];
				})
			);
		this.queue = this.queue.filter((_, index) => index !== at);
		// It was the only one: no round any more, not a finished one.
		if (!this.queue.length) this.active = false;
		this.states = without(this.states);
		this.hits = without(this.hits);
		this.#unsaved = without(this.#unsaved);
		this.#chosen = without(this.#chosen);
		this.#attempts = without(this.#attempts);
		this.attempts = Object.values(this.#attempts);
		this.results = Object.assign([], without({ ...this.results }));
		if (this.#rated !== null)
			this.#rated = this.#rated === at ? null : this.#rated - (this.#rated > at ? 1 : 0);
		if (this.index > at) this.index--;
		// The one on the board: the next takes its place.
		else if (this.index === at) this.serial++;
	}

	// One exercise of a game chosen in the list. An answer without a verdict
	// yet is still there when you come back to it.
	open(list: Array<KeptMoment>, moment: KeptMoment) {
		const at = (all: Array<KeptMoment>, one: KeptMoment) =>
			all.findIndex((item) => item.game === one.game && item.move === one.move);
		const same = list.length === this.queue.length && list.every((m) => at(this.queue, m) >= 0);
		if (!this.active || !same) {
			this.start(list);
			this.states = Object.fromEntries(
				this.queue.flatMap((item, index) => {
					const state = this.#left.get(keyOf(item));
					return state ? [[index, state] as const] : [];
				})
			);
		}
		this.counting = false;
		this.index = Math.max(0, at(this.queue, moment));
	}

	choosePhase(phase: GamePhase | null) {
		this.counting = false;
		this.phase = phase;
	}

	// "Zählen": in the game chosen in the list, else in any of yours.
	count() {
		if (this.counting) return;
		this.phase = null;
		this.countIn(this.picked);
	}

	countIn(key: string | null) {
		// Clicked again: the round there goes on, its answers stay (DeepSeek's
		// review, 29.12.2026).
		if (key && this.counting && key === this.countShown) return;
		this.counting = true;
		this.picked = key;
		if (key) this.countShown = key;
		this.countRequest = key ? { key } : null;
	}

	get notSaved(): number {
		return Object.keys(this.#unsaved).length;
	}

	// Where an exercise stands, whenever that changes.
	report(index: number, snapshot: TrainingSnapshot | null) {
		if (!snapshot) return;
		this.states[index] = snapshot;
		untrack(() => this.#markTried(index));
		if (!snapshot.pending && index === this.index) this.#rated = index;
		const hit = answerHit(snapshot.answer, 'kataGo');
		if (hit !== null && this.hits[index] !== hit) this.hits = { ...this.hits, [index]: hit };
	}

	// Answered for the first time: the list says so, whatever comes of it.
	#markTried(index: number) {
		const moment = this.queue[index];
		const kept = keptMoments.list.find(
			(item) => item.game === moment?.game && item.move === moment.move
		);
		if (kept && !kept.tried) keptMoments.markTried(kept.game, kept.move);
	}

	// Answered, and waiting for your verdict.
	get judging(): boolean {
		return this.#rated === this.index && !this.results[this.index];
	}

	// Your verdict was given before (back with "‹ Vorige Aufgabe").
	get judged(): boolean {
		return !!this.results[this.index];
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
		const index = this.index;
		const earlier = this.#chosen[index];
		// KataGo rated the first answer only now ("Erneut bewerten"): the entry
		// gets it (Codex review, 15.12.2026).
		const ratedSince = earlier?.attempt?.rated === false && !!attempt && attempt.rated !== false;
		if (earlier?.result === result && !ratedSince && !this.#unsaved[index]) {
			this.index++;
			return;
		}
		// The first answer is the one that counts, also for a new verdict.
		const counted = earlier && !ratedSince ? earlier.attempt : attempt;
		if ((!earlier || ratedSince) && counted && counted.rated !== false) {
			this.#attempts[index] = { phase: phaseOfMoment(moment), hit: counted.hit };
			this.attempts = Object.values(this.#attempts);
		}
		// Still kept (it may have been forgotten meanwhile in another place).
		const current =
			keptMoments.list.find((item) => item.game === moment.game && item.move === moment.move) ??
			null;
		// Another verdict: from the repetition step before the first one, its
		// attempt replaced - later entries of the history stay (Codex review).
		const kept =
			current && earlier?.before
				? {
						...current,
						box: earlier.before.box,
						due: earlier.before.due,
						history: (current.history ?? []).filter((item) => item.at !== earlier.attempt?.at)
					}
				: current;
		this.#chosen[index] = { result, before: earlier?.before ?? current, attempt: counted };
		if (kept) {
			const next = repeatMoment(kept, result, now, counted);
			keptMoments.update(next);
			// Not stored (full storage): said in the round's summary (Codex review).
			const saved = keptMoments.list.find(
				(item) => item.game === next.game && item.move === next.move
			);
			const { [index]: _before, ...others } = this.#unsaved;
			this.#unsaved = !saved || saved.due !== next.due ? { ...others, [index]: true } : others;
		}
		const results = [...this.results];
		results[index] = result;
		this.results = results;
		this.index++;
	}

	// "‹ Vorige Aufgabe": back to the exercise before, as it was.
	back() {
		if (this.active && this.index > 0) this.index--;
	}

	// No answer, nothing stored: it stays due. Always possible, also where the
	// position cannot be shown (Codex review, 12.12.2026).
	skip() {
		if (this.current) this.index++;
	}

	end() {
		this.#left.clear();
		this.active = false;
		this.queue = [];
		this.index = 0;
		this.results = [];
		this.attempts = [];
	}
}

export const repeatSession = new RepeatSession();
