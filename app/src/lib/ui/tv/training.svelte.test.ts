import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseSgf } from '#lib/model/sgf.ts';
import { getKataGoEngine } from '#lib/model/KataGoEngine.ts';
import { getMainLine } from '#lib/model/ReplayVariation.ts';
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

	it('goes to the chosen part of the game for "Jeden Zug" (user video, 07.12.2026)', () => {
		const letters = 'abcdefghijklmnopqrs';
		const moves = Array.from({ length: 170 }, (_, i) => {
			const point = letters[i % 19] + letters[Math.floor(i / 19)];
			return (i % 2 ? ';W[' : ';B[') + point + ']';
		}).join('');
		const tree = parseSgf('(;SZ[19]' + moves + ')');
		const main = getMainLine(tree);
		let node = main[20];
		const training = new Training({
			tree: () => tree,
			node: () => node,
			jump: (id: number) => (node = id),
			blocked: () => false,
			shownMoves: () => null,
			size: () => 19,
			prepared: () => [],
			gameKey: () => null
		});
		training.set({ source: 'every' });
		training.choosePhase('endgame');
		// The position before the endgame's first move.
		expect(node).toBe(main[150]);
		expect(training.canStartHere()).toBe(true);
		// Already in the chosen part: the board stays.
		node = main[60];
		training.choosePhase('middle');
		expect(node).toBe(main[60]);
		// The whole game: no jump.
		training.choosePhase(null);
		expect(node).toBe(main[60]);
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
});
