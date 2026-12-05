// The game tree as a picture (user, 05.12.2026, after CGoban's tree and
// Fox): the main line in the top row, every variation in a row below,
// starting in the column of its move. Column = move number, a variation takes
// the first row below its parent that is free over its whole length.
import type { GameTree, PlayerColor } from './types.ts';

export type TreeCell = {
	id: number;
	col: number;
	row: number;
	color: PlayerColor | null;
	parent: number | null;
};

export type TreeLayout = { cells: Array<TreeCell>; cols: number; rows: number };

function moveColor(tree: Pick<GameTree, 'nodes'>, id: number): PlayerColor | null {
	const move = tree.nodes[id]?.props.find((prop) => prop.name === 'MOVE') as
		{ color?: string } | undefined;
	return move?.color === 'black' || move?.color === 'white' ? move.color : null;
}

// Own moves and KataGo's lines (ReplayVariation's mark): never the
// continuation of another line, always a row of their own.
function isVariation(tree: Pick<GameTree, 'nodes'>, id: number): boolean {
	return !!tree.nodes[id]?.props.some((prop) => prop.name === 'GOTV_VARIATION');
}

// The node and its first children, down to the end of that line.
function chainOf(tree: Pick<GameTree, 'nodes'>, start: number): Array<number> {
	const chain = [start];
	let next = tree.nodes[start]?.children[0];
	while (
		typeof next === 'number' &&
		tree.nodes[next] &&
		(isVariation(tree, next) === isVariation(tree, start) || isVariation(tree, start))
	) {
		chain.push(next);
		next = tree.nodes[next].children[0];
	}
	return chain;
}

export function layoutTree(tree: Pick<GameTree, 'nodes' | 'rootNode'>): TreeLayout {
	const cells: Array<TreeCell> = [];
	const taken: Array<Set<number>> = [];
	const isFree = (row: number, from: number, to: number) => {
		const used = taken[row];
		if (!used) return true;
		for (let col = from; col <= to; col++) if (used.has(col)) return false;
		return true;
	};
	// Lines still to place: [first node, column, row of its parent].
	const pending: Array<[number, number, number]> = [[tree.rootNode, 0, -1]];
	let cols = 0;
	while (pending.length) {
		const [start, col, parentRow] = pending.shift()!;
		const chain = chainOf(tree, start);
		const last = col + chain.length - 1;
		// One column before the start too: the line from the parent runs there.
		let row = parentRow + 1;
		while (!isFree(row, Math.max(0, col - 1), last)) row++;
		taken[row] ??= new Set();
		chain.forEach((id, index) => {
			taken[row].add(col + index);
			cells.push({
				id,
				col: col + index,
				row,
				color: moveColor(tree, id),
				parent: tree.nodes[id]?.parent ?? null
			});
		});
		cols = Math.max(cols, last + 1);
		// The variations along this line, in order, after the line itself.
		chain.forEach((id, index) => {
			const children = tree.nodes[id].children;
			const first = children[0];
			// A marked first child after a game move starts a branch.
			const branches =
				typeof first === 'number' && first !== chain[index + 1] ? children : children.slice(1);
			for (const child of branches) {
				if (tree.nodes[child]) pending.push([child, col + index + 1, row]);
			}
		});
	}
	return { cells, cols, rows: taken.length };
}
