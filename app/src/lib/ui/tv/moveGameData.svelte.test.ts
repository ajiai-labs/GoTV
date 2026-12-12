import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
	addReplayBookmark,
	loadReplayProgress,
	renameReplay,
	saveReplayMove,
	saveReplayVariations
} from '#lib/model/ReplayProgress.ts';
import {
	applyVariationEntries,
	getVariationEntries,
	playVariationMove
} from '#lib/model/ReplayVariation.ts';
import { loadEvaluation, saveEvaluation } from '#lib/model/savedEvaluations.ts';
import { parseSgf } from '#lib/model/sgf.ts';
import { keptMoments } from './keptMoments.svelte.ts';
import { moveGameData } from './moveGameData.ts';

const OLD = 'game:kgs-77';
const RECORD = '/kgs-sgf/games/2026/12/9/littlet-andy1975.sgf';
const NEW = 'url:' + RECORD;

describe('moveGameData (Codex review, 12.12.2026)', () => {
	const clean = () => {
		window.localStorage.clear();
		keptMoments.reload();
	};
	beforeEach(clean);
	afterEach(clean);

	const tree = parseSgf('(;SZ[9];B[aa];W[bb])');
	const keepAll = () => {
		saveReplayMove(OLD, 2, 'a – b', null);
		addReplayBookmark(OLD, 2, 'hier');
		saveEvaluation(OLD, tree, null, { evals: [], confirmed: [], checked: 3 });
		keptMoments.keep({
			game: OLD,
			url: null,
			title: 'a – b',
			move: 1,
			color: 'white',
			pointsLost: 4,
			savedAt: 1,
			sgf: '(;SZ[9];B[aa];W[bb])'
		});
	};

	it('takes bookmarks, evaluation and exercises along to the record', () => {
		keepAll();
		moveGameData(OLD, NEW, RECORD, tree);
		expect(loadReplayProgress(NEW)).toMatchObject({ move: 2, url: RECORD });
		expect(loadReplayProgress(NEW)?.bookmarks).toHaveLength(1);
		expect(loadEvaluation(NEW, tree)?.checked).toBe(3);
		expect(keptMoments.list[0]).toMatchObject({ game: NEW, url: RECORD, move: 1 });
		expect(loadReplayProgress(OLD)).toBeNull();
	});

	it('puts both states together when the record was opened before', () => {
		saveReplayMove(NEW, 1, 'a – b', RECORD);
		addReplayBookmark(NEW, 1, 'neu');
		keepAll();
		addReplayBookmark(NEW, 2, 'im Archiv');
		// The same position made by the training: the one kept by hand stays.
		keptMoments.addMade([
			{ ...keptMoments.list[0], game: NEW, url: RECORD, pointsLost: 9, finished: true }
		]);
		moveGameData(OLD, NEW, RECORD, tree);
		expect(loadReplayProgress(NEW)?.bookmarks.map((item) => item.note)).toEqual([
			'neu',
			'im Archiv · hier'
		]);
		expect(loadReplayProgress(OLD)).toBeNull();
		expect(keptMoments.list).toHaveLength(1);
		expect(keptMoments.list[0]).toMatchObject({ game: NEW, pointsLost: 4, finished: true });
		expect(keptMoments.list[0].made).toBeUndefined();
	});

	it('keeps the own variations of both (Codex review, 12.12.2026)', () => {
		const line = (points: Array<[number, number]>) => {
			let current = tree;
			let node = tree.rootNode;
			for (const [x, y] of points) {
				const played = playVariationMove(current, node, { x, y });
				if (!played) throw new Error('not playable');
				current = played.tree;
				node = played.nodeId;
			}
			return getVariationEntries(current);
		};
		const shared: [number, number] = [4, 4];
		saveReplayVariations(NEW, line([shared, [5, 5]]));
		saveReplayVariations(OLD, [
			...line([shared, [6, 6]]),
			{ path: [0], x: 7, y: 7, comment: 'aus dem Partiefenster' }
		]);
		moveGameData(OLD, NEW, RECORD, tree);
		const merged = loadReplayProgress(NEW)?.variations ?? [];
		// The shared move once, then both continuations, and the third branch.
		expect(merged.map(({ x, y }) => `${x},${y}`).sort()).toEqual(['4,4', '5,5', '6,6', '7,7']);
		expect(merged.find(({ x }) => x === 7)?.comment).toBe('aus dem Partiefenster');
		// What is stored opens again completely.
		expect(getVariationEntries(applyVariationEntries(tree, merged))).toEqual(merged);
		expect(loadReplayProgress(OLD)).toBeNull();
	});

	it('leaves the old state alone where both are too many for one game', () => {
		const many = (from: number) =>
			Array.from({ length: 400 }, (_, i) => ({ path: [0], x: from + i, y: 0 }));
		saveReplayVariations(NEW, many(0));
		saveReplayVariations(OLD, many(1000));
		expect(renameReplay(OLD, NEW, RECORD, (own, other) => [...own, ...other])).toBe(false);
		expect(loadReplayProgress(NEW)?.variations).toHaveLength(400);
		expect(loadReplayProgress(OLD)?.variations).toHaveLength(400);
	});

	it('takes variations along where the game has branches of its own (an undo)', () => {
		const undone = parseSgf('(;SZ[9];B[aa](;W[bb];B[cc])(;W[dd]))');
		const node = undone.nodes[undone.rootNode].children[0];
		const played = playVariationMove(undone, node, { x: 6, y: 6 });
		saveReplayVariations(OLD, getVariationEntries(played!.tree));
		saveReplayVariations(NEW, getVariationEntries(undone));
		moveGameData(OLD, NEW, RECORD, undone);
		expect(loadReplayProgress(NEW)?.variations?.map(({ x, y }) => `${x},${y}`)).toEqual([
			'3,3',
			'6,6'
		]);
		expect(loadReplayProgress(OLD)).toBeNull();
	});

	it('deletes nothing that does not fit the other tree (Codex review, 12.12.2026)', () => {
		// The same moves with a node for a comment in between: other places.
		const longer = parseSgf('(;SZ[9];B[aa];C[Hallo];W[bb])');
		const last = longer.currentLine[longer.currentLine.length - 1];
		const played = playVariationMove(longer, last, { x: 6, y: 6 });
		const variations = getVariationEntries(played!.tree);
		saveReplayVariations(OLD, variations);
		saveReplayVariations(NEW, [{ path: [0], x: 5, y: 5 }]);
		saveEvaluation(OLD, parseSgf('(;SZ[9];B[aa];W[cc])'), null, {
			evals: [],
			confirmed: [],
			checked: 1
		});
		saveEvaluation(NEW, tree, null, { evals: [], confirmed: [], checked: 2 }, 1);
		expect(moveGameData(OLD, NEW, RECORD, tree)).toBe(false);
		expect(loadReplayProgress(OLD)?.variations).toEqual(variations);
		expect(loadReplayProgress(NEW)?.variations).toEqual([{ path: [0], x: 5, y: 5 }]);
		expect(loadEvaluation(NEW, tree)?.checked).toBe(2);
	});

	it('changes nothing where a variation would land on the line of the game', () => {
		// White's C7 was a variation; in the other tree it is Black's next move.
		const other = parseSgf('(;SZ[9];B[aa];W[bb];B[cc])');
		const variations = [{ path: [0, 0], x: 2, y: 2 }];
		saveReplayVariations(OLD, variations);
		const before = window.localStorage.getItem('gotv.replays');
		expect(moveGameData(OLD, NEW, RECORD, other)).toBe(false);
		// No second place taken either (only 30 games are remembered).
		expect(window.localStorage.getItem('gotv.replays')).toBe(before);
	});
});
