import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { getKataGoEngine, type GameMistake, type PositionEval } from '#lib/model/KataGoEngine.ts';
import { getMainLine } from '#lib/model/ReplayVariation.ts';
import { evaluatedGames } from '#lib/model/savedEvaluations.ts';
import { estimateSeconds, trainingEntries } from '#lib/model/trainingGames.ts';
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
	let cancel: MockInstance<typeof engine.cancelGroup>;
	let verify: MockInstance<typeof engine.verifyMistakes>;
	let evaluate: MockInstance<typeof engine.evaluateGame>;
	const entries = (days: Array<number>) =>
		trainingEntries(days.map(summary), 'andy1975', trainingRun.games, {
			name: null,
			id: null
		}).filter(({ state }) => state === 'new');

	beforeEach(() => {
		window.localStorage.clear();
		resetKataGoNetForTests();
		keptMoments.reload();
		trainingRun.reset();
		vi.spyOn(globalThis, 'fetch').mockImplementation(() => Promise.resolve(new Response(SGF)));
		cancel = vi.spyOn(engine, 'cancelGroup').mockImplementation(() => {});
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
		verify = vi.spyOn(engine, 'verifyMistakes').mockImplementation((_tree, candidates) =>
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
		expect(trainingRun).toMatchObject({ running: false, finished: true, added: 6, failed: [] });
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

	it('fetches the next record while KataGo computes, one at a time (13.12.2026)', async () => {
		const answers: Array<() => void> = [];
		vi.mocked(globalThis.fetch).mockImplementation(
			() => new Promise((done) => answers.push(() => done(new Response(SGF))))
		);
		let computed = () => {};
		const compute = evaluate.getMockImplementation()!;
		evaluate.mockImplementationOnce(async (...args) => {
			await new Promise<void>((done) => (computed = done));
			return compute(...args);
		});
		const run = trainingRun.start(entries([1, 2, 3]), 'andy1975', () => false, 0);
		await vi.waitFor(() => expect(answers).toHaveLength(1));
		expect(trainingRun).toMatchObject({ phase: 'fetch', current: 1, done: 0 });
		answers[0]();
		// KataGo is at the first game, the second record already on its way -
		// but not the third.
		await vi.waitFor(() => expect(answers).toHaveLength(2));
		expect(trainingRun).toMatchObject({ phase: 'evaluate', current: 1 });
		computed();
		await vi.waitFor(() => expect(trainingRun).toMatchObject({ phase: 'fetch', current: 2 }));
		expect(answers).toHaveLength(2);
		answers[1]();
		await vi.waitFor(() => expect(answers).toHaveLength(3));
		answers[2]();
		await run;
		expect(trainingRun).toMatchObject({ finished: true, failed: [] });
		expect(trainingRun.games).toHaveLength(3);
	});

	it('moves on within a game too (13.12.2026)', async () => {
		const seen: Array<number> = [];
		const compute = evaluate.getMockImplementation()!;
		evaluate.mockImplementation((tree, onProgress, ...rest) => {
			onProgress(5, 10);
			seen.push(trainingRun.done);
			return compute(tree, onProgress, ...rest);
		});
		verify.mockImplementation((_tree, candidates, onProgress) => {
			onProgress(1, 2);
			seen.push(trainingRun.done);
			onProgress(2, 2);
			seen.push(trainingRun.done);
			return Promise.resolve(candidates);
		});
		await trainingRun.start(entries([1, 2]), 'andy1975', () => false, 0);
		expect(seen.map((value) => Math.round(value * 1000))).toEqual([
			75, 575, 1000, 1075, 1575, 2000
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

	it('ends a record on its way at once - on "Anhalten" and for the own game (ChatGPT review, 12.12.2026)', async () => {
		for (const [end, stopped] of [
			[() => trainingRun.stop(), 'user'],
			[() => trainingRun.ownGameBegan(), 'ownGame']
		] as const) {
			// KGS does not answer; only the abort ends it.
			vi.mocked(globalThis.fetch).mockImplementation(
				(_url, options) =>
					new Promise((_done, fail) =>
						options?.signal?.addEventListener('abort', () => fail(new Error('aborted')))
					)
			);
			const run = trainingRun.start(entries([1, 2]), 'andy1975', () => false, 0);
			await vi.waitFor(() => expect(trainingRun.current).toBe(1));
			end();
			await run;
			// Not counted as a game that could not be read.
			expect(trainingRun).toMatchObject({ running: false, stopped, failed: [] });
			expect(cancel).toHaveBeenLastCalledWith('own-games');
		}
		expect(entries([1, 2])).toHaveLength(2);
	});

	it('does not hang on a record that never comes (DeepSeek review, 12.12.2026)', async () => {
		vi.mocked(globalThis.fetch).mockImplementationOnce(
			(_url, options) =>
				new Promise((_done, fail) =>
					options?.signal?.addEventListener('abort', () => fail(new Error('aborted')))
				)
		);
		await trainingRun.start(entries([1, 2]), 'andy1975', () => false, 0, 40);
		expect(trainingRun).toMatchObject({ finished: true, stopped: null });
		expect(trainingRun.failed).toHaveLength(1);
		expect(trainingRun.games).toHaveLength(1);
	});

	it('stores nothing of a record without a final result (Codex, 12.12.2026)', async () => {
		vi.mocked(globalThis.fetch).mockImplementation(() =>
			Promise.resolve(new Response(SGF.replace('RE[B+3]', 'RE[?]')))
		);
		await trainingRun.start(entries([1]), 'andy1975', () => false, 0);
		expect(evaluate).not.toHaveBeenCalled();
		expect(trainingRun.failed).toHaveLength(1);
		expect(trainingRun.games).toEqual([]);
	});

	it('is not "done" when the storage is full or a move got no search (Codex, 12.12.2026)', async () => {
		// eslint-disable-next-line @typescript-eslint/unbound-method
		const set = Storage.prototype.setItem;
		for (const broken of ['gotv.trainingGames', 'gotv.gameEvaluations', 'gotv.reviewMoments']) {
			localStorage.clear();
			keptMoments.reload();
			trainingRun.reset();
			const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
				this: Storage,
				key: string,
				value: string
			) {
				if (key === broken) throw new DOMException('voll', 'QuotaExceededError');
				set.call(this, key, value);
			});
			await trainingRun.start(entries([1, 2]), 'andy1975', () => false, 0);
			expect({
				broken,
				full: trainingRun.full,
				finished: trainingRun.finished,
				added: trainingRun.added
			}).toEqual({ broken, full: true, finished: false, added: 0 });
			// Offered again, whatever did not fit.
			expect(trainingRun.games).toEqual([]);
			expect(entries([1, 2])).toHaveLength(2);
			full.mockRestore();
		}

		verify.mockImplementationOnce((_tree, candidates) => Promise.resolve(candidates.slice(1)));
		await trainingRun.start(entries([1]), 'andy1975', () => false, 0);
		expect(trainingRun.failed).toHaveLength(1);
		expect(entries([1])).toHaveLength(1);
	});

	it('makes no exercise of a pass (Codex, 12.12.2026)', async () => {
		// Black's costliest move, the ninth, is a pass.
		vi.mocked(globalThis.fetch).mockImplementation(() =>
			Promise.resolve(new Response(SGF.replace('B[ii]', 'B[]')))
		);
		await trainingRun.start(entries([1]), 'andy1975', () => false, 0);
		expect(trainingRun.games[0].mistakes.map((item) => item.move)).toContain(9);
		expect(keptMoments.list.map((moment) => moment.move).sort()).toEqual([2, 4, 6]);
	});

	it('runs in one window only', async () => {
		let free = () => {};
		const held = navigator.locks.request(
			'gotv-training',
			() => new Promise<void>((done) => (free = done))
		);
		await vi.waitFor(async () =>
			expect((await navigator.locks.query()).held?.some((l) => l.name === 'gotv-training')).toBe(
				true
			)
		);
		await trainingRun.start(entries([1]), 'andy1975', () => false, 0);
		expect(trainingRun).toMatchObject({ running: false, elsewhere: true, finished: false });
		expect(globalThis.fetch).not.toHaveBeenCalled();
		free();
		await held;
	});

	it('goes on after a game KGS does not give, and stores nothing of it', async () => {
		vi.mocked(globalThis.fetch).mockResolvedValueOnce(new Response('', { status: 404 }));
		await trainingRun.start(entries([1, 2]), 'andy1975', () => false, 0);
		expect(trainingRun).toMatchObject({
			finished: true,
			failed: ['/kgs-sgf/games/2026/12/2/kim-andy1975.sgf']
		});
		expect(estimateSeconds({ name: null, id: null }, 20)).toBeGreaterThan(0);
		expect(entries([1, 2])).toHaveLength(1);
	});

	it('says when KataGo itself fails instead of trying every game', async () => {
		evaluate.mockRejectedValue(new Error('kein Speicher'));
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		await trainingRun.start(entries([1, 2]), 'andy1975', () => false, 0);
		expect(trainingRun).toMatchObject({ running: false, finished: false, error: 'kein Speicher' });
		expect(globalThis.fetch).toHaveBeenCalledTimes(1);
	});

	it('evaluates imported files: your game counts, study material gives only exercises (13.12.2026)', async () => {
		const file = (text: string, choice: { mine: boolean; side: 'black' | 'white' | 'both' }) => ({
			file: {
				name: 'x.sgf',
				key: 'sgf:' + text.length + choice.side,
				fingerprint: 'f' + text.length + choice.side,
				finished: true,
				text,
				black: 'andy1975',
				white: 'kim',
				date: '2026-12-01',
				size: 9,
				status: 'ready' as const,
				choice,
				result: 'B+3',
				confirmed: false
			}
		});
		await trainingRun.start(
			[
				file(SGF, { mine: true, side: 'black' }),
				file(SGF.replace('kim', 'bert'), { mine: false, side: 'both' })
			],
			'andy1975',
			() => false,
			0
		);
		expect(globalThis.fetch).not.toHaveBeenCalled();
		expect(trainingRun).toMatchObject({ finished: true, kind: 'import' });
		const [material, own] = [...trainingRun.games].sort((a, b) =>
			a.material === b.material ? 0 : a.material ? -1 : 1
		);
		expect(own).toMatchObject({ color: 'black', imported: { black: 'andy1975', white: 'kim' } });
		expect(own.material).toBeUndefined();
		expect(material).toMatchObject({ color: 'both', material: true });
		// Exercises of both: the study material's from both colours, marked.
		const studied = keptMoments.list.filter((item) => item.material);
		expect(studied.length).toBeGreaterThan(0);
		expect(new Set(studied.map((item) => item.color)).size).toBe(2);
		expect(
			keptMoments.list.filter((item) => !item.material).every((item) => item.color === 'black')
		).toBe(true);
		expect(keptMoments.list.every((item) => item.url === null && item.sgf)).toBe(true);
	});
});
