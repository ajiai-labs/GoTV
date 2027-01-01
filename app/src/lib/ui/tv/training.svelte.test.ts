import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseSgf } from '#lib/model/sgf.ts';
import { getKataGoEngine, type KataGoMove } from '#lib/model/KataGoEngine.ts';
import { getMainLine, playVariationMove } from '#lib/model/ReplayVariation.ts';
import { loadDoneMoves } from '#lib/model/training.ts';
import { Training } from './training.svelte.ts';

describe('Training', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		window.localStorage.clear();
	});

	it('starts with the prepared key moves for every target (user video, 06.12.2026)', () => {
		const tree = parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[cc];W[dd])');
		let node = tree.rootNode;
		const search = vi
			.spyOn(getKataGoEngine(), 'findStrongMoves')
			.mockImplementation(() => new Promise(() => {}));
		const training = new Training({
			tree: () => tree,
			node: () => node,
			jump: (id: number) => (node = id),
			blocked: () => false,
			shownMoves: () => null,
			size: () => 9,
			prepared: () => [{ move: 3, gap: 4 }],
			gameKey: () => null
		});
		training.set({ source: 'key', target: 'either', side: 'black' });
		training.searchKeys();
		// The prepared task at once, before KataGo found anything.
		expect(training.question).toMatchObject({ move: 3, gamePoint: { x: 2, y: 2 } });
		expect(node).toBe(getMainLine(tree)[2]);
		// The search goes on for more, without the prepared move.
		expect(search.mock.calls[0][1]).toMatchObject({ target: 'either', skip: [3] });
		training.stop();
	});

	it('starts with a task not done yet and remembers the answered one (06.12.2026)', () => {
		const tree = parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[cc];W[dd];B[ee])');
		let node = tree.rootNode;
		vi.spyOn(getKataGoEngine(), 'findStrongMoves').mockImplementation(() => new Promise(() => {}));
		const training = new Training({
			tree: () => tree,
			node: () => node,
			jump: (id: number) => (node = id),
			blocked: () => false,
			shownMoves: () => null,
			size: () => 9,
			prepared: () => [
				{ move: 1, gap: 4 },
				{ move: 3, gap: 4 },
				{ move: 5, gap: 4 }
			],
			gameKey: () => 'url:test.sgf'
		});
		// Moves 1 and 3 were done before: 5 comes first.
		window.localStorage.setItem(
			'gotv.trainingDone',
			JSON.stringify({ 'url:test.sgf': { moves: [1, 3], at: 1 } })
		);
		training.set({ source: 'key', target: 'game', side: 'black' });
		training.searchKeys();
		expect(training.question?.move).toBe(5);
		// Skipped: now all three were done - the next round starts afresh.
		training.guess(null);
		expect(loadDoneMoves('url:test.sgf')).toEqual([]);
		training.stop();
	});

	it("asks a kept position for KataGo's move, without searching more (07.12.2026)", () => {
		const tree = parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[cc])');
		let node = tree.rootNode;
		const search = vi.spyOn(getKataGoEngine(), 'findStrongMoves');
		const training = new Training({
			tree: () => tree,
			node: () => node,
			jump: (id: number) => (node = id),
			blocked: () => false,
			shownMoves: () => null,
			size: () => 9,
			prepared: () => [],
			gameKey: () => null
		});
		const before = { ...training.settings };
		training.practise([3]);
		expect(training.round).toMatchObject({ source: 'key', target: 'kataGo', side: 'both' });
		expect(training.question).toMatchObject({ move: 3, color: 'black', gamePoint: { x: 2, y: 2 } });
		expect(node).toBe(getMainLine(tree)[2]);
		expect(search).not.toHaveBeenCalled();
		// The viewer's own settings stay as they were.
		expect(training.settings).toEqual(before);
		training.stop();
	});

	// An answered exercise on a 9x9 board, its lab moves really played.
	async function answered() {
		let tree = parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[ee])');
		let node = tree.rootNode;
		// The record is gone: nothing can rate a move any more.
		let lost = false;
		const move = (x: number, y: number, scoreLead: number): KataGoMove => ({
			x,
			y,
			winRate: 0.5,
			scoreLead,
			visits: 20,
			pointsLost: 0,
			order: 0,
			pv: []
		});
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue({
			winRate: 0.5,
			scoreLead: 0,
			visits: 60,
			toPlay: 'black',
			backend: 'wasm',
			moves: [move(2, 2, 5)]
		});
		const rate = vi
			.spyOn(engine, 'evaluateMove')
			.mockImplementation((_tree, _node, point) => Promise.resolve(move(point.x, point.y, 0)));
		const training = new Training({
			tree: () => (lost ? null : tree),
			node: () => node,
			jump: (id: number) => (node = id),
			blocked: () => false,
			shownMoves: () => null,
			size: () => 9,
			prepared: () => [],
			gameKey: () => null,
			play: (from, point) => {
				const played = playVariationMove(tree, from, point);
				if (!played) return null;
				const created = !tree.nodes[played.nodeId];
				tree = played.tree;
				return { nodeId: played.nodeId, color: 'black', created };
			}
		});
		training.practise([3]);
		training.guess({ x: 0, y: 8 });
		await vi.waitFor(() => expect(training.answer?.ratingStatus).toBe('done'));
		return { training, rate, move, node: () => node, lose: () => (lost = true) };
	}

	it('a move of the lab that nothing can rate says so (01.01.2027)', async () => {
		const { training, lose } = await answered();
		lose();
		training.labMove({ x: 6, y: 6 });
		expect(training.lab).toMatchObject([{ status: 'failed' }]);
		training.stop();
	});

	it('a try played on twice stays a move of the lab, never one of the game (Codex, 15.12.2026)', async () => {
		const { training, node } = await answered();
		training.explore({ x: 6, y: 6 });
		await vi.waitFor(() => expect(training.tries[0].status).toBe('done'));
		training.continueTry(0);
		const played = node();
		training.backToQuestion();
		training.continueTry(0);
		expect(node()).toBe(played);
		expect(training.labNodes()).toEqual([played]);
		// A line is shown at the question's position: choosing one goes there.
		training.showLine('own');
		expect(node()).toBe(training.question?.nodeId);
		training.stop();
	});

	it('a result of a try taken away is not used for the same point tried again (Codex, 15.12.2026)', async () => {
		const { training, rate, move } = await answered();
		const answers: Array<(value: KataGoMove) => void> = [];
		rate.mockImplementation(() => new Promise((done) => answers.push(done)));
		const point = { x: 6, y: 6 };
		training.explore(point);
		await vi.waitFor(() => expect(answers).toHaveLength(1));
		training.removeTry(0);
		training.explore(point);
		await vi.waitFor(() => expect(answers).toHaveLength(2));
		answers[0](move(6, 6, 5));
		await new Promise((done) => setTimeout(done, 20));
		expect(training.tries).toMatchObject([{ status: 'pending' }]);
		expect(training.solutionShown).toBe(false);
		training.stop();
	});

	// Answered, solution seen, one more move tried; then "Genauer rechnen".
	async function tried() {
		const context = await answered();
		context.training.reveal();
		context.training.explore({ x: 6, y: 6 });
		await vi.waitFor(() => expect(context.training.tries[0].status).toBe('done'));
		context.rate.mockClear();
		return context;
	}
	const visitsOf = (rate: Awaited<ReturnType<typeof answered>>['rate']) =>
		rate.mock.calls.map(([, , point, visits]) => `${point.x},${point.y}@${visits}`).sort();

	it('"Genauer rechnen" searches every move on its own, four times as deep (01.01.2027)', async () => {
		const { training, rate, move } = await tried();
		// Deeper, your answer is better than KataGo's suggestion.
		rate.mockImplementation((_tree, _node, point) =>
			Promise.resolve(move(point.x, point.y, point.x === 0 ? 6 : point.x === 2 ? 3 : 0))
		);
		// A map against the old best move goes with it.
		training.toggleSwing();
		expect(training.swing).not.toBeNull();
		await training.deepen();
		expect(training.swing).toBeNull();
		// The suggestion, your answer, the try and the game's move, each once.
		expect(visitsOf(rate)).toEqual(['0,8@400', '2,2@400', '4,4@400', '6,6@400']);
		expect(new Set(rate.mock.calls.map((call) => call[4])).size).toBe(1);
		expect(training.deep).toEqual({ status: 'done', done: 4, total: 4 });
		expect(training.analysis).toMatchObject({ scoreLead: 6, moves: [{ x: 2, scoreLead: 3 }] });
		expect(training.answer?.rating).toMatchObject({ best: { x: 0, y: 8 }, behindBest: 0 });
		expect(training.answers[0].rating?.best).toEqual({ x: 0, y: 8 });
		expect(training.tries[0].rating).toMatchObject({ behindBest: 6, vsGame: 0 });
		// A click from now on is rated as deep as the rest.
		rate.mockClear();
		training.explore({ x: 7, y: 7 });
		await vi.waitFor(() => expect(training.tries[1].status).toBe('done'));
		expect(visitsOf(rate)).toEqual(['7,7@400']);
		// And stays so for the big board and back.
		const snapshot = training.snapshot()!;
		training.practise([3]);
		expect(training.deep).toBeNull();
		training.restore(snapshot);
		expect(training.deep?.status).toBe('done');
		rate.mockClear();
		training.explore({ x: 8, y: 8 });
		await vi.waitFor(() => expect(training.tries[2].status).toBe('done'));
		expect(visitsOf(rate)).toEqual(['8,8@400']);
		training.stop();
	});

	it('a move tried while it searches deeper is searched too, its first answer counts no more', async () => {
		const { training, rate, move } = await tried();
		const waiting: Array<{ point: string; visits: number; done: (value: KataGoMove) => void }> = [];
		rate.mockImplementation(
			(_tree, _node, point, visits = 100) =>
				new Promise((done) => waiting.push({ point: `${point.x},${point.y}`, visits, done }))
		);
		const deepening = training.deepen();
		expect(training.deep).toMatchObject({ status: 'running', done: 0, total: 4 });
		training.explore({ x: 7, y: 7 });
		await vi.waitFor(() => expect(waiting).toHaveLength(2));
		const shallow = waiting.find((item) => item.visits === 100)!;
		for (let i = 0; i < 5; i++) {
			await vi.waitFor(() => expect(waiting.filter((item) => item.visits === 400)[i]).toBeTruthy());
			const next = waiting.filter((item) => item.visits === 400)[i];
			next.done(move(Number(next.point[0]), Number(next.point[2]), 1));
		}
		await deepening;
		expect(training.deep).toMatchObject({ status: 'done', total: 5 });
		expect(training.tries[1]).toMatchObject({ status: 'done', rating: { behindBest: 0 } });
		shallow.done(move(7, 7, 9));
		await new Promise((done) => setTimeout(done, 20));
		expect(training.tries[1].rating?.moves.own.scoreLead).toBe(1);
		training.stop();
	});

	it('keeps every old value when a deeper search fails', async () => {
		const { training, rate } = await tried();
		const before = {
			analysis: training.analysis,
			answer: training.answer,
			tries: training.tries
		};
		rate.mockResolvedValueOnce(null);
		await training.deepen();
		expect(training.deep?.status).toBe('failed');
		expect(training.analysis).toBe(before.analysis);
		expect(training.answer).toBe(before.answer);
		expect(training.tries).toBe(before.tries);
		// Once more: this time it works.
		await training.deepen();
		expect(training.deep?.status).toBe('done');
		training.stop();
	});
});
