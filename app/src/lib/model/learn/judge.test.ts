import { describe, expect, it } from 'vitest';
import { de } from '#lib/i18n/de.ts';
import { en } from '#lib/i18n/en.ts';
import { formatMessage, type MessageKey } from '#lib/i18n/index.svelte.ts';
import type { Point } from '../types.ts';
import { solveChase } from './chase.ts';
import { cutPoints, isOver, simpleAnswer } from './endgame.ts';
import { bestFence, fieldPoints, isFenced } from './fence.ts';
import { judge, judgeShow, judgeStep, solution, type Reason } from './judge.ts';
import { solveLife } from './lifeSolver.ts';
import { POOL } from './pool.ts';
import { fromRows, groupAt, hasPoint, play, type Position } from './position.ts';
import {
	CHAPTERS,
	LEARNER,
	nextTask,
	prevTask,
	startOf,
	taskById,
	TASKS,
	USES,
	wantedPoints,
	wordsAt,
	type ChooseTask,
	type CompareTask,
	type EndTask,
	type FenceTask,
	type MoveTask,
	type PickTask,
	type ShowTask,
	type StepsTask,
	type Task,
	type Word
} from './tasks.ts';
import { areasOf, isSettled, score, territory } from './territory.ts';

const points = (size: number): Array<Point> =>
	Array.from({ length: size * size }, (_, i) => ({ x: i % size, y: Math.floor(i / size) }));
// the course and the pool of the mixed round: the same proof for both
const ofKind = <K extends Task['kind']>(kind: K) =>
	[...TASKS, ...POOL.map((item) => item.task)].filter(
		(task): task is Extract<Task, { kind: K }> => task.kind === kind
	);
const get = <T extends Task>(id: string) => taskById(id) as T;
const text = (key: MessageKey, params: Reason['params'] = {}) =>
	formatMessage(de[key], params, 'de');

// The words of the course in a German sentence.
const WORDS: Array<[Word, RegExp]> = [
	['liberty', /Freiheit/],
	['captured', /gefangen/i],
	['atari', /Atari/],
	['ko', /\bKo\b/],
	['eye', /Auge/],
	['alive', /\blebt\b|\btot\b/],
	['territory', /Gebiet/],
	['komi', /Komi/],
	['influence', /Einfluss/]
];
const checkText = (id: string, key: MessageKey, params?: Reason['params']) => {
	expect(de[key], `${id}: ${key}`).toBeTruthy();
	expect(en[key], `${id}: ${key}`).toBeTruthy();
	const sentence = text(key, params);
	if (params) expect(sentence).not.toMatch(/[{}]/);
	for (const [word, pattern] of WORDS) {
		if (pattern.test(sentence)) expect(wordsAt(id).has(word), `${id}: ${sentence}`).toBe(true);
	}
};

describe('learn: every task is a test', () => {
	it.each(ofKind('move'))('$id: one true reason for every point, one way to solve it', (task) => {
		const start = startOf(task);
		const solved: Array<Point> = [];
		const closedSmall: Array<Point> = [];
		for (const p of points(start.board.length)) {
			const { result, reason, reply, after } = judge(task, start, p);
			expect(result === 'illegal').toBe(!play(start, p, LEARNER).ok);
			checkText(task.id, reason.key, reason.params ?? {});
			if (result === 'done' || result === 'more') solved.push(p);
			if (result !== 'no') continue;
			if (reason.key === 'learn.why.lastLiberty') {
				// White has no answer: its last liberty is an eye it cannot fill.
				expect(reply).toBeNull();
				if (task.goal.type === 'capture')
					expect(groupAt(after!.board, task.goal.target)!.liberties).toHaveLength(
						reason.params?.count ?? -1
					);
				continue;
			}
			if (reason.key === 'learn.why.closedSmall') {
				closedSmall.push(p);
				continue;
			}
			// There is always something to see: white's answer, as it was played -
			// and the sentence is true of the board after it.
			if (!reply || !after) throw new Error(`${task.id}: no answer at ${p.x},${p.y}`);
			expect(play(after, reply.point, reply.color)).toMatchObject({ ok: true });
			expect(reason.key, `${p.x},${p.y}`).not.toBe('learn.why.notYet');
			const { goal } = task;
			const { board } = reply.after;
			switch (reason.key) {
				case 'learn.why.stillFree':
					if (goal.type === 'capture')
						expect(groupAt(board, goal.target)?.liberties).toHaveLength(reason.params?.count ?? -1);
					break;
				case 'learn.why.leftInAtari':
					if (goal.type === 'liberties') expect(groupAt(board, goal.target)).toBeNull();
					break;
				case 'learn.why.cutOff':
					if (goal.type === 'connect')
						expect(groupAt(board, goal.stones[0])!.stones).not.toContainEqual(goal.stones[1]);
					break;
				case 'learn.why.joined':
					if (goal.type === 'either')
						expect(groupAt(board, goal.targets[0])!.stones).toContainEqual(goal.targets[1]);
					break;
				case 'learn.why.died':
				case 'learn.why.itLives':
					if (goal.type === 'life' || goal.type === 'kill')
						expect(solveLife({ board, ...goal, toPlay: 'black' }).status).toBe(
							goal.type === 'life' ? 'dead' : 'lives'
						);
					break;
			}
		}
		expect(solution(task).length).toBeGreaterThan(0);
		expect(task.hint.some((p) => hasPoint(solved, p))).toBe(true);
		// A task has its answer, not many (only "place a stone" takes any point).
		if (task.goal.type !== 'place') expect(solved).toHaveLength(1);
		if (task.goal.type === 'close') expect(closedSmall.length).toBeGreaterThan(0);
	});

	it('1-6: running saves one stone, taking does both', () => {
		const task = get<MoveTask>('1-6');
		const ran = judge(task, startOf(task), { x: 2, y: 3 });
		expect(ran).toMatchObject({ result: 'no', reason: { key: 'learn.1-6.ran' } });
		const board = ran.reply!.after.board;
		expect(groupAt(board, { x: 3, y: 3 })!.liberties.length).toBeGreaterThan(1);
		expect(groupAt(board, { x: 3, y: 4 })!.liberties.length).toBeGreaterThan(1);
	});

	it('2-2: cut, white saves one, the other is taken', () => {
		const task = get<MoveTask>('2-2');
		const cut = judge(task, startOf(task), { x: 3, y: 3 });
		expect(cut.result).toBe('more');
		expect(cut.glow).toHaveLength(1);
		const left = groupAt(cut.reply!.after.board, cut.glow[0])!.liberties[0];
		expect(judge(task, cut.reply!.after, left).result).toBe('done');
		expect(solution(task)).toEqual([{ x: 3, y: 3 }, left]);
	});

	it('2-4: the move would be forbidden if it did not capture', () => {
		const task = get<MoveTask>('2-4');
		const start = startOf(task);
		expect(groupAt(start.board, { x: 1, y: 1 })!.liberties).toEqual([{ x: 0, y: 0 }]);
		const after = judge(task, start, { x: 0, y: 0 });
		expect(after.reason.params).toEqual({ count: 3 });
	});

	it.each(ofKind('show'))('$id: right and wrong clicks on every board', (task: ShowTask) => {
		task.boards.forEach((shown, i) => {
			const wanted = wantedPoints(task, i);
			expect(wanted.length).toBeGreaterThan(0);
			for (const p of points(shown.rows.length)) {
				const { result, reason, found } = judgeShow(task, i, [], p);
				expect(result).toBe(hasPoint(wanted, p) ? 'right' : 'wrong');
				if (reason) checkText(task.id, reason.key, {});
				else for (const q of found) expect(hasPoint(wanted, q)).toBe(true);
			}
			expect(judgeShow(task, i, wanted, wanted[0]).result).toBe('again');
		});
		checkText(task.id, `learn.${task.id}.end` as MessageKey);
	});

	it('1-2: 4, 3 and 2 liberties; 4-1: two territories, 9 and 15 points', () => {
		const liberties = get<ShowTask>('1-2');
		expect(liberties.boards.map((_, i) => wantedPoints(liberties, i).length)).toEqual([4, 3, 2]);
		const task = get<ShowTask>('4-1');
		expect(judgeShow(task, 0, [], { x: 0, y: 0 }).found).toHaveLength(9);
		expect(judgeShow(task, 0, [], { x: 0, y: 8 }).found).toHaveLength(15);
		expect(wantedPoints(task, 0)).toHaveLength(24);
	});

	// A territory is only one if the other side cannot break in, whoever moves
	// first. Until 18.12.2026 the black corners of 4-1 had no liberty outside
	// and lived only if black answered (2×3: dead, 3×3: ko - Nutzer, KataGo).
	// Now each colour is one group around two areas of its own.
	it('4-1: each colour is one group around two own areas', () => {
		const { board } = fromRows(get<ShowTask>('4-1').boards[0].rows);
		for (const color of ['black', 'white'] as const) {
			const stones = board.flatMap((row, y) =>
				row.flatMap((c, x) => (c === color ? [{ x, y }] : []))
			);
			expect(groupAt(board, stones[0])?.stones).toHaveLength(stones.length);
			expect(areasOf(board).filter((area) => area.owner === color)).toHaveLength(2);
		}
	});

	it('3-1: the eye is one; 4-3: the dead stones are proved dead', () => {
		const eye = fromRows(get<ShowTask>('3-1').boards[0].rows);
		expect(territory(eye.board, 'black')).toEqual([{ x: 3, y: 2 }]);
		expect(play(eye, { x: 3, y: 2 }, 'white')).toEqual({ ok: false, error: 'suicide' });
		const { board } = fromRows(get<ShowTask>('4-3').boards[0].rows);
		const square = (x: number, y: number) => points(3).map((p) => ({ x: p.x + x, y: p.y + y }));
		const bottom = points(4).flatMap((p) => (p.y < 2 ? [{ x: p.x + 5, y: p.y + 7 }] : []));
		const white = { board, region: square(0, 0), target: { x: 1, y: 1 } };
		const black = { board, region: bottom, target: { x: 7, y: 7 } };
		expect(solveLife({ ...white, toPlay: 'white' }).status).toBe('dead');
		expect(solveLife({ ...black, toPlay: 'black' }).status).toBe('dead');
		// The walls around them are the safe groups of 4-1: without the two
		// dead stones it is the same board.
		const without = board.map((row, y) =>
			row.map((c, x) => ((x === 1 && y === 1) || (x === 7 && y === 7) ? undefined : c))
		);
		expect(without).toEqual(fromRows(get<ShowTask>('4-1').boards[0].rows).board);
	});

	it.each(ofKind('choose'))('$id: texts, and a line that can be played', (task: ChooseTask) => {
		for (const question of task.questions) {
			for (const key of [question.key, question.yes, question.no]) checkText(task.id, key);
			for (const option of question.options) checkText(task.id, option.key, { n: option.n ?? 0 });
			expect(question.options[question.right]).toBeTruthy();
		}
		let position: Position = fromRows(task.rows);
		for (const move of task.line ?? []) {
			const played = play(position, move.point, move.color);
			if (!played.ok) throw new Error(`${task.id}: ${played.error}`);
			position = played.position;
		}
	});

	it('3-2, 3-6, 3-7: the answers are worked out', () => {
		const status = (id: string, target: Point, toPlay: 'black' | 'white') => {
			const task = get<ChooseTask>(id);
			return solveLife({ board: fromRows(task.rows).board, region: task.glow!, target, toPlay })
				.status;
		};
		expect(status('3-2', { x: 0, y: 0 }, 'white')).toBe('lives');
		expect(status('3-6', { x: 4, y: 0 }, 'white')).toBe('lives');
		expect(status('3-7', { x: 1, y: 1 }, 'black')).toBe('dead');
		// "Wherever black plays, white takes the point diagonally opposite."
		const square = get<ChooseTask>('3-7');
		for (const p of square.glow!) {
			const black = play(fromRows(square.rows), p, 'black');
			if (!black.ok) throw new Error('not playable');
			const white = play(black.position, { x: 5 - p.x, y: 5 - p.y }, 'white');
			if (!white.ok) throw new Error('not playable');
			const { board } = white.position;
			expect(
				solveLife({ board, region: square.glow!, target: { x: 1, y: 1 }, toPlay: 'black' }).status
			).toBe('dead');
		}
		// "If white takes one middle point, you take the other."
		const row = get<ChooseTask>('3-6');
		for (const [x, other] of [
			[1, 2],
			[2, 1]
		]) {
			const white = play(fromRows(row.rows), { x, y: 0 }, 'white');
			const black = white.ok && play(white.position, { x: other, y: 0 }, 'black');
			if (!black || !black.ok) throw new Error('not playable');
			const { board } = black.position;
			expect(
				solveLife({ board, region: row.glow!, target: { x: 4, y: 0 }, toPlay: 'white' }).status
			).toBe('lives');
		}
	});

	it('"no" is not always the answer', () => {
		const answers = ofKind('choose').flatMap((task) =>
			task.questions.map((question) => question.right)
		);
		expect(answers.filter((right) => right === 0).length).toBeGreaterThanOrEqual(2);
		expect(answers.filter((right) => right === 1).length).toBeGreaterThanOrEqual(2);
	});

	it('3-3: the left stone hangs alone and is taken in the false eye', () => {
		const task = get<ChooseTask>('3-3');
		const { board } = fromRows(task.rows);
		expect(groupAt(board, { x: 2, y: 0 })!.stones).toHaveLength(1);
		expect(play(fromRows(task.rows), { x: 3, y: 0 }, 'white')).toMatchObject({
			ok: true,
			captured: [{ x: 2, y: 0 }]
		});
	});

	it('4-5: the numbers in the sentences are the count', () => {
		const task = get<ChooseTask>('4-5');
		const { board } = fromRows(task.rows);
		expect(isSettled(board)).toBe(true);
		expect(territory(board, 'black')).toHaveLength(25);
		expect(territory(board, 'white')).toHaveLength(20);
		const { black, white, komi } = task.count!;
		const total = score(fromRows(task.rows), { black, white });
		expect(total).toEqual({ black: 27, white: 21 });
		expect(task.questions[0].options[task.questions[0].right].n).toBe(27);
		expect(total.white + komi - total.black).toBe(0.5);
	});

	it.each(ofKind('steps'))('$id: the story goes as told', (task: StepsTask) => {
		let position = startOf(task);
		task.steps.forEach((step, i) => {
			for (const key of [step.key, step.done, step.wrong]) checkText(task.id, key);
			for (const p of points(task.rows.length)) {
				const { result } = judgeStep(task, i, position, p);
				// a point of the step taken already is no answer any more
				const free = !position.board[p.y][p.x];
				expect(result === 'done').toBe(hasPoint(step.points, p) && free);
			}
			const first = step.points.find((p) => !position.board[p.y][p.x]) ?? step.points[0];
			const verdict = judgeStep(task, i, position, first);
			if (step.forbidden)
				expect(play(position, first, LEARNER)).toMatchObject({ error: step.forbidden });
			if (step.threatens) {
				// Every threat is an atari, and white gets the stone out of it.
				for (const p of step.points) {
					const { after, reply } = judgeStep(task, i, position, p);
					expect(groupAt(after.board, step.threatens)!.liberties).toHaveLength(1);
					expect(solveChase(reply!.after, step.threatens, 'black').status).toBe('escaped');
				}
			}
			position = verdict.reply?.after ?? verdict.after;
		});
	});

	// The white group of 3-1a: one eye at C7, outside only A7 and E7 free.
	it('3-1a: the eye too early is refused, with the outside liberties counted', () => {
		const task = get<StepsTask>('3-1a');
		const eye = { x: 2, y: 0 };
		let position = startOf(task);
		const early = judgeStep(task, 0, position, eye);
		expect(early.result).toBe('wrong');
		expect(early.reason).toEqual({ key: 'learn.3-1a.early', params: { count: 2 } });
		position = judgeStep(task, 0, position, { x: 4, y: 0 }).after;
		expect(judgeStep(task, 1, position, eye).reason.params).toEqual({ count: 1 });
		position = judgeStep(task, 1, position, { x: 0, y: 0 }).after;
		const last = judgeStep(task, 2, position, eye);
		expect(last.result).toBe('done');
		expect(groupAt(last.after.board, { x: 1, y: 0 })).toBeNull();
		// proved: dead even if white moves first, and the black wall stays
		const region = [{ x: 0, y: 0 }, eye, { x: 4, y: 0 }];
		const target = { x: 1, y: 0 };
		expect(solveLife({ board: startOf(task).board, region, target, toPlay: 'white' }).status).toBe(
			'dead'
		);
	});

	// The intro stays on screen during the whole task (Codex, 18.12.2026).
	it('3-1a and 3-3a: the intros say only what stays true while you play', () => {
		expect(text('learn.3-1a.intro')).toMatch(/^Jetzt greifst du an\. Am Anfang /);
		expect(en['learn.3-1a.intro']).toMatch(/At the start /);
		// five black groups stand there (two stones are cut off): no number of groups
		expect(text('learn.3-3a.intro')).not.toMatch(/Drei schwarze Gruppen/);
		expect(text('learn.3-3a.intro')).toMatch(/drei Ecken/);
	});

	// A later step without its own tip showed the first one (MiniMax): every
	// step of a steps task has its own hint.
	it('every step of a steps task has its own hint, true for that step', () => {
		for (const task of ofKind('steps'))
			expect(task.tips?.length ?? 0, task.id).toBe(task.steps.length - 1);
		expect(text('learn.3-1a.tip3')).toMatch(/Auge/);
		expect(text('learn.3-1b.tip2')).not.toMatch(/Ecke/);
	});

	it('3-1b: both eyes are refused, the group lives', () => {
		const task = get<StepsTask>('3-1b');
		const start = startOf(task);
		expect(judgeStep(task, 0, start, { x: 0, y: 0 }).result).toBe('done');
		expect(judgeStep(task, 1, start, { x: 2, y: 0 }).result).toBe('done');
		expect(judgeStep(task, 1, start, { x: 0, y: 0 }).result).toBe('wrong');
		const region = [
			{ x: 0, y: 0 },
			{ x: 2, y: 0 }
		];
		expect(
			solveLife({ board: start.board, region, target: { x: 1, y: 0 }, toPlay: 'black' }).status
		).toBe('lives');
	});

	// Three groups, white to move each time: two eyes / one eye and one
	// liberty outside / one real and one false eye. The false eye touches two
	// cut-off stones: white takes both at once and keeps two liberties - no ko
	// (with one cut-off stone black takes back at once: ko, 18.12.2026).
	it('3-3a: each group is proved for white to move, each line takes the dead ones', () => {
		const task = get<ChooseTask>('3-3a');
		const { board } = fromRows(task.rows);
		const groups = [
			{
				target: { x: 1, y: 0 },
				region: [
					{ x: 0, y: 0 },
					{ x: 2, y: 0 }
				],
				status: 'lives'
			},
			{
				target: { x: 6, y: 0 },
				region: [
					{ x: 5, y: 0 },
					{ x: 8, y: 0 }
				],
				status: 'dead'
			},
			{
				target: { x: 6, y: 8 },
				region: [
					{ x: 4, y: 8 },
					{ x: 5, y: 7 },
					{ x: 5, y: 8 },
					{ x: 8, y: 8 }
				],
				status: 'dead'
			}
		] as const;
		expect(task.questions).toHaveLength(3);
		groups.forEach((group, i) => {
			expect(
				solveLife({ board, region: group.region, target: group.target, toPlay: 'white' }).status
			).toBe(group.status);
			const question = task.questions[i];
			expect(question.right).toBe(group.status === 'lives' ? 0 : 1);
			let position: Position = fromRows(task.rows);
			for (const move of question.line ?? []) {
				const played = play(position, move.point, move.color);
				if (!played.ok) throw new Error(`3-3a ${i}: ${played.error}`);
				position = played.position;
			}
			const left = groupAt(position.board, group.target);
			expect(left === null).toBe(group.status === 'dead');
		});
	});

	it('6-1: taking saves both, only saving lets white save its stones too', () => {
		const task = get<MoveTask>('6-1');
		const start = startOf(task);
		expect(solution(task)).toEqual([{ x: 3, y: 4 }]);
		const ran = judge(task, start, { x: 4, y: 2 });
		expect(ran.result).toBe('no');
		expect(ran.reason.key).toBe('learn.6-1.ran');
		expect(groupAt(ran.reply!.after.board, { x: 2, y: 3 })!.liberties.length).toBeGreaterThan(1);
	});

	it('6-2: both boards - black lives if it moves first, dies if white does', () => {
		const task = get<MoveTask>('6-2');
		const boards = [task, { ...task, ...task.then! }];
		for (const board of boards) {
			if (board.goal.type !== 'life') throw new Error('6-2');
			const problem = {
				board: startOf(board).board,
				region: board.goal.region,
				target: board.goal.target
			};
			expect(solveLife({ ...problem, toPlay: 'black' }).status).toBe('lives');
			expect(solveLife({ ...problem, toPlay: 'white' }).status).toBe('dead');
			expect(solution(board)).toHaveLength(1);
		}
		// the second board is turned and on another side, not in a corner
		expect(task.then!.rows).not.toEqual(task.rows);
		const corner = (p: Point) => (p.x === 0 || p.x === 6) && (p.y === 0 || p.y === 6);
		if (task.then!.goal.type !== 'life') throw new Error('6-2');
		expect(task.then!.goal.region.some(corner)).toBe(false);
	});

	it('6-3: one board is over, the other has a gap; closing it leaves no cut', () => {
		const task = get<PickTask>('6-3');
		const [closed, open] = [task.boards[1 - task.open], task.boards[task.open]];
		expect(isOver(fromRows(closed))).toBe(true);
		expect(isOver(fromRows(open))).toBe(false);
		const played = play(fromRows(open), task.goal.gap, 'black');
		if (!played.ok) throw new Error(played.error);
		expect(cutPoints(played.position)).toEqual([]);
		expect(isOver(played.position)).toBe(true);
		expect(territory(played.position.board, 'black')).toHaveLength(task.goal.points);
	});

	it('2-6: not back at once, allowed after the threat, then white may not', () => {
		const task = get<StepsTask>('2-6');
		const start = startOf(task);
		const ko = { x: 2, y: 2 };
		expect(play(start, ko, 'black')).toEqual({ ok: false, error: 'ko' });
		const threat = judgeStep(task, 0, start, task.steps[0].points[0]);
		const back = judgeStep(task, 1, threat.reply!.after, ko);
		expect(back.result).toBe('done');
		expect(groupAt(back.after.board, { x: 3, y: 2 })).toBeNull();
		expect(play(back.after, { x: 3, y: 2 }, 'white')).toEqual({ ok: false, error: 'ko' });
	});

	it('5-1: the fewest stones are the fewest', () => {
		const task = get<FenceTask>('5-1');
		for (const field of task.boards) {
			const fence = bestFence(field, task.size);
			expect(fence).toHaveLength(field.best);
			const empty = fromRows(Array.from({ length: task.size }, () => '.'.repeat(task.size)));
			const put = (stones: Array<Point>) =>
				empty.board.map((row, y) =>
					row.map((_, x) => (hasPoint(stones, { x, y }) ? ('black' as const) : undefined))
				);
			expect(isFenced(put(fence), field)).toBe(true);
			// Every one is needed, and a stone inside does not count as fenced.
			for (const p of fence) expect(isFenced(put(fence.filter((q) => q !== p)), field)).toBe(false);
			expect(isFenced(put([...fence, fieldPoints(field)[4]]), field)).toBe(false);
		}
		// A stone on a marked point and another point inside instead (Codex).
		const corner = task.boards[0];
		const trick = [
			{ x: 2, y: 10 },
			{ x: 0, y: 9 },
			{ x: 1, y: 9 },
			{ x: 3, y: 11 },
			{ x: 4, y: 12 }
		];
		const board = Array.from({ length: 13 }, (_, y) =>
			Array.from({ length: 13 }, (__, x) =>
				hasPoint(trick, { x, y }) ? ('black' as const) : undefined
			)
		);
		expect(isFenced(board, corner)).toBe(false);
	});

	it('4-4: both by counting alone: the borders get shut, white passes then', () => {
		const task = get<EndTask>('4-4');
		let position = fromRows(task.rows);
		let color: 'black' | 'white' = 'black';
		let moves = 0;
		for (; !isOver(position) && moves < 20; moves++) {
			const point = simpleAnswer(position, color);
			if (!point) throw new Error('no answer');
			const played = play(position, point, color);
			if (!played.ok) throw new Error(played.error);
			position = played.position;
			color = color === 'black' ? 'white' : 'black';
		}
		expect(isSettled(position.board)).toBe(true);
		expect(moves).toBeLessThan(12);
		expect(simpleAnswer(position, color)).toBeNull();
		const { black, white } = score(position, task.prisoners);
		expect(black + white).toBeGreaterThan(50);
	});

	it('4-4: not over while a stone can be taken (Codex)', () => {
		let position = fromRows(get<EndTask>('4-4').rows);
		for (const [x, y, color] of [
			[3, 0, 'black'],
			[4, 8, 'white'],
			[3, 8, 'black'],
			[4, 0, 'white']
		] as const) {
			const played = play(position, { x, y }, color);
			if (!played.ok) throw new Error(played.error);
			position = played.position;
		}
		// Every border is shut, but both white stones stand in atari.
		expect(isSettled(position.board)).toBe(true);
		expect(isOver(position)).toBe(false);
		expect(simpleAnswer(position, 'white')).not.toBeNull();
	});

	it('4-4: not over while a cut puts a stone in atari (Nutzer 18.12.2026)', () => {
		// Black E9 F9, white G9: black G8 would cut G9 off and put it in atari.
		const position = fromRows([
			'....XXO..',
			'....XO...',
			'....XO...',
			'...XXO...',
			'...XOO...',
			'...XXO...',
			'....XO...',
			'...XXO...',
			'...XOO...'
		]);
		expect(isOver(position)).toBe(false);
		expect(simpleAnswer(position, 'white')).toEqual({ x: 6, y: 1 });
	});

	it('2-3: a stone there is a taken point, not one to play on', () => {
		const task = get<StepsTask>('2-3');
		expect(judgeStep(task, 0, startOf(task), { x: 2, y: 2 }).reason.key).toBe(
			'learn.illegal.taken'
		);
	});

	it('5-3: both moves can be played', () => {
		const task = get<CompareTask>('5-3');
		for (const move of task.moves) expect(play(fromRows(task.rows), move, 'black').ok).toBe(true);
	});

	it('every task has its texts, and explains a word before using it', () => {
		for (const task of TASKS) {
			for (const part of ['ask', 'intro', 'tip'] as const)
				checkText(task.id, `learn.${task.id}.${part}` as MessageKey);
			for (const word of task.words ?? []) {
				const pattern = WORDS.find(([w]) => w === word)![1];
				expect(text(`learn.${task.id}.intro` as MessageKey), word).toMatch(pattern);
			}
		}
		// Who starts in the middle gets every earlier word explained.
		for (const task of TASKS) {
			const texts = Object.keys(de).filter((key) => key.startsWith(`learn.${task.id}.`));
			const said = texts.map((key) => text(key as MessageKey, { count: 2 })).join(' ');
			const needed = WORDS.filter(
				([word, pattern]) => pattern.test(said) && !task.words?.includes(word)
			).map(([word]) => word);
			expect([...(USES[task.id] ?? [])].sort(), task.id).toEqual(expect.arrayContaining(needed));
			for (const tip of task.tips ?? []) checkText(task.id, tip);
		}
		for (const key of Object.keys(de).filter((k) => k.startsWith('learn.')))
			expect(en[key as MessageKey], key).toBeTruthy();
		expect(CHAPTERS.map((chapter) => chapter.tasks.length)).toEqual([6, 6, 11, 7, 3, 4]);
		expect(nextTask('1-6')?.id).toBe('2-1');
		expect(nextTask('5-3')?.id).toBe('6-1');
		expect(nextTask(TASKS[TASKS.length - 1].id)).toBeNull();
		expect(prevTask('2-1')?.id).toBe('1-6');
		expect(prevTask(TASKS[0].id)).toBeNull();
		expect(taskById('9-9')).toBeNull();
	});
});
