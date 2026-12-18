// "Alles gemischt": five positions of one level, the missed first.
import { describe, expect, it } from 'vitest';
import type { RoundResult } from './progress.ts';
import { drawRound, type PoolEntry, type Theme } from './round.ts';

const item = (id: string, theme: Theme = 'capture'): PoolEntry => ({ id, level: 'easy', theme });
const pool: Array<PoolEntry> = [
	...['a', 'b', 'c', 'd', 'e', 'f'].map((id) => item(id)),
	item('n1', 'count'),
	item('n2', 'count'),
	{ id: 'h', level: 'hard', theme: 'live' }
];
// a fixed "random": always the first
const first = () => 0;
const solved = (at: number): RoundResult => ({ solved: true, tip: false, at });
const missed = (at: number): RoundResult => ({ solved: false, tip: false, at });

describe('drawing a round', () => {
	it('draws five of one level, at most one counting task, none twice', () => {
		for (let seed = 0; seed < 20; seed++) {
			let n = seed;
			const random = () => (n = (n * 9301 + 49297) % 233280) / 233280;
			const round = drawRound('easy', {}, random, pool);
			expect(round).toHaveLength(5);
			expect(new Set(round).size).toBe(5);
			expect(round.filter((id) => id.startsWith('n')).length).toBeLessThanOrEqual(1);
			expect(round).not.toContain('h');
		}
	});

	it('the missed come first, then the never seen, then the solved - the oldest first', () => {
		const results = { e: missed(5), f: missed(3), a: solved(1), b: solved(9), c: solved(2) };
		expect(drawRound('easy', results, first, pool).slice(0, 2).sort()).toEqual(['e', 'f']);
		const round = drawRound('easy', results, first, pool);
		expect(round.slice(2)).toContain('d');
		// all seen: the solved ones, oldest first, after the missed
		const all = { ...results, d: solved(4), n1: solved(7), n2: solved(8) };
		const drawn = drawRound('easy', all, first, pool);
		expect(drawn.slice(0, 2).sort()).toEqual(['e', 'f']);
		expect(drawn.slice(2)).toEqual(['a', 'c', 'd']);
	});

	it('still draws five when fewer than five are open or all are solved', () => {
		const all = Object.fromEntries(pool.map((p, i) => [p.id, solved(i)]));
		expect(drawRound('easy', all, first, pool)).toHaveLength(5);
	});
});
