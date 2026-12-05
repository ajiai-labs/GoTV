import { parseSgf } from './sgf';
import {
	followLine,
	getContinuations,
	getVariationEntries,
	applyVariationEntries,
	getMoveError,
	getNodeMove,
	playVariationLine,
	removeVariation,
	showContinuation,
	getBranchPoint,
	getColorToPlay,
	getMainLine,
	isOnMainLine,
	playVariationMove,
	returnToGame
} from './ReplayVariation';
// 9x9: B C3 (cg), W G7 (gc), B C7 (cc).
const SGF = '(;GM[1]SZ[9];B[cg];W[gc];B[cc])';

function stoneAt(tree, nodeId, x, y) {
	return tree.computedState[nodeId].board[y][x];
}

describe('ReplayVariation', () => {
	it('plays an own move as a side branch and keeps the game as main line', () => {
		const tree = parseSgf(SGF);
		const mainLine = getMainLine(tree);
		const afterFirst = mainLine[1];
		expect(getColorToPlay(tree, afterFirst)).toBe('white');
		const played = playVariationMove(tree, afterFirst, {
			x: 4,
			y: 4
		});
		expect(played).not.toBe(null);
		const { tree: next, nodeId } = played;
		expect(stoneAt(next, nodeId, 4, 4)).toBe('white');
		expect(isOnMainLine(next, nodeId)).toBe(false);
		expect(getBranchPoint(next, nodeId)).toBe(afterFirst);
		// The game itself is unchanged and still the first child.
		expect(getMainLine(next)).toEqual(mainLine);
		expect(tree.nodes[afterFirst].children).toHaveLength(1);
		// Next own move alternates the colour.
		expect(getColorToPlay(next, nodeId)).toBe('black');
	});
	it("follows the game when the click is the game's next move", () => {
		const tree = parseSgf(SGF);
		const mainLine = getMainLine(tree);
		const played = playVariationMove(tree, mainLine[1], {
			x: 6,
			y: 2
		});
		expect(played.nodeId).toBe(mainLine[2]);
		expect(isOnMainLine(played.tree, played.nodeId)).toBe(true);
	});
	it('refuses an occupied point', () => {
		const tree = parseSgf(SGF);
		expect(
			playVariationMove(tree, getMainLine(tree)[1], {
				x: 2,
				y: 6
			})
		).toBe(null);
	});
	it('captures with the existing board rules', () => {
		// Black stone at A1 (ai), white at B1 (bi), then white A2 captures.
		const tree = parseSgf('(;GM[1]SZ[9];B[ai];W[bi];B[ee])');
		const line = getMainLine(tree);
		const played = playVariationMove(tree, line[3], {
			x: 0,
			y: 7
		});
		expect(stoneAt(played.tree, played.nodeId, 0, 8)).toBe(null);
		expect(played.tree.computedState[played.nodeId].whiteCaptures).toBe(1);
	});
	it('returns to the game where the variation left it', () => {
		const tree = parseSgf(SGF);
		const mainLine = getMainLine(tree);
		const first = playVariationMove(tree, mainLine[1], {
			x: 4,
			y: 4
		});
		const second = playVariationMove(first.tree, first.nodeId, {
			x: 5,
			y: 5
		});
		const back = returnToGame(second.tree, second.nodeId);
		expect(back.currentNode).toBe(mainLine[1]);
		expect(back.currentLine).toEqual(mainLine);
	});
});
describe('variation lines', () => {
	it('lays a whole line and stops at a taken point', () => {
		const tree = parseSgf(SGF);
		const start = getMainLine(tree)[1];
		const laid = playVariationLine(
			tree,
			start,
			[
				{
					x: 4,
					y: 4
				},
				{
					x: 5,
					y: 5
				},
				{
					x: 4,
					y: 4
				} // taken: the line ends before it
			],
			'KataGo-Variante'
		);
		const first = laid.firstNodeId;
		expect(laid.tree.currentNode).toBe(first);
		expect(laid.tree.currentLine).toHaveLength(4); // root, B, own W, own B

		expect(laid.tree.nodes[first].props).toContainEqual({
			name: 'COMMENT',
			text: 'KataGo-Variante'
		});
		expect(getContinuations(laid.tree, start)).toEqual([
			{
				nodeId: getMainLine(tree)[2],
				isGame: true,
				comment: null
			},
			{
				nodeId: first,
				isGame: false,
				comment: 'KataGo-Variante'
			}
		]);
		expect(getNodeMove(laid.tree, first)).toEqual({
			x: 4,
			y: 4
		});
		expect(
			playVariationLine(tree, start, [
				{
					x: 2,
					y: 6
				}
			])
		).toBe(null);
	});
	it('switches between game and variation and removes the variation', () => {
		const tree = parseSgf(SGF);
		const mainLine = getMainLine(tree);
		const laid = playVariationLine(tree, mainLine[1], [
			{
				x: 4,
				y: 4
			},
			{
				x: 5,
				y: 5
			}
		]);
		const shown = showContinuation(laid.tree, mainLine[2]);
		expect(shown.currentLine).toEqual(mainLine);
		const deepest = laid.tree.currentLine[laid.tree.currentLine.length - 1];
		const removed = removeVariation(laid.tree, deepest);
		expect(removed.currentNode).toBe(mainLine[1]);
		expect(removed.nodes[mainLine[1]].children).toEqual([mainLine[2]]);
		expect(Object.keys(removed.nodes)).toHaveLength(Object.keys(tree.nodes).length);
		expect(getContinuations(removed, mainLine[1])).toEqual([]);
	});
});
describe('rules for own moves', () => {
	it('refuses suicide', () => {
		// White on B9 and A8: black A9 would have no liberty.
		const tree = parseSgf('(;SZ[9]AW[ba][ab])');
		expect(
			getMoveError(tree, tree.rootNode, {
				x: 0,
				y: 0
			})
		).toBe('suicide');
		expect(
			playVariationMove(tree, tree.rootNode, {
				x: 0,
				y: 0
			})
		).toBe(null);
	});
	it('allows a move that has no liberty only because it captures', () => {
		// White A9 in atari (black B9); black A8 takes it.
		const tree = parseSgf('(;SZ[9]AB[ba]AW[aa][bb][ac])');
		expect(
			getMoveError(tree, tree.rootNode, {
				x: 0,
				y: 1
			})
		).toBe(null);
	});
	it('refuses retaking a ko at once, but not after another move', () => {
		// Black C8 (cb) takes the white stone on B8 (bb).
		const tree = parseSgf('(;SZ[9]AB[ba][ab][bc]AW[bb][ca][db][cc];B[cb])');
		const afterCapture = getMainLine(tree)[1];
		expect(
			getMoveError(tree, afterCapture, {
				x: 1,
				y: 1
			})
		).toBe('ko');
		// A ko threat elsewhere and an answer: now white may retake.
		const threat = playVariationMove(tree, afterCapture, {
			x: 6,
			y: 6
		});
		const answer = playVariationMove(threat.tree, threat.nodeId, {
			x: 6,
			y: 7
		});
		expect(
			getMoveError(answer.tree, answer.nodeId, {
				x: 1,
				y: 1
			})
		).toBe(null);
	});
	it('names a taken point', () => {
		const tree = parseSgf(SGF);
		expect(
			getMoveError(tree, getMainLine(tree)[1], {
				x: 2,
				y: 6
			})
		).toBe('occupied');
	});
});
describe('stored variations', () => {
	it('lays saved variations again in the same shape', () => {
		const tree = parseSgf(SGF);
		const line = getMainLine(tree);
		const first = playVariationLine(
			tree,
			line[1],
			[
				{
					x: 4,
					y: 4
				},
				{
					x: 5,
					y: 5
				}
			],
			'KataGo-Variante: E5'
		);
		// A second variation at the same point, and one inside the first.
		const second = playVariationMove(first.tree, line[1], {
			x: 1,
			y: 1
		});
		const inner = playVariationMove(second.tree, first.firstNodeId, {
			x: 7,
			y: 7
		});
		const entries = getVariationEntries(inner.tree);
		expect(entries).toEqual([
			{
				path: [0],
				x: 4,
				y: 4,
				comment: 'KataGo-Variante: E5'
			},
			{
				path: [0, 1],
				x: 5,
				y: 5
			},
			{
				path: [0, 1],
				x: 7,
				y: 7
			},
			{
				path: [0],
				x: 1,
				y: 1
			}
		]);
		const restored = applyVariationEntries(parseSgf(SGF), entries);
		expect(getVariationEntries(restored)).toEqual(entries);
		expect(restored.currentNode).toBe(tree.currentNode);
		expect(getMainLine(restored)).toEqual(line);
	});
	it('skips entries that do not fit the game', () => {
		const tree = parseSgf(SGF);
		const restored = applyVariationEntries(tree, [
			{
				path: [0, 5, 5],
				x: 1,
				y: 1
			},
			{
				path: [0],
				x: 2,
				y: 6
			} // taken point
		]);
		expect(getVariationEntries(restored)).toEqual([]);
	});

	it('follows a laid line by its points, also when it starts with the game move (05.12.2026)', () => {
		// The game: B aa, W bb, B cc. A KataGo line from the start: B aa (the
		// game's move), then W dd - it leaves the game after one move.
		const tree = parseSgf('(;SZ[9];B[aa];W[bb];B[cc])');
		const laid = playVariationLine(tree, tree.rootNode, [
			{ x: 0, y: 0 },
			{ x: 3, y: 3 }
		])!;
		const target = followLine(
			laid.tree,
			tree.rootNode,
			[
				{ x: 0, y: 0 },
				{ x: 3, y: 3 }
			],
			2
		);
		const move = laid.tree.nodes[target].props.find((prop) => prop.name === 'MOVE') as {
			loc: { x: number; y: number };
		};
		expect(move.loc).toEqual({ x: 3, y: 3 });
	});

	it('keeps a line laid at the end of the game a variation, also when saved (Codex, 05.12.2026)', () => {
		const tree = parseSgf('(;SZ[9];B[aa];W[bb])');
		const end = getMainLine(tree)[2];
		const laid = playVariationLine(tree, end, [
			{ x: 4, y: 4 },
			{ x: 5, y: 5 }
		])!;
		// The game still ends at W bb ...
		expect(getMainLine(laid.tree)).toEqual(getMainLine(tree));
		// ... and the line is kept as a variation, and comes back.
		const entries = getVariationEntries(laid.tree);
		expect(entries).toHaveLength(2);
		const reopened = applyVariationEntries(tree, entries);
		expect(getMainLine(reopened)).toEqual(getMainLine(tree));
		expect(Object.keys(reopened.nodes)).toHaveLength(5);
	});
});
