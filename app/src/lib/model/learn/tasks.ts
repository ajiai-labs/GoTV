// The course (docs/plan-go-lernen.md): tasks as data. Texts are keys of
// i18n/*/learn.ts - `learn.t<chapter><number>.*`. Black is always the learner.
import type { MessageKey } from '../../i18n/index.svelte.ts';
import type { PlayerColor, Point } from '../types.ts';
import type { Move } from './lifeSolver.ts';
import { fromRows, groupAt, type Position } from './position.ts';
import { territory } from './territory.ts';

// Words the course explains. A sentence may use one only from the task on
// that explains it; before, judge.ts takes the plain wording.
export type Word =
	'liberty' | 'captured' | 'atari' | 'ko' | 'eye' | 'alive' | 'territory' | 'komi' | 'influence';

type Rows = ReadonlyArray<string>;

type TaskBase = {
	id: string;
	// the key of its texts (`learn.<text>.ask` …), where not its id: the pool
	// shares texts per theme
	text?: string;
	// new words, explained by this task's intro
	words?: ReadonlyArray<Word>;
	// hint sentences of the later steps or questions (the first: `.tip`)
	tips?: ReadonlyArray<MessageKey>;
};

export type Goal =
	| { type: 'place' }
	// take the group standing there
	| { type: 'capture'; target: Point }
	// take one of two: the first move makes it certain, the second does it
	| { type: 'either'; targets: readonly [Point, Point] }
	// the group has at least this many liberties afterwards
	| { type: 'liberties'; target: Point; least: number }
	// both stones belong to one group
	| { type: 'connect'; stones: readonly [Point, Point] }
	// the group in its closed space lives (the learner's) or is dead (white's)
	| { type: 'life'; target: Point; region: ReadonlyArray<Point> }
	| { type: 'kill'; target: Point; region: ReadonlyArray<Point> }
	// black's border is shut, with all its points; white comes in at `gap`
	| { type: 'close'; points: number; gap: Point };

// Put a stone so that the goal is reached.
export type MoveTask = TaskBase & {
	kind: 'move';
	rows: Rows;
	goal: Goal;
	// the points the hint lights up
	hint: ReadonlyArray<Point>;
	// Own sentence for a certain move (before every found reason).
	notes?: ReadonlyArray<{ at: Point; key: MessageKey }>;
	// the question, where it is not `learn.<id>.ask`
	ask?: MessageKey;
	// after the first board: the same goal on a second one (6-2)
	then?: { rows: Rows; goal: Goal; hint: ReadonlyArray<Point>; ask?: MessageKey };
	// "Zeig es mir" plays one move per tap (new tasks)
	stepwise?: true;
};

// Click points, one board after the other: the liberties of a stone, or the
// points named. `areas`: one click shows its whole area.
export type ShowTask = TaskBase & {
	kind: 'show';
	boards: ReadonlyArray<{
		rows: Rows;
		of?: Point;
		points?: ReadonlyArray<Point>;
		areas?: PlayerColor;
	}>;
	wrong?: MessageKey;
};

// Answer questions about a position; afterwards the board shows why.
export type ChooseTask = TaskBase & {
	kind: 'choose';
	rows: Rows;
	glow?: ReadonlyArray<Point>;
	questions: ReadonlyArray<{
		key: MessageKey;
		options: ReadonlyArray<{ key: MessageKey; n?: number }>;
		right: number;
		// said after the right / a wrong answer
		yes: MessageKey;
		no: MessageKey;
		// points of this question (instead of the task's), and its line
		glow?: ReadonlyArray<Point>;
		line?: ReadonlyArray<Move>;
	}>;
	// "Zeig es mir" plays one move per tap (new tasks)
	stepwise?: true;
	// moves played after the last answer
	line?: ReadonlyArray<Move>;
	// KataGo's territory map after the answer
	map?: boolean;
	// prisoners and komi shown for counting
	count?: { black: number; white: number; komi: number };
};

// A fixed little story: try a forbidden move, threaten, take back.
export type StepsTask = TaskBase & {
	kind: 'steps';
	rows: Rows;
	ko?: Point;
	// A move into the eye before its time: refused with its own sentence,
	// {count} = the group's liberties besides the eye (3-1a).
	early?: { eye: Point; group: Point; key: MessageKey };
	// the liberties of this group light up all the time
	glowLiberties?: Point;
	// "Zeig es mir": one tap plays the step (new tasks only)
	showMe?: true;
	steps: ReadonlyArray<{
		key: MessageKey;
		points: ReadonlyArray<Point>;
		// refused: that is the lesson
		forbidden?: 'ko' | 'suicide';
		// the group white has to save after the move
		threatens?: Point;
		done: MessageKey;
		wrong: MessageKey;
	}>;
};

// Fence in the marked points with as few stones as possible.
export type FenceTask = TaskBase & {
	kind: 'fence';
	size: number;
	boards: ReadonlyArray<{ x: number; y: number; width: number; height: number; best: number }>;
};

// Counting at a real board: dead stones off (they join the other side's
// prisoners), every prisoner into the other territory, then the questions.
export type FillTask = TaskBase & {
	kind: 'fill';
	rows: Rows;
	prisoners: { black: number; white: number };
	dead?: ReadonlyArray<Point>;
	komi?: number;
	questions?: ChooseTask['questions'];
};

// Two almost finished boards: pick the one that still needs a move, then
// close its gap (6-3).
export type PickTask = TaskBase & {
	kind: 'pick';
	boards: readonly [Rows, Rows];
	open: 0 | 1;
	goal: Extract<Goal, { type: 'close' }>;
};

// The final test: an almost finished game to its result. White answers from
// a fixed table (`needs`: only once white stands there), then counting.
export type ExamTask = TaskBase & {
	kind: 'exam';
	rows: Rows;
	prisoners: { black: number; white: number };
	komi: number;
	replies: ReadonlyArray<{ black: Point; white: Point | null; needs?: Point }>;
	dead: ReadonlyArray<Point>;
	questions: NonNullable<FillTask['questions']>;
};

// An almost finished game played to its end against KataGo.
export type EndTask = TaskBase & {
	kind: 'end';
	rows: Rows;
	prisoners: { black: number; white: number };
};

// Two moves to choose from, KataGo's map for each.
export type CompareTask = TaskBase & {
	kind: 'compare';
	rows: Rows;
	moves: readonly [Point, Point];
};

export type Task =
	| MoveTask
	| ShowTask
	| ChooseTask
	| StepsTask
	| FenceTask
	| FillTask
	| PickTask
	| ExamTask
	| EndTask
	| CompareTask;
export type Chapter = { id: 1 | 2 | 3 | 4 | 5 | 6; size: string; tasks: ReadonlyArray<Task> };

export const LEARNER: PlayerColor = 'black';

const at = (x: number, y: number): Point => ({ x, y });

export const CHAPTERS: ReadonlyArray<Chapter> = [
	{
		id: 1,
		size: '7×7',
		tasks: [
			{
				id: '1-1',
				kind: 'move',
				rows: ['.......', '.......', '....O..', '.......', '..X....', '.......', '.......'],
				goal: { type: 'place' },
				hint: [at(3, 3)]
			},
			{
				id: '1-2',
				kind: 'show',
				words: ['liberty'],
				boards: [
					{
						rows: ['.......', '.......', '.......', '...X...', '.......', '.......', '.......'],
						of: at(3, 3)
					},
					{
						rows: ['.......', '.......', '.......', 'X......', '.......', '.......', '.......'],
						of: at(0, 3)
					},
					{
						rows: ['.......', '.......', '.......', '.......', '.......', '.......', 'X......'],
						of: at(0, 6)
					}
				]
			},
			{
				id: '1-3',
				kind: 'move',
				words: ['captured'],
				rows: ['.......', '.......', '...X...', '..XO...', '...X...', '.......', '.......'],
				goal: { type: 'capture', target: at(3, 3) },
				hint: [at(4, 3)]
			},
			{
				id: '1-4',
				kind: 'move',
				rows: ['.......', '..XX...', '.XOO...', '..XX...', '.......', '.....O.', '.......'],
				goal: { type: 'capture', target: at(2, 2) },
				hint: [at(4, 2)]
			},
			{
				id: '1-5',
				kind: 'move',
				words: ['atari'],
				rows: ['.......', '.......', '...O...', '..OX...', '...O...', '.......', '.......'],
				goal: { type: 'liberties', target: at(3, 3), least: 3 },
				hint: [at(4, 3)]
			},
			{
				id: '1-6',
				kind: 'move',
				// Both in atari; black's way out saves one stone, taking does both.
				rows: ['.......', '.......', '...O...', '...XO..', '..XOX..', '.......', '.......'],
				goal: { type: 'capture', target: at(3, 4) },
				hint: [at(3, 5)],
				notes: [{ at: at(2, 3), key: 'learn.1-6.ran' }]
			}
		]
	},
	{
		id: 2,
		size: '7×7',
		tasks: [
			{
				id: '2-1',
				kind: 'move',
				rows: ['.......', '.......', '...O...', '..X.X..', '...O...', '.......', '.......'],
				goal: { type: 'connect', stones: [at(2, 3), at(4, 3)] },
				hint: [at(3, 3)]
			},
			{
				id: '2-2',
				tips: ['learn.2-2.tip2'],
				kind: 'move',
				rows: ['.......', '...X...', '..XO...', '.XO....', '.......', '.......', '.......'],
				goal: { type: 'either', targets: [at(2, 3), at(3, 2)] },
				hint: [at(3, 3)]
			},
			{
				id: '2-3',
				kind: 'steps',
				rows: ['.......', '.......', '..OOO..', '..O.O..', '..OOO..', '.......', '.......'],
				steps: [
					{
						key: 'learn.2-3.ask',
						points: [at(3, 3)],
						forbidden: 'suicide',
						done: 'learn.2-3.done',
						wrong: 'learn.2-3.wrong'
					}
				]
			},
			{
				id: '2-4',
				kind: 'move',
				rows: ['.OX....', 'OOX....', 'XX.....', '.......', '....O..', '.......', '.......'],
				goal: { type: 'capture', target: at(1, 1) },
				hint: [at(0, 0)]
			},
			{
				id: '2-5',
				kind: 'steps',
				words: ['ko'],
				rows: ['.......', '.......', '..OX...', '.O.OX..', '..OX...', '.......', '.......'],
				ko: at(2, 3),
				steps: [
					{
						key: 'learn.2-5.ask',
						points: [at(2, 3)],
						forbidden: 'ko',
						done: 'learn.2-5.done',
						wrong: 'learn.2-5.wrong'
					}
				]
			},
			{
				id: '2-6',
				tips: ['learn.2-6.tip2'],
				kind: 'steps',
				rows: ['.......', '..OX...', '.O.OX..', '..OX...', '.......', '...XO..', '....X..'],
				ko: at(2, 2),
				steps: [
					{
						key: 'learn.2-6.ask',
						points: [at(4, 4), at(5, 5)],
						threatens: at(4, 5),
						done: 'learn.2-6.threat',
						wrong: 'learn.2-6.wrong'
					},
					{
						key: 'learn.2-6.back',
						points: [at(2, 2)],
						done: 'learn.2-6.done',
						wrong: 'learn.2-6.wrongBack'
					}
				]
			}
		]
	},
	{
		id: 3,
		size: '7×7, 9×9',
		tasks: [
			{
				id: '3-1',
				kind: 'show',
				words: ['eye'],
				boards: [
					{
						rows: ['.......', '..XXX..', '..X.X..', '..XXX..', '.......', '.OO.O..', '.......'],
						points: [at(3, 2)]
					}
				],
				wrong: 'learn.3-1.wrong'
			},
			{
				// The learner attacks: outside first, the eye last (Nutzer 17.12.2026).
				id: '3-1a',
				kind: 'steps',
				tips: ['learn.3-1a.tip2', 'learn.3-1a.tip3'],
				rows: ['.O.O.X.', 'XOOOXX.', 'XXXXX..', '.......', '.......', '.......', '.......'],
				early: { eye: at(2, 0), group: at(1, 0), key: 'learn.3-1a.early' },
				glowLiberties: at(1, 0),
				showMe: true,
				steps: [
					{
						key: 'learn.3-1a.ask',
						points: [at(0, 0), at(4, 0)],
						done: 'learn.3-1a.one',
						wrong: 'learn.3-1a.wrong'
					},
					{
						key: 'learn.3-1a.more',
						points: [at(0, 0), at(4, 0)],
						done: 'learn.3-1a.two',
						wrong: 'learn.3-1a.wrong'
					},
					{
						key: 'learn.3-1a.last',
						points: [at(2, 0)],
						done: 'learn.3-1a.end',
						wrong: 'learn.3-1a.wrongLast'
					}
				]
			},
			{
				// Two eyes: try each one - both refused.
				id: '3-1b',
				kind: 'steps',
				tips: ['learn.3-1b.tip2'],
				words: ['alive'],
				rows: ['.O.OX..', 'OOOOX..', 'XXXXX..', '.......', '.......', '.......', '.......'],
				showMe: true,
				steps: [
					{
						key: 'learn.3-1b.ask',
						points: [at(0, 0)],
						forbidden: 'suicide',
						done: 'learn.3-1b.first',
						wrong: 'learn.3-1b.wrong'
					},
					{
						key: 'learn.3-1b.second',
						points: [at(2, 0)],
						forbidden: 'suicide',
						done: 'learn.3-1b.end',
						wrong: 'learn.3-1b.wrongSecond'
					}
				]
			},
			{
				id: '3-2',
				kind: 'choose',
				rows: ['X.X.XO.', 'XXXXXO.', 'OOOOOO.', '.......', '.......', '.......', '.......'],
				glow: [at(1, 0), at(3, 0)],
				questions: [
					{
						key: 'learn.3-2.ask',
						options: [{ key: 'learn.yes' }, { key: 'learn.no' }],
						right: 0,
						yes: 'learn.3-2.yes',
						no: 'learn.3-2.no'
					}
				]
			},
			{
				id: '3-3',
				kind: 'choose',
				rows: ['.OX.X..', '..OXX..', '..OX...', '.......', '.......', '.......', '.......'],
				glow: [at(3, 0)],
				questions: [
					{
						key: 'learn.3-3.ask',
						options: [{ key: 'learn.3-3.false' }, { key: 'learn.3-3.real' }],
						right: 0,
						yes: 'learn.3-3.yes',
						no: 'learn.3-3.no'
					}
				],
				line: [{ color: 'white', point: at(3, 0) }]
			},
			{
				// Three groups at a glance, white to move each time (3-3a).
				id: '3-3a',
				kind: 'choose',
				stepwise: true,
				rows: [
					'.X.XO.XX.',
					'XXXXOOXXX',
					'OOOOOOOOO',
					'.........',
					'.........',
					'.........',
					'OOOOOOOOO',
					'....OXOXX',
					'...OX.XX.'
				],
				questions: [
					{
						key: 'learn.3-3a.q1',
						options: [{ key: 'learn.3-3a.lives' }, { key: 'learn.3-3a.dead' }],
						right: 0,
						yes: 'learn.3-3a.yes1',
						no: 'learn.3-3a.no1',
						glow: [at(0, 0), at(2, 0)]
					},
					{
						key: 'learn.3-3a.q2',
						options: [{ key: 'learn.3-3a.lives' }, { key: 'learn.3-3a.dead' }],
						right: 1,
						yes: 'learn.3-3a.yes2',
						no: 'learn.3-3a.no2',
						glow: [at(8, 0)],
						line: [
							{ color: 'white', point: at(5, 0) },
							{ color: 'white', point: at(8, 0) }
						]
					},
					{
						key: 'learn.3-3a.q3',
						options: [{ key: 'learn.3-3a.lives' }, { key: 'learn.3-3a.dead' }],
						right: 1,
						yes: 'learn.3-3a.yes3',
						no: 'learn.3-3a.no3',
						glow: [at(5, 8), at(8, 8)],
						line: [
							{ color: 'white', point: at(5, 8) },
							{ color: 'white', point: at(8, 8) }
						]
					}
				]
			},
			{
				id: '3-4',
				kind: 'move',
				rows: ['...XO..', 'XXXXO..', 'OOOOO..', '.......', '.......', '.......', '.......'],
				goal: { type: 'life', target: at(3, 0), region: [at(0, 0), at(1, 0), at(2, 0)] },
				hint: [at(0, 0), at(1, 0), at(2, 0)]
			},
			{
				id: '3-5',
				kind: 'move',
				rows: ['.......', '.XXXXXX', '.XOOOOX', '.XO..OX', '.XO.OOX', '.XOOOXX', '.XXXXX.'],
				goal: { type: 'kill', target: at(2, 2), region: [at(3, 3), at(4, 3), at(3, 4)] },
				hint: [at(3, 3), at(4, 3), at(3, 4)]
			},
			{
				id: '3-6',
				kind: 'choose',
				rows: ['....XO.', 'XXXXXO.', 'OOOOOO.', '.......', '.......', '.......', '.......'],
				glow: [at(0, 0), at(1, 0), at(2, 0), at(3, 0)],
				questions: [
					{
						key: 'learn.3-6.ask',
						options: [{ key: 'learn.yes' }, { key: 'learn.no' }],
						right: 1,
						yes: 'learn.3-6.yes',
						no: 'learn.3-6.no'
					}
				],
				line: [
					{ color: 'white', point: at(1, 0) },
					{ color: 'black', point: at(2, 0) }
				]
			},
			{
				id: '3-7',
				kind: 'choose',
				rows: ['OOOOOO.', 'OXXXXO.', 'OX..XO.', 'OX..XO.', 'OXXXXO.', 'OOOOOO.', '.......'],
				glow: [at(2, 2), at(3, 2), at(2, 3), at(3, 3)],
				questions: [
					{
						key: 'learn.3-7.ask',
						options: [{ key: 'learn.yes' }, { key: 'learn.no' }],
						right: 1,
						yes: 'learn.3-7.yes',
						no: 'learn.3-7.no'
					}
				],
				line: [
					{ color: 'black', point: at(2, 2) },
					{ color: 'white', point: at(3, 3) }
				]
			},
			{
				id: '3-8',
				kind: 'move',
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
				goal: {
					type: 'life',
					target: at(2, 2),
					region: [at(3, 3), at(4, 3), at(5, 3), at(4, 4)]
				},
				hint: [at(3, 3), at(4, 3), at(5, 3), at(4, 4)]
			}
		]
	},
	{
		id: 4,
		size: '9×9',
		tasks: [
			{
				id: '4-1',
				kind: 'show',
				words: ['territory'],
				boards: [
					{
						// One group per colour around two areas: the other side
						// cannot break in, whoever moves first (KataGo b18, 18.12.2026).
						rows: [
							'...XO....',
							'...XO....',
							'...XO....',
							'XXXXO....',
							'...XO....',
							'...XO....',
							'...XOOOOO',
							'...XO....',
							'...XO....'
						],
						areas: 'black'
					}
				],
				wrong: 'learn.4-1.wrong'
			},
			{
				id: '4-2',
				kind: 'move',
				rows: [
					'...XO....',
					'...XO....',
					'...XO....',
					'...XO....',
					'....O....',
					'...XO....',
					'...XO....',
					'...XO....',
					'...XO....'
				],
				goal: { type: 'close', points: 27, gap: at(3, 4) },
				hint: [at(3, 4)]
			},
			{
				id: '4-3',
				kind: 'show',
				boards: [
					{
						// 4-1 with one stone in each other's territory
						rows: [
							'...XO....',
							'.O.XO....',
							'...XO....',
							'XXXXO....',
							'...XO....',
							'...XO....',
							'...XOOOOO',
							'...XO..X.',
							'...XO....'
						],
						points: [at(1, 1), at(7, 7)]
					}
				],
				wrong: 'learn.4-3.wrong'
			},
			{
				// Black's 3 prisoners into white's territory (the board of 4-1).
				id: '4-3a',
				kind: 'fill',
				rows: [
					'...XO....',
					'...XO....',
					'...XO....',
					'XXXXO....',
					'...XO....',
					'...XO....',
					'...XOOOOO',
					'...XO....',
					'...XO....'
				],
				prisoners: { black: 3, white: 0 }
			},
			{
				id: '4-4',
				kind: 'end',
				rows: [
					'.........',
					'....XO...',
					'....XO...',
					'...XXO...',
					'...XOO...',
					'...XXO...',
					'....XO...',
					'....XO...',
					'.........'
				],
				prisoners: { black: 0, white: 0 }
			},
			{
				id: '4-5',
				tips: ['learn.4-5.tip2'],
				kind: 'choose',
				words: ['komi'],
				rows: [
					'..OOX.X..',
					'.O.OX....',
					'...OXXX..',
					'OO.OOX.X.',
					'..OOXX...',
					'.O.OX.X..',
					'..OOXX...',
					'...OOX.X.',
					'..O.OX...'
				],
				count: { black: 2, white: 1, komi: 6.5 },
				questions: [
					{
						key: 'learn.4-5.ask',
						options: [
							{ key: 'learn.points', n: 25 },
							{ key: 'learn.points', n: 27 },
							{ key: 'learn.points', n: 30 }
						],
						right: 1,
						yes: 'learn.4-5.yes',
						no: 'learn.4-5.no'
					},
					{
						key: 'learn.4-5.who',
						options: [{ key: 'learn.black' }, { key: 'learn.white' }],
						right: 1,
						yes: 'learn.4-5.yesWho',
						no: 'learn.4-5.noWho'
					}
				]
			},
			{
				// The real board: dead stones off, prisoners in, count, komi (4-3).
				id: '4-5a',
				kind: 'fill',
				rows: [
					'...XO....',
					'.O.XO....',
					'...XO....',
					'XXXXO....',
					'...XO....',
					'...XO....',
					'...XOOOOO',
					'...XO..X.',
					'...XO....'
				],
				dead: [at(1, 1), at(7, 7)],
				prisoners: { black: 2, white: 1 },
				komi: 6.5,
				questions: [
					{
						key: 'learn.4-5a.ask',
						options: [
							{ key: 'learn.points', n: 20 },
							{ key: 'learn.points', n: 22 },
							{ key: 'learn.points', n: 24 }
						],
						right: 1,
						yes: 'learn.4-5a.yes',
						no: 'learn.4-5a.no'
					},
					{
						key: 'learn.4-5a.who',
						options: [{ key: 'learn.black' }, { key: 'learn.white' }],
						right: 1,
						yes: 'learn.4-5a.yesWho',
						no: 'learn.4-5a.noWho'
					}
				]
			}
		]
	},
	{
		id: 5,
		size: '13×13',
		tasks: [
			{
				id: '5-1',
				kind: 'fence',
				size: 13,
				boards: [
					{ x: 0, y: 10, width: 3, height: 3, best: 6 },
					{ x: 5, y: 10, width: 3, height: 3, best: 9 },
					{ x: 5, y: 5, width: 3, height: 3, best: 12 }
				]
			},
			{
				id: '5-2',
				kind: 'choose',
				words: ['influence'],
				rows: [
					'.............',
					'.............',
					'..O.......X..',
					'..OX.........',
					'.O.X.........',
					'.O.X.........',
					'..OX.........',
					'..OX......O..',
					'...X.........',
					'..O..........',
					'..........O..',
					'.............',
					'.............'
				],
				glow: [at(3, 3), at(3, 4), at(3, 5), at(3, 6), at(3, 7), at(3, 8)],
				questions: [
					{
						key: 'learn.5-2.ask',
						options: [{ key: 'learn.5-2.left' }, { key: 'learn.5-2.right' }],
						right: 1,
						yes: 'learn.5-2.yes',
						no: 'learn.5-2.no'
					}
				],
				map: true
			},
			{
				id: '5-3',
				kind: 'compare',
				rows: [
					'.............',
					'.............',
					'...X.....O...',
					'.............',
					'.............',
					'.............',
					'.............',
					'.............',
					'.............',
					'...X.....O...',
					'.............',
					'.............',
					'.............'
				],
				moves: [at(2, 6), at(6, 6)]
			}
		]
	},
	{
		id: 6,
		size: '7×7, 9×9',
		tasks: [
			{
				// Both in atari: taking saves both, saving lets white save too.
				id: '6-1',
				kind: 'move',
				stepwise: true,
				rows: ['.......', '..OO...', '.OXX...', '.XOOX..', '..X....', '.......', '.......'],
				goal: { type: 'capture', target: at(2, 3) },
				hint: [at(3, 4), at(4, 2)],
				notes: [{ at: at(4, 2), key: 'learn.6-1.ran' }]
			},
			{
				// Room for two eyes at the edge: find the point that splits it,
				// then the same at another side (not in a corner).
				id: '6-2',
				kind: 'move',
				stepwise: true,
				rows: ['OX...XO', 'OXXXXXO', 'OOOOOOO', '.......', '.......', '.......', '.......'],
				goal: { type: 'life', target: at(1, 0), region: [at(2, 0), at(3, 0), at(4, 0)] },
				hint: [at(2, 0), at(3, 0), at(4, 0)],
				then: {
					rows: ['OOO....', 'XXO....', '.XO....', '.XO....', '.XO....', 'XXO....', 'OOO....'],
					goal: { type: 'life', target: at(0, 1), region: [at(0, 2), at(0, 3), at(0, 4)] },
					hint: [at(0, 2), at(0, 3), at(0, 4)],
					ask: 'learn.6-2.again'
				}
			},
			{
				// One board is over, the other has a gap at D2.
				id: '6-3',
				kind: 'pick',
				boards: [
					[
						'...XO....',
						'...XO....',
						'...XO....',
						'...XO....',
						'...XO....',
						'...XO....',
						'...XO....',
						'...XO....',
						'...XO....'
					],
					[
						'...XO....',
						'...XO....',
						'...XO....',
						'...XO....',
						'...XO....',
						'...XO....',
						'...XO....',
						'....O....',
						'...XO....'
					]
				],
				open: 1,
				goal: { type: 'close', points: 27, gap: at(3, 7) }
			},
			{
				// The final test: two holes at the edge, either first; white comes
				// in at the other one, black blocks (the stone behind makes the
				// block solid). White wins by half a point in both orders.
				id: '6-4',
				kind: 'exam',
				rows: [
					'.....O...',
					'...XXO...',
					'....XO.X.',
					'XXXXXO...',
					'....XO...',
					'.O..XO...',
					'....XOOOO',
					'...XXO...',
					'.....O...'
				],
				prisoners: { black: 2, white: 1 },
				komi: 6.5,
				dead: [at(1, 5), at(7, 2)],
				replies: [
					{ black: at(4, 0), white: at(4, 8) },
					{ black: at(4, 8), white: at(4, 0) },
					{ black: at(3, 8), white: null, needs: at(4, 8) },
					{ black: at(3, 0), white: null, needs: at(4, 0) }
				],
				questions: [
					{
						key: 'learn.6-4.count',
						options: [
							{ key: 'learn.points', n: 25 },
							{ key: 'learn.points', n: 27 },
							{ key: 'learn.points', n: 29 }
						],
						right: 1,
						yes: 'learn.6-4.yes',
						no: 'learn.6-4.no'
					},
					{
						key: 'learn.6-4.who',
						options: [{ key: 'learn.black' }, { key: 'learn.white' }],
						right: 1,
						yes: 'learn.6-4.yesWho',
						no: 'learn.6-4.noWho'
					}
				]
			}
		]
	}
];

export const TASKS: ReadonlyArray<Task> = CHAPTERS.flatMap((chapter) => chapter.tasks);

// The tasks of the extension (18.12.2026): marked "Neu" in the overview for
// who has solved something already.
export const NEW_TASKS: ReadonlyArray<string> = [
	'3-1a',
	'3-1b',
	'3-3a',
	'4-3a',
	'4-5a',
	'6-1',
	'6-2',
	'6-3',
	'6-4'
];

export function taskById(id: string | null): Task | null {
	return TASKS.find((task) => task.id === id) ?? null;
}

export function nextTask(id: string): Task | null {
	return TASKS[TASKS.findIndex((task) => task.id === id) + 1] ?? null;
}

// the task before, across chapters; none before the first
export function prevTask(id: string): Task | null {
	const index = TASKS.findIndex((task) => task.id === id);
	return index > 0 ? TASKS[index - 1] : null;
}

// Words of earlier tasks the texts of a task use: who jumps in there gets them
// explained in a line (judge.test.ts keeps the list complete).
export const USES: Readonly<Record<string, ReadonlyArray<Word>>> = {
	'1-3': ['liberty'],
	'1-4': ['liberty'],
	'1-5': ['liberty', 'captured'],
	'1-6': ['liberty', 'atari'],
	'2-2': ['liberty'],
	'2-3': ['liberty'],
	'2-4': ['liberty'],
	'2-5': ['captured'],
	'2-6': ['liberty', 'atari', 'ko'],
	'3-1': ['liberty'],
	'3-1a': ['liberty', 'eye', 'captured'],
	'3-1b': ['liberty', 'eye'],
	'3-2': ['eye', 'alive'],
	'3-3': ['captured', 'eye'],
	'3-3a': ['eye', 'alive', 'captured'],
	'3-4': ['eye'],
	'3-5': ['eye'],
	'3-6': ['alive'],
	'3-7': ['eye', 'alive'],
	'4-2': ['territory'],
	'4-3': ['captured', 'alive', 'territory'],
	'4-3a': ['captured', 'territory'],
	'4-5': ['captured', 'territory'],
	'4-5a': ['captured', 'alive', 'territory', 'komi'],
	'5-1': ['territory'],
	'5-3': ['territory', 'influence'],
	'6-2': ['eye'],
	'6-4': ['captured', 'alive', 'territory', 'komi']
};

// The task that explains a word.
export const explains = (word: Word): Task | undefined =>
	TASKS.find((task) => task.words?.includes(word));

// The words explained up to and with this task.
export function wordsAt(id: string): Set<Word> {
	const until = TASKS.findIndex((task) => task.id === id);
	// the pool of the mixed round knows the whole course
	if (until < 0) return new Set(TASKS.flatMap((task) => task.words ?? []));
	return new Set(TASKS.slice(0, until + 1).flatMap((task) => task.words ?? []));
}

export function startOf(task: { rows: Rows; ko?: Point }): Position {
	return { ...fromRows(task.rows), ko: task.ko ?? null };
}

// What is to click on this board.
export function wantedPoints(task: ShowTask, index: number): ReadonlyArray<Point> {
	const { rows, of, points, areas } = task.boards[index];
	const { board } = fromRows(rows);
	if (areas) return territory(board, areas);
	return points ?? (of && groupAt(board, of)?.liberties) ?? [];
}
