// What GoTV says to a move (docs/plan-go-lernen.md, "Der Zug-Erklärer"): did it
// reach the goal, the one reason why, the points to light up and the
// opponent's answer. Every sentence is about what stands on the board after
// the answer; what would happen beyond that only comes from the solvers.
import type { MessageKey } from '../../i18n/index.svelte.ts';
import type { Point } from '../types.ts';
import { solveChase } from './chase.ts';
import { moveFacts, type MoveFacts } from './facts.ts';
import type { Move } from './lifeSolver.ts';
import {
	groupAt,
	hasPoint,
	neighbours,
	other,
	play,
	samePoint,
	type Position
} from './position.ts';
import {
	LEARNER,
	libertiesToShow,
	startOf,
	wordsAt,
	type MoveTask,
	type ShowTask,
	type Word
} from './tasks.ts';

export type Reason = { key: MessageKey; params?: Record<string, number> };
export type Verdict = {
	result: 'done' | 'no' | 'illegal';
	reason: Reason;
	glow: Array<Point>;
	// the board after the move (null: not allowed), and after the answer
	after: Position | null;
	reply: (Move & { after: Position }) | null;
};

const OPPONENT = other(LEARNER);

export function judge(task: MoveTask, position: Position, p: Point): Verdict {
	const facts = moveFacts(position, p, LEARNER);
	if (!facts) {
		const played = play(position, p, LEARNER);
		const error = played.ok ? 'taken' : played.error;
		return {
			result: 'illegal',
			reason: { key: `learn.illegal.${error}` },
			glow: [],
			after: null,
			reply: null
		};
	}
	if (reached(task, facts)) {
		return {
			result: 'done',
			...praise(task, facts),
			after: facts.after,
			reply: null
		};
	}
	const reply = answer(task, facts.after);
	const shown = reply?.after ?? facts.after;
	const note = task.notes?.find((item) => samePoint(item.at, p));
	const found = whyNot(task, shown, wordsAt(task.id));
	return {
		result: 'no',
		reason: note ? { key: note.key } : found.reason,
		glow: found.glow,
		after: facts.after,
		reply
	};
}

function reached(task: MoveTask, facts: MoveFacts): boolean {
	const { goal } = task;
	if (goal.type === 'place') return true;
	if (goal.type === 'capture') return hasPoint(facts.captured, goal.target);
	return (groupAt(facts.after.board, goal.target)?.liberties.length ?? 0) >= goal.least;
}

function praise(task: MoveTask, facts: MoveFacts): { reason: Reason; glow: Array<Point> } {
	const { goal } = task;
	if (goal.type === 'place') return { reason: { key: 'learn.why.placed' }, glow: [] };
	if (goal.type === 'capture')
		return {
			reason: { key: 'learn.why.captured', params: { count: facts.captured.length } },
			glow: facts.captured
		};
	const liberties = groupAt(facts.after.board, goal.target)?.liberties ?? [];
	return {
		reason: { key: 'learn.why.away', params: { count: liberties.length } },
		glow: liberties
	};
}

// White's best answer to a move that missed the goal: run with the stone that
// should have been taken, or take the one left behind.
function answer(task: MoveTask, after: Position): Verdict['reply'] {
	const { goal } = task;
	if (goal.type === 'place') return null;
	const chase = solveChase(after, goal.target, OPPONENT);
	const move = chase.line[0];
	const played = move && play(after, move.point, move.color);
	return played?.ok ? { ...move, after: played.position } : null;
}

function whyNot(
	task: MoveTask,
	shown: Position,
	words: Set<Word>
): { reason: Reason; glow: Array<Point> } {
	const { goal } = task;
	if (goal.type !== 'place') {
		const group = groupAt(shown.board, goal.target);
		// The learner's own stone: taken by the answer.
		if (goal.type === 'liberties' && !group)
			return {
				reason: { key: words.has('atari') ? 'learn.why.leftInAtari' : 'learn.why.leftAlone' },
				glow: [goal.target]
			};
		if (goal.type === 'capture' && group)
			return {
				reason: { key: 'learn.why.stillFree', params: { count: group.liberties.length } },
				glow: group.liberties
			};
	}
	return { reason: { key: 'learn.why.notYet' }, glow: [] };
}

// "Zeig es mir": the move that solves it.
export function solution(task: MoveTask): Move | null {
	const start = startOf(task);
	const size = start.board.length;
	const all = start.board.flatMap((row, y) => row.map((_, x) => ({ x, y })));
	const point = [...task.hint, ...all].find(
		(p) => p.x < size && judge(task, start, p).result === 'done'
	);
	return point ? { color: LEARNER, point } : null;
}

export type ShowVerdict = { result: 'right' | 'again' | 'wrong'; reason: Reason | null };

export function judgeShow(
	task: ShowTask,
	index: number,
	picked: ReadonlyArray<Point>,
	p: Point
): ShowVerdict {
	const wanted = libertiesToShow(task, index);
	if (hasPoint(picked, p)) return { result: 'again', reason: null };
	if (hasPoint(wanted, p)) return { result: 'right', reason: null };
	const { rows, of } = task.boards[index];
	if (samePoint(of, p)) return { result: 'wrong', reason: { key: 'learn.show.stone' } };
	const diagonal = Math.abs(p.x - of.x) === 1 && Math.abs(p.y - of.y) === 1;
	const beside = neighbours(of, rows.length).length;
	return {
		result: 'wrong',
		reason: diagonal
			? { key: 'learn.show.diagonal' }
			: { key: 'learn.show.far', params: { count: beside } }
	};
}
