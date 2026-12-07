// "Meine Fehler wiederholen" (Codex idea, 07.12.2026): a kept position must
// open again without the game's address (a KGS game taken over directly had
// none - its entry in the list stayed greyed out). The game's line up to the
// position and the game's move there, as a small SGF: no variations, no
// comments (they could tell the answer), no clocks.
import { getMainLine } from './ReplayVariation.ts';
import { writeSgf } from './SgfWriter.ts';
import { GameNode, type GameTree } from './types.ts';

// Props a position needs; everything else (comments, KGS clocks, marks) goes.
const KEPT_ROOT = new Set([
	'RULES',
	'GN',
	'PB',
	'PW',
	'BR',
	'WR',
	'DT',
	'EV',
	'RO',
	'PC',
	'KM',
	'HA',
	'RU',
	'SZ',
	'TO_PLAY',
	'ADDSTONE',
	'AB',
	'AW',
	'PLAYERNAME',
	'PLAYERRANK'
]);
const KEPT_MOVE = new Set(['MOVE', 'ADDSTONE', 'AB', 'AW', 'TO_PLAY']);

// The game's line until the move after the position `move` (its index on the
// main line), so the game's move to compare with comes along.
export function positionSgf(tree: GameTree, move: number): string | null {
	const main = getMainLine(tree);
	if (move < 0 || move >= main.length) return null;
	const line = main.slice(0, Math.min(main.length, move + 2));
	const nodes: Record<number, GameNode> = {};
	line.forEach((nodeId, index) => {
		const node = tree.nodes[nodeId];
		const keep = index === 0 ? KEPT_ROOT : KEPT_MOVE;
		const next = line[index + 1];
		nodes[nodeId] = new GameNode(
			node.props.filter((prop) => keep.has(prop.name)),
			typeof next === 'number' ? [next] : [],
			index === 0 ? null : line[index - 1]
		);
	});
	return writeSgf({
		nodes,
		computedState: {},
		messages: {},
		rootNode: line[0],
		activeNode: line[line.length - 1],
		currentNode: line[0],
		currentLine: line
	});
}
