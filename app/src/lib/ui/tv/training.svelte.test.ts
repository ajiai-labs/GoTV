import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseSgf } from '#lib/model/sgf.ts';
import { getKataGoEngine } from '#lib/model/KataGoEngine.ts';
import { getMainLine } from '#lib/model/ReplayVariation.ts';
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
			prepared: () => [{ move: 3, gap: 4 }]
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
});
