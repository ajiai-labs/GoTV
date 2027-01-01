// Drei Lernmomente (user, 05.12.2026, from a review): after "Ganze Partie
// auswerten" a guided review of the three costliest confirmed mistakes of
// one side (or both) - guess the move first, then the game's line and
// KataGo's line side by side, then keep the position to repeat it later.
// The kept positions live only in this browser (gotv.reviewMoments).
import type { GameMistake } from './KataGoEngine.ts';
import { gamePhase, type GamePhase } from './myGames.ts';
import type { PlayerColor } from './types.ts';

export const MOMENT_COUNT = 3;
const STORE_KEY = 'gotv.reviewMoments';
const MAX_KEPT = 100;
// Exercises made from the own games (KataGo-Training) have their own limit:
// they never push out a position kept by hand.
const MAX_MADE = 200;

export type MomentSide = PlayerColor | 'both';

// The costliest mistakes of the side(s), in the order of the game.
export function pickMoments(
	confirmed: Array<GameMistake>,
	side: MomentSide,
	count: number = MOMENT_COUNT
): Array<GameMistake> {
	return confirmed
		.filter((mistake) => side === 'both' || mistake.color === side)
		.slice()
		.sort((a, b) => b.pointsLost - a.pointsLost)
		.slice(0, count)
		.sort((a, b) => a.move - b.move);
}

// What went wrong, noted by you (user, 01.01.2027). A fixed list.
export const MISTAKE_KINDS = ['direction', 'slow', 'cut', 'life', 'reading', 'overplay'] as const;
export type MistakeKind = (typeof MISTAKE_KINDS)[number];

export type KeptMoment = {
	// the replay's progress key of the game (url:…, game:…, text hash)
	game: string;
	// to open it again from the list, where the game has an address
	url: string | null;
	title: string;
	// the position before the mistake: move number on the game's line
	move: number;
	color: PlayerColor;
	pointsLost: number;
	savedAt: number;
	// "Meine Fehler wiederholen" (07.12.2026): the position itself as a small
	// SGF (positionSgf), so it opens without an address; older entries lack it.
	sgf?: string | null;
	// Repetition: the box (0: "Später wiederholen", 1 or more: "Sitzt") and
	// when it is due again.
	box?: number;
	due?: number;
	// Made by KataGo-Training from an own game, not kept by hand (12.12.2026).
	made?: boolean;
	// The game is known to be over, by its own record (RepeatBoard.svelte).
	finished?: boolean;
	// From an imported game that is not yours (study material, 13.12.2026).
	material?: boolean;
	// Every time it was practised (13.12.2026, the last 20): the first move a
	// hit, hints taken, the solution found by trying or shown.
	history?: Array<Attempt>;
	// When you first answered it, also without "Sitzt" or "Später wiederholen"
	// (user, 28.12.2026: the list shows what you tried already).
	tried?: number;
	kind?: MistakeKind;
};

export type Attempt = {
	at: number;
	hit: boolean;
	// false: you went on before KataGo had rated the move - neither a hit nor
	// a miss (older entries lack it: rated)
	rated?: boolean;
	hints: number;
	found: boolean;
	revealed: boolean;
	tries: number;
};

const MAX_HISTORY = 20;

function isAttempt(value: unknown): value is Attempt {
	const a = value as Attempt | null;
	return (
		!!a &&
		typeof a.at === 'number' &&
		typeof a.hit === 'boolean' &&
		typeof a.hints === 'number' &&
		typeof a.found === 'boolean' &&
		typeof a.revealed === 'boolean' &&
		typeof a.tries === 'number' &&
		(a.rated === undefined || typeof a.rated === 'boolean')
	);
}

// "Nochmal": again later today.
export const AGAIN_MS = 10 * 60 * 1000;

function isKept(value: unknown): value is KeptMoment {
	const moment = value as KeptMoment | null;
	return (
		!!moment &&
		typeof moment.game === 'string' &&
		(moment.url === null || typeof moment.url === 'string') &&
		typeof moment.title === 'string' &&
		Number.isInteger(moment.move) &&
		(moment.color === 'black' || moment.color === 'white') &&
		typeof moment.pointsLost === 'number' &&
		typeof moment.savedAt === 'number' &&
		(moment.sgf === undefined || moment.sgf === null || typeof moment.sgf === 'string') &&
		(moment.box === undefined || Number.isInteger(moment.box)) &&
		(moment.due === undefined || typeof moment.due === 'number') &&
		(moment.made === undefined || typeof moment.made === 'boolean') &&
		(moment.finished === undefined || typeof moment.finished === 'boolean') &&
		(moment.material === undefined || typeof moment.material === 'boolean') &&
		(moment.tried === undefined || typeof moment.tried === 'number') &&
		(moment.history === undefined ||
			(Array.isArray(moment.history) && moment.history.every(isAttempt)))
	);
}

export function readKeptMoments(value: unknown): Array<KeptMoment> {
	// A kind this version does not know goes; the position stays.
	const list = (Array.isArray(value) ? value.filter(isKept) : []).map((moment) => {
		if (moment.kind === undefined || MISTAKE_KINDS.includes(moment.kind)) return moment;
		const { kind: _unknown, ...rest } = moment;
		return rest;
	});
	// The same position of the same game only once.
	const known = new Set<string>();
	return list.filter((moment) => {
		const key = `${moment.move} ${moment.game}`;
		return !known.has(key) && known.add(key);
	});
}

export function loadKeptMoments(): Array<KeptMoment> {
	try {
		return readKeptMoments(JSON.parse(localStorage.getItem(STORE_KEY) || '[]'));
	} catch {
		return [];
	}
}

// What is stored afterwards: with full storage the old list, so the page
// never shows a learning state that is not kept (Codex review, 13.12.2026).
function saveKept(list: Array<KeptMoment>): Array<KeptMoment> {
	try {
		localStorage.setItem(STORE_KEY, JSON.stringify(list));
		return list;
	} catch {
		return loadKeptMoments();
	}
}

// Newest first; the same position of the same game only once.
export function keepMoment(moment: KeptMoment): Array<KeptMoment> {
	const others = loadKeptMoments().filter(
		(kept) => kept.game !== moment.game || kept.move !== moment.move
	);
	return saveKept(limited([moment, ...others]));
}

function limited(list: Array<KeptMoment>): Array<KeptMoment> {
	let kept = 0;
	let made = 0;
	return list.filter((moment) => (moment.made ? ++made <= MAX_MADE : ++kept <= MAX_KEPT));
}

// Adds positions that are not there yet; one that is keeps its place in the
// repetition (and stays "kept by hand").
export function addMoments(list: Array<KeptMoment>, moments: Array<KeptMoment>): Array<KeptMoment> {
	const added = moments.filter((moment) => !isMomentKept(list, moment.game, moment.move));
	return limited([...added, ...list]);
}

// A backup into what is here: nothing own is pushed out, the file's positions
// only fill the free places (Codex review, 12.12.2026).
export function mergeMoments(
	own: Array<KeptMoment>,
	incoming: Array<KeptMoment>
): Array<KeptMoment> {
	const theirs = (moment: KeptMoment) =>
		incoming.find((item) => item.game === moment.game && item.move === moment.move);
	return limited([
		// The same exercise on both: its attempts from both, each once.
		...own.map((mine) => {
			const other = theirs(mine);
			const moment = !mine.kind && other?.kind ? { ...mine, kind: other.kind } : mine;
			if (!other?.history?.length) return moment;
			const history = [...(moment.history ?? []), ...other.history]
				.filter((attempt, index, all) => all.findIndex((a) => a.at === attempt.at) === index)
				.sort((a, b) => a.at - b.at)
				.slice(-MAX_HISTORY);
			return { ...moment, history };
		}),
		...incoming.filter((moment) => !isMomentKept(own, moment.game, moment.move))
	]);
}

// The same game under another key (moveGameData.ts).
export function renameMoments(from: string, to: string, url: string) {
	const list = loadKeptMoments();
	// The same position under both: the one kept by hand, else the one further
	// in the repetition.
	const weight = (item: KeptMoment) => (item.made ? 0 : 100) + (item.box ?? 0);
	const loses = (item: KeptMoment) =>
		list.some(
			(other) =>
				other !== item &&
				other.move === item.move &&
				((item.game === from && other.game === to && weight(other) >= weight(item)) ||
					(item.game === to && other.game === from && weight(other) > weight(item)))
		);
	const over = list.some((item) => item.finished && (item.game === from || item.game === to));
	// The copy that goes may be the one with the kind of mistake.
	const kindOf = (move: number) =>
		list.find((item) => (item.game === from || item.game === to) && item.move === move && item.kind)
			?.kind;
	saveKept(
		list
			.filter((item) => !loses(item))
			// Known to be over in one of them is known in both.
			.map((item) =>
				!item.finished && (item.game === from || item.game === to) && over
					? { ...item, finished: true }
					: item
			)
			.map((item) => {
				const kind = item.game === from || item.game === to ? kindOf(item.move) : undefined;
				return kind && !item.kind ? { ...item, kind } : item;
			})
			.map((item) => (item.game === from ? { ...item, game: to, url } : item))
	);
}

export function keepMadeMoments(moments: Array<KeptMoment>): Array<KeptMoment> {
	return saveKept(
		addMoments(
			loadKeptMoments(),
			moments.map((moment) => ({ ...moment, made: true }))
		)
	);
}

// Where in the game the position is (the move to find is the next one).
export function phaseOfMoment(moment: KeptMoment): GamePhase {
	const size = Number(/SZ\[(\d+)\]/.exec(moment.sgf ?? '')?.[1] ?? 19);
	return gamePhase(moment.move + 1, size);
}

export function forgetMoment(game: string, move: number): Array<KeptMoment> {
	return saveKept(loadKeptMoments().filter((kept) => kept.game !== game || kept.move !== move));
}

// The exercises made from one game (an imported game removed); positions
// kept by hand stay.
export function forgetGameMoments(game: string): Array<KeptMoment> {
	return saveKept(loadKeptMoments().filter((kept) => kept.game !== game || !kept.made));
}

export function isMomentKept(list: Array<KeptMoment>, game: string, move: number): boolean {
	return list.some((kept) => kept.game === game && kept.move === move);
}

// A position that can be opened again: its own SGF or the game's address.
export function canRepeat(moment: KeptMoment): boolean {
	return !!moment.sgf || !!moment.url;
}

export function dueAt(moment: KeptMoment): number {
	return moment.due ?? moment.savedAt;
}

// The positions due now, the longest waiting first ("Heute üben"). What was
// answered "Sitzt" does not come again by itself (user, 15.12.2026; before,
// it came after 1, 3, 7 … days) - "Alle Aufgaben" still practises it.
export function dueMoments(list: Array<KeptMoment>, now: number): Array<KeptMoment> {
	return list
		.filter(
			(moment) => canRepeat(moment) && momentStatus(moment) !== 'known' && dueAt(moment) <= now
		)
		.sort((a, b) => dueAt(a) - dueAt(b));
}

// The state of an exercise for the overview (13.12.2026): never answered,
// answered without a verdict, "Später wiederholen" last time, or "Sitzt".
export type MomentStatus = 'new' | 'tried' | 'repeat' | 'known';

export function momentStatus(moment: KeptMoment): MomentStatus {
	if (moment.box === undefined) return moment.tried ? 'tried' : 'new';
	return moment.box >= 1 ? 'known' : 'repeat';
}

// One position of every game first (a round of three mistakes from the same
// game would show nearly the same board three times), each in its order.
export function fromDifferentGames(moments: Array<KeptMoment>): Array<KeptMoment> {
	const games = new Set<string>();
	const first: Array<KeptMoment> = [];
	const others: Array<KeptMoment> = [];
	for (const moment of moments) {
		(games.has(moment.game) ? others : first).push(moment);
		games.add(moment.game);
	}
	return [...first, ...others];
}

// After an answer: "Sitzt" is done with it (due: when that was), "Später
// wiederholen" brings it again in a few minutes.
export function repeatMoment(
	moment: KeptMoment,
	result: 'again' | 'known',
	now: number,
	attempt?: Attempt
): KeptMoment {
	const history = attempt
		? { history: [...(moment.history ?? []), attempt].slice(-MAX_HISTORY) }
		: {};
	if (result === 'again') return { ...moment, ...history, box: 0, due: now + AGAIN_MS };
	return { ...moment, ...history, box: 1, due: now };
}

const isRated = (attempt: Attempt) => attempt.rated !== false;

// How often practised, hit with the first move, and not rated.
export function attemptsOf(moment: KeptMoment): {
	practised: number;
	hits: number;
	unrated: number;
} {
	const history = moment.history ?? [];
	return {
		practised: history.length,
		hits: history.filter((a) => isRated(a) && a.hit).length,
		unrated: history.filter((a) => !isRated(a)).length
	};
}

// The teacher (13.12.2026): per part of the game the positions practised and
// how many were solved at the first move the last time - each position once,
// so repeating one exercise does not speak for a whole part of the game.
export function phaseRecord(
	list: Array<KeptMoment>
): Record<GamePhase, { practised: number; hits: number }> {
	const record = {
		opening: { practised: 0, hits: 0 },
		middle: { practised: 0, hits: 0 },
		endgame: { practised: 0, hits: 0 }
	};
	for (const moment of list) {
		// Study material is someone else's play, not your weakness.
		if (moment.material) continue;
		const last = (moment.history ?? []).filter(isRated).at(-1);
		if (!last) continue;
		const phase = record[phaseOfMoment(moment)];
		phase.practised++;
		if (last.hit) phase.hits++;
	}
	return record;
}

export function weakestPhase(
	list: Array<KeptMoment>,
	least = 3
): { phase: GamePhase; practised: number; hits: number } | null {
	const record = phaseRecord(list);
	const phases = (Object.keys(record) as Array<GamePhase>)
		.filter((phase) => record[phase].practised >= least)
		.sort(
			(a, b) =>
				record[a].hits / record[a].practised - record[b].hits / record[b].practised ||
				record[b].practised - record[a].practised
		);
	if (phases.length < 2) return null;
	const [phase] = phases;
	// Only when it is really weaker than the best one.
	const best = phases[phases.length - 1];
	const rate = (p: GamePhase) => record[p].hits / record[p].practised;
	return rate(best) - rate(phase) >= 0.2 ? { phase, ...record[phase] } : null;
}

// Stores the new state of a kept position (its place in the list stays).
// The game's own record said it is over: kept with every position of it, so
// another device without the local server knows as well.
export function confirmFinished(game: string): Array<KeptMoment> {
	return saveKept(
		loadKeptMoments().map((kept) => (kept.game === game ? { ...kept, finished: true } : kept))
	);
}

// Answered for the first time. On what is stored now: another window may have
// written its verdict a moment ago (Sol's review, 29.12.2026).
export function markTried(game: string, move: number, now: number): Array<KeptMoment> {
	return saveKept(
		loadKeptMoments().map((kept) =>
			kept.game === game && kept.move === move && !kept.tried ? { ...kept, tried: now } : kept
		)
	);
}

export function updateMoment(moment: KeptMoment): Array<KeptMoment> {
	return saveKept(
		loadKeptMoments().map((kept) =>
			kept.game === moment.game && kept.move === moment.move ? moment : kept
		)
	);
}
