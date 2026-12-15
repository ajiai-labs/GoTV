// The course (docs/plan-go-lernen.md): tasks as data. Texts are keys of
// i18n/*/learn.ts - `learn.t<chapter><number>.*`. Black is always the learner.
import type { MessageKey } from '../../i18n/index.svelte.ts';
import type { PlayerColor, Point } from '../types.ts';
import { fromRows, groupAt, type Position } from './position.ts';

// Words the course explains. A sentence may use one only from the task on
// that explains it; before, judge.ts takes the plain wording.
export type Word = 'liberty' | 'captured' | 'atari';

type TaskBase = {
	id: string;
	// new words, explained by this task's intro
	words?: ReadonlyArray<Word>;
};

// Put a stone so that the goal is reached.
export type MoveTask = TaskBase & {
	kind: 'move';
	rows: ReadonlyArray<string>;
	goal:
		| { type: 'place' }
		// take the group standing there
		| { type: 'capture'; target: Point }
		// the group has at least this many liberties afterwards
		| { type: 'liberties'; target: Point; least: number };
	// the points the hint lights up
	hint: ReadonlyArray<Point>;
	// Own sentence for a certain move (before every found reason).
	notes?: ReadonlyArray<{ at: Point; key: MessageKey }>;
};

// Click every liberty of the stones shown, one board after the other.
export type ShowTask = TaskBase & {
	kind: 'show';
	boards: ReadonlyArray<{ rows: ReadonlyArray<string>; of: Point }>;
};

export type Task = MoveTask | ShowTask;
export type Chapter = { id: number; size: string; tasks: ReadonlyArray<Task> };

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
	}
];

export const TASKS: ReadonlyArray<Task> = CHAPTERS.flatMap((chapter) => chapter.tasks);

export function taskById(id: string | null): Task | null {
	return TASKS.find((task) => task.id === id) ?? null;
}

export function nextTask(id: string): Task | null {
	return TASKS[TASKS.findIndex((task) => task.id === id) + 1] ?? null;
}

// The words explained up to and with this task.
export function wordsAt(id: string): Set<Word> {
	const until = TASKS.findIndex((task) => task.id === id);
	return new Set(TASKS.slice(0, until + 1).flatMap((task) => task.words ?? []));
}

export function startOf(task: MoveTask): Position {
	return fromRows(task.rows);
}

export function libertiesToShow(task: ShowTask, index: number): Array<Point> {
	const { rows, of } = task.boards[index];
	return groupAt(fromRows(rows).board, of)?.liberties ?? [];
}
