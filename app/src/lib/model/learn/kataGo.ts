// KataGo in the course: its territory map and its answers in the last tasks.
// Estimates only - the sentences around them say "etwa". Never while your own
// KGS game runs (the page asks for that before).
import { getKataGoEngine } from '../KataGoEngine.ts';
import { getMainLine } from '../ReplayVariation.ts';
import { parseSgf } from '../sgf.ts';
import type { PlayerColor, Point } from '../types.ts';
import { isOver, openPoints, simpleAnswer } from './endgame.ts';
import { hasPoint, other, play, type Position } from './position.ts';

const KOMI = 6.5;
const VISITS = 200;
const GROUP = 'learn-';
const LETTERS = 'abcdefghijklmnopqrs';

export function toSgf({ board }: Position, toPlay: PlayerColor): string {
	const stones = (color: PlayerColor) =>
		board
			.flatMap((row, y) => row.map((c, x) => (c === color ? `[${LETTERS[x]}${LETTERS[y]}]` : '')))
			.join('');
	const [black, white] = [stones('black'), stones('white')];
	return `(;GM[1]FF[4]SZ[${board.length}]RU[Japanese]KM[${KOMI}]PL[${toPlay === 'black' ? 'B' : 'W'}]${
		black && `AB${black}`
	}${white && `AW${white}`})`;
}

async function analyse(position: Position, toPlay: PlayerColor) {
	const engine = getKataGoEngine();
	if (!engine) throw new Error('no engine');
	const tree = parseSgf(toSgf(position, toPlay));
	return engine.analyze(tree, getMainLine(tree)[0], VISITS, true, {
		group: `${GROUP}${++asked}`
	});
}
let asked = 0;
// counts the cancellations: a second search of a comparison does not start
let canceled = 0;

// The lesson was left, starts over, or your own KGS game began: what is still
// being computed for it ends (its promises reject).
export function cancelKataGo() {
	canceled++;
	getKataGoEngine()?.cancelGroup(GROUP);
}

// Who the points belong to, from -1 (white) to 1 (black), row by row.
export async function kataGoMap(position: Position, toPlay: PlayerColor): Promise<Array<number>> {
	const { ownership } = await analyse(position, toPlay);
	if (!ownership) throw new Error('no map');
	return [...ownership];
}

// White's answer in the endgame; null: passes.
export async function kataGoAnswer(position: Position, color: PlayerColor): Promise<Point | null> {
	if (isOver(position)) return null;
	const { moves } = await analyse(position, color);
	const open = openPoints(position);
	const best = moves.find((move) => !move.pass && hasPoint(open, move));
	// A pass while a border is open would end the game half done.
	return best && !moves[0].pass ? { x: best.x, y: best.y } : simpleAnswer(position, color);
}

// Both moves in the same position: the map after each, and how many points
// the first is ahead of the second (about).
export async function compareMoves(
	position: Position,
	moves: readonly [Point, Point],
	color: PlayerColor
) {
	const after = moves.map((move) => {
		const played = play(position, move, color);
		if (!played.ok) throw new Error(played.error);
		return played.position;
	});
	const run = canceled;
	const a = await analyse(after[0], other(color));
	if (run !== canceled) throw new Error('canceled');
	const b = await analyse(after[1], other(color));
	const lead = (value: number) => (color === 'black' ? value : -value);
	return {
		maps: [a, b].map((analysis) => [...(analysis.ownership ?? [])]),
		ahead: lead(a.scoreLead) - lead(b.scoreLead)
	};
}
