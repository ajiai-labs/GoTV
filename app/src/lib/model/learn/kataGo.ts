// KataGo in the course: its territory map and its answers in the last tasks.
// Estimates only - the sentences around them say "etwa". Never while your own
// KGS game runs (the page asks for that before).
import { getKataGoEngine, type KataGoMove } from '../KataGoEngine.ts';
import { getMainLine } from '../ReplayVariation.ts';
import { parseSgf } from '../sgf.ts';
import type { PlayerColor, Point } from '../types.ts';
import { isOver, movesLeft, simpleAnswer } from './endgame.ts';
import { groupAt, hasPoint, neighbours, other, play, type Position } from './position.ts';

const KOMI = 6.5;
const VISITS = 200;
// White's answer: at 200 visits the scores of two moves still differ by
// chance (H9 looked as good as J6 and gave a stone away), at 800 they don't.
const ANSWER_VISITS = 800;
const GROUP = 'learn-';
const LETTERS = 'abcdefghijklmnopqrs';

export function toSgf({ board }: Position, toPlay: PlayerColor, komi = KOMI): string {
	const stones = (color: PlayerColor) =>
		board
			.flatMap((row, y) => row.map((c, x) => (c === color ? `[${LETTERS[x]}${LETTERS[y]}]` : '')))
			.join('');
	const [black, white] = [stones('black'), stones('white')];
	return `(;GM[1]FF[4]SZ[${board.length}]RU[Japanese]KM[${komi}]PL[${toPlay === 'black' ? 'B' : 'W'}]${
		black && `AB${black}`
	}${white && `AW${white}`})`;
}

async function analyse(position: Position, toPlay: PlayerColor, visits = VISITS) {
	const engine = getKataGoEngine();
	if (!engine) throw new Error('no engine');
	const tree = parseSgf(toSgf(position, toPlay));
	return engine.analyze(tree, getMainLine(tree)[0], visits, true, {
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
	const { moves } = await analyse(position, color, ANSWER_VISITS);
	// A pass while a border is open would end the game half done.
	return pickAnswer(moves, position, color) ?? simpleAnswer(position, color);
}

// A move KataGo looked at less than this share of its first choice has no
// score to trust.
const SURE_VISITS = 0.1;

// KataGo plays for the win: once a game is decided (black 99 % after a cut)
// every move looks alike to it and it gives stones away for nothing. A
// lesson wants the points kept - so the candidate with the best score for
// the side to move, on an open point, never a pass (Nutzer 18.12.2026).
// And never a stone put into atari by its own move unless it takes: this
// engine scores like area counting, where a stone lost in the other's
// territory costs nothing - in the course (prisoners count) it costs a point.
export function pickAnswer(
	moves: ReadonlyArray<KataGoMove>,
	position: Position,
	color: PlayerColor,
	open: ReadonlyArray<Point> = movesLeft(position)
): Point | null {
	const most = Math.max(0, ...moves.map((move) => move.visits));
	const forMe = (move: KataGoMove) => (color === 'black' ? move.scoreLead : -move.scoreLead);
	const fit = moves.filter(
		(move) =>
			!move.pass &&
			hasPoint(open, move) &&
			move.visits >= most * SURE_VISITS &&
			!putsItselfInAtari(position, move, color)
	);
	if (!fit.length) return null;
	const top = Math.max(...fit.map(forMe));
	let best: { move: KataGoMove; joins: number } | null = null;
	for (const move of fit.filter((move) => forMe(move) >= top - TIE)) {
		const joins = joinedGroups(position, move, color);
		if (!best || joins > best.joins || (joins === best.joins && forMe(move) > forMe(best.move)))
			best = { move, joins };
	}
	return best && { x: best.move.x, y: best.move.y };
}

// Scores closer than this are chance (800 visits, measured 19.12.2026: G8,
// H9, H8, G7 of 4-4 within 0.2 points). There the course decides: the move
// that joins the most own groups - G8 joins G9 to the wall, H9 leaves the
// cut open (Nutzer 19.12.2026).
const TIE = 0.5;

function joinedGroups({ board }: Position, point: Point, color: PlayerColor): number {
	const groups = new Set<string>();
	for (const n of neighbours(point, board.length)) {
		if (board[n.y][n.x] !== color) continue;
		const stones = groupAt(board, n)?.stones ?? [];
		groups.add(
			stones
				.map((s) => s.y * board.length + s.x)
				.sort((a, b) => a - b)[0]
				?.toString() ?? ''
		);
	}
	return groups.size;
}

function putsItselfInAtari(position: Position, point: Point, color: PlayerColor): boolean {
	const played = play(position, point, color);
	if (!played.ok || played.captured.length) return false;
	return groupAt(played.position.board, point)?.liberties.length === 1;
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
