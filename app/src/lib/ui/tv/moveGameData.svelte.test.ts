import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
	addReplayBookmark,
	loadReplayProgress,
	saveReplayMove
} from '#lib/model/ReplayProgress.ts';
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
		moveGameData(OLD, NEW, RECORD);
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
		// The same position made by the training: the one kept by hand stays.
		keptMoments.addMade([{ ...keptMoments.list[0], game: NEW, url: RECORD, pointsLost: 9 }]);
		moveGameData(OLD, NEW, RECORD);
		expect(loadReplayProgress(NEW)?.bookmarks.map((item) => item.note)).toEqual(['neu', 'hier']);
		expect(loadReplayProgress(OLD)).toBeNull();
		expect(keptMoments.list).toHaveLength(1);
		expect(keptMoments.list[0]).toMatchObject({ game: NEW, pointsLost: 4 });
		expect(keptMoments.list[0].made).toBeUndefined();
	});
});
