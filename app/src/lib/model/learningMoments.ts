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
};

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
		typeof moment.savedAt === 'number'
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
