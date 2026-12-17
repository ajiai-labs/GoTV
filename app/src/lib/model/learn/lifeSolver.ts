// Life and death in a small closed space, worked out to the end: every move of
// both sides, with captures, passes and ko. What it answers is proved - the
// only source (with chase.ts) of a sentence about what will happen.
//
// The space must be closed: every liberty of the target lies in the region,
// and the attacker's stones outside it count as safe. A ko is worked out
// twice, once with each side always able to retake: do the two differ, the
// answer hangs on ko threats elsewhere ("ko"). Anything it cannot settle is
// "unclear", never a guess.
import type { BoardState, PlayerColor, Point } from '../types.ts';
import { groupAt, hasPoint, other } from './position.ts';

export type LifeProblem = {
	board: BoardState;
	region: ReadonlyArray<Point>;
	// a stone of the group whose life is asked
	target: Point;
	toPlay: PlayerColor;
	// a point the side to play may not retake at once
	ko?: Point | null;
};
export type Move = { color: PlayerColor; point: Point };
export type LifeStatus = 'lives' | 'dead' | 'ko' | 'unclear';
// `line`: both sides at their best from here, every move allowed by the real
// ko rule. Passes are left out: the colour says whose move it is.
export type LifeResult = { status: LifeStatus; line: Array<Move> };

const MAX_REGION = 9;
const MAX_NODES = 400_000;
const MAX_LINE = 12;
const PASS = -1;
const DEAD = 0;
// Passed with attacker stones inside: seki, or stones not worth taking. Not
// told apart here, so it ends as "unclear".
const OPEN = 1;
const LIVES = 2;

const EMPTY = 0;
const DEFENDER = 1;
const ATTACKER = 2;
type Side = typeof DEFENDER | typeof ATTACKER;
type State = { cells: Uint8Array; ko: number; side: Side; passes: number };

class TooBig extends Error {}

class Search {
	nodes = 0;
	#known = new Map<string, number>();
	// depth of each position on the way down (a repetition ends the line)
	#path = new Map<string, number>();

	constructor(
		readonly size: number,
		readonly region: Array<number>,
		readonly target: number,
		// attacker stones that cannot be taken
		readonly safe: Uint8Array,
		// who may always retake a ko
		readonly favoured: Side
	) {}

	neighbours(p: number): Array<number> {
		const { size } = this;
		const x = p % size;
		const out: Array<number> = [];
		if (p >= size) out.push(p - size);
		if (x < size - 1) out.push(p + 1);
		if (p < size * (size - 1)) out.push(p + size);
		if (x > 0) out.push(p - 1);
		return out;
	}

	// The stones of p's group if it has no liberty, else null.
	#taken(cells: Uint8Array, p: number): Array<number> | null {
		const color = cells[p];
		const seen = new Set([p]);
		const stones: Array<number> = [];
		const open = [p];
		for (let stone = open.pop(); stone !== undefined; stone = open.pop()) {
			if (this.safe[stone]) return null;
			stones.push(stone);
			for (const q of this.neighbours(stone)) {
				if (seen.has(q)) continue;
				if (cells[q] === EMPTY) return null;
				if (cells[q] !== color) continue;
				seen.add(q);
				open.push(q);
			}
		}
		return stones;
	}

	// The position after a move, or null when it is not allowed.
	after(state: State, move: number): State | null {
		const side = state.side;
		const next: Side = side === DEFENDER ? ATTACKER : DEFENDER;
		if (move === PASS) return { ...state, ko: PASS, side: next, passes: state.passes + 1 };
		if (state.cells[move] !== EMPTY) return null;
		if (state.ko === move && side !== this.favoured) return null;
		const cells = state.cells.slice();
		cells[move] = side;
		let captured = 0;
		let last = PASS;
		for (const q of this.neighbours(move)) {
			if (cells[q] !== next) continue;
			for (const stone of this.#taken(cells, q) ?? []) {
				cells[stone] = EMPTY;
				captured++;
				last = stone;
			}
		}
		if (!captured && this.#taken(cells, move)) return null; // suicide
		const single =
			captured === 1 && this.neighbours(move).every((q) => (q === last ? true : cells[q] === next));
		return { cells, ko: single ? last : PASS, side: next, passes: 0 };
	}

	moves(state: State): Array<number> {
		return [...this.region.filter((p) => state.cells[p] === EMPTY), PASS];
	}

	// What the position is worth to the defender; `depends`: the highest
	// position of the way down the value hangs on (a repetition) - such a value
	// is not kept, it may be another one on another way.
	#value(state: State, depth: number): { value: number; depends: number } {
		if (state.cells[this.target] !== DEFENDER) return { value: DEAD, depends: Infinity };
		if (state.passes >= 2) {
			const inside = this.region.some((p) => state.cells[p] === ATTACKER);
			return { value: inside ? OPEN : LIVES, depends: Infinity };
		}
		const key = `${state.cells.join('')}${state.side}${state.passes}${state.ko}`;
		const known = this.#known.get(key);
		if (known !== undefined) return { value: known, depends: Infinity };
		const before = this.#path.get(key);
		if (before !== undefined)
			return { value: this.favoured === DEFENDER ? LIVES : DEAD, depends: before };
		if (++this.nodes > MAX_NODES) throw new TooBig();
		this.#path.set(key, depth);
		const defends = state.side === DEFENDER;
		let best = defends ? DEAD : LIVES;
		let depends = Infinity;
		for (const move of this.moves(state)) {
			const next = this.after(state, move);
			if (!next) continue;
			const child = this.#value(next, depth + 1);
			depends = Math.min(depends, child.depends);
			best = defends ? Math.max(best, child.value) : Math.min(best, child.value);
			if (best === (defends ? LIVES : DEAD)) break;
		}
		this.#path.delete(key);
		if (depends >= depth) this.#known.set(key, best);
		return { value: best, depends: depends >= depth ? Infinity : depends };
	}

	value(state: State): number {
		return this.#value(state, 0).value;
	}

	// Both sides at their best. The side that gets what it wants plays the
	// first move that keeps it; the other one the move with the fewest good
	// answers - the hardest to refute.
	line(start: State): Array<number> {
		const moves: Array<number> = [];
		let state = start;
		for (let i = 0; i < MAX_LINE; i++) {
			if (state.cells[this.target] !== DEFENDER || state.passes >= 2) break;
			const value = this.value(state);
			const wins = state.side === DEFENDER ? value === LIVES : value === DEAD;
			const options = this.moves(state)
				// Here nobody may retake a ko at once, also not the favoured side.
				.filter((move) => move === PASS || move !== state.ko)
				.map((move) => ({ move, next: this.after(state, move) }))
				.filter((o): o is { move: number; next: State } => !!o.next)
				.filter((o) => this.value(o.next) === value);
			if (!options.length) break;
			const answers = ({ next }: { next: State }) =>
				this.moves(next).filter((move) => {
					const then = this.after(next, move);
					return !!then && this.value(then) === value;
				}).length;
			// Nothing left to do: the winner may stop.
			const rest = options.find((o) => o.move === PASS);
			const pick =
				wins && state.side === DEFENDER && rest
					? rest
					: wins
						? options[0]
						: (options.filter((o) => o.move !== PASS).sort((a, b) => answers(a) - answers(b))[0] ??
							rest);
			if (!pick) break;
			moves.push(pick.move);
			state = pick.next;
		}
		return moves;
	}
}

export function solveLife(problem: LifeProblem): LifeResult {
	const unclear: LifeResult = { status: 'unclear', line: [] };
	const { board, region, target, toPlay, ko } = problem;
	const size = board.length;
	const group = groupAt(board, target);
	if (!group || region.length > MAX_REGION) return unclear;
	if (group.liberties.some((liberty) => !hasPoint(region, liberty))) return unclear;
	const attacker = other(group.color);
	const index = (p: Point) => p.y * size + p.x;
	const cells = new Uint8Array(size * size);
	const safe = new Uint8Array(size * size);
	board.forEach((row, y) =>
		row.forEach((color, x) => {
			if (!color) return;
			cells[y * size + x] = color === attacker ? ATTACKER : DEFENDER;
			if (color === attacker && !hasPoint(region, { x, y })) safe[y * size + x] = 1;
		})
	);
	const start: State = {
		cells,
		ko: ko ? ko.y * size + ko.x : PASS,
		side: toPlay === attacker ? ATTACKER : DEFENDER,
		passes: 0
	};
	const points = region.map(index);
	try {
		const [kind, attack] = ([DEFENDER, ATTACKER] as const).map(
			(side) => new Search(size, points, index(target), safe, side)
		);
		const value = kind.value(start);
		if (value !== attack.value(start)) return { status: 'ko', line: [] };
		if (value === OPEN) return unclear;
		let color = toPlay;
		const line: Array<Move> = [];
		// From the search in which the winner may not retake a ko at once: what it
		// plays there it may really play.
		for (const move of (value === LIVES ? attack : kind).line(start)) {
			if (move !== PASS)
				line.push({ color, point: { x: move % size, y: Math.floor(move / size) } });
			color = other(color);
		}
		return { status: value === LIVES ? 'lives' : 'dead', line };
	} catch (error) {
		if (error instanceof TooBig) return unclear;
		throw error;
	}
}
