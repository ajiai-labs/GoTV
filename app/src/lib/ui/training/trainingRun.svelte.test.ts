import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { getKataGoEngine, type GameMistake, type PositionEval } from '#lib/model/KataGoEngine.ts';
import { getMainLine } from '#lib/model/ReplayVariation.ts';
import { evaluatedGames } from '#lib/model/savedEvaluations.ts';
import { openTrainingGames } from '#lib/model/trainingGames.ts';
import type { GameSummary, GameTree } from '#lib/model/types.ts';
import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
import { resetKataGoNetForTests } from '#lib/ui/tv/kataGoNet.svelte.ts';
import { trainingRun } from './trainingRun.svelte.ts';

const SGF =
	'(;SZ[9]PB[andy1975]PW[kim]RE[B+3];B[aa];W[bb];B[cc];W[dd];B[ee];W[ff];B[gg];W[hh];B[ii];W[ab])';
const summary = (day: number) =>
	({
		timestamp: `2026-12-0${day}T10:00:00.000Z`,
		type: 'ranked',
		rules: { size: 9 },
		players: { black: { name: 'andy1975' }, white: { name: 'kim' } },
		score: 'B+3'
	}) as unknown as GameSummary;

describe('trainingRun', () => {
	const engine = getKataGoEngine();
	let evaluate: MockInstance<typeof engine.evaluateGame>;
	const entries = (days: Array<number>) =>
		openTrainingGames(days.map(summary), 'andy1975', trainingRun.games);

	beforeEach(() => {
		window.localStorage.clear();
		resetKataGoNetForTests();
		keptMoments.reload();
		trainingRun.reset();
		vi.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.resolve(new Response(SGF)));
		vi.spyOn(engine, 'cancelGroup').mockImplementation(() => {});
		// Every move of black (1, 3, 5, 7, 9) and white's move 2 lose points.
		evaluate = vi.spyOn(engine, 'evaluateGame').mockImplementation((tree: GameTree) => {
			let lead = 0;
			return Promise.resolve(
				getMainLine(tree).map((nodeId, move): PositionEval => {
					if (move % 2) lead -= move + 2;
					else if (move === 2) lead += 30;
					return { nodeId, move, winRate: 0.5, scoreLead: lead };
				})
			);
		});
		vi.spyOn(engine, 'verifyMistakes').mockImplementation((_tree, candidates) =>
			// Move 1 turns out to be harmless.
			Promise.resolve(
				candidates.map((item): GameMistake =>
					item.move === 1 ? { ...item, pointsLost: 0.5 } : item
				)
			)
		);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		window.localStorage.clear();
		keptMoments.reload();
		trainingRun.reset();
	});

	it('turns the three costliest own mistakes of each game into exercises, each game once', async () => {
		await trainingRun.start(entries([1, 2]), 'andy1975', () => false, 0);
		expect(trainingRun).toMatchObject({ running: false, finished: true, added: 6, failed: 0 });
		// Newest game first; all its confirmed own mistakes count in the statistics.
		expect(trainingRun.games.map((game) => game.mistakes.map((item) => item.move).sort())).toEqual([
			[3, 5, 7, 9],
			[3, 5, 7, 9]
		]);
		const key = 'url:/kgs-sgf/games/2026/12/1/kim-andy1975.sgf';
		const made = keptMoments.list.filter((moment) => moment.game === key);
		// The position before the mistake, own colour only, with its own SGF.
		expect(made.map((moment) => moment.move).sort()).toEqual([4, 6, 8]);
		expect(made.every((moment) => moment.made && moment.color === 'black' && !!moment.sgf)).toBe(
			true
		);
		// The evaluation opens with the game on Nachspielen, both sides in it.
		expect(evaluatedGames().get(key)).toEqual({ black: 4, white: 1 });

		// Nothing left to do; a new game is the only one asked for.
		expect(entries([1, 2])).toEqual([]);
		vi.mocked(globalThis.fetch).mockClear();
		await trainingRun.start(entries([1, 2, 3]), 'andy1975', () => false, 0);
		expect(vi.mocked(globalThis.fetch).mock.calls.map((call) => call[0])).toEqual([
			'/kgs-sgf/games/2026/12/3/kim-andy1975.sgf'
		]);
	});

	it('stops when the own game begins; finished games stay', async () => {
		// It begins while the second game is computed.
		const playing = () => trainingRun.games.length > 0;
		await trainingRun.start(entries([1, 2, 3]), 'andy1975', playing, 0);
		expect(trainingRun).toMatchObject({ running: false, finished: false, stopped: 'ownGame' });
		expect(trainingRun.games).toHaveLength(1);
		expect(entries([1, 2, 3])).toHaveLength(2);
	});

	it('goes on after a game KGS does not give, and stores nothing of it', async () => {
		vi.mocked(globalThis.fetch).mockResolvedValueOnce(new Response('', { status: 404 }));
		await trainingRun.start(entries([1, 2]), 'andy1975', () => false, 0);
		expect(trainingRun).toMatchObject({ finished: true, failed: 1 });
		expect(entries([1, 2])).toHaveLength(1);
	});

	it('says when KataGo itself fails instead of trying every game', async () => {
		evaluate.mockRejectedValue(new Error('kein Speicher'));
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		await trainingRun.start(entries([1, 2]), 'andy1975', () => false, 0);
		expect(trainingRun).toMatchObject({ running: false, finished: false, error: 'kein Speicher' });
		expect(globalThis.fetch).toHaveBeenCalledTimes(1);
	});
});
