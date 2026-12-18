// "Alles gemischt" (docs/plan-go-lernen-ausbau.md): a round is five positions
// of one level from the pool - the missed ones first, then the never seen,
// then the solved (the oldest first), at most one counting task, none twice.
import type { RoundResult } from './progress.ts';

export type Level = 'easy' | 'medium' | 'hard';
export type Theme = 'capture' | 'save' | 'connect' | 'cut' | 'live' | 'kill' | 'close' | 'count';
// what drawing needs to know of a pool position
export type PoolEntry = { id: string; level: Level; theme: Theme };

export const ROUND_SIZE = 5;

function shuffled<T>(items: ReadonlyArray<T>, random: () => number): Array<T> {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

export function drawRound(
	level: Level,
	results: Readonly<Record<string, RoundResult>>,
	random: () => number,
	pool: ReadonlyArray<PoolEntry>
): Array<string> {
	const items = pool.filter((entry) => entry.level === level);
	const missed = items.filter((entry) => results[entry.id]?.solved === false);
	const fresh = items.filter((entry) => !results[entry.id]);
	const solved = items
		.filter((entry) => results[entry.id]?.solved === true)
		.sort((a, b) => results[a.id].at - results[b.id].at);
	const order = [...shuffled(missed, random), ...shuffled(fresh, random), ...solved];
	const round: Array<PoolEntry> = [];
	for (const entry of order) {
		if (round.length === ROUND_SIZE) break;
		if (entry.theme === 'count' && round.some((item) => item.theme === 'count')) continue;
		round.push(entry);
	}
	return round.map((entry) => entry.id);
}
