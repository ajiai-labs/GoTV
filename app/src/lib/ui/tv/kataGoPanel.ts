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

// Your own move at a position (set on the board, or "Zug bewerten").
export type OwnMove = {
	x: number;
	y: number;
	// KataGo's rating of exactly this move; null: not rated (yet), or it is
	// one of the suggestions.
	move: KataGoMove | null;
	// KataGo's suggestions for the position, once known.
	suggestions?: Array<KataGoMove>;
	// The deeper search against the best move named ("x,y"): above number 1
	// only when it agrees.
	checked?: { best: string; beats: boolean };
};

export type MoveRow = {
	x: number;
	y: number;
	// null: still being rated
	move: KataGoMove | null;
	// KataGo's number 1-5, null for a move it did not suggest
	number: number | null;
	own: boolean;
	// place in this list, null: not placed
	rank: number | null;
};

const samePoint = (a: { x: number; y: number }, b: { x: number; y: number }) =>
	a.x === b.x && a.y === b.y;

// KataGo's suggestions in its own order and numbers, with your moves at
// their place by the lead of the side to move. Not ranked (a picked region:
// the list covers only part of the board): your moves go to the end.
export function mergeOwnMoves(
	suggestions: Array<KataGoMove>,
	own: Array<OwnMove>,
	toMove: PlayerColor,
	ranked = true
): Array<MoveRow> {
	const lead = (move: KataGoMove) => (toMove === 'black' ? move.scoreLead : -move.scoreLead);
	const rows: Array<MoveRow> = suggestions.map((move, index) => ({
		x: move.x,
		y: move.y,
		move,
		number: index + 1,
		own: own.some((entry) => samePoint(entry, move)),
		rank: null
	}));
	const others = own.filter((entry) => !suggestions.some((move) => samePoint(entry, move)));
	const row = (entry: OwnMove): MoveRow => ({
		x: entry.x,
		y: entry.y,
		move: entry.move,
		number: null,
		own: true,
		rank: null
	});
	const best = suggestions[0];
	for (const entry of others) {
		const move = entry.move;
		if (!move || !ranked) continue;
		const proven = !!best && !!entry.checked?.beats && entry.checked.best === `${best.x},${best.y}`;
		let at = rows.findIndex((other) => lead(other.move as KataGoMove) < lead(move));
		if (at < 0) at = rows.length;
		rows.splice(proven ? 0 : Math.max(at, 1), 0, row(entry));
	}
	if (ranked) rows.forEach((item, index) => (item.rank = index + 1));
	for (const entry of others) {
		if (!entry.move || !ranked) rows.push(row(entry));
	}
	return rows;
}

// "Eigener Zug K6 · Platz 3 · Schwarz 48 % · 1,2 Punkte hinter R16": your
// move seen from the position before it, for the side that played it.
export function ownMoveText(own: OwnMove, size: number, toMove: PlayerColor): string {
	const name = `${t('replay.katago.ownMove')} ${formatPoint(own.x, own.y, size)}`;
	const suggestions = own.suggestions ?? [];
	const row = mergeOwnMoves(suggestions, [own], toMove).find((item) => item.own);
	const move = row?.move ?? own.move;
	if (!move) return `${name} · ${t('replay.katago.ownRating')}`;
	const color = t(toMove === 'black' ? 'replay.black' : 'replay.white');
	const winRate = `${color} ${formatPercent(toMove === 'black' ? move.winRate : 1 - move.winRate)}`;
	const best = suggestions[0];
	if (!best || !row?.rank) return `${name} · ${winRate}`;
	const bestPoint = formatPoint(best.x, best.y, size);
	const verdict = samePoint(best, own)
		? t('replay.katago.ownBest')
		: row.rank === 1
			? t('replay.katago.ownBeats', { best: bestPoint })
			: t('replay.katago.ownBehind', {
					points: formatPoints(pointsBehind(best, move, toMove)),
					best: bestPoint
				});
	return [name, t('replay.katago.ownRank', { rank: row.rank }), winRate, verdict].join(' · ');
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
