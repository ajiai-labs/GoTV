import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CLASSIC_GAMES, classicGameUrl, classicGamesOf } from './classicGames.ts';
import { getSgfPlayerNames, getSgfRootProp, parseSgf } from './sgf.ts';
import { getMainLine } from './ReplayVariation.ts';

// Tests run in app/; the files are in public/tv/klassiker (static/tv links there).
const DIR = resolve(process.cwd(), '../public/tv/klassiker') + '/';

function load(id: string) {
	return parseSgf(readFileSync(`${DIR}${id}.sgf`, 'utf8'));
}

describe('classic games (06.12.2026)', () => {
	it('lists 10 AlphaGo games and 6 classics of the Edo period', () => {
		expect(classicGamesOf('alphago')).toHaveLength(10);
		expect(classicGamesOf('history')).toHaveLength(6);
		expect(new Set(CLASSIC_GAMES.map((game) => game.id)).size).toBe(CLASSIC_GAMES.length);
	});

	it('every file is there, parses, and has the players of the list', () => {
		for (const game of CLASSIC_GAMES) {
			const tree = load(game.id);
			const names = getSgfPlayerNames(tree);
			// The list may shorten a name ("Shusaku" for "Yasui Shusaku").
			expect(names.black, game.id).toContain(game.black.split(' ').pop());
			expect(names.white, game.id).toContain(game.white.split(' ').pop());
			// The AlphaGo Zero game has no date (2017: DeepMind's publication).
			const date = getSgfRootProp(tree, 'DT');
			if (date) expect(date, game.id).toContain(String(game.year));
			const moves = getMainLine(tree).length - 1;
			expect(moves, game.id).toBeGreaterThan(100);
			if (game.moment) expect(moves, game.id).toBeGreaterThanOrEqual(game.moment);
		}
	});

	it('keeps moves only - no comments of the collection', () => {
		for (const game of CLASSIC_GAMES) {
			const text = readFileSync(`${DIR}${game.id}.sgf`, 'utf8');
			expect(text, game.id).not.toMatch(/[;\]]C\[/);
		}
	});

	it('the famous moves are where the stories put them', () => {
		const at = (id: string, move: number) => {
			const tree = load(id);
			const node = tree.nodes[getMainLine(tree)[move]];
			return node.props.find((prop) => prop.name === 'MOVE');
		};
		// AlphaGo's move 37 (P10) and Lee Sedol's move 78 (L11), 2016;
		// Shusaku's ear-reddening move 127 (K11), 1846. SGF: x = column, y from the top.
		expect(at('alphago-leesedol-2016-2', 37)).toMatchObject({
			color: 'black',
			loc: { x: 14, y: 9 }
		});
		expect(at('alphago-leesedol-2016-4', 78)).toMatchObject({
			color: 'white',
			loc: { x: 10, y: 8 }
		});
		expect(at('shusaku-gennan-1846', 127)).toMatchObject({ color: 'black', loc: { x: 9, y: 8 } });
	});

	it('the files lie under the app base path', () => {
		expect(classicGameUrl(CLASSIC_GAMES[0], '/GoTV')).toBe(
			'/GoTV/tv/klassiker/alphago-fanhui-2015.sgf'
		);
	});
});
