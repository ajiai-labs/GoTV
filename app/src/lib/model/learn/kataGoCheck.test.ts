// Every claim of the course checked against KataGo b18 (kataGoCheck.json, made by
// tools/learn-katago-check.mjs). Nutzer 18.12.2026: the boards must all be worked through by
// KataGo, else they are wrong. A board changed without a new run fails here first.
// Per point of a map: X/O living stone, x/o dead stone, +/- black's/white's point, . open.
import { describe, expect, it } from 'vitest';
import type { Point } from '../types.ts';
import check from './kataGoCheck.json';
import { examEndings, examFill } from './exam.ts';
import { judge, solution } from './judge.ts';
import { POOL } from './pool.ts';
import { groupAt, fromRows, toRows } from './position.ts';
import {
	TASKS,
	taskById,
	wantedPoints,
	type ChooseTask,
	type MoveTask,
	type ShowTask,
	type PickTask,
	type StepsTask,
	type Task
} from './tasks.ts';
import { territory, withoutDead } from './territory.ts';

type Look = { map: Array<string>; top: Array<string> };
type Board = { rows: Array<string>; black: Look; white: Look };
const boards = check.tasks as Record<string, Array<Board>>;
type Rated = { color: 'black' | 'white'; point: Point; lead: number | null; best: number | null };
const checks = (check as unknown as { checks: Record<string, Array<Rated>> }).checks;
// the course and the pool of the mixed round
const ALL: ReadonlyArray<Task> = [...TASKS, ...POOL.map((item) => item.task)];
const at = (look: Look, p: Point) => look.map[p.y][p.x];
const both = (board: Board) => [board.black, board.white];
// What the script rates, in its order: each move of the solution with white's
// answer after it; in the final test each closing move, white's answer and
// black's block (Codex: before, only the first move was rated).
function ratedMoves(task: Task): Array<string> {
	const name = (color: string, p: Point) => `${color} ${p.x},${p.y}`;
	const out: Array<string> = [];
	if (task.kind === 'move')
		for (const board of [task, ...(task.then ? [{ ...task, ...task.then }] : [])]) {
			let position = fromRows(board.rows);
			for (const p of solution(board)) {
				out.push(name('black', p));
				const verdict = judge(board, position, p);
				if (verdict.reply) {
					out.push(name('white', verdict.reply.point));
					position = verdict.reply.after;
				} else if (verdict.after) position = verdict.after;
			}
		}
	if (task.kind === 'pick') out.push(name('black', task.goal.gap));
	if (task.kind === 'exam')
		for (const entry of task.replies.filter((r) => !r.needs && r.white)) {
			out.push(name('black', entry.black), name('white', entry.white!));
			const block = task.replies.find(
				(r) => r.needs && r.needs.x === entry.white!.x && r.needs.y === entry.white!.y
			);
			if (block) out.push(name('black', block.black));
		}
	return out;
}

// every board of a task, in the order the script works them out
function boardsOf(task: Task): Array<ReadonlyArray<string>> {
	return [
		...('rows' in task ? [task.rows] : []),
		...(task.kind === 'move' && task.then ? [task.then.rows] : []),
		...(task.kind === 'exam' ? examEndings(task).map((e) => toRows(e.position)) : []),
		...(task.kind === 'pick'
			? [...task.boards]
			: task.kind === 'show'
				? task.boards.map((b) => b.rows)
				: [])
	];
}
const groupOf = (rows: ReadonlyArray<string>, p: Point) =>
	groupAt(fromRows(rows).board, p)?.stones ?? [];

describe('Go lernen against KataGo b18', () => {
	it('was worked out on the boards the course has now', () => {
		for (const task of ALL) {
			const rows = boardsOf(task);
			expect(
				boards[task.id]?.map((board) => board.rows),
				task.id
			).toEqual(rows.map((r) => [...r]));
		}
	});

	it('4-1: every point to click is black territory, whoever moves first', () => {
		const task = taskById('4-1') as ShowTask;
		for (const look of both(boards['4-1'][0]))
			for (const p of wantedPoints(task, 0)) expect(at(look, p)).toBe('+');
	});

	it('4-3: exactly the stones to click are dead, whoever moves first', () => {
		const task = taskById('4-3') as ShowTask;
		const dead = wantedPoints(task, 0);
		for (const look of both(boards['4-3'][0]))
			look.map.forEach((row, y) =>
				[...row].forEach((c, x) => {
					if (c === 'x' || c === 'o') expect(dead).toContainEqual({ x, y });
				})
			);
		for (const look of both(boards['4-3'][0]))
			for (const p of dead) expect(at(look, p)).toMatch(/[xo]/);
	});

	it('3-2 and 3-6 live, 3-7 is dead, whoever moves first', () => {
		for (const [id, state] of [
			['3-2', 'X'],
			['3-6', 'X'],
			['3-7', 'x']
		] as const) {
			const task = taskById(id) as ChooseTask;
			const black = task.rows.flatMap((row, y) =>
				[...row].flatMap((c, x) => (c === 'X' ? [{ x, y }] : []))
			);
			for (const look of both(boards[id][0]))
				for (const p of black) expect(at(look, p), id).toBe(state);
		}
	});

	// The life solver takes the attacker's stones outside as safe - this is
	// where that is checked (4-1/4-3 went wrong without it).
	it('3-1a: the white group is dead and the black wall lives, whoever moves first', () => {
		const rows = (taskById('3-1a') as StepsTask).rows;
		for (const look of both(boards['3-1a'][0]))
			rows.forEach((row, y) =>
				[...row].forEach((c, x) => {
					if (c === 'O') expect(at(look, { x, y })).toBe('o');
					if (c === 'X') expect(at(look, { x, y })).toBe('X');
				})
			);
	});

	it('3-1b: the white group with two eyes lives, whoever moves first', () => {
		const rows = (taskById('3-1b') as StepsTask).rows;
		for (const look of both(boards['3-1b'][0]))
			rows.forEach((row, y) =>
				[...row].forEach((c, x) => {
					if (c === 'O') expect(at(look, { x, y })).toBe('O');
				})
			);
	});

	it('3-3a: with white to move the first group lives, the other two die, the white walls live', () => {
		const rows = (taskById('3-3a') as ChooseTask).rows;
		const look = boards['3-3a'][0].white;
		const groups = [
			{ at: { x: 1, y: 0 }, state: 'X' },
			{ at: { x: 6, y: 0 }, state: 'x' },
			{ at: { x: 6, y: 8 }, state: 'x' }
		];
		for (const group of groups)
			for (const p of groupOf(rows, group.at)) expect(at(look, p)).toBe(group.state);
		rows.forEach((row, y) =>
			[...row].forEach((c, x) => {
				if (c === 'O') expect(at(look, { x, y })).toBe('O');
			})
		);
	});

	it('3-3: with white to move the point is no black eye', () => {
		expect(at(boards['3-3'][0].white, { x: 3, y: 0 })).not.toBe('+');
		expect(at(boards['3-3'][0].black, { x: 3, y: 0 })).toBe('+');
	});

	it('3-4, 3-8: black lives if black moves first, dies if white does; 3-5 the other way', () => {
		for (const id of ['3-4', '3-8', '3-5']) {
			const task = taskById(id) as MoveTask;
			if (task.goal.type !== 'life' && task.goal.type !== 'kill') throw new Error(id);
			const stones = groupOf(task.rows, task.goal.target);
			const [mover, other] =
				task.goal.type === 'life' ? (['X', 'x'] as const) : (['o', 'O'] as const);
			for (const p of stones) {
				expect(at(boards[id][0].black, p), id).toBe(mover);
				expect(at(boards[id][0].white, p), id).toBe(other);
			}
		}
	});

	it('6-2: on both boards black lives if it moves first and dies if white does', () => {
		const task = taskById('6-2') as MoveTask;
		[task, { ...task, ...task.then! }].forEach((board, i) => {
			if (board.goal.type !== 'life') throw new Error('6-2');
			for (const p of groupOf(board.rows, board.goal.target)) {
				expect(at(boards['6-2'][i].black, p)).toBe('X');
				expect(at(boards['6-2'][i].white, p)).toBe('x');
			}
			board.rows.forEach((row, y) =>
				[...row].forEach((c, x) => {
					if (c === 'O') expect(at(boards['6-2'][i].white, { x, y })).toBe('O');
				})
			);
		});
	});

	it('6-3: the closed board is settled as counted, the open one is not', () => {
		const task = taskById('6-3') as PickTask;
		const closed = task.boards[1 - task.open];
		const field = territory(fromRows(closed).board, 'black');
		for (const look of both(boards['6-3'][1 - task.open]))
			for (const p of field) expect(at(look, p)).toBe('+');
		const open = boards['6-3'][task.open].white;
		expect(field.every((p) => at(open, p) === '+')).toBe(false);
	});

	it('pool: life and death as the goal says, for both sides to move; borders whole once closed', () => {
		for (const item of POOL) {
			const task = item.task;
			if (task.kind !== 'move') continue;
			const [look] = boards[item.id];
			if (task.goal.type === 'life' || task.goal.type === 'kill') {
				const [mover, other] = task.goal.type === 'life' ? ['X', 'x'] : ['o', 'O'];
				for (const p of groupOf(task.rows, task.goal.target)) {
					expect(at(look.black, p), item.id).toBe(mover);
					expect(at(look.white, p), item.id).toBe(other);
				}
			}
			if (task.goal.type === 'close') {
				const count = (l: Look) => l.map.join('').split('+').length - 1;
				expect(count(look.black), item.id).toBeGreaterThanOrEqual(task.goal.points);
				expect(count(look.white), item.id).toBeLessThan(task.goal.points);
			}
		}
	});

	// The move the course calls right is at most a point behind KataGo's best
	// (black's view; for white the other way round). Where KataGo plays
	// elsewhere first, the reason is named here.
	const ELSEWHERE: Record<string, string> = {
		'1-1': 'any stone is right: the task is to place one',
		'1-3': 'the white stone is dead already - KataGo takes a bigger point first',
		'1-4': 'the two stones are dead already - KataGo takes a bigger point first',
		'2-4': 'the three stones are dead already - KataGo takes a bigger point first',
		'pool-capture-1': 'like 1-3, turned',
		'pool-capture-2': 'like 1-3, turned',
		'pool-capture-3': 'like 1-3, moved'
	};
	it('every right move and every fixed answer of white is at most a point behind KataGo', () => {
		const behind: Array<string> = [];
		for (const [id, list] of Object.entries(checks)) {
			for (const item of list) {
				if (item.lead === null || item.best === null) throw new Error(`${id}: not rated`);
				const loss = item.color === 'black' ? item.best - item.lead : item.lead - item.best;
				if (loss > 1 && !ELSEWHERE[id])
					behind.push(`${id} ${item.point.x},${item.point.y}: ${loss.toFixed(1)}`);
			}
		}
		expect(behind).toEqual([]);
		// every right move and every answer of white was rated, in this order
		for (const task of ALL) {
			const expected = ratedMoves(task);
			expect(
				(checks[task.id] ?? []).map((item) => `${item.color} ${item.point.x},${item.point.y}`),
				task.id
			).toEqual(expected);
		}
	});

	it('4-2: the territory is only whole once black closes the hole', () => {
		const task = taskById('4-2') as MoveTask;
		if (task.goal.type !== 'close') throw new Error('4-2');
		const count = (look: Look) => look.map.join('').split('+').length - 1;
		expect(count(boards['4-2'][0].black)).toBeGreaterThanOrEqual(task.goal.points);
		expect(count(boards['4-2'][0].white)).toBeLessThan(task.goal.points);
	});

	it('every counting board (fill, endings of the final test): territory as counted, exactly the named stones dead', () => {
		const counted = ALL.flatMap((task) =>
			task.kind === 'fill'
				? [{ task, worked: boards[task.id][0] }]
				: task.kind === 'exam'
					? examEndings(task).map((ending, i) => ({
							task: examFill(task, ending),
							worked: boards[task.id][i + 1]
						}))
					: []
		);
		expect(counted.length).toBeGreaterThan(2);
		for (const { task, worked } of counted) {
			const field = withoutDead(fromRows(task.rows).board, task.dead ?? []);
			// the point of a dead stone is territory too: KataGo shows the stone dead there
			for (const look of both(worked)) {
				for (const p of territory(field, 'black')) expect(at(look, p), task.id).toMatch(/[+o]/);
				for (const p of territory(field, 'white')) expect(at(look, p), task.id).toMatch(/[-x]/);
				look.map.forEach((row, y) =>
					[...row].forEach((c, x) => {
						const named = (task.dead ?? []).some((p) => p.x === x && p.y === y);
						if (c === 'x' || c === 'o' || named)
							expect(c === 'x' || c === 'o', task.id).toBe(named);
					})
				);
			}
		}
	});

	it('4-5: the board is settled the way the course counts it', () => {
		const task = taskById('4-5') as ChooseTask;
		const { board } = fromRows(task.rows);
		for (const look of both(boards['4-5'][0])) {
			for (const p of territory(board, 'black')) expect(at(look, p)).toBe('+');
			for (const p of territory(board, 'white')) expect(at(look, p)).toBe('-');
		}
	});
});
