// KataGo-Training (user, 12.12.2026): what KataGo found in the own games,
// one small entry per game - which are evaluated already, where the points
// go, how it develops. The games themselves stay with the local server
// (/kgs-sgf/ keeps finished ones on disk), the curves in savedEvaluations.
// Only in this browser (gotv.trainingGames), part of "Meine Daten".
import { gamePhase, localSgfUrl, recentOwnGames, type GamePhase } from './myGames.ts';
import type { GameMistake } from './KataGoEngine.ts';
import type { GameSummary, PlayerColor } from './types.ts';

const STORE_KEY = 'gotv.trainingGames';
// A few hundred bytes each.
const MAX_STORED = 300;
// "Aufgaben aus meinen Partien": the latest so many, never the whole archive
// (KGS's server for game records is not for crawling).
export const TRAINING_GAMES = 20;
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
	evaluatedAt: number;
	// own confirmed mistakes: move number and points
	mistakes: Array<{ move: number; points: number }>;
};

export type TrainingEntry = { summary: GameSummary; color: PlayerColor; url: string };

function isTrained(value: unknown): value is TrainedGame {
	const game = value as TrainedGame | null;
	return (
		!!game &&
		typeof game.url === 'string' &&
		typeof game.me === 'string' &&
		typeof game.timestamp === 'string' &&
		typeof game.opponent === 'string' &&
		(game.color === 'black' || game.color === 'white') &&
		typeof game.size === 'number' &&
		(game.net === null || typeof game.net === 'string') &&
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

// Each game once, the later evaluation counts; newest game first.
export function mergeTrainedGames(
	a: Array<TrainedGame>,
	b: Array<TrainedGame>
): Array<TrainedGame> {
	const byUrl = new Map<string, TrainedGame>();
	for (const game of [...a, ...b]) {
		const other = byUrl.get(game.url);
		if (!other || game.evaluatedAt >= other.evaluatedAt) byUrl.set(game.url, game);
	}
	return [...byUrl.values()]
		.sort((x, y) => y.timestamp.localeCompare(x.timestamp))
		.slice(0, MAX_STORED);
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

// The latest own finished games that are not evaluated yet, newest first.
export function openTrainingGames(
	games: Array<GameSummary>,
	me: string,
	trained: Array<TrainedGame>
): Array<TrainingEntry> {
	const done = new Set(trained.map((game) => game.url));
	return recentOwnGames(games, me, TRAINING_GAMES).flatMap(({ summary, color }) => {
		try {
			const url = localSgfUrl(summary);
			return done.has(url) ? [] : [{ summary, color, url }];
		} catch {
			return [];
		}
	});
}

export function trainedGame(
	entry: TrainingEntry,
	me: string,
	net: string | null,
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
		net,
		evaluatedAt: now,
		mistakes: mistakes.map(({ move, pointsLost }) => ({
			move,
			points: Number(pointsLost.toFixed(1))
		}))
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
	const same = games.filter((game) => game.net === games[0]?.net && game.size === 19);
	if (same.length < 2 * TREND_GAMES) return null;
	const typical = (list: Array<TrainedGame>) =>
		list.map(pointsLostIn).sort((a, b) => a - b)[Math.floor(list.length / 2)];
	return {
		recent: typical(same.slice(0, TREND_GAMES)),
		before: typical(same.slice(TREND_GAMES, 2 * TREND_GAMES))
	};
}
