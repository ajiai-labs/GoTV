import { parseSgf } from '#lib/model/sgf.ts';
import { getMainLine } from '#lib/model/ReplayVariation.ts';
import type { KataGoAnalysis, KataGoMove } from '#lib/model/KataGoEngine.ts';
import {
	clampShare,
	gameLinePoints,
	getCompareText,
	getRatedTexts,
	loadShare,
	saveShare
} from './kataGoPanel.ts';

function move(x: number, y: number, winRate: number, scoreLead: number): KataGoMove {
	return { x, y, winRate, scoreLead, visits: 10, pointsLost: 0, order: 0, pv: [] };
}

function analysis(moves: Array<KataGoMove>): KataGoAnalysis {
	return { winRate: 0.5, scoreLead: 0, visits: 100, moves, toPlay: 'black', backend: null };
}

describe('kataGoPanel', () => {
	beforeEach(() => localStorage.clear());

	it("compares the game's move with KataGo's best, for the side to move", () => {
		const best = move(2, 2, 0.6, 3);
		const second = move(6, 6, 0.55, 1.5);
		const shown = analysis([best, second]);
		expect(getCompareText(shown, { x: 2, y: 2 }, [], 9, 'black')).toBe(
			'Die Partie spielte C7 – auch KataGos erste Wahl.'
		);
		expect(getCompareText(shown, { x: 6, y: 6 }, [], 9, 'black')).toBe(
			'Die Partie spielte G3: laut KataGo 1,5 Punkte schlechter als C7.'
		);
		// Not among the suggestions: rated on its own, or named as not listed.
		expect(getCompareText(shown, { x: 4, y: 4 }, [move(4, 4, 0.3, -2)], 9, 'black')).toBe(
			'Die Partie spielte E5: laut KataGo 5,0 Punkte schlechter als C7.'
		);
		expect(getCompareText(shown, { x: 4, y: 4 }, [], 9, 'black')).toBe(
			'Die Partie spielte E5 – nicht unter KataGos 2 besten Zügen; KataGo bevorzugt C7.'
		);
	});

	it("lists the viewer's rated moves, not the game's move", () => {
		const best = move(2, 2, 0.4, -3);
		const texts = getRatedTexts(
			best,
			[move(4, 4, 0.5, -1), move(6, 6, 0.45, -2)],
			{ x: 6, y: 6 },
			9,
			'white'
		).map((item) => item.text);
		expect(texts).toEqual(['Bewertet: E5 · Weiß 50 % · 2,0 Punkte hinter C7']);
	});

	it("follows the game's line after a position, up to a pass", () => {
		const tree = parseSgf('(;GM[1]SZ[9];B[ee];W[cc];B[];W[gg])');
		const main = getMainLine(tree);
		expect(gameLinePoints(tree, main[0])).toEqual([
			{ x: 4, y: 4 },
			{ x: 2, y: 2 }
		]);
		expect(gameLinePoints(tree, main[3])).toEqual([{ x: 6, y: 6 }]);
	});

	it('keeps the list share between its limits, remembered', () => {
		expect(clampShare(0.1)).toBe(0.3);
		expect(clampShare(0.9)).toBe(0.75);
		expect(clampShare(0.51234)).toBe(0.512);
		expect(loadShare()).toBe(0.5);
		saveShare(0.6);
		expect(loadShare()).toBe(0.6);
	});
});
