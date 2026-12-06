import fs from 'fs';
import path from 'path';
import { parseSgf, getSgfRootProp, getSgfPlayerNames, SgfParseError } from './sgf';
import { getColorToPlay } from './ReplayVariation';
import { getKataGoPosition } from './KataGoEngine';
import { computeGameNodeStates } from './game/tree';
const FIXTURES = path.join(__dirname, '__fixtures__');

function loadFixture(name) {
	return fs.readFileSync(path.join(FIXTURES, name), 'utf8');
}

function firstMoveProps(tree) {
	const firstNode = tree.nodes[tree.rootNode].children[0];
	return tree.nodes[firstNode].props;
}

describe('parseSgf - AlphaGo vs Lee Sedol 2016 game 1 (19x19, with variation)', () => {
	let tree;
	beforeAll(() => {
		tree = parseSgf(loadFixture('alphago-lee-sedol-2016-game1.sgf'));
	});
	it('defaults to a 19x19 board when SZ is missing', () => {
		const root = tree.nodes[tree.rootNode];
		const rulesProp = root.props.find((p) => p.name === 'RULES');
		expect(rulesProp.size).toBe(19);
		expect(tree.computedState[tree.rootNode].board.length).toBe(19);
	});
	it('reads komi from KM', () => {
		const root = tree.nodes[tree.rootNode];
		const rulesProp = root.props.find((p) => p.name === 'RULES');
		expect(rulesProp.komi).toBe(7.5);
	});
	it('reads player names from PB/PW', () => {
		expect(getSgfPlayerNames(tree)).toEqual({
			black: 'Lee Sedol',
			white: 'AlphaGo'
		});
		expect(getSgfRootProp(tree, 'RE')).toBe('W+R');
	});
	it('parses the first move qd (R16) to board coordinates (16,3)', () => {
		const props = firstMoveProps(tree);
		const move = props.find((p) => p.name === 'MOVE');
		expect(move.color).toBe('black');
		expect(move.loc).toEqual({
			x: 16,
			y: 3
		});
	});
	it('keeps the variation after move 10 as a second child', () => {
		// node 0 = root, node 10 = W[qc] (move 10)
		const node10 = tree.nodes[10];
		expect(node10.children.length).toBe(2);
		const variantNode = tree.nodes[node10.children[1]];
		const variantMove = variantNode.props.find((p) => p.name === 'MOVE');
		expect(variantMove.color).toBe('black');
		expect(variantMove.loc).toEqual({
			x: 15,
			y: 2
		}); // pc = Q17
	});
	it('computes board state for the whole main line', () => {
		const computed = Object.keys(tree.computedState).length;
		expect(computed).toBeGreaterThan(180);
		const lastLineNode = tree.currentLine[tree.currentLine.length - 1];
		const state = tree.computedState[lastLineNode];
		expect(state.board.length).toBe(19);
	});
});
describe('parseSgf - Yasuda vs Ito 1840 (19x19, 3-stone handicap)', () => {
	let tree;
	beforeAll(() => {
		tree = parseSgf(loadFixture('yasuda-ito-1840-3handicap.sgf'));
	});
	it('reads handicap and places AB stones on the root node', () => {
		const root = tree.nodes[tree.rootNode];
		const rulesProp = root.props.find((p) => p.name === 'RULES');
		expect(rulesProp.handicap).toBe(3);
		expect(rulesProp.size).toBe(19);
		expect(rulesProp.komi).toBe(6.5); // no KM in file -> default

		const stones = root.props.filter((p) => p.name === 'ADDSTONE');
		expect(stones.length).toBe(3);
		expect(stones.every((p) => p.color === 'black' && typeof p.loc === 'object')).toBe(true);
		expect(stones[0].loc).toEqual({
			x: 3,
			y: 3
		}); // dd = D16
	});
	it('shows handicap stones on the initial board', () => {
		const board = tree.computedState[tree.rootNode].board;
		let stones = 0;

		for (let y = 0; y < board.length; y++) {
			for (let x = 0; x < board.length; x++) {
				if (board[y][x] === 'black') {
					stones++;
				}
			}
		}

		expect(stones).toBe(3);
	});
	it('has captures somewhere in the game (ko fight)', () => {
		const hasCaptures = Object.keys(tree.computedState).some(
			(id) => tree.computedState[id].blackCaptures > 0 || tree.computedState[id].whiteCaptures > 0
		);
		expect(hasCaptures).toBe(true);
	});
});
describe('parseSgf - Takao vs So 2014 (13x13)', () => {
	let tree;
	beforeAll(() => {
		tree = parseSgf(loadFixture('takao-so-2014-13x13.sgf'));
	});
	it('reads the 13x13 board size and komi', () => {
		const root = tree.nodes[tree.rootNode];
		const rulesProp = root.props.find((p) => p.name === 'RULES');
		expect(rulesProp.size).toBe(13);
		expect(rulesProp.komi).toBe(6.5);
		expect(tree.computedState[tree.rootNode].board.length).toBe(13);
	});
	it('parses the first move jd (K10) to (9,3)', () => {
		const props = firstMoveProps(tree);
		const move = props.find((p) => p.name === 'MOVE');
		expect(move.loc).toEqual({
			x: 9,
			y: 3
		});
	});
});
describe('parseSgf - passes and errors', () => {
	// SGF counts a-s from the top left and, unlike the board labels, does not
	// skip "i"; board[y][x] also has y = 0 at the top (row 19).
	it.each([
		[
			'aa',
			{
				x: 0,
				y: 0
			}
		], // A19
		[
			'ia',
			{
				x: 8,
				y: 0
			}
		], // J19
		[
			'ja',
			{
				x: 9,
				y: 0
			}
		], // K19
		[
			'sa',
			{
				x: 18,
				y: 0
			}
		], // T19
		[
			'ai',
			{
				x: 0,
				y: 8
			}
		], // A11
		[
			'aj',
			{
				x: 0,
				y: 9
			}
		], // A10
		[
			'ss',
			{
				x: 18,
				y: 18
			}
		], // T1
		[
			'pd',
			{
				x: 15,
				y: 3
			}
		] // Q16
	])('maps the standard SGF point %s to the board', (point, loc) => {
		const tree = parseSgf('(;SZ[19];B[' + point + '])');
		const firstNode = tree.nodes[tree.rootNode].children[0];
		const move = tree.nodes[firstNode].props.find((p) => p.name === 'MOVE');
		expect(move.loc).toEqual(loc);
	});
	it('puts a stone where the board draws it: top right for qd', () => {
		const tree = parseSgf('(;SZ[19];B[qd])');
		const board = tree.computedState[tree.currentLine[1]].board;
		expect(board[3][16]).toBe('black');
	});
	it('treats empty and tt values as pass', () => {
		const tree = parseSgf('(;GM[1]SZ[19];B[aa];W[];B[tt])');
		const node1 = tree.nodes[tree.rootNode].children[0];
		const move1 = tree.nodes[node1].props.find((p) => p.name === 'MOVE');
		expect(move1.loc).toEqual({
			x: 0,
			y: 0
		});
		const node2 = tree.nodes[node1].children[0];
		const move2 = tree.nodes[node2].props.find((p) => p.name === 'MOVE');
		expect(move2.loc).toBe('PASS');
		const node3 = tree.nodes[node2].children[0];
		const move3 = tree.nodes[node3].props.find((p) => p.name === 'MOVE');
		expect(move3.loc).toBe('PASS');
	});
	it('throws SgfParseError on broken input', () => {
		expect(() => parseSgf('')).toThrow(SgfParseError);
		expect(() => parseSgf('(;GM[1]')).toThrow(SgfParseError);
		expect(() => parseSgf('(;GM[1];B[zz])')).toThrow(SgfParseError);
	});
});

describe('parseSgf - side to move and rules (05.12.2026)', () => {
	it('reads PL as the side to move', () => {
		// One black stone (no handicap): white to move only because of PL.
		const white = parseSgf('(;SZ[9]AB[cc]AW[ee]PL[W])');
		expect(getColorToPlay(white, white.rootNode)).toBe('white');
		const position = getKataGoPosition(
			{ ...white, computedState: computeGameNodeStates(white, white.rootNode) },
			white.rootNode
		);
		expect(position.currentPlayer).toBe('white');
		// Two black stones look like a handicap, but PL says black.
		const black = parseSgf('(;SZ[9]AB[cc][gg]PL[B])');
		expect(getColorToPlay(black, black.rootNode)).toBe('black');
	});

	it('reads the usual spellings of the rules', () => {
		const rulesOf = (ru: string) =>
			(
				parseSgf(`(;SZ[9]RU[${ru}])`).nodes[0].props.find(
					(prop) => prop.name === 'RULES'
				) as unknown as { rules: string }
			).rules;
		expect(rulesOf('New Zealand')).toBe('new_zealand');
		expect(rulesOf('NZ')).toBe('new_zealand');
		expect(rulesOf('Chinese')).toBe('chinese');
		expect(rulesOf('AGA')).toBe('aga');
		expect(rulesOf('Japanese')).toBe('japanese');
		expect(rulesOf('Korean')).toBe('japanese');
		expect(rulesOf('Ing')).toBe('chinese');
	});

	it('reads the players of a KGS game (PLAYERNAME with a colour, 06.12.2026)', () => {
		const tree = parseSgf('(;SZ[9];B[aa])');
		tree.nodes[tree.rootNode].props.push(
			{ name: 'PLAYERNAME', color: 'black', text: 'Healing' },
			{ name: 'PLAYERNAME', color: 'white', text: 'andy1975' }
		);
		expect(getSgfPlayerNames(tree)).toEqual({ black: 'Healing', white: 'andy1975' });
	});
});
