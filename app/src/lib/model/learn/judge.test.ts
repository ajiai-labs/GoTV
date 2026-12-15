import { describe, expect, it } from 'vitest';
import { de } from '#lib/i18n/de.ts';
import { en } from '#lib/i18n/en.ts';
import { formatMessage, type MessageKey } from '#lib/i18n/index.svelte.ts';
import type { Point } from '../types.ts';
import { judge, judgeShow, solution } from './judge.ts';
import { groupAt, play } from './position.ts';
import {
	CHAPTERS,
	libertiesToShow,
	LEARNER,
	nextTask,
	startOf,
	taskById,
	TASKS,
	wordsAt,
	type MoveTask,
	type ShowTask,
	type Word
} from './tasks.ts';

const points = (size: number): Array<Point> =>
	Array.from({ length: size * size }, (_, i) => ({ x: i % size, y: Math.floor(i / size) }));
const moveTasks = TASKS.filter((task): task is MoveTask => task.kind === 'move');
const showTasks = TASKS.filter((task): task is ShowTask => task.kind === 'show');
const text = (key: MessageKey, params: Record<string, number> = {}) =>
	formatMessage(de[key], params, 'de');

// The words of the course in a German sentence.
const WORDS: Array<[Word, RegExp]> = [
	['liberty', /Freiheit/],
	['captured', /gefangen/i],
	['atari', /Atari/]
];
const checkWords = (id: string, sentence: string) => {
	for (const [word, pattern] of WORDS) {
		if (pattern.test(sentence)) expect(wordsAt(id).has(word), `${id}: ${sentence}`).toBe(true);
	}
};

describe('learn: every task is a test', () => {
	it.each(moveTasks)('$id: every point gets one true reason, the solution solves it', (task) => {
		const start = startOf(task);
		const solved: Array<Point> = [];
		for (const p of points(start.board.length)) {
			const verdict = judge(task, start, p);
			const legal = play(start, p, LEARNER).ok;
			expect(verdict.result === 'illegal').toBe(!legal);
			expect(de[verdict.reason.key], verdict.reason.key).toBeTruthy();
			expect(en[verdict.reason.key], verdict.reason.key).toBeTruthy();
			const sentence = text(verdict.reason.key, verdict.reason.params);
			expect(sentence).not.toMatch(/[{}]/);
			checkWords(task.id, sentence);
			if (verdict.result === 'done') solved.push(p);
			if (verdict.result === 'no') {
				// There is always something to see: white's answer, as it was played.
				const { reply, after } = verdict;
				if (!reply || !after) throw new Error(`${task.id}: no answer at ${p.x},${p.y}`);
				expect(play(after, reply.point, reply.color)).toMatchObject({ ok: true });
				if (verdict.reason.key === 'learn.why.stillFree' && task.goal.type === 'capture') {
					const group = groupAt(reply.after.board, task.goal.target);
					expect(group?.liberties).toHaveLength(verdict.reason.params?.count ?? -1);
				}
				if (verdict.reason.key === 'learn.why.leftInAtari' && task.goal.type === 'liberties')
					expect(groupAt(reply.after.board, task.goal.target)).toBeNull();
			}
		}
		const move = solution(task);
		expect(move && judge(task, start, move.point).result).toBe('done');
		expect(solved).toContainEqual(task.hint[0]);
		// A task has its answer, not many (only "place a stone" takes any point).
		if (task.goal.type !== 'place') expect(solved).toHaveLength(1);
	});

	it('1-6: running saves one stone, taking does both', () => {
		const task = taskById('1-6') as MoveTask;
		const ran = judge(task, startOf(task), { x: 2, y: 3 });
		expect(ran).toMatchObject({ result: 'no', reason: { key: 'learn.1-6.ran' } });
		// What the sentence says: black out of atari, white saved its stone.
		const board = ran.reply!.after.board;
		expect(groupAt(board, { x: 3, y: 3 })!.liberties.length).toBeGreaterThan(1);
		expect(groupAt(board, { x: 3, y: 4 })!.liberties.length).toBeGreaterThan(1);
		const took = judge(task, startOf(task), { x: 3, y: 5 });
		expect(groupAt(took.after!.board, { x: 3, y: 3 })!.liberties.length).toBeGreaterThan(1);
	});

	it.each(showTasks)('$id: liberties to click, a reason for every other point', (task) => {
		expect(task.boards.map((_, i) => libertiesToShow(task, i).length)).toEqual([4, 3, 2]);
		task.boards.forEach((board, i) => {
			for (const p of points(board.rows.length)) {
				const { result, reason } = judgeShow(task, i, [], p);
				const right = libertiesToShow(task, i).some((q) => q.x === p.x && q.y === p.y);
				expect(result).toBe(right ? 'right' : 'wrong');
				if (reason) checkWords(task.id, text(reason.key, reason.params));
				else expect(right).toBe(true);
			}
			const first = libertiesToShow(task, i)[0];
			expect(judgeShow(task, i, [first], first).result).toBe('again');
		});
	});

	it('every task has its texts, and explains a word before using it', () => {
		for (const task of TASKS) {
			for (const part of ['ask', 'intro', 'tip'] as const) {
				const key = `learn.${task.id}.${part}` as MessageKey;
				expect(de[key], key).toBeTruthy();
				expect(en[key], key).toBeTruthy();
				checkWords(task.id, text(key));
			}
			for (const word of task.words ?? []) {
				const pattern = WORDS.find(([w]) => w === word)![1];
				expect(text(`learn.${task.id}.intro` as MessageKey)).toMatch(pattern);
			}
		}
		expect(CHAPTERS[0].tasks).toHaveLength(6);
		expect(nextTask('1-1')?.id).toBe('1-2');
		expect(nextTask('1-6')).toBeNull();
		expect(taskById('9-9')).toBeNull();
	});
});
