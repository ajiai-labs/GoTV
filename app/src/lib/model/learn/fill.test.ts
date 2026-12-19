// Prisoners into the other territory, then count (4-3a, 4-5a). Japanese
// counting as in the course: the same lead as territory plus prisoners.
import { describe, expect, it } from 'vitest';
import {
	fillCount,
	leadByPrisoners,
	placePrisoner,
	startFill,
	tapDead,
	toPlace,
	type FillState
} from './fill.ts';
import { POOL } from './pool.ts';
import { TASKS, taskById, type FillTask } from './tasks.ts';

const get = (id: string) => taskById(id) as FillTask;
const fills = [...TASKS, ...POOL.map((item) => item.task)].filter(
	(task): task is FillTask => task.kind === 'fill'
);

// Every dead stone tapped, every prisoner put on the first (or last) free
// point of the other territory.
function finish(task: FillTask, reverse = false): FillState {
	let state = startFill(task);
	for (const p of task.dead ?? []) state = tapDead(state, p).state;
	for (let side = toPlace(state); side; side = toPlace(state)) {
		const field = state.fields[side === 'black' ? 'white' : 'black'];
		const free = field.filter((p) => !state.board[p.y][p.x]);
		state = placePrisoner(state, reverse ? free[free.length - 1] : free[0]).state;
	}
	return state;
}

describe('putting the prisoners into the other territory', () => {
	it('places each prisoner on a free point of the other territory, refusing anything else', () => {
		let state = startFill(get('4-3a'));
		expect(state.phase).toBe('fill');
		expect(fillCount(state)).toEqual({ black: 24, white: 32 });
		const own = placePrisoner(state, { x: 0, y: 0 });
		expect(own.reason.key).toBe('learn.fill.notTheirs');
		expect(fillCount(own.state)).toEqual({ black: 24, white: 32 });
		expect(placePrisoner(state, { x: 4, y: 0 }).reason.key).toBe('learn.fill.taken');
		state = placePrisoner(state, { x: 5, y: 0 }).state;
		expect(fillCount(state).white).toBe(31);
		const twice = placePrisoner(state, { x: 5, y: 0 });
		expect(twice.reason.key).toBe('learn.fill.taken');
		expect(fillCount(twice.state).white).toBe(31);
	});

	it('a dead stone tapped becomes a prisoner of the other side, a living one is refused', () => {
		let state = startFill(get('4-5a'));
		expect(state.phase).toBe('dead');
		expect(tapDead(state, { x: 3, y: 0 }).reason.key).toBe('learn.fill.notDead');
		state = tapDead(state, { x: 1, y: 1 }).state;
		expect(state.board[1][1]).toBeUndefined();
		expect(state.prisoners).toEqual({ black: 3, white: 1 });
		state = tapDead(state, { x: 7, y: 7 }).state;
		expect(state.prisoners).toEqual({ black: 3, white: 2 });
		expect(state.phase).toBe('fill');
	});

	it.each(fills.map((task) => [task.id, task] as const))(
		'%s: filling and counting gives the same lead as territory plus prisoners, in any order',
		(_, task) => {
			const komi = task.komi ?? 0;
			for (const reverse of [false, true]) {
				const state = finish(task, reverse);
				expect(state.phase).toBe(task.questions?.length ? 'count' : 'done');
				const { black, white } = fillCount(state);
				expect(black - white - komi).toBe(leadByPrisoners(task));
			}
		}
	);

	it.each(fills.map((task) => [task.id, task] as const))(
		'%s: there is room for every prisoner',
		(_, task) => {
			const state = startFill(task);
			const dead = task.dead ?? [];
			const deadOf = (color: 'black' | 'white') =>
				dead.filter((p) => state.board[p.y][p.x] === color).length;
			expect(state.fields.white.length).toBeGreaterThanOrEqual(
				task.prisoners.black + deadOf('white')
			);
			expect(state.fields.black.length).toBeGreaterThanOrEqual(
				task.prisoners.white + deadOf('black')
			);
		}
	);

	it('4-5a: Japanese counting - a dead stone gives its point and a prisoner', () => {
		// black: 24 + 2 + 1 (dead white stone) = 27, white: 32 + 1 + 1 + 6.5
		expect(leadByPrisoners(get('4-5a'))).toBe(27 - 40.5);
	});

	it('4-5a: the right answers are the real count and the real winner', () => {
		const task = get('4-5a');
		const state = finish(task);
		const [count, who] = task.questions!;
		expect(count.options[count.right].n).toBe(fillCount(state).black);
		expect(who.options[who.right].key).toBe(
			leadByPrisoners(task) > 0 ? 'learn.black' : 'learn.white'
		);
	});

	it('a free point tapped while dead stones are asked for: there is no stone (MiniMax)', () => {
		const state = startFill(get('4-5a'));
		expect(tapDead(state, { x: 0, y: 0 }).reason.key).toBe('learn.fill.noStone');
	});
});
