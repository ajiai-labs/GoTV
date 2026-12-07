// Drei Lernmomente (user, 05.12.2026, from a review): after "Ganze Partie
// auswerten" a guided review of the three costliest confirmed mistakes of
// one side (or both) - guess the move first, then the game's line and
// KataGo's line side by side, then keep the position to repeat it later.
// The kept positions live only in this browser (gotv.reviewMoments).
import type { GameMistake } from './KataGoEngine.ts';
import type { PlayerColor } from './types.ts';

export const MOMENT_COUNT = 3;
const STORE_KEY = 'gotv.reviewMoments';
const MAX_KEPT = 100;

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
	// Repetition: the box (0 = new or "Nochmal") and when it is due again.
	box?: number;
	due?: number;
};

// Days until a position comes again after "Sitzt", by its box.
export const REPEAT_DAYS = [1, 3, 7, 21, 60];
// "Nochmal": again later today.
export const AGAIN_MS = 10 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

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
		(moment.due === undefined || typeof moment.due === 'number')
	);
}

export function loadKeptMoments(): Array<KeptMoment> {
	try {
		const raw: unknown = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
		return Array.isArray(raw) ? raw.filter(isKept) : [];
	} catch {
		return [];
	}
}

function saveKept(list: Array<KeptMoment>): Array<KeptMoment> {
	try {
		localStorage.setItem(STORE_KEY, JSON.stringify(list));
	} catch {
		// not kept without storage
	}
	return list;
}

// Newest first; the same position of the same game only once.
export function keepMoment(moment: KeptMoment): Array<KeptMoment> {
	const others = loadKeptMoments().filter(
		(kept) => kept.game !== moment.game || kept.move !== moment.move
	);
	return saveKept([moment, ...others].slice(0, MAX_KEPT));
}

export function forgetMoment(game: string, move: number): Array<KeptMoment> {
	return saveKept(loadKeptMoments().filter((kept) => kept.game !== game || kept.move !== move));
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

// The positions due now, the longest waiting first ("Heute üben").
export function dueMoments(list: Array<KeptMoment>, now: number): Array<KeptMoment> {
	return list
		.filter((moment) => canRepeat(moment) && dueAt(moment) <= now)
		.sort((a, b) => dueAt(a) - dueAt(b));
}

// After an answer: "Sitzt" moves it a box up (later again), "Nochmal" back
// to the first box, due again in a few minutes.
export function repeatMoment(
	moment: KeptMoment,
	result: 'again' | 'known',
	now: number
): KeptMoment {
	if (result === 'again') return { ...moment, box: 0, due: now + AGAIN_MS };
	const box = Math.min((moment.box ?? 0) + 1, REPEAT_DAYS.length);
	return { ...moment, box, due: now + REPEAT_DAYS[box - 1] * DAY_MS };
}

// Stores the new state of a kept position (its place in the list stays).
export function updateMoment(moment: KeptMoment): Array<KeptMoment> {
	return saveKept(
		loadKeptMoments().map((kept) =>
			kept.game === moment.game && kept.move === moment.move ? moment : kept
		)
	);
}
