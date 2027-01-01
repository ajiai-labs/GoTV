// Pure helpers of the replay view (SgfReplayView.svelte): comments and the
// game chat, "Weiter mit" labels, KataGo's branches for the tree, the
// percentage bar, the training answer on the board, remembered settings.
import { formatPoint, getPvPoints, type KataGoMove } from '#lib/model/KataGoEngine.ts';
import { getColorToPlay, getContinuations, getNodeMove } from '#lib/model/ReplayVariation.ts';
import {
	formatLead,
	moveTone,
	pointsBehind,
	type MoveLabel,
	type MoveTone
} from '#lib/model/kataGoLabels.ts';
import type { TrainAnswer, TrainTry } from '#lib/model/training.ts';
import type { GameTree, PlayerColor, Point } from '#lib/model/types.ts';
import { locale, t } from '#lib/i18n/index.svelte.ts';
import { formatPoints } from './kataGoText.ts';

// OGS writes chat lines it cannot serialise as "name: [object Object]" into
// its SGF export; those lines carry no text and are left out.
const BROKEN_CHAT_LINE_RE = /\[object Object\]\s*$/;

export function getReadableComment(text: unknown): string | null {
	if (typeof text !== 'string') return null;
	const lines = text
		.split(/\r?\n/)
		.filter((line) => line.trim() && !BROKEN_CHAT_LINE_RE.test(line));
	return lines.length ? lines.join('\n') : null;
}

// The readable comment of a node (null: none).
export function getNodeComment(tree: GameTree | null, nodeId: number): string | null {
	const prop = tree?.nodes[nodeId]?.props.find((p) => p.name === 'COMMENT');
	return prop ? getReadableComment(prop.text) : null;
}

export type ChatLogEntry = { nodeId: number; move: number; text: string };

// The whole game chat along the game's line (user, 06.12.2026: a local
// copy showed only the comment at the shown move).
export function getChatLog(tree: GameTree, mainLine: Array<number>): Array<ChatLogEntry> {
	return mainLine.flatMap((nodeId, move) => {
		const text = getNodeComment(tree, nodeId);
		return text ? [{ nodeId, move, text }] : [];
	});
}

export type Continuation = { nodeId: number; label: string; shown: boolean };

// "Weiter mit: Partie F3 · KataGo C17 · Variante E5" at a branch.
// KataGo blocked (a game still being played): no laid KataGo line either
// (Codex, 06.12.2026, Fair Play).
export function getContinuationLabels(
	game: GameTree,
	nodeId: number,
	kataGoBlocked: boolean
): Array<Continuation> {
	const size = game.computedState[nodeId]?.board.length ?? 19;
	const shownNext = game.currentLine[game.currentLine.indexOf(nodeId) + 1];
	const all = getContinuations(game, nodeId);
	const shown = kataGoBlocked
		? all.filter((continuation) => !continuation.comment?.startsWith('KataGo'))
		: all;
	return shown.map((continuation) => {
		const move = getNodeMove(game, continuation.nodeId);
		const point = move ? formatPoint(move.x, move.y, size) : t('replay.pass');
		// KataGo's lines carry a comment starting with "KataGo" in both languages.
		const label = continuation.isGame
			? t('replay.view.continuationGame', { point })
			: continuation.comment?.startsWith('KataGo')
				? t('replay.view.continuationKataGo', { point })
				: t('replay.view.continuationVariation', { point });
		return { nodeId: continuation.nodeId, label, shown: continuation.nodeId === shownNext };
	});
}

// KataGo's suggestions at the shown position, as on the board (05.12.2026),
// as branches of the game tree (GameTreeView).
export type TreeSuggestion = {
	move: KataGoMove;
	// its number in KataGo's list and "R16 · 51 % · +0,9" (user, 06.12.2026)
	rank: number;
	label: string;
	tone: MoveTone;
	// the expected line, its first move by `first`
	points: Array<{ x: number; y: number }>;
	first: PlayerColor;
};

// KataGo's suggestions as branches of the game tree, coloured as on the
// board (05.12.2026). A pass has no stones to show as a branch (it stays in
// the list). Rank and values as in KataGo's list, for the side to move
// (user, 06.12.2026: which branch is which suggestion).
export function getTreeSuggestions(
	tree: GameTree,
	nodeId: number,
	moves: Array<KataGoMove>,
	size: number
): Array<TreeSuggestion> {
	const first = getColorToPlay(tree, nodeId);
	const best = moves[0];
	const mover = (value: number, black: number) => (first === 'black' ? black : value);
	const label = (move: KataGoMove) => {
		const rate = mover(1 - move.winRate, move.winRate);
		const lead = mover(-move.scoreLead, move.scoreLead);
		return [
			formatPoint(move.x, move.y, size),
			t('replay.katago.percent', { value: Math.round(rate * 100) }),
			(lead >= 0 ? '+' : '−') + formatPoints(lead)
		].join(' · ');
	};
	return moves
		.map((move, index) => ({
			move,
			rank: index + 1,
			label: label(move),
			tone: moveTone(index, pointsBehind(best, move, first)),
			points: getPvPoints(move, size),
			first
		}))
		.filter((suggestion) => !suggestion.move.pass && suggestion.points.length > 0);
}

export type WinBar = { black: number; white: number; lead: number };

// Who is ahead, in percent for both colours (user, 06.12.2026): the
// position's value (as the KataGo headline), else its best move; black's view.
export function getWinBar(
	moves: Array<KataGoMove>,
	root: { winRate: number; scoreLead: number } | null
): WinBar | null {
	const best = root ?? moves.find((move) => !move.pass) ?? moves[0];
	if (!best) return null;
	const black = Math.round(best.winRate * 100);
	return { black, white: 100 - black, lead: best.scoreLead };
}

// The training's answer on the board: your move shaded with its values, the
// game's move ringed, KataGo's best in blue.
export function getTrainingLabels(
	question: { color: PlayerColor; gamePoint: Point | null },
	answer: TrainAnswer,
	// after the answer: moves tried, whether KataGo's best may show, hints
	extra: {
		tries?: Array<TrainTry>;
		solution?: boolean;
		candidates?: Array<Point>;
		// KataGo's list, when it is switched on (KataGo-Training)
		suggestions?: Array<KataGoMove>;
	} = {}
): Array<MoveLabel> {
	const { tries = [], solution = true, candidates = [], suggestions = [] } = extra;
	const same = (a: Point | null, b: Point | null) => !!a && !!b && a.x === b.x && a.y === b.y;
	const black = question.color === 'black';
	const value = (move: KataGoMove) => ({
		text: String(Math.round((black ? move.winRate : 1 - move.winRate) * 100)),
		sub: formatLead(black ? move.scoreLead : -move.scoreLead, locale())
	});
	const own = (label: MoveLabel): MoveLabel =>
		same(label, answer.guess) ? { ...label, own: question.color } : label;
	const rating = answer.rating;
	const out: Array<MoveLabel> = [];
	if (rating) {
		const { best, game, own: mine } = rating.moves;
		if (solution || same(rating.best, answer.guess)) {
			out.push({
				...rating.best,
				...value(best),
				tone: 'best',
				ring: same(rating.best, question.gamePoint)
			});
		}
		if (game && question.gamePoint && !same(rating.best, question.gamePoint)) {
			const behind = pointsBehind(best, game, question.color);
			out.push({ ...question.gamePoint, ...value(game), tone: moveTone(1, behind), ring: true });
		}
		if (!same(rating.point, rating.best) && !same(rating.point, question.gamePoint)) {
			out.push({ ...rating.point, ...value(mine), tone: moveTone(1, rating.behindBest) });
		}
		// The candidates hint: three points, no order and no values.
		if (!solution) {
			for (const point of candidates) {
				if (
					!out.some((label) => same(label, point)) &&
					!tries.some((item) => same(item.point, point))
				)
					out.push({ ...point, text: '?' });
			}
		}
	} else {
		if (question.gamePoint) out.push({ ...question.gamePoint, text: '•', ring: true });
		if (answer.guess && !same(answer.guess, question.gamePoint)) {
			out.push({ ...answer.guess, text: answer.ratingStatus === 'pending' ? '…' : '' });
		}
	}
	// The moves tried after the answer: see-through stones with their values.
	for (const item of tries) {
		if (out.some((label) => same(label, item.point))) continue;
		const tried = item.rating;
		out.push(
			tried
				? {
						...item.point,
						...value(tried.moves.own),
						tone: moveTone(tried.behindBest <= 0.05 ? 0 : 1, tried.behindBest),
						own: question.color
					}
				: { ...item.point, text: item.status === 'pending' ? '…' : '×', own: question.color }
		);
	}
	for (const move of suggestions) {
		if (move.pass || !rating || out.some((label) => same(label, move))) continue;
		const behind = pointsBehind(rating.moves.best, move, question.color);
		out.push({ x: move.x, y: move.y, ...value(move), tone: moveTone(1, behind) });
	}
	return out.map(own);
}

// Root-relative addresses of bundled files ("/tv/demo.sgf") live under
// the base path of the app (GitHub Pages: /GoTV).
export function resolveSgfUrl(url: string, base: string): string {
	if (!base || !url.startsWith('/') || url.startsWith('//') || url.startsWith(base + '/')) {
		return url;
	}
	return base + url;
}

// The board's width beside the side column, remembered in this browser.
const BOARD_WIDTH_KEY = 'gotv.replayBoardWidth';
export const BOARD_MIN_WIDTH = 320;

export function loadBoardWidth(): number | null {
	try {
		const width = Number(window.localStorage.getItem(BOARD_WIDTH_KEY));
		return Number.isFinite(width) && width >= BOARD_MIN_WIDTH ? width : null;
	} catch {
		return null;
	}
}

export function saveBoardWidth(width: number) {
	try {
		window.localStorage.setItem(BOARD_WIDTH_KEY, String(width));
	} catch {
		// not remembered without storage
	}
}

// A setting stored as one value: on when the stored value is `on`.
export function loadFlag(key: string, on: string): boolean {
	try {
		return localStorage.getItem(key) === on;
	} catch {
		return false;
	}
}

export function saveFlag(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		// not remembered without storage
	}
}
