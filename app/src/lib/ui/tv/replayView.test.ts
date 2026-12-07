import { parseSgf } from '#lib/model/sgf.ts';
import { getMainLine, playVariationLine, playVariationMove } from '#lib/model/ReplayVariation.ts';
import { computeGameNodeStates } from '#lib/model/game/tree.ts';
import type { KataGoMove } from '#lib/model/KataGoEngine.ts';
import type { TrainAnswer } from '#lib/model/training.ts';
import {
	getChatLog,
	getContinuationLabels,
	getNodeComment,
	getReadableComment,
	getTrainingLabels,
	getTreeSuggestions,
	getWinBar,
	loadBoardWidth,
	loadFlag,
	resolveSgfUrl,
	saveBoardWidth,
	saveFlag
} from './replayView.ts';

function move(x: number, y: number, winRate: number, scoreLead: number, more = {}): KataGoMove {
	return { x, y, winRate, scoreLead, visits: 10, pointsLost: 0, order: 0, pv: [], ...more };
}

describe('replayView', () => {
	beforeEach(() => localStorage.clear());

	it('leaves out broken OGS chat lines and empty comments', () => {
		expect(getReadableComment('a: hi\nb: [object Object]\n\nc: yo')).toBe('a: hi\nc: yo');
		expect(getReadableComment('b: [object Object]')).toBeNull();
		expect(getReadableComment(undefined)).toBeNull();
	});

	it('collects the game chat along the main line, with move numbers', () => {
		const tree = parseSgf('(;GM[1]SZ[9]C[start];B[ee];W[cc]C[a: hi];B[gg]C[x: [object Object\\]])');
		const main = getMainLine(tree);
		expect(getChatLog(tree, main)).toEqual([
			{ nodeId: main[0], move: 0, text: 'start' },
			{ nodeId: main[2], move: 2, text: 'a: hi' }
		]);
		expect(getNodeComment(tree, main[2])).toBe('a: hi');
		expect(getNodeComment(tree, main[1])).toBeNull();
		expect(getNodeComment(null, 0)).toBeNull();
	});

	it('names the ways on at a branch, KataGo lines only when KataGo is allowed', () => {
		const tree = parseSgf('(;GM[1]SZ[9];B[ee];W[cc])');
		const first = getMainLine(tree)[1];
		const own = playVariationMove(tree, first, { x: 6, y: 6 });
		if (!own) throw new Error('no variation');
		const laid = playVariationLine(own.tree, first, [{ x: 2, y: 6 }], 'KataGo: C3');
		if (!laid) throw new Error('no KataGo line');
		const game = { ...laid.tree, computedState: computeGameNodeStates(laid.tree, first) };
		const labels = getContinuationLabels(game, first, false).map((item) => item.label);
		expect(labels).toEqual(['Partie C7', 'Variante G3', 'KataGo C3']);
		expect(getContinuationLabels(game, first, true).map((item) => item.label)).toEqual([
			'Partie C7',
			'Variante G3'
		]);
	});

	it('shows the position value in the bar, else the best move that is no pass', () => {
		const pass = move(-1, -1, 0.9, 5, { pass: true });
		expect(getWinBar([pass, move(2, 2, 0.614, -1.5)], null)).toEqual({
			black: 61,
			white: 39,
			lead: -1.5
		});
		expect(getWinBar([move(2, 2, 0.6, 1)], { winRate: 0.2, scoreLead: -3 })).toEqual({
			black: 20,
			white: 80,
			lead: -3
		});
		expect(getWinBar([], null)).toBeNull();
	});

	it('turns KataGo suggestions into tree branches, without passes', () => {
		const tree = parseSgf('(;GM[1]SZ[9];B[ee])');
		const node = getMainLine(tree)[1];
		const suggestions = getTreeSuggestions(
			tree,
			node,
			[
				move(2, 2, 0.4, -1, { pv: ['C7', 'G3'] }),
				move(-1, -1, 0.3, -2, { pass: true }),
				move(6, 6, 0.3, -2.5, { pv: ['G3'] })
			],
			9
		);
		// white to move: values for white
		expect(suggestions.map((item) => [item.rank, item.label, item.first])).toEqual([
			[1, 'C7 · 60 % · +1,0', 'white'],
			[3, 'G3 · 70 % · +2,5', 'white']
		]);
		expect(suggestions[0].points).toEqual([
			{ x: 2, y: 2 },
			{ x: 6, y: 6 }
		]);
	});

	it('marks the answer of the training: best blue, the game ringed, your move shaded', () => {
		const best = move(2, 2, 0.6, 2);
		const game = move(6, 6, 0.5, 0);
		const own = move(4, 4, 0.4, -1);
		const answer: TrainAnswer = {
			move: 5,
			nodeId: 1,
			color: 'black',
			guess: { x: 4, y: 4 },
			gamePoint: { x: 6, y: 6 },
			rating: {
				point: { x: 4, y: 4 },
				best: { x: 2, y: 2 },
				behindBest: 3,
				winRate: 0.4,
				bestWinRate: 0.6,
				vsGame: -1,
				moves: { own, game, best }
			},
			ratingStatus: 'done'
		};
		const labels = getTrainingLabels({ color: 'black', gamePoint: { x: 6, y: 6 } }, answer);
		expect(labels.map((label) => [label.x, label.y, label.text, label.ring ?? false])).toEqual([
			[2, 2, '60', false],
			[6, 6, '50', true],
			[4, 4, '40', false]
		]);
		expect(labels[0].tone).toBe('best');
		expect(labels[2].own).toBe('black');
		const pending = getTrainingLabels(
			{ color: 'white', gamePoint: { x: 6, y: 6 } },
			{ ...answer, rating: null, ratingStatus: 'pending' }
		);
		expect(pending.map((label) => [label.x, label.text])).toEqual([
			[6, '•'],
			[4, '…']
		]);
	});

	it('puts bundled files under the base path', () => {
		expect(resolveSgfUrl('/tv/demo.sgf', '/GoTV')).toBe('/GoTV/tv/demo.sgf');
		expect(resolveSgfUrl('/GoTV/tv/demo.sgf', '/GoTV')).toBe('/GoTV/tv/demo.sgf');
		expect(resolveSgfUrl('https://x.org/a.sgf', '/GoTV')).toBe('https://x.org/a.sgf');
		expect(resolveSgfUrl('//x.org/a.sgf', '/GoTV')).toBe('//x.org/a.sgf');
		expect(resolveSgfUrl('/tv/demo.sgf', '')).toBe('/tv/demo.sgf');
	});

	it('remembers the board width and flags', () => {
		expect(loadBoardWidth()).toBeNull();
		saveBoardWidth(500);
		expect(loadBoardWidth()).toBe(500);
		saveBoardWidth(100);
		expect(loadBoardWidth()).toBeNull();
		expect(loadFlag('gotv.test', '1')).toBe(false);
		saveFlag('gotv.test', '1');
		expect(loadFlag('gotv.test', '1')).toBe(true);
	});
});
