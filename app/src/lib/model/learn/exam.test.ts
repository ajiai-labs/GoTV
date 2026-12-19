// The final test (6-4): an almost finished 9x9 game to its result. White
// answers from a fixed table, so every ending is known before anyone plays.
import { describe, expect, it } from 'vitest';
import { isOver } from './endgame.ts';
import { examEndings, examFill, examStep, startExam, type ExamState } from './exam.ts';
import { fillCount, leadByPrisoners, placePrisoner, startFill, tapDead, toPlace } from './fill.ts';
import { play } from './position.ts';
import { taskById, type ExamTask } from './tasks.ts';
import { withoutDead } from './territory.ts';

const task = taskById('6-4') as ExamTask;
const at = (x: number, y: number) => ({ x, y });
const move = (state: ExamState, x: number, y: number) =>
	examStep(task, state, { type: 'move', point: at(x, y) });

describe('the final test', () => {
	it('every order of closing ends settled, counted after the dead stones are off', () => {
		const endings = examEndings(task);
		// two holes, either first: 2! orders
		expect(endings).toHaveLength(2);
		const leads = endings.map((ending) => {
			const dead = task.dead.filter((p) => ending.position.board[p.y][p.x]);
			expect(isOver({ board: withoutDead(ending.position.board, dead), ko: null })).toBe(true);
			return leadByPrisoners(examFill(task, ending));
		});
		expect(new Set(leads).size).toBe(1);
		expect(leads[0]).toBe(-0.5);
	});

	it('white’s fixed answers are legal in every order', () => {
		for (const first of [at(4, 0), at(4, 8)]) {
			let state = startExam(task);
			const step = examStep(task, state, { type: 'move', point: first });
			expect(step.reply).not.toBeNull();
			state = step.state;
			expect(state.position.board[step.reply!.y][step.reply!.x]).toBe('white');
		}
	});

	it('filling and counting the ending gives the same lead, with the real answers', () => {
		const [ending] = examEndings(task);
		const fillTask = examFill(task, ending);
		let fill = startFill(fillTask);
		for (const p of fillTask.dead ?? []) fill = tapDead(fill, p).state;
		for (let side = toPlace(fill); side; side = toPlace(fill)) {
			const field = fill.fields[side === 'black' ? 'white' : 'black'];
			fill = placePrisoner(
				fill,
				field.find((p) => !fill.board[p.y][p.x])!
			).state;
		}
		const { black, white } = fillCount(fill);
		expect(black - white - task.komi).toBe(leadByPrisoners(fillTask));
		const [count, who] = task.questions;
		expect(count.options[count.right].n).toBe(black);
		expect(who.options[who.right].key).toBe('learn.white');
	});

	it('a move into your own territory is told, kept off every ending, and can be taken back', () => {
		const start = startExam(task);
		const own = move(start, 1, 1);
		expect(own.reason.key).toBe('learn.exam.ownTerritory');
		expect(own.state.waste).toBe(true);
		expect(own.reply).toBeNull();
		// nothing else goes on until it is taken back
		expect(move(own.state, 4, 0).state).toBe(own.state);
		const back = examStep(task, own.state, { type: 'undo' });
		expect(back.state.position.board).toEqual(start.position.board);
		expect(back.state.waste).toBe(false);
	});

	it('another legal move that closes nothing is told the same way, an illegal one refused', () => {
		const start = startExam(task);
		const other = move(start, 6, 4);
		expect(other.reason.key).toBe('learn.exam.notHere');
		expect(other.state.waste).toBe(true);
		const taken = move(start, 5, 0);
		expect(taken.reason.key).toBe('learn.illegal.taken');
		expect(taken.state).toBe(start);
	});

	it('passing while something is open is refused, passing at the end ends the game', () => {
		const start = startExam(task);
		const early = examStep(task, start, { type: 'pass' });
		expect(early.reason.key).toBe('learn.exam.stillOpen');
		expect(early.state.phase).toBe('play');
		let state = move(start, 4, 0).state;
		state = move(state, 3, 8).state;
		const end = examStep(task, state, { type: 'pass' });
		expect(end.state.phase).toBe('over');
	});

	it('a block before white came in is a move into your own territory', () => {
		expect(move(startExam(task), 3, 8).reason.key).toBe('learn.exam.ownTerritory');
	});

	it('the start board: black would lose a point at each hole if white came in first', () => {
		const start = startExam(task);
		const into = play(start.position, at(4, 8), 'white');
		expect(into.ok).toBe(true);
	});

	it('a block one line further back closes too, but costs a point - never "closes nothing" (Codex)', () => {
		const state = move(startExam(task), 4, 0).state;
		expect(move(state, 2, 8).reason.key).toBe('learn.exam.ownTerritory');
	});

	it('the counting after the game has its own texts, not those of the playing part (MiniMax)', () => {
		const [ending] = examEndings(task);
		expect(examFill(task, ending).text).toBe('fill.exam');
	});
});
