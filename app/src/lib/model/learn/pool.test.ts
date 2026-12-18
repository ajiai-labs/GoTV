// The pool of "Alles gemischt": the rules it keeps. The positions themselves
// are proved by the generic tests of judge.test.ts and fill.test.ts, which run
// over the pool too.
import { describe, expect, it } from 'vitest';
import { de } from '#lib/i18n/de.ts';
import { en } from '#lib/i18n/en.ts';
import type { MessageKey } from '#lib/i18n/index.svelte.ts';
import { fillCount, leadByPrisoners, placePrisoner, startFill, tapDead, toPlace } from './fill.ts';
import { solveLife } from './lifeSolver.ts';
import { POOL } from './pool.ts';
import { ROUND_SIZE } from './round.ts';
import { startOf, TASKS, type FillTask } from './tasks.ts';

describe('the pool of the mixed round', () => {
	it('has own ids, none of the course, and no new words', () => {
		const ids = POOL.map((item) => item.id);
		expect(new Set(ids).size).toBe(ids.length);
		for (const item of POOL) {
			expect(
				TASKS.some((task) => task.id === item.id),
				item.id
			).toBe(false);
			expect(item.task.id).toBe(item.id);
			expect(item.task.words, item.id).toBeUndefined();
		}
	});

	it('no two positions are the same board, none is a board of the course', () => {
		const key = (rows: ReadonlyArray<string>) => rows.join('/');
		const course = new Set(TASKS.flatMap((task) => ('rows' in task ? [key(task.rows)] : [])));
		const seen = new Set<string>();
		for (const item of POOL) {
			const board = key(item.task.rows);
			expect(seen.has(board), item.id).toBe(false);
			expect(course.has(board), item.id).toBe(false);
			seen.add(board);
		}
	});

	it('every level can draw a round: five positions, four of them no counting task', () => {
		for (const level of ['easy', 'medium', 'hard'] as const) {
			const items = POOL.filter((item) => item.level === level);
			expect(items.length).toBeGreaterThanOrEqual(ROUND_SIZE);
			expect(items.filter((item) => item.theme !== 'count').length).toBeGreaterThanOrEqual(
				ROUND_SIZE - 1
			);
		}
	});

	it('levels as planned: easy and medium 7x7, hard 9x9', () => {
		for (const item of POOL)
			expect(item.task.rows.length, item.id).toBe(item.level === 'hard' ? 9 : 7);
	});

	it('every position has its texts in German and English', () => {
		for (const item of POOL) {
			const text = item.task.text ?? item.id;
			for (const part of ['ask', 'intro', 'tip'])
				for (const lang of [de, en])
					expect(lang[`learn.${text}.${part}` as MessageKey], `${text}.${part}`).toBeTruthy();
		}
	});

	it('life and death: proved for black first and white first', () => {
		for (const item of POOL) {
			const { task } = item;
			if (task.kind !== 'move' || (task.goal.type !== 'life' && task.goal.type !== 'kill'))
				continue;
			const problem = {
				board: startOf(task).board,
				region: task.goal.region,
				target: task.goal.target
			};
			const [first, second] = task.goal.type === 'life' ? ['lives', 'dead'] : ['dead', 'lives'];
			expect(solveLife({ ...problem, toPlay: 'black' }).status, item.id).toBe(first);
			expect(solveLife({ ...problem, toPlay: 'white' }).status, item.id).toBe(second);
		}
	});

	it('counting: the right answers are the real count and the real winner', () => {
		for (const item of POOL) {
			if (item.task.kind !== 'fill') continue;
			const task: FillTask = item.task;
			let fill = startFill(task);
			for (const p of task.dead ?? []) fill = tapDead(fill, p).state;
			for (let side = toPlace(fill); side; side = toPlace(fill)) {
				const field = fill.fields[side === 'black' ? 'white' : 'black'];
				fill = placePrisoner(
					fill,
					field.find((p) => !fill.board[p.y][p.x])!
				).state;
			}
			const [count, who] = task.questions!;
			expect(count.options[count.right].n, item.id).toBe(fillCount(fill).black);
			if (who)
				expect(who.options[who.right].key, item.id).toBe(
					leadByPrisoners(task) > 0 ? 'learn.black' : 'learn.white'
				);
		}
	});
});
