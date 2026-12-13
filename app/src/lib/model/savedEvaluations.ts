// "Letzte Auswertung öffnen" (Codex idea, 07.12.2026): a whole-game
// evaluation (curve, confirmed mistakes) is kept per game, with its date and
// net, so opening the game again shows it at once - "Neu auswerten" for
// another net or a deeper search. Stored by move numbers: node ids of a
// game read again can differ. Only in this browser (gotv.gameEvaluations).
import type { GameMistake, PositionEval } from './KataGoEngine.ts';
import { getMainLine, getNodeMove } from './ReplayVariation.ts';
import type { GameTree, PlayerColor } from './types.ts';

const STORE_KEY = 'gotv.gameEvaluations';
// About 11 KB a game (rounded values): half a megabyte of the browser's five.
const MAX_GAMES = 50;
// Told to this window after a save (other windows get the storage event).
export const EVALUATIONS_CHANGED = 'gotv:evaluations';

export type SavedEvaluation = {
	// the replay's progress key of the game
	game: string;
	// the moves of the game's line, so another game under the same key
	// (or a changed file) is not taken for this one
	line: string;
	savedAt: number;
	// the net's file name; null: the small bundled net
	net: string | null;
	evals: Array<{ move: number; winRate: number; scoreLead: number }>;
	confirmed: Array<{
		move: number;
		color: PlayerColor;
		pointsLost: number;
		winRateLost: number;
	}>;
	checked: number;
};

// The game's line as text ("dd.pp.-" ; "-" a pass).
export function lineOf(tree: GameTree): string {
	return getMainLine(tree)
		.slice(1)
		.map((nodeId) => {
			const point = getNodeMove(tree, nodeId);
			return point ? `${point.x},${point.y}` : '-';
		})
		.join('.');
}

function isSaved(value: unknown): value is SavedEvaluation {
	const saved = value as SavedEvaluation | null;
	return (
		!!saved &&
		typeof saved.game === 'string' &&
		typeof saved.line === 'string' &&
		typeof saved.savedAt === 'number' &&
		(saved.net === null || typeof saved.net === 'string') &&
		Array.isArray(saved.evals) &&
		saved.evals.every((item) => typeof item?.move === 'number') &&
		Array.isArray(saved.confirmed) &&
		saved.confirmed.every(
			(item) => typeof item?.move === 'number' && (item.color === 'black' || item.color === 'white')
		) &&
		typeof saved.checked === 'number'
	);
}

export function readEvaluations(value: unknown): Array<SavedEvaluation> {
	const list = Array.isArray(value) ? value.filter(isSaved) : [];
	// One per game, the first (latest) one.
	const games = new Set<string>();
	return list.filter((saved) => !games.has(saved.game) && games.add(saved.game));
}

// A backup into what is here: of the same game the later evaluation; games only
// in the file fill the free places, nothing own is pushed out.
export function mergeEvaluations(
	own: Array<SavedEvaluation>,
	incoming: Array<SavedEvaluation>
): Array<SavedEvaluation> {
	const theirs = new Map(incoming.map((saved) => [saved.game, saved]));
	const here = new Set(own.map((saved) => saved.game));
	return [
		...own.map((saved) => {
			const other = theirs.get(saved.game);
			return other && other.savedAt > saved.savedAt ? other : saved;
		}),
		...incoming
			.filter((saved) => !here.has(saved.game))
			.slice(0, Math.max(0, MAX_GAMES - own.length))
	].sort((a, b) => b.savedAt - a.savedAt);
}

// The same game under another key (moveGameData.ts).
export function forgetEvaluation(game: string) {
	const list = loadAll();
	if (list.some((saved) => saved.game === game)) store(list.filter((saved) => saved.game !== game));
}

export function renameEvaluation(from: string, to: string) {
	const list = loadAll();
	const old = list.find((saved) => saved.game === from);
	if (!old) return;
	const own = list.find((saved) => saved.game === to);
	// Another record of the moves: each belongs to its own, both stay.
	if (own && own.line !== old.line) return;
	const later = own && own.savedAt >= old.savedAt ? own : { ...old, game: to };
	store(
		[...list.filter((saved) => saved !== old && saved !== own), later].sort(
			(a, b) => b.savedAt - a.savedAt
		)
	);
}

// False: not kept (no storage, or it is full).
function store(list: Array<SavedEvaluation>): boolean {
	try {
		localStorage.setItem(STORE_KEY, JSON.stringify(list));
	} catch {
		return false;
	}
	globalThis.window?.dispatchEvent(new Event(EVALUATIONS_CHANGED));
	return true;
}

function loadAll(): Array<SavedEvaluation> {
	try {
		return readEvaluations(JSON.parse(localStorage.getItem(STORE_KEY) || '[]'));
	} catch {
		return [];
	}
}

function round(value: number, digits: number): number {
	return Number(value.toFixed(digits));
}

// Which games are evaluated, with the confirmed mistakes of each side - for
// the list of the own games (12.12.2026).
export function evaluatedGames(): Map<string, Record<PlayerColor, number>> {
	return new Map(
		loadAll().map((saved) => [
			saved.game,
			{
				black: saved.confirmed.filter(({ color }) => color === 'black').length,
				white: saved.confirmed.filter(({ color }) => color === 'white').length
			}
		])
	);
}

export function saveEvaluation(
	game: string,
	tree: GameTree,
	net: string | null,
	result: { evals: Array<PositionEval>; confirmed: Array<GameMistake>; checked: number },
	now: number = Date.now()
): boolean {
	const entry: SavedEvaluation = {
		game,
		line: lineOf(tree),
		savedAt: now,
		net,
		evals: result.evals.map(({ move, winRate, scoreLead }) => ({
			move,
			winRate: round(winRate, 4),
			scoreLead: round(scoreLead, 2)
		})),
		confirmed: result.confirmed.map(({ move, color, pointsLost, winRateLost }) => ({
			move,
			color,
			pointsLost,
			winRateLost
		})),
		checked: result.checked
	};
	const list = [entry, ...loadAll().filter((saved) => saved.game !== game)].slice(0, MAX_GAMES);
	return store(list);
}

// The kept evaluation of this game, with the node ids of this tree; null
// when there is none or the game's line is not the same any more.
export function loadEvaluation(
	game: string,
	tree: GameTree
): {
	savedAt: number;
	net: string | null;
	evals: Array<PositionEval>;
	confirmed: Array<GameMistake>;
	checked: number;
} | null {
	const saved = loadAll().find((entry) => entry.game === game);
	if (!saved || saved.line !== lineOf(tree)) return null;
	const main = getMainLine(tree);
	const evals: Array<PositionEval> = [];
	for (const item of saved.evals) {
		const nodeId = main[item.move];
		if (typeof nodeId !== 'number') return null;
		evals.push({ nodeId, move: item.move, winRate: item.winRate, scoreLead: item.scoreLead });
	}
	const confirmed: Array<GameMistake> = [];
	for (const item of saved.confirmed) {
		const nodeId = main[item.move];
		const beforeNodeId = main[item.move - 1];
		if (typeof nodeId !== 'number' || typeof beforeNodeId !== 'number') return null;
		confirmed.push({ ...item, nodeId, beforeNodeId });
	}
	return { savedAt: saved.savedAt, net: saved.net, evals, confirmed, checked: saved.checked };
}
