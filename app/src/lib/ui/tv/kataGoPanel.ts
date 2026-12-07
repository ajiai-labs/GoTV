// Types and pure helpers of the KataGo box (KataGoPanel.svelte and its
// parts): the whole-game report, the mistake drill, the texts comparing
// moves, the remembered split between the list and the tree.
import {
	compareGameMove,
	formatPoint,
	MAX_PV_MOVES,
	type GameMistake,
	type KataGoAnalysis,
	type KataGoMove,
	type PositionEval
} from '#lib/model/KataGoEngine.ts';
import { getMainLine } from '#lib/model/ReplayVariation.ts';
import { pointsBehind } from '#lib/model/kataGoLabels.ts';
import { nodeMove, type DrillResult } from '#lib/model/mistakeDrill.ts';
import type { GameTree, PlayerColor } from '#lib/model/types.ts';
import { t } from '#lib/i18n/index.svelte.ts';
import { formatPercent, formatPoints } from './kataGoText.ts';

export type GameStatus = 'idle' | 'running' | 'ready' | 'error';
export type GameState = {
	status: GameStatus;
	// running: "curve" (network) or "check" (search on the candidates)
	step: 'curve' | 'check';
	done: number;
	total: number;
	evals: Array<PositionEval>;
	mistakes: Array<GameMistake>;
	// every mistake the search confirmed (the list shows the first few)
	confirmed: Array<GameMistake>;
	// how many suspicious moves the search checked (up to VERIFY_CANDIDATES)
	checked: number;
	error: string | null;
	// Kept from an earlier visit (savedEvaluations.ts): when and with which
	// net (null: the small one).
	saved?: { at: number; net: string | null } | null;
};

export const NO_GAME: GameState = {
	status: 'idle',
	step: 'curve',
	done: 0,
	total: 0,
	evals: [],
	mistakes: [],
	confirmed: [],
	checked: 0,
	error: null
};

// Fehler-Drill (model/mistakeDrill.ts): the decisive mistakes as
// exercises - the position before one without KataGo's suggestions, a
// move placed on the board, then KataGo's verdict.
export type Drill = {
	// the exercises: all decisive mistakes, or the Lernmomente
	list: Array<GameMistake>;
	moments: boolean;
	// Lernmomente: which line the board shows after the answer
	view: 'game' | 'katago' | null;
	index: number;
	phase: 'guess' | 'checking' | 'done';
	before: KataGoAnalysis | null;
	after: KataGoAnalysis | null;
	moveNode: number | null;
	result: DrillResult | null;
};

export type ComparisonLines = {
	game: Array<{ x: number; y: number }>;
	kataGo: Array<{ x: number; y: number }>;
	gameText: string;
	kataGoText: string;
};

export function getBoardSize(game: GameTree, id: number): number {
	return game.computedState[id]?.board.length ?? 19;
}

// The game's moves after a position, as far as KataGo's lines go.
export function gameLinePoints(tree: GameTree, before: number): Array<{ x: number; y: number }> {
	const main = getMainLine(tree);
	const points = [];
	for (const id of main.slice(main.indexOf(before) + 1).slice(0, MAX_PV_MOVES)) {
		const move = nodeMove(tree, id);
		if (!move) break;
		points.push({ x: move.x, y: move.y });
	}
	return points;
}

// "Die Partie spielte X: laut KataGo N Punkte schlechter als Y" - against
// the best move named, for the side to move (not KataGo's pointsLost, which
// measures against the position's value). The game's move rated on its own
// (`rated`) when KataGo did not suggest it.
export function getCompareText(
	analysis: KataGoAnalysis,
	gameMove: { x: number; y: number },
	rated: Array<KataGoMove>,
	size: number,
	toMove: PlayerColor
): string {
	const comparison = compareGameMove(analysis, gameMove);
	const played = formatPoint(gameMove.x, gameMove.y, size);
	if (!comparison) return t('replay.katago.compareSame', { played });
	const best = formatPoint(comparison.best.x, comparison.best.y, size);
	const playedMove =
		comparison.played ??
		rated.find((move) => move.x === gameMove.x && move.y === gameMove.y) ??
		null;
	if (playedMove) {
		return t('replay.katago.compareWorse', {
			played,
			points: formatPoints(pointsBehind(comparison.best, playedMove, toMove)),
			best
		});
	}
	return t('replay.katago.compareNotListed', {
		played,
		count: analysis.moves.length,
		best
	});
}

// Moves the viewer rated by clicking (not the game's move, which the
// comparison names), with how far they are behind the best one.
export function getRatedTexts(
	best: KataGoMove,
	rated: Array<KataGoMove>,
	gameMove: { x: number; y: number } | null | undefined,
	size: number,
	toMove: PlayerColor
): Array<{ move: KataGoMove; text: string }> {
	const color = t(toMove === 'black' ? 'replay.black' : 'replay.white');
	const rate = (winRate: number) => (toMove === 'black' ? winRate : 1 - winRate);
	return rated
		.filter((move) => !gameMove || move.x !== gameMove.x || move.y !== gameMove.y)
		.map((move) => ({
			move,
			text: t('replay.katago.rated', {
				point: formatPoint(move.x, move.y, size),
				color,
				winRate: formatPercent(rate(move.winRate)),
				points: formatPoints(pointsBehind(best, move, toMove)),
				best: formatPoint(best.x, best.y, size)
			})
		}));
}

// Share of the box for the list next to the tree (user, 06.12.2026: drag
// the line between them), remembered in this browser.
const SPLIT_KEY = 'gotv.katagoSplit';
export const LIST_SHARE_MIN = 0.3;
export const LIST_SHARE_MAX = 0.75;
export const LIST_SHARE_STEP = 0.05;

export function clampShare(value: number): number {
	return Math.round(Math.max(LIST_SHARE_MIN, Math.min(LIST_SHARE_MAX, value)) * 1000) / 1000;
}

export function loadShare(): number {
	try {
		const saved = Number(localStorage.getItem(SPLIT_KEY));
		return saved ? clampShare(saved) : 0.5;
	} catch {
		return 0.5;
	}
}

export function saveShare(share: number) {
	try {
		localStorage.setItem(SPLIT_KEY, String(share));
	} catch {
		// not remembered without storage
	}
}
