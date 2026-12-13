// KataGo-Training (user, 12.12.2026): what KataGo found in the own games,
// one small entry per game - which are evaluated already, where the points
// go, how it develops. The games themselves stay with the local server
// (/kgs-sgf/ keeps finished ones on disk), the curves in savedEvaluations.
// Only in this browser (gotv.trainingGames), part of "Meine Daten".
import { STRONG_NET } from './kataGoNet.ts';
import { gamePhase, localSgfUrl, recentOwnGames, type GamePhase } from './myGames.ts';
import type { GameMistake } from './KataGoEngine.ts';
import type { GameSummary, PlayerColor } from './types.ts';

const STORE_KEY = 'gotv.trainingGames';
// A few hundred bytes each.
const MAX_STORED = 300;
// "Aufgaben aus meinen Partien": the latest so many, never the whole archive
// (KGS's server for game records is not for crawling).
export const TRAINING_GAMES = 20;
export const TRAINING_COUNTS = [5, 10, TRAINING_GAMES];
// Games on each side of "zuletzt" / "davor".
export const TREND_GAMES = 5;

export type TrainedGame = {
	// the record's address, as in the list of own games
	url: string;
	// the account that played it (lower case)
	me: string;
	timestamp: string;
	opponent: string;
	color: PlayerColor;
	size: number;
	// the net's file name; null: the small one that comes with GoTV
	net: string | null;
	// which net it was, by content (two files can have the same name); missing
	// in entries of 12.12.2026
	netId?: string | null;
	evaluatedAt: number;
	// own confirmed mistakes: move number and points
	mistakes: Array<{ move: number; points: number }>;
	// From an SGF file (13.12.2026): its players; study material (not your
	// game, or both colours) never counts in your statistics.
	// `file`: its name; `fingerprint`: the game without line breaks
	// (trainingImport normalizedSgf), to know it again in another export.
	imported?: { black: string; white: string; file?: string; fingerprint?: string };
	material?: boolean;
};

export type TrainingEntry = { summary: GameSummary; color: PlayerColor; url: string };
// What the button, the progress line and the number in the menu go by.
export type TrainingState = 'new' | 'done' | 'otherNet';
export type Net = { name: string | null; id: string | null };

function isTrained(value: unknown): value is TrainedGame {
	const game = value as TrainedGame | null;
	return (
		!!game &&
		typeof game.url === 'string' &&
		typeof game.me === 'string' &&
		typeof game.timestamp === 'string' &&
		typeof game.opponent === 'string' &&
		(game.color === 'black' ||
			game.color === 'white' ||
			(game.material === true && (game.color as string) === 'both')) &&
		typeof game.size === 'number' &&
		(game.net === null || typeof game.net === 'string') &&
		(game.netId === undefined || game.netId === null || typeof game.netId === 'string') &&
		typeof game.evaluatedAt === 'number' &&
		Array.isArray(game.mistakes) &&
		game.mistakes.every(
			(mistake) => typeof mistake?.move === 'number' && typeof mistake.points === 'number'
		)
	);
}

export function readTrainedGames(value: unknown): Array<TrainedGame> {
	return Array.isArray(value) ? value.filter(isTrained) : [];
}

export function loadTrainedGames(): Array<TrainedGame> {
	try {
		return readTrainedGames(JSON.parse(localStorage.getItem(STORE_KEY) || '[]'));
	} catch {
		return [];
	}
}

function sameNet(game: TrainedGame, net: Net): boolean {
	return game.netId === undefined ? game.net === net.name : game.netId === net.id;
}

// Each game once per account - on a computer two players share, both can
// evaluate the game they played against each other, each the own side. The
// later evaluation counts; newest game first.
export function mergeTrainedGames(
	a: Array<TrainedGame>,
	b: Array<TrainedGame>
): Array<TrainedGame> {
	const byGame = new Map<string, TrainedGame>();
	for (const game of [...a, ...b]) {
		const key = game.me + ' ' + game.url;
		const other = byGame.get(key);
		if (!other || game.evaluatedAt >= other.evaluatedAt) byGame.set(key, game);
	}
	return [...byGame.values()]
		.sort((x, y) => y.timestamp.localeCompare(x.timestamp))
		.slice(0, MAX_STORED);
}

// An imported game removed on request.
export function forgetTrainedGame(url: string, me: string): Array<TrainedGame> {
	const list = loadTrainedGames().filter((game) => game.url !== url || game.me !== me);
	try {
		localStorage.setItem(STORE_KEY, JSON.stringify(list));
	} catch {
		// removing never needs more room; without storage nothing was kept
	}
	return list;
}

export function saveTrainedGame(game: TrainedGame): Array<TrainedGame> {
	const list = mergeTrainedGames(loadTrainedGames(), [game]);
	try {
		localStorage.setItem(STORE_KEY, JSON.stringify(list));
	} catch {
		// not kept without storage
	}
	return list;
}

// The latest own finished games (at most `count`), newest first, each with
// its state: not evaluated, evaluated with the net chosen now, or with
// another one.
export function trainingEntries(
	games: Array<GameSummary>,
	me: string,
	trained: Array<TrainedGame>,
	net: Net,
	count: number = TRAINING_GAMES
): Array<TrainingEntry & { state: TrainingState }> {
	const name = me.toLowerCase();
	const done = new Map(trained.filter((game) => game.me === name).map((game) => [game.url, game]));
	return recentOwnGames(games, me, count).flatMap(({ summary, color }) => {
		try {
			const url = localSgfUrl(summary);
			const game = done.get(url);
			const state = !game ? 'new' : sameNet(game, net) ? 'done' : 'otherNet';
			return [{ summary, color, url, state }];
		} catch {
			return [];
		}
	});
}

// One own finished game by its record's address, also an older one; null for
// a game that is not yours or not finished.
export function trainingEntryOf(
	games: Array<GameSummary>,
	me: string,
	trained: Array<TrainedGame>,
	net: Net,
	url: string
) {
	return (
		trainingEntries(games, me, trained, net, Infinity).find((entry) => entry.url === url) ?? null
	);
}

// How long a game takes with this net on this computer, waiting for its record
// included: measured per move in the last run, only here (not in "Meine Daten" - another computer differs).
const PACE_KEY = 'gotv.trainingPace';
const TYPICAL_MOVES = 200;
// Before its first game: the strong net against the small one (measured
// 13.12.2026 on an RX 7600, four games: 10.6 s against 1.9 s each).
const STRONG_SLOWER = 6;

function loadPaces(): Record<string, number> {
	try {
		const value: unknown = JSON.parse(localStorage.getItem(PACE_KEY) || '{}');
		return value && typeof value === 'object' ? (value as Record<string, number>) : {};
	} catch {
		return {};
	}
}

export function savePace(net: Net, ms: number, moves: number) {
	if (moves < 1) return;
	try {
		const paces = { ...loadPaces(), [net.id ?? 'small']: Math.max(1, Math.round(ms / moves)) };
		localStorage.setItem(PACE_KEY, JSON.stringify(paces));
	} catch {
		// no estimate without storage
	}
}

// Seconds for so many games (also parts of one); null before the first measurement.
export function estimateSeconds(net: Net, games: number): number | null {
	const paces = loadPaces();
	const pace =
		paces[net.id ?? 'small'] ??
		(net.id === STRONG_NET.id ? paces.small * STRONG_SLOWER : undefined);
	if (typeof pace !== 'number' || !(pace > 0)) return null;
	return (pace * TYPICAL_MOVES * games) / 1000;
}

export function trainedGame(
	entry: TrainingEntry,
	me: string,
	net: Net,
	mistakes: Array<GameMistake>,
	now: number
): TrainedGame {
	const { summary, color, url } = entry;
	return {
		url,
		me: me.toLowerCase(),
		timestamp: summary.timestamp,
		opponent: summary.players[color === 'black' ? 'white' : 'black']?.name ?? '?',
		color,
		size: summary.rules?.size ?? 19,
		net: net.name,
		netId: net.id,
		evaluatedAt: now,
		mistakes: mistakes.map(({ move, pointsLost }) => ({
			move,
			points: Number(pointsLost.toFixed(1))
		}))
	};
}

// An imported file, evaluated: kept like an own game, as study material
// unless it is yours.
export function importedGame(
	file: {
		key: string;
		black: string;
		white: string;
		date: string;
		size: number;
		name?: string;
		fingerprint?: string;
	},
	choice: { mine: boolean; side: 'black' | 'white' | 'both' },
	me: string,
	net: Net,
	mistakes: Array<GameMistake>,
	now: number
): TrainedGame {
	const material = !choice.mine || choice.side === 'both';
	return {
		url: file.key,
		me: me.toLowerCase(),
		timestamp: file.date || new Date(now).toISOString().slice(0, 10),
		opponent: choice.side === 'black' ? file.white : choice.side === 'white' ? file.black : '',
		color: choice.side as PlayerColor,
		size: file.size,
		net: net.name,
		netId: net.id,
		evaluatedAt: now,
		mistakes: mistakes.map(({ move, pointsLost }) => ({
			move,
			points: Number(pointsLost.toFixed(1))
		})),
		imported: {
			black: file.black,
			white: file.white,
			...(file.name ? { file: file.name } : {}),
			...(file.fingerprint ? { fingerprint: file.fingerprint } : {})
		},
		...(material ? { material: true } : {})
	};
}

export function pointsLostIn(game: TrainedGame): number {
	return game.mistakes.reduce((sum, mistake) => sum + mistake.points, 0);
}

export type PhaseLoss = { phase: GamePhase; mistakes: number; points: number };

export function lossByPhase(games: Array<TrainedGame>): Array<PhaseLoss> {
	const phases: Array<PhaseLoss> = (['opening', 'middle', 'endgame'] as const).map((phase) => ({
		phase,
		mistakes: 0,
		points: 0
	}));
	for (const game of games) {
		for (const mistake of game.mistakes) {
			const loss = phases.find(({ phase }) => phase === gamePhase(mistake.move, game.size))!;
			loss.mistakes++;
			loss.points += mistake.points;
		}
	}
	return phases;
}

// Points lost in a typical game (the middle one of five - a single lost fight
// would decide the average), the latest five against the five before. Only games
// evaluated with the same net (another one finds other mistakes) and on 19×19
// boards (a small board has fewer points to lose); null with too few.
export function lossTrend(games: Array<TrainedGame>): { recent: number; before: number } | null {
	const newest = games[0];
	if (!newest) return null;
	const net = { name: newest.net, id: newest.netId ?? null };
	const same = games.filter(
		(game) =>
			(newest.netId === undefined ? game.net === net.name : sameNet(game, net)) && game.size === 19
	);
	if (same.length < 2 * TREND_GAMES) return null;
	const typical = (list: Array<TrainedGame>) =>
		list.map(pointsLostIn).sort((a, b) => a - b)[Math.floor(list.length / 2)];
	return {
		recent: typical(same.slice(0, TREND_GAMES)),
		before: typical(same.slice(TREND_GAMES, 2 * TREND_GAMES))
	};
}
