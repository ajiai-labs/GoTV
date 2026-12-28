// "Zählen üben" (user, 28.12.2026): three places of a finished game; you say
// who is ahead by how many points, KataGo shows its value and the territory.
// Leads are Black's: +5 is Black ahead by 5, -5 White, komi included.
import type { PlayerColor } from './types.ts';

const STORE_KEY = 'gotv.countRounds';
const MAX_ROUNDS = 50;
export const COUNT_QUESTIONS = 3;

// Before this there is little territory to count: 60 moves on 19x19; a game
// needs 100 there to have three places worth it.
const FIRST_MOVE_PER_POINT = 60 / 361;
const MIN_MOVES_PER_POINT = 100 / 361;
// The part of the game asked about, cut into one stretch per question.
const FROM = 0.4;
const TO = 0.96;

// Up to this many points off counts as "close" / "fair".
const CLOSE = 3;
const FAIR = 8;

export type CountVerdict = 'close' | 'fair' | 'far' | 'wrongSide';
// One round: how many points each answer was off.
export type CountRound = { at: number; off: Array<number> };

// The move numbers asked, in the order of the game; none for a game too short.
export function countMoves(
	total: number,
	size: number,
	random: () => number = Math.random
): Array<number> {
	if (total < Math.round(size * size * MIN_MOVES_PER_POINT)) return [];
	const from = Math.max(total * FROM, Math.round(size * size * FIRST_MOVE_PER_POINT));
	const stretch = (total * TO - from) / COUNT_QUESTIONS;
	return Array.from({ length: COUNT_QUESTIONS }, (_, index) =>
		Math.floor(from + stretch * (index + random()))
	);
}

export function signedLead(color: PlayerColor, points: number): number {
	return color === 'black' ? points : -points;
}

export function pointsOff(guess: number, lead: number): number {
	return Math.abs(guess - lead);
}

export function verdictOf(guess: number, lead: number): CountVerdict {
	const off = pointsOff(guess, lead);
	if (off <= CLOSE) return 'close';
	if (guess * lead < 0) return 'wrongSide';
	return off <= FAIR ? 'fair' : 'far';
}

function isRound(value: unknown): value is CountRound {
	const round = value as CountRound | null;
	return (
		!!round &&
		Number.isFinite(round.at) &&
		Array.isArray(round.off) &&
		round.off.length > 0 &&
		round.off.every((off) => Number.isFinite(off) && off >= 0)
	);
}

export function readCountRounds(value: unknown): Array<CountRound> {
	return Array.isArray(value) ? value.filter(isRound) : [];
}

// Newest first, each round once.
export function mergeCountRounds(
	own: Array<CountRound>,
	incoming: Array<CountRound>
): Array<CountRound> {
	const byTime = new Map([...incoming, ...own].map((round) => [round.at, round]));
	return [...byTime.values()].sort((a, b) => b.at - a.at).slice(0, MAX_ROUNDS);
}

export function loadCountRounds(): Array<CountRound> {
	try {
		return readCountRounds(JSON.parse(localStorage.getItem(STORE_KEY) || '[]'));
	} catch {
		return [];
	}
}

export function saveCountRound(round: CountRound): Array<CountRound> {
	const rounds = mergeCountRounds(loadCountRounds(), [round]);
	try {
		localStorage.setItem(STORE_KEY, JSON.stringify(rounds));
	} catch {
		// not kept without storage
	}
	return rounds;
}

export function averageOff(rounds: Array<CountRound>): number | null {
	const all = rounds.flatMap((round) => round.off);
	return all.length ? all.reduce((sum, off) => sum + off, 0) / all.length : null;
}
