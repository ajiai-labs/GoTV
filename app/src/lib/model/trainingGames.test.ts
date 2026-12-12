import { afterEach, describe, expect, it } from 'vitest';
import {
	loadTrainedGames,
	lossByPhase,
	lossTrend,
	mergeTrainedGames,
	openTrainingGames,
	saveTrainedGame,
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

describe('training games', () => {
	afterEach(() => localStorage.clear());

	it('offers only finished games that are not evaluated, at most the latest twenty', () => {
		const games = Array.from({ length: 25 }, (_, i) => summary(i + 1));
		games.push(summary(26, { score: 'UNFINISHED' }), summary(27, { inPlay: true }));
		const open = openTrainingGames(games, 'andy1975', [trained(25), trained(10)]);
		// The twenty latest are 25 … 6; two of them are done. Older ones are
		// not pulled up in their place.
		expect(open).toHaveLength(18);
		expect(open[0].url).toBe('/kgs-sgf/games/2026/12/24/kim-andy1975.sgf');
		expect(open.at(-1)?.url).toBe('/kgs-sgf/games/2026/12/6/kim-andy1975.sgf');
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
				lost(19, 99, { net: 'b18' }),
				lost(19, 99, { size: 9 }),
				...games.slice(1)
			])
		).toEqual({ recent: 10, before: 20 });
	});
});
