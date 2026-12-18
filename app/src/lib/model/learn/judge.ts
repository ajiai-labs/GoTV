// What GoTV says to a move (docs/plan-go-lernen.md, "Der Zug-Erklärer"): did it
// reach the goal, the one reason why, the points to light up and the
// opponent's answer. Every sentence is about what stands on the board after
// the answer; what would happen beyond that only comes from the solvers.
import type { MessageKey } from '../../i18n/index.svelte.ts';
import type { Point } from '../types.ts';
import { solveChase } from './chase.ts';
import { moveFacts, type MoveFacts } from './facts.ts';
import { solveLife, type Move } from './lifeSolver.ts';
import { fromRows, groupAt, hasPoint, other, play, samePoint, type Position } from './position.ts';
import {
	LEARNER,
	startOf,
	wantedPoints,
	wordsAt,
	type Goal,
	type MoveTask,
	type ShowTask,
	type StepsTask,
	type Word
} from './tasks.ts';
import { areaAt, isSettled, territory } from './territory.ts';

export type Reason = { key: MessageKey; params?: Record<string, number> };
export type Verdict = {
	// more: right so far, the goal takes another move
	result: 'done' | 'more' | 'no' | 'illegal';
	reason: Reason;
	glow: ReadonlyArray<Point>;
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
	const reply = answer(task.goal, facts.after);
	if (reply && task.goal.type === 'either' && forced(task.goal.targets, facts.after)) {
		const left = task.goal.targets.filter(
			(target) => groupAt(reply.after.board, target)?.liberties.length === 1
		);
		return {
			result: 'more',
			reason: { key: 'learn.why.cutBoth' },
			glow: left,
			after: facts.after,
			reply
		};
	}
	const shown = reply?.after ?? facts.after;
	const note = task.notes?.find((item) => samePoint(item.at, p));
	const found = whyNot(task, shown, wordsAt(task.id), !!reply);
	return {
		result: 'no',
		reason: note ? { key: note.key } : found.reason,
		glow: found.glow,
		after: facts.after,
		reply
	};
}

function reached(task: MoveTask, { after, captured }: MoveFacts): boolean {
	const { goal } = task;
	switch (goal.type) {
		case 'place':
			return true;
		case 'capture':
			return hasPoint(captured, goal.target);
		case 'either':
			return goal.targets.some((target) => hasPoint(captured, target));
		case 'liberties':
			return (groupAt(after.board, goal.target)?.liberties.length ?? 0) >= goal.least;
		case 'connect':
			return hasPoint(groupAt(after.board, goal.stones[0])?.stones ?? [], goal.stones[1]);
		case 'life':
			return fate(goal, after) === 'lives';
		case 'kill':
			return fate(goal, after) === 'dead';
		case 'close':
			return isSettled(after.board) && territory(after.board, LEARNER).length >= goal.points;
	}
}

type LifeGoal = Extract<Goal, { type: 'life' | 'kill' }>;
const lifeProblem = ({ region, target }: LifeGoal, { board, ko }: Position) => ({
	board,
	region,
	target,
	toPlay: OPPONENT,
	ko
});
const fate = (goal: LifeGoal, after: Position) => solveLife(lifeProblem(goal, after)).status;

// Whatever white plays, one of the two is taken with the next move: every
// answer is tried.
function forced(targets: ReadonlyArray<Point>, after: Position): boolean {
	const falls = (position: Position) =>
		targets.some((target) => {
			const group = groupAt(position.board, target);
			return group?.liberties.length === 1 && play(position, group.liberties[0], LEARNER).ok;
		});
	return (
		falls({ ...after, ko: null }) &&
		after.board.every((row, y) =>
			row.every((_, x) => {
				const played = play(after, { x, y }, OPPONENT);
				return !played.ok || falls(played.position);
			})
		)
	);
}

function praise(task: MoveTask, facts: MoveFacts): { reason: Reason; glow: Array<Point> } {
	const { goal } = task;
	const { board } = facts.after;
	switch (goal.type) {
		case 'place':
			return { reason: { key: 'learn.why.placed' }, glow: [] };
		case 'capture':
		case 'either':
			return {
				reason: { key: 'learn.why.captured', params: { count: facts.captured.length } },
				glow: facts.captured
			};
		case 'liberties': {
			const liberties = groupAt(board, goal.target)?.liberties ?? [];
			return {
				reason: { key: 'learn.why.away', params: { count: liberties.length } },
				glow: liberties
			};
		}
		case 'connect':
			return {
				reason: { key: 'learn.why.connected' },
				glow: groupAt(board, goal.stones[0])?.stones ?? []
			};
		case 'life':
			return { reason: { key: 'learn.why.lives' }, glow: free(goal, facts.after) };
		case 'kill':
			return { reason: { key: 'learn.why.killed' }, glow: free(goal, facts.after) };
		case 'close': {
			const own = territory(board, LEARNER);
			return { reason: { key: 'learn.why.closed', params: { count: own.length } }, glow: own };
		}
	}
}

const free = (goal: LifeGoal, { board }: Position) => goal.region.filter((p) => !board[p.y][p.x]);

// White's best answer to a move that missed the goal: run with the stone that
// should have been taken, take the one left behind, cut, come in.
function answer(goal: Goal, after: Position): Verdict['reply'] {
	const point = answerPoint(goal, after);
	const played = point && play(after, point, OPPONENT);
	return point && played?.ok ? { color: OPPONENT, point, after: played.position } : null;
}

// White's first move of a line, if it is white's move at all.
const first = ([move]: Array<Move>): Point | null => (move?.color === OPPONENT ? move.point : null);

function answerPoint(goal: Goal, after: Position): Point | null {
	switch (goal.type) {
		case 'place':
			return null;
		case 'capture':
		case 'liberties':
			return first(solveChase(after, goal.target, OPPONENT).line);
		case 'either': {
			// Both out of danger with one stone, else save the first one.
			const [a, b] = goal.targets.map((target) => groupAt(after.board, target));
			const shared = a?.liberties.find((p) => b && hasPoint(b.liberties, p));
			return shared ?? first(solveChase(after, goal.targets[0], OPPONENT).line);
		}
		case 'connect': {
			const [a, b] = goal.stones.map((stone) => groupAt(after.board, stone));
			return a?.liberties.find((p) => b && hasPoint(b.liberties, p)) ?? null;
		}
		case 'life':
		case 'kill':
			return first(solveLife(lifeProblem(goal, after)).line);
		case 'close':
			return isSettled(after.board) ? null : goal.gap;
	}
}

function whyNot(
	task: MoveTask,
	shown: Position,
	words: Set<Word>,
	answered: boolean
): { reason: Reason; glow: ReadonlyArray<Point> } {
	const { goal } = task;
	switch (goal.type) {
		case 'liberties':
			// The learner's own stone: taken by the answer.
			if (!groupAt(shown.board, goal.target))
				return {
					reason: { key: words.has('atari') ? 'learn.why.leftInAtari' : 'learn.why.leftAlone' },
					glow: [goal.target]
				};
			break;
		case 'capture': {
			const group = groupAt(shown.board, goal.target);
			if (group)
				return {
					reason: {
						key: answered ? 'learn.why.stillFree' : 'learn.why.lastLiberty',
						params: { count: group.liberties.length }
					},
					glow: group.liberties
				};
			break;
		}
		case 'either':
			if (hasPoint(groupAt(shown.board, goal.targets[0])?.stones ?? [], goal.targets[1]))
				return { reason: { key: 'learn.why.joined' }, glow: goal.targets };
			break;
		case 'connect':
			return { reason: { key: 'learn.why.cutOff' }, glow: goal.stones };
		case 'life':
			// The learner's move now, and still no way to live.
			if (
				!groupAt(shown.board, goal.target) ||
				solveLife({ ...lifeProblem(goal, shown), toPlay: LEARNER }).status === 'dead'
			)
				return { reason: { key: 'learn.why.died' }, glow: free(goal, shown) };
			break;
		case 'kill':
			if (solveLife({ ...lifeProblem(goal, shown), toPlay: LEARNER }).status === 'lives')
				return { reason: { key: 'learn.why.itLives' }, glow: free(goal, shown) };
			break;
		case 'close': {
			if (!isSettled(shown.board)) return { reason: { key: 'learn.why.cameIn' }, glow: [goal.gap] };
			const count = goal.points - territory(shown.board, LEARNER).length;
			return { reason: { key: 'learn.why.closedSmall', params: { count } }, glow: [goal.gap] };
		}
	}
	return { reason: { key: 'learn.why.notYet' }, glow: [] };
}

// "Zeig es mir": the learner's moves that solve it, one after the other, with
// white's answers as judge() gives them.
export function solution(task: MoveTask, from = startOf(task)): Array<Point> {
	const moves: Array<Point> = [];
	let position = from;
	for (let i = 0; i < 4; i++) {
		const all = position.board.flatMap((row, y) => row.map((_, x) => ({ x, y })));
		const options = [...all].map((p) => ({
			p,
			verdict: judge(task, position, p)
		}));
		const found =
			options.find((o) => o.verdict.result === 'done') ??
			options.find((o) => o.verdict.result === 'more');
		if (!found) return [];
		moves.push(found.p);
		if (found.verdict.result === 'done') return moves;
		position = found.verdict.reply?.after ?? position;
	}
	return [];
}

export type ShowVerdict = {
	result: 'right' | 'again' | 'wrong';
	reason: Reason | null;
	// what the click found: the point, or its whole area
	found: ReadonlyArray<Point>;
};

export function judgeShow(
	task: ShowTask,
	index: number,
	picked: ReadonlyArray<Point>,
	p: Point
): ShowVerdict {
	const nothing = { found: [] };
	if (hasPoint(picked, p)) return { result: 'again', reason: null, ...nothing };
	const { rows, of, areas } = task.boards[index];
	if (hasPoint(wantedPoints(task, index), p))
		return {
			result: 'right',
			reason: null,
			found: areas ? (areaAt(fromRows(rows).board, p)?.points ?? []) : [p]
		};
	const wrong = (key: Reason['key']): ShowVerdict => ({
		result: 'wrong',
		reason: { key },
		...nothing
	});
	if (!of) return wrong(task.wrong ?? 'learn.why.notYet');
	if (samePoint(of, p)) return wrong('learn.show.stone');
	const diagonal = Math.abs(p.x - of.x) === 1 && Math.abs(p.y - of.y) === 1;
	return wrong(diagonal ? 'learn.show.diagonal' : 'learn.show.far');
}

// One step of a little story: refused as it should be, played (with white's
// answer when a group was threatened), or not what is asked.
export type StepVerdict = {
	result: 'done' | 'wrong' | 'illegal';
	reason: Reason;
	after: Position;
	reply: (Move & { after: Position }) | null;
};

export function judgeStep(
	task: StepsTask,
	index: number,
	position: Position,
	p: Point
): StepVerdict {
	const step = task.steps[index];
	const stay = { after: position, reply: null };
	const played = play(position, p, LEARNER);
	const early = task.early;
	if (early && samePoint(p, early.eye) && !played.ok && played.error === 'suicide') {
		const outside = (groupAt(position.board, early.group)?.liberties ?? []).filter(
			(q) => !samePoint(q, early.eye)
		);
		return {
			result: 'wrong',
			reason: { key: early.key, params: { count: outside.length } },
			...stay
		};
	}
	if (step.forbidden) {
		const refused = !played.ok && played.error === step.forbidden && hasPoint(step.points, p);
		if (refused) return { result: 'done', reason: { key: step.done }, ...stay };
		return !played.ok && played.error === 'taken'
			? { result: 'illegal', reason: { key: 'learn.illegal.taken' }, ...stay }
			: { result: 'wrong', reason: { key: step.wrong }, ...stay };
	}
	if (!played.ok)
		return { result: 'illegal', reason: { key: `learn.illegal.${played.error}` }, ...stay };
	if (!hasPoint(step.points, p)) return { result: 'wrong', reason: { key: step.wrong }, ...stay };
	const after = played.position;
	const saved = step.threatens && solveChase(after, step.threatens, OPPONENT).line[0]?.point;
	const answered = saved && play(after, saved, OPPONENT);
	return {
		result: 'done',
		reason: { key: step.done },
		after,
		reply:
			saved && answered && answered.ok
				? { color: OPPONENT, point: saved, after: answered.position }
				: null
	};
}
