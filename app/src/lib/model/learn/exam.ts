// The final test (6-4): an almost finished 9x9 game played to its end. White
// answers from a fixed table (task.replies), never KataGo - so every ending
// is known and checked before anyone plays (exam.test.ts), offline too.
//
// Black may play only the points of the table (the closing moves, and a block
// once white came in); any other legal move is told ("own territory" or "not
// here"), stays on the board until taken back, and so never reaches an
// ending. When all is closed, black's pass is answered by white's: the game
// is over and counting follows (fill.ts).
import type { Reason } from './judge.ts';
import { isOver } from './endgame.ts';
import { hasPoint, play, samePoint, toRows, type Position } from './position.ts';
import { startOf, type ExamTask, type FillTask } from './tasks.ts';
import { territory, withoutDead } from './territory.ts';
import type { Point } from '../types.ts';

export type ExamState = {
	position: Position;
	prisoners: { black: number; white: number };
	phase: 'play' | 'over';
	// a move that closes nothing is on the board: take it back first
	waste: boolean;
	last: Point | null;
	// the state before the last move, for taking back
	before: ExamState | null;
};

export type ExamAction = { type: 'move'; point: Point } | { type: 'pass' } | { type: 'undo' };

export function startExam(task: ExamTask): ExamState {
	return {
		position: startOf(task),
		prisoners: { ...task.prisoners },
		phase: 'play',
		waste: false,
		last: null,
		before: null
	};
}

// the dead stones still on the board
const deadOn = (task: ExamTask, position: Position) =>
	task.dead.filter((p) => position.board[p.y][p.x]);

// Closed: is it over once the dead stones are off.
export function examClosed(task: ExamTask, state: ExamState): boolean {
	const board = withoutDead(state.position.board, deadOn(task, state.position));
	return isOver({ board, ko: null });
}

// The table's moves black may play now: on a free point, a block only once
// white stands where it needs.
export function examMoves(task: ExamTask, state: ExamState): Array<Point> {
	if (state.phase !== 'play' || state.waste) return [];
	const { board } = state.position;
	return task.replies
		.filter((entry) => !board[entry.black.y][entry.black.x])
		.filter((entry) => !entry.needs || board[entry.needs.y][entry.needs.x] === 'white')
		.map((entry) => entry.black);
}

export function examStep(
	task: ExamTask,
	state: ExamState,
	action: ExamAction
): { state: ExamState; reason: Reason; reply: Point | null } {
	const stay = (key: Reason['key']) => ({ state, reason: { key }, reply: null });
	if (action.type === 'undo')
		return state.before
			? { state: state.before, reason: { key: 'learn.exam.undone' }, reply: null }
			: stay('learn.exam.undone');
	if (state.phase !== 'play') return stay('learn.exam.over');
	if (action.type === 'pass') {
		if (state.waste) return stay('learn.exam.takeBack');
		if (!examClosed(task, state)) return stay('learn.exam.stillOpen');
		return {
			state: { ...state, phase: 'over', before: state, last: null },
			reason: { key: 'learn.exam.bothPassed' },
			reply: null
		};
	}
	if (state.waste) return stay('learn.exam.takeBack');
	const p = action.point;
	const played = play(state.position, p, 'black');
	if (!played.ok) return stay(`learn.illegal.${played.error}`);
	const prisoners = {
		...state.prisoners,
		black: state.prisoners.black + played.captured.length
	};
	const after: ExamState = {
		position: played.position,
		prisoners,
		phase: 'play',
		waste: false,
		last: p,
		before: state
	};
	if (!hasPoint(examMoves(task, state), p)) {
		const own = hasPoint(ownArea(task, state), p);
		return {
			state: { ...after, waste: true },
			reason: { key: own ? 'learn.exam.ownTerritory' : 'learn.exam.notHere' },
			reply: null
		};
	}
	const entry = task.replies.find((item) => samePoint(item.black, p))!;
	if (!entry.white) return { state: after, reason: { key: 'learn.exam.closed' }, reply: null };
	const answered = play(played.position, entry.white, 'white');
	if (!answered.ok) return { state: after, reason: { key: 'learn.exam.closed' }, reply: null };
	return {
		state: {
			...after,
			position: answered.position,
			prisoners: { ...prisoners, white: prisoners.white + answered.captured.length },
			last: entry.white
		},
		reason: { key: 'learn.exam.whiteIn' },
		reply: entry.white
	};
}

// Black's territory as it is meant to be: dead stones off, black's closing
// points of the table filled. While a hole is open the area is nobody's for
// areasOf - a stone in it still costs black a point.
function ownArea(task: ExamTask, state: ExamState): Array<Point> {
	const board = withoutDead(state.position.board, deadOn(task, state.position)).map((row) => [
		...row
	]);
	// the closing points, and a block once white came in: its area counts
	// too, a block one line further back is a stone in it (Codex, 18.12.2026)
	for (const entry of task.replies) {
		const due = !entry.needs || board[entry.needs.y][entry.needs.x] === 'white';
		if (due && !board[entry.black.y][entry.black.x]) board[entry.black.y][entry.black.x] = 'black';
	}
	return territory(board, 'black');
}

// Every ending over every order of the table's moves (both pass at the end).
export function examEndings(task: ExamTask): Array<ExamState> {
	const endings: Array<ExamState> = [];
	const walk = (state: ExamState) => {
		const moves = examMoves(task, state);
		if (!moves.length) {
			endings.push(state);
			return;
		}
		for (const p of moves) walk(examStep(task, state, { type: 'move', point: p }).state);
	};
	walk(startExam(task));
	return endings;
}

// The counting that follows, as a fill task on the board the game ended with.
export function examFill(task: ExamTask, state: ExamState): FillTask {
	return {
		id: task.id,
		// own texts: the border is shut and both have passed (MiniMax)
		text: 'fill.exam',
		kind: 'fill',
		rows: toRows(state.position),
		prisoners: state.prisoners,
		dead: deadOn(task, state.position),
		komi: task.komi,
		questions: task.questions
	};
}
