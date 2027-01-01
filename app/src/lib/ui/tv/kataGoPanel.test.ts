import { parseSgf } from '#lib/model/sgf.ts';
import { getMainLine } from '#lib/model/ReplayVariation.ts';
import type { KataGoAnalysis, KataGoMove } from '#lib/model/KataGoEngine.ts';
import {
	clampShare,
	gameLinePoints,
	getCompareText,
	loadShare,
	mergeOwnMoves,
	ownMoveText,
	ownRowText,
	saveShare,
	type OwnMove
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

	const rows = (list: ReturnType<typeof mergeOwnMoves>) =>
		list.map((row) => [row.x, row.number, row.own, row.rank]);

	it("puts an own move at its place among KataGo's, for the side to move", () => {
		// Black: more lead is better.
		const black = [move(0, 0, 0.6, 5), move(1, 1, 0.55, 3), move(2, 2, 0.5, 1)];
		expect(
			rows(mergeOwnMoves(black, [{ x: 4, y: 4, move: move(4, 4, 0.52, 2) }], 'black'))
		).toEqual([
			[0, 1, false, 1],
			[1, 2, false, 2],
			[4, null, true, 3],
			[2, 3, false, 4]
		]);
		// White: less lead of black is better.
		const white = [move(0, 0, 0.4, -5), move(1, 1, 0.45, -3), move(2, 2, 0.5, -1)];
		expect(
			rows(mergeOwnMoves(white, [{ x: 4, y: 4, move: move(4, 4, 0.48, -2) }], 'white'))
		).toEqual([
			[0, 1, false, 1],
			[1, 2, false, 2],
			[4, null, true, 3],
			[2, 3, false, 4]
		]);
	});

	it("frames KataGo's own row, appends a worse move and one still being rated", () => {
		const list = [move(0, 0, 0.6, 5), move(1, 1, 0.55, 3)];
		expect(rows(mergeOwnMoves(list, [{ x: 1, y: 1, move: null }], 'black'))).toEqual([
			[0, 1, false, 1],
			[1, 2, true, 2]
		]);
		expect(
			rows(
				mergeOwnMoves(
					list,
					[
						{ x: 4, y: 4, move: move(4, 4, 0.2, -9) },
						{ x: 5, y: 5, move: null }
					],
					'black'
				)
			)
		).toEqual([
			[0, 1, false, 1],
			[1, 2, false, 2],
			[4, null, true, 3],
			[5, null, true, null]
		]);
		// Inside a picked region: at the end, without a place.
		expect(
			rows(mergeOwnMoves(list, [{ x: 4, y: 4, move: move(4, 4, 0.9, 9) }], 'black', false))
		).toEqual([
			[0, 1, false, null],
			[1, 2, false, null],
			[4, null, true, null]
		]);
	});

	it('goes above number 1 only after the deeper check against that very move', () => {
		const list = [move(0, 0, 0.6, 5), move(1, 1, 0.55, 3)];
		const better = { x: 4, y: 4, move: move(4, 4, 0.7, 7) };
		expect(rows(mergeOwnMoves(list, [better], 'black'))[1]).toEqual([4, null, true, 2]);
		expect(
			rows(mergeOwnMoves(list, [{ ...better, checked: { best: '0,0', beats: true } }], 'black'))[0]
		).toEqual([4, null, true, 1]);
		// Checked against another best move: not proven for this one.
		expect(
			rows(mergeOwnMoves(list, [{ ...better, checked: { best: '1,1', beats: true } }], 'black'))[0]
		).toEqual([0, 1, false, 1]);
	});

	it("goes by points when KataGo's own order does not (real answer, 01.01.2027)", () => {
		// K15, L14, L17, B12, D18 as KataGo listed them; K10 is your move.
		const list = [0.4, -0.1, -2.1, -0.9, -0.3].map((lead, x) => move(x, 0, 0.5, lead));
		const own = { x: 9, y: 9, move: move(9, 9, 0.45, -1.3) };
		expect(
			rows(mergeOwnMoves(list, [own], 'black')).map(([, number, , rank]) => [number, rank])
		).toEqual([
			[1, 1],
			[2, 2],
			[5, 3],
			[4, 4],
			[null, 5],
			[3, 6]
		]);
		// Without a move of yours KataGo's order stays.
		expect(rows(mergeOwnMoves(list, [], 'black')).map(([, number]) => number)).toEqual([
			1, 2, 3, 4, 5
		]);
		// Number 1 stays on top, also when another suggestion leads by more.
		const odd = [move(0, 0, 0.5, 0.3), move(1, 0, 0.5, 0.6)];
		expect(rows(mergeOwnMoves(odd, [own], 'black')).map(([, number]) => number)).toEqual([
			1,
			2,
			null
		]);
		// The line above the list names the same place, with other own moves.
		const other = { x: 8, y: 8, move: move(8, 8, 0.45, -1) };
		expect(ownMoveText({ ...own, suggestions: list }, 19, 'black', [own, other])).toMatch(
			/Platz 6/
		);
	});

	it('says what an own move in the list costs, in points and win chance (user, 01.01.2027)', () => {
		const list = [move(2, 2, 0.6, 3), move(6, 6, 0.55, 1.5)];
		const own = { x: 4, y: 4, move: move(4, 4, 0.5, 1) };
		const costs = (entries: Array<OwnMove>, color: 'black' | 'white' = 'black') =>
			mergeOwnMoves(list, entries, color).map((row) => ownRowText(row, list[0], 9, color));
		expect(costs([own])).toEqual([
			null,
			null,
			'Eigener Zug · Platz 3 · 2,0 Punkte hinter C7 · Gewinnchance −10 %'
		]);
		expect(costs([{ ...own, x: 2, y: 2 }])[0]).toBe('Eigener Zug · Platz 1 · KataGos erste Wahl');
		// As good in the win chance: only the points.
		expect(costs([{ ...own, move: move(4, 4, 0.6, 2) }])[1]).toBe(
			'Eigener Zug · Platz 2 · 1,0 Punkte hinter C7'
		);
		// A deeper search found it better.
		expect(
			costs([{ ...own, move: move(4, 4, 0.7, 5), checked: { best: '2,2', beats: true } }])[0]
		).toBe('Eigener Zug · Platz 1 · besser als KataGos C7');
		expect(costs([{ ...own, move: null }])[2]).toBe('Eigener Zug');
	});

	it('says place, win chance and points behind of an own move', () => {
		const suggestions = [move(2, 2, 0.6, 3), move(6, 6, 0.55, 1.5)];
		const own = { x: 4, y: 4, move: move(4, 4, 0.5, 1), suggestions };
		expect(ownMoveText(own, 9, 'black')).toBe(
			'Eigener Zug E5 · Platz 3 · Schwarz 50 % · 2,0 Punkte hinter C7'
		);
		expect(ownMoveText({ x: 2, y: 2, move: null, suggestions }, 9, 'black')).toBe(
			'Eigener Zug C7 · Platz 1 · Schwarz 60 % · KataGos erste Wahl'
		);
		// Clicked before KataGo had answered: no place yet.
		expect(ownMoveText({ x: 4, y: 4, move: move(4, 4, 0.5, 1) }, 9, 'white')).toBe(
			'Eigener Zug E5 · Weiß 50 %'
		);
		expect(ownMoveText({ x: 4, y: 4, move: null }, 9, 'black')).toBe(
			'Eigener Zug E5 · wird bewertet …'
		);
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
