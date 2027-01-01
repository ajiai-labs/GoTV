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
	// a deeper search found it better than KataGo's number 1
	beats: boolean;
};

const samePoint = (a: { x: number; y: number }, b: { x: number; y: number }) =>
	a.x === b.x && a.y === b.y;

// A deeper search found your move better than this best move of KataGo's.
const beatsBest = (entry: OwnMove, best: KataGoMove | undefined): boolean =>
	!!best && !!entry.checked?.beats && entry.checked.best === `${best.x},${best.y}`;

// KataGo's suggestions with its own numbers, your moves at their place. With
// a move of yours the list goes by the lead of the side to move: KataGo's own
// order does not (number 5 often leads by more than number 3), and a place in
// it would be wrong. Number 1 stays on top unless a deeper search found your
// move better. Not ranked (a picked region: the list covers only part of the
// board): your moves go to the end.
export function mergeOwnMoves(
	suggestions: Array<KataGoMove>,
	own: Array<OwnMove>,
	toMove: PlayerColor,
	ranked = true
): Array<MoveRow> {
	const lead = (move: KataGoMove) => (toMove === 'black' ? move.scoreLead : -move.scoreLead);
	const best = suggestions[0];
	const listed = suggestions.map((move, index) => ({
		x: move.x,
		y: move.y,
		move,
		number: index + 1,
		own: own.some((entry) => samePoint(entry, move)),
		rank: null,
		beats: false,
		group: index === 0 ? 1 : 2
	}));
	const others = own
		.filter((entry) => !suggestions.some((move) => samePoint(entry, move)))
		.map((entry) => ({
			x: entry.x,
			y: entry.y,
			move: entry.move,
			number: null,
			own: true,
			rank: null,
			beats: beatsBest(entry, best),
			group: beatsBest(entry, best) ? 0 : 2
		}));
	const isRated = <T extends { move: KataGoMove | null }>(
		row: T
	): row is T & { move: KataGoMove } => !!row.move;
	const placed = ranked ? [...listed, ...others.filter(isRated)] : listed;
	const sorted =
		ranked && own.length
			? placed.toSorted((a, b) => a.group - b.group || lead(b.move) - lead(a.move))
			: placed;
	const toRow = (row: MoveRow, rank: number | null): MoveRow => ({
		x: row.x,
		y: row.y,
		move: row.move,
		number: row.number,
		own: row.own,
		rank,
		beats: row.beats
	});
	return [
		...sorted.map((row, index) => toRow(row, ranked ? index + 1 : null)),
		...others.filter((row) => !ranked || !row.move).map((row) => toRow(row, null))
	];
}

// What a move is worth against KataGo's best: "1,2 Punkte hinter R16".
function verdictText(
	best: KataGoMove,
	move: KataGoMove,
	beats: boolean,
	size: number,
	toMove: PlayerColor
): string {
	const point = formatPoint(best.x, best.y, size);
	if (samePoint(best, move)) return t('replay.katago.ownBest');
	if (beats) return t('replay.katago.ownBeats', { best: point });
	return t('replay.katago.ownBehind', {
		points: formatPoints(pointsBehind(best, move, toMove)),
		best: point
	});
}

// The framed row of your move: "Eigener Zug · Platz 6 · 8,6 Punkte hinter J6 ·
// Gewinnchance −1 %" (user, 01.01.2027: what the move costs). Null: not yours.
export function ownRowText(
	row: MoveRow,
	best: KataGoMove | undefined,
	size: number,
	toMove: PlayerColor
): string | null {
	if (!row.own) return null;
	const name = t('replay.katago.ownMove');
	if (!row.move || !row.rank || !best) return name;
	const percent = (winRate: number) =>
		Math.round((toMove === 'black' ? winRate : 1 - winRate) * 100);
	// From the percentages as shown, so the three numbers agree.
	const drop = percent(best.winRate) - percent(row.move.winRate);
	return [
		name,
		t('replay.katago.ownRank', { rank: row.rank }),
		verdictText(best, row.move, row.beats, size, toMove),
		...(drop > 0 && !row.beats ? [t('replay.katago.ownWinDrop', { percent: drop })] : [])
	].join(' · ');
}

// "Eigener Zug K6 · Platz 3 · Schwarz 48 % · 1,2 Punkte hinter R16": your
// move seen from the position before it, for the side that played it. `all`:
// every move of yours there, so the place is the one in the list.
export function ownMoveText(
	own: OwnMove,
	size: number,
	toMove: PlayerColor,
	all: Array<OwnMove> = [own]
): string {
	const name = `${t('replay.katago.ownMove')} ${formatPoint(own.x, own.y, size)}`;
	const suggestions = own.suggestions ?? [];
	const row = mergeOwnMoves(suggestions, all, toMove).find((item) => samePoint(item, own));
	const move = row?.move ?? own.move;
	if (!move) return `${name} · ${t('replay.katago.ownRating')}`;
	const color = t(toMove === 'black' ? 'replay.black' : 'replay.white');
	const winRate = `${color} ${formatPercent(toMove === 'black' ? move.winRate : 1 - move.winRate)}`;
	const best = suggestions[0];
	if (!best || !row?.rank) return `${name} · ${winRate}`;
	const verdict = verdictText(best, move, beatsBest(own, best), size, toMove);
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
