// The chat of a game is the comment of its moves. KGS sends each new line on
// its own and, as the game ends, the whole chat of every move once more (seen in
// the state stored at the end of a game, 31.12.2026).
import type { GameNode } from '../types';

const linesOf = (text: string) => text.split(/[\r\n]+/).filter((line) => line.trim());

export function commentLines(node: Pick<GameNode, 'props'> | undefined): Array<string> {
	return (node?.props ?? []).flatMap((prop) =>
		prop.name === 'COMMENT' && typeof prop.text === 'string' ? linesOf(prop.text) : []
	);
}

// The lines `text` brings to a move that has the lines `known`. `whole`: it is
// the move's whole chat again - every known line, in the same order. One line
// alone sent twice in a row looks the same and counts once.
export function readComment(known: Array<string>, text: string) {
	const lines = linesOf(text);
	let next = 0;
	const added = lines.filter((line) => {
		if (next >= known.length || line !== known[next]) return true;
		next++;
		return false;
	});
	const whole = known.length > 0 && next === known.length;
	return { whole, added: whole ? added : lines };
}
