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
			tree: () => tree,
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
		return { training, rate, move, node: () => node };
	}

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
});
