// The pool of "Alles gemischt": positions made from the course's own boards,
// turned, mirrored or moved - each one is a new board, proved by the same tests
// as the course (judge.test.ts runs them over the pool too) and worked out by
// KataGo (kataGoCheck.test.ts). Texts per theme, never "left" or "top": a turned
// board would make them false.
import type { MessageKey } from '../../i18n/index.svelte.ts';
import type { Point } from '../types.ts';
import type { Level, Theme } from './round.ts';
import type { FillTask, Goal, MoveTask } from './tasks.ts';

export type PoolItem = {
	id: string;
	level: Level;
	theme: Theme;
	task: MoveTask | FillTask;
};

type Rows = ReadonlyArray<string>;
type Map = (p: Point, size: number) => Point;

const at = (x: number, y: number): Point => ({ x, y });
// a quarter turn clockwise
const turn: Map = ({ x, y }, n) => ({ x: n - 1 - y, y: x });
const half: Map = (p, n) => turn(turn(p, n), n);
const back: Map = (p, n) => turn(half(p, n), n);
const mirror: Map = ({ x, y }, n) => ({ x: n - 1 - x, y });
const shift =
	(dx: number, dy: number): Map =>
	({ x, y }) => ({ x: x + dx, y: y + dy });
// first one, then the other
const then =
	(first: Map, second: Map): Map =>
	(p, n) =>
		second(first(p, n), n);

function moveRows(rows: Rows, map: Map): Array<string> {
	const n = rows.length;
	const out = Array.from({ length: n }, () => Array.from({ length: n }, () => '.'));
	rows.forEach((row, y) =>
		[...row].forEach((c, x) => {
			if (c === '.') return;
			const p = map({ x, y }, n);
			out[p.y][p.x] = c;
		})
	);
	return out.map((row) => row.join(''));
}

function moveGoal(goal: Goal, f: (p: Point) => Point): Goal {
	switch (goal.type) {
		case 'place':
			return goal;
		case 'capture':
			return { ...goal, target: f(goal.target) };
		case 'either':
			return { ...goal, targets: [f(goal.targets[0]), f(goal.targets[1])] };
		case 'liberties':
			return { ...goal, target: f(goal.target) };
		case 'connect':
			return { ...goal, stones: [f(goal.stones[0]), f(goal.stones[1])] };
		case 'life':
		case 'kill':
			return { ...goal, target: f(goal.target), region: goal.region.map(f) };
		case 'close':
			return { ...goal, gap: f(goal.gap) };
	}
}

// A move task from a template, moved by `map`.
function moved(
	id: string,
	text: string,
	template: { rows: Rows; goal: Goal; hint: ReadonlyArray<Point>; notes?: MoveTask['notes'] },
	map: Map
): MoveTask {
	const n = template.rows.length;
	const f = (p: Point) => map(p, n);
	return {
		id,
		text,
		kind: 'move',
		stepwise: true,
		rows: moveRows(template.rows, map),
		goal: moveGoal(template.goal, f),
		hint: template.hint.map(f),
		notes: template.notes?.map((note) => ({ ...note, at: f(note.at) }))
	};
}

// The templates: boards of the course (the ids say which).
const CAPTURE = {
	// 1-3
	rows: ['.......', '.......', '...X...', '..XO...', '...X...', '.......', '.......'],
	goal: { type: 'capture', target: at(3, 3) },
	hint: [at(4, 3)]
} as const;
const SAVE = {
	// 1-5
	rows: ['.......', '.......', '...O...', '..OX...', '...O...', '.......', '.......'],
	goal: { type: 'liberties', target: at(3, 3), least: 3 },
	hint: [at(4, 3)]
} as const;
const CONNECT = {
	// 2-1
	rows: ['.......', '.......', '...O...', '..X.X..', '...O...', '.......', '.......'],
	goal: { type: 'connect', stones: [at(2, 3), at(4, 3)] },
	hint: [at(3, 3)]
} as const;
const EITHER = {
	// 2-2: cut, then one of the two is lost
	rows: ['.......', '...X...', '..XO...', '.XO....', '.......', '.......', '.......'],
	goal: { type: 'either', targets: [at(2, 3), at(3, 2)] },
	hint: [at(3, 3)]
} as const;
const BOTH = {
	// 6-1: taking saves both
	rows: ['.......', '..OO...', '.OXX...', '.XOOX..', '..X....', '.......', '.......'],
	goal: { type: 'capture', target: at(2, 3) },
	hint: [at(3, 4), at(4, 2)],
	notes: [{ at: at(4, 2), key: 'learn.6-1.ran' }]
} as const;
const LIVE = {
	// 3-8: the middle of four
	rows: [
		'.........',
		'.OOOOOOO.',
		'.OXXXXXO.',
		'.OX...XO.',
		'.OXX.XXO.',
		'.OOXXXOO.',
		'..OOOOO..',
		'.........',
		'.........'
	],
	goal: { type: 'life', target: at(2, 2), region: [at(3, 3), at(4, 3), at(5, 3), at(4, 4)] },
	hint: [at(3, 3), at(4, 3), at(5, 3), at(4, 4)]
} as const;
const KILL = {
	// 3-8 with the colours swapped: black takes the middle first
	rows: [
		'.........',
		'.XXXXXXX.',
		'.XOOOOOX.',
		'.XO...OX.',
		'.XOO.OOX.',
		'.XXOOOXX.',
		'..XXXXX..',
		'.........',
		'.........'
	],
	goal: { type: 'kill', target: at(2, 2), region: [at(3, 3), at(4, 3), at(5, 3), at(4, 4)] },
	hint: [at(3, 3), at(4, 3), at(5, 3), at(4, 4)]
} as const;
const CLOSE = {
	// 6-3: one hole in the black wall
	rows: [
		'...XO....',
		'...XO....',
		'....O....',
		'...XO....',
		'...XO....',
		'...XO....',
		'...XO....',
		'...XO....',
		'...XO....'
	],
	goal: { type: 'close', points: 27, gap: at(3, 2) },
	hint: [at(3, 2)]
} as const;

const count = (
	id: string,
	text: string,
	rows: Rows,
	extra: Partial<FillTask>,
	options: ReadonlyArray<number>,
	right: number
): FillTask => ({
	id,
	text,
	kind: 'fill',
	rows,
	prisoners: { black: 0, white: 0 },
	...extra,
	questions: [
		{
			key: `learn.${text}.ask` as MessageKey,
			options: options.map((n) => ({ key: 'learn.points', n })),
			right,
			yes: 'learn.pool.yes',
			no: `learn.${text}.no` as MessageKey
		},
		...(extra.komi !== undefined
			? [
					{
						key: 'learn.pool.who',
						options: [{ key: 'learn.black' }, { key: 'learn.white' }],
						right: 1,
						yes: 'learn.pool.yesWho',
						no: 'learn.pool.noWho'
					} as const
				]
			: [])
	]
});

// 7x7, black in the two columns at the side, white in three
const COUNT_7 = ['..XO...', '..XO...', '..XO...', '..XO...', '..XO...', '..XO...', '..XO...'];
// the board of 4-3 (9x9): each colour one group around two areas, two dead stones
const COUNT_9 = [
	'...XO....',
	'.O.XO....',
	'...XO....',
	'XXXXO....',
	'...XO....',
	'...XO....',
	'...XOOOOO',
	'...XO..X.',
	'...XO....'
];

export const POOL: ReadonlyArray<PoolItem> = [
	// easy: 7x7, one move
	{
		id: 'pool-capture-1',
		level: 'easy',
		theme: 'capture',
		task: moved('pool-capture-1', 'pool.capture', CAPTURE, turn)
	},
	{
		id: 'pool-capture-2',
		level: 'easy',
		theme: 'capture',
		task: moved('pool-capture-2', 'pool.capture', CAPTURE, half)
	},
	{
		id: 'pool-capture-3',
		level: 'easy',
		theme: 'capture',
		task: moved('pool-capture-3', 'pool.capture', CAPTURE, back)
	},
	{
		id: 'pool-save-1',
		level: 'easy',
		theme: 'save',
		task: moved('pool-save-1', 'pool.save', SAVE, turn)
	},
	{
		id: 'pool-save-2',
		level: 'easy',
		theme: 'save',
		task: moved('pool-save-2', 'pool.save', SAVE, back)
	},
	{
		id: 'pool-save-3',
		level: 'easy',
		theme: 'save',
		task: moved('pool-save-3', 'pool.save', SAVE, half)
	},
	{
		id: 'pool-connect-1',
		level: 'easy',
		theme: 'connect',
		task: moved('pool-connect-1', 'pool.connect', CONNECT, turn)
	},
	{
		id: 'pool-connect-2',
		level: 'easy',
		theme: 'connect',
		task: moved('pool-connect-2', 'pool.connect', CONNECT, shift(-1, -1))
	},
	{
		id: 'pool-count-easy',
		level: 'easy',
		theme: 'count',
		task: count('pool-count-easy', 'pool.countEasy', COUNT_7, {}, [12, 14, 16], 1)
	},
	// medium: white answers
	{
		id: 'pool-cut-1',
		level: 'medium',
		theme: 'cut',
		task: moved('pool-cut-1', 'pool.cut', EITHER, turn)
	},
	{
		id: 'pool-cut-2',
		level: 'medium',
		theme: 'cut',
		task: moved('pool-cut-2', 'pool.cut', EITHER, back)
	},
	{
		id: 'pool-cut-3',
		level: 'medium',
		theme: 'cut',
		task: moved('pool-cut-3', 'pool.cut', EITHER, half)
	},
	{
		id: 'pool-both-1',
		level: 'medium',
		theme: 'capture',
		task: moved('pool-both-1', 'pool.both', BOTH, turn)
	},
	{
		id: 'pool-both-2',
		level: 'medium',
		theme: 'capture',
		task: moved('pool-both-2', 'pool.both', BOTH, mirror)
	},
	{
		id: 'pool-both-3',
		level: 'medium',
		theme: 'save',
		task: moved('pool-both-3', 'pool.both', BOTH, half)
	},
	{
		id: 'pool-connect-3',
		level: 'medium',
		theme: 'connect',
		task: moved('pool-connect-3', 'pool.connect', CONNECT, then(turn, shift(1, 1)))
	},
	{
		id: 'pool-count-medium',
		level: 'medium',
		theme: 'count',
		task: count(
			'pool-count-medium',
			'pool.countMedium',
			moveRows(COUNT_7, mirror),
			{ prisoners: { black: 2, white: 1 } },
			[11, 13, 15],
			1
		)
	},
	// hard: 9x9, life and death, borders, counting with komi
	{
		id: 'pool-live-1',
		level: 'hard',
		theme: 'live',
		task: moved('pool-live-1', 'pool.live', LIVE, half)
	},
	{
		id: 'pool-live-2',
		level: 'hard',
		theme: 'live',
		task: moved('pool-live-2', 'pool.live', LIVE, turn)
	},
	{
		id: 'pool-live-3',
		level: 'hard',
		theme: 'live',
		task: moved('pool-live-3', 'pool.live', LIVE, back)
	},
	{
		id: 'pool-kill-1',
		level: 'hard',
		theme: 'kill',
		task: moved('pool-kill-1', 'pool.kill', KILL, (p) => p)
	},
	{
		id: 'pool-kill-2',
		level: 'hard',
		theme: 'kill',
		task: moved('pool-kill-2', 'pool.kill', KILL, half)
	},
	{
		id: 'pool-kill-3',
		level: 'hard',
		theme: 'kill',
		task: moved('pool-kill-3', 'pool.kill', KILL, turn)
	},
	{
		id: 'pool-close-1',
		level: 'hard',
		theme: 'close',
		task: moved('pool-close-1', 'pool.close', CLOSE, (p) => p)
	},
	{
		id: 'pool-close-2',
		level: 'hard',
		theme: 'close',
		task: moved('pool-close-2', 'pool.close', CLOSE, half)
	},
	{
		id: 'pool-count-hard',
		level: 'hard',
		theme: 'count',
		task: count(
			'pool-count-hard',
			'pool.countHard',
			moveRows(COUNT_9, half),
			{
				dead: [at(1, 1), at(7, 7)].map((p) => half(p, 9)),
				prisoners: { black: 3, white: 2 },
				komi: 6.5
			},
			[19, 21, 23],
			1
		)
	}
];

export const poolItem = (id: string | null): PoolItem | null =>
	POOL.find((item) => item.id === id) ?? null;
