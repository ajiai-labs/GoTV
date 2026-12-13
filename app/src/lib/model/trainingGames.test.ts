import { afterEach, describe, expect, it } from 'vitest';
import { STRONG_NET } from './kataGoNet.ts';
import {
	loadTrainedGames,
	lossByPhase,
	lossTrend,
	mergeTrainedGames,
	estimateSeconds,
	savePace,
	saveTrainedGame,
	trainingEntries,
	trainingEntryOf,
	type TrainedGame
} from './trainingGames.ts';
import type { GameSummary } from './types.ts';

const trained = (day: number, extra: Partial<TrainedGame> = {}): TrainedGame => ({
	url: `/kgs-sgf/games/2026/12/${day}/kim-andy1975.sgf`,
	me: 'andy1975',
	timestamp: `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`,
	opponent: 'kim',
	color: 'black',
	size: 19,
	net: null,
	evaluatedAt: day,
	mistakes: [],
	...extra
});
const summary = (day: number, extra: Partial<GameSummary> = {}) =>
	({
		timestamp: `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`,
		type: 'ranked',
		rules: { size: 19 },
		players: { black: { name: 'andy1975' }, white: { name: 'kim' } },
		score: 'B+RESIGN',
		...extra
	}) as GameSummary;

const SMALL = { name: null, id: null };

describe('training games', () => {
	afterEach(() => localStorage.clear());

	it('offers only finished games that are not evaluated, at most the latest twenty', () => {
		const games = Array.from({ length: 25 }, (_, i) => summary(i + 1));
		games.push(summary(26, { score: 'UNFINISHED' }), summary(27, { inPlay: true }));
		const entries = trainingEntries(games, 'andy1975', [trained(25), trained(10)], SMALL);
		// The twenty latest are 25 … 6. Older ones are not pulled up in place of
		// the two that are done.
		expect(entries).toHaveLength(20);
		expect(entries.filter(({ state }) => state === 'done').map(({ url }) => url)).toEqual([
			'/kgs-sgf/games/2026/12/25/kim-andy1975.sgf',
			'/kgs-sgf/games/2026/12/10/kim-andy1975.sgf'
		]);
		expect(entries.at(-1)?.url).toBe('/kgs-sgf/games/2026/12/6/kim-andy1975.sgf');
		expect(trainingEntries(games, 'andy1975', [], SMALL, 5)).toHaveLength(5);
		// A single game may be older than the latest twenty - but only an own one.
		const old = '/kgs-sgf/games/2026/12/2/kim-andy1975.sgf';
		expect(trainingEntryOf(games, 'andy1975', [], SMALL, old)?.state).toBe('new');
		expect(trainingEntryOf(games, 'bert', [], SMALL, old)).toBeNull();
	});

	it('never takes a game whose result is not known (ChatGPT review, 12.12.2026)', () => {
		const games = [
			summary(1, { score: 'UNKNOWN' }),
			summary(2, { score: undefined }),
			summary(3, { score: 'NO_RESULT' })
		];
		expect(trainingEntries(games, 'andy1975', [], SMALL)).toEqual([]);
	});

	it('keeps the same game once for each of its two players (ChatGPT review, 12.12.2026)', () => {
		saveTrainedGame(trained(1, { mistakes: [{ move: 9, points: 4 }] }));
		saveTrainedGame(
			trained(1, { me: 'kim', color: 'white', opponent: 'andy1975', evaluatedAt: 50 })
		);
		const games = loadTrainedGames();
		expect(games.map((game) => game.me).sort()).toEqual(['andy1975', 'kim']);
		expect(games.find((game) => game.me === 'andy1975')?.mistakes).toHaveLength(1);
		// Evaluated by the opponent only: still new for me.
		const ofKim = games.filter((game) => game.me === 'kim');
		expect(trainingEntries([summary(1)], 'andy1975', ofKim, SMALL)[0].state).toBe('new');
	});

	it('tells two nets with the same file name apart (ChatGPT review, 12.12.2026)', () => {
		const state = (game: TrainedGame, id: string | null, name: string | null = 'b18.bin.gz') =>
			trainingEntries([summary(1)], 'andy1975', [game], { name, id })[0].state;
		const game = trained(1, { net: 'b18.bin.gz', netId: '98-aa' });
		expect(state(game, '98-aa')).toBe('done');
		expect(state(game, '98-aa', 'renamed.bin.gz')).toBe('done');
		expect(state(game, '97-bb')).toBe('otherNet');
		expect(state(trained(1, { netId: null }), null, null)).toBe('done');
		// An entry from before: its file name is all there is.
		expect(state(trained(1, { net: 'b18.bin.gz' }), '98-aa')).toBe('done');
		expect(state(trained(1), '98-aa')).toBe('otherNet');
	});

	it('estimates the time from the last measurement with the same net', () => {
		const b18 = { name: 'b18.bin.gz', id: '98-aa' };
		expect(estimateSeconds(SMALL, 20)).toBeNull();
		savePace(SMALL, 2000, 200);
		// b18 from GoTV's button, not measured yet: from the small net's.
		expect(estimateSeconds({ name: STRONG_NET.file, id: STRONG_NET.id }, 20)).toBe(1000);
		savePace(b18, 60000, 200);
		expect(estimateSeconds(SMALL, 20)).toBe(40);
		expect(estimateSeconds(b18, 20)).toBe(1200);
		expect(estimateSeconds({ name: 'x', id: 'x' }, 20)).toBeNull();
	});

	it('keeps each game once, the later evaluation counts, and skips broken entries', () => {
		saveTrainedGame(trained(1));
		saveTrainedGame(trained(2));
		saveTrainedGame(trained(1, { evaluatedAt: 99, net: 'b18.bin.gz' }));
		expect(loadTrainedGames().map((game) => [game.evaluatedAt, game.net])).toEqual([
			[2, null],
			[99, 'b18.bin.gz']
		]);
		expect(mergeTrainedGames([trained(1, { evaluatedAt: 99 })], [trained(1)])[0].evaluatedAt).toBe(
			99
		);
		localStorage.setItem('gotv.trainingGames', JSON.stringify([trained(3), { url: 1 }, null]));
		expect(loadTrainedGames()).toHaveLength(1);
		localStorage.setItem('gotv.trainingGames', '{broken');
		expect(loadTrainedGames()).toEqual([]);
	});

	it('adds up the points by part of the game', () => {
		const loss = lossByPhase([
			trained(1, {
				mistakes: [
					{ move: 20, points: 3 },
					{ move: 90, points: 12 }
				]
			}),
			// A 9×9 game is short: move 40 is its endgame.
			trained(2, { size: 9, mistakes: [{ move: 40, points: 5 }] })
		]);
		expect(loss).toEqual([
			{ phase: 'opening', mistakes: 1, points: 3 },
			{ phase: 'middle', mistakes: 1, points: 12 },
			{ phase: 'endgame', mistakes: 1, points: 5 }
		]);
	});

	it('compares the latest five with the five before - same net and board only', () => {
		const lost = (day: number, points: number, extra: Partial<TrainedGame> = {}) =>
			trained(day, { mistakes: [{ move: 60, points }], ...extra });
		const games = [
			// One lost fight does not decide it.
			lost(20, 150),
			...[19, 18, 17, 16].map((day) => lost(day, 10)),
			...[15, 14, 13, 12, 11].map((day) => lost(day, 20))
		];
		expect(lossTrend(games)).toEqual({ recent: 10, before: 20 });
		expect(lossTrend(games.slice(0, 9))).toBeNull();
		// Another net or a small board does not count in between.
		expect(
			lossTrend([
				games[0],
				lost(19, 99, { net: 'b18', netId: 'x' }),
				lost(19, 99, { size: 9 }),
				...games.slice(1)
			])
		).toEqual({ recent: 10, before: 20 });
	});
});
