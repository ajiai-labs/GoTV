// The games to choose from beside the small board of KataGo-Training (user,
// 28.12.2026: click a game, its positions come on the board, and see what you
// tried already): every game with exercises, and your latest evaluated ones.
import {
	momentStatus,
	phaseOfMoment,
	type KeptMoment,
	type MistakeKind,
	type MomentStatus
} from './learningMoments.ts';
import { lossByPhase, pointsLostIn, TRAINING_GAMES, type TrainedGame } from './trainingGames.ts';
import type { GamePhase } from './myGames.ts';

export type ExerciseGame = {
	// as in the exercises (KeptMoment.game)
	key: string;
	// the game's address, where it has one
	url: string | null;
	// your evaluated game, for its date, opponent and points; null: `title`
	own: TrainedGame | null;
	title: string;
	imported: boolean;
	// what to list, in the order of the game
	moments: Array<KeptMoment>;
	// how far you are, whatever the learning state chosen
	known: number;
	total: number;
	// lost in the chosen part of the game; null: not your game
	points: number | null;
};

export type ExerciseFilter = {
	phase: GamePhase | null;
	status: MomentStatus | null;
	source: 'own' | 'material' | null;
	kind?: MistakeKind | null;
};

// A game's address, or the key of an imported file (trainingRun.svelte.ts).
const keyOf = (game: TrainedGame) => (game.url.startsWith('/') ? `url:${game.url}` : game.url);

export function exerciseGames(
	moments: Array<KeptMoment>,
	trained: Array<TrainedGame>,
	// your own account's games, newest first
	own: Array<TrainedGame>,
	{ phase, status, source, kind }: ExerciseFilter
): Array<ExerciseGame> {
	const byKey = new Map(trained.map((game) => [keyOf(game), game]));
	const ownKeys = new Map(own.map((game) => [keyOf(game), game]));
	const groups = new Map<string, Array<KeptMoment>>();
	// The latest of your games, also without an exercise.
	for (const game of own.slice(0, TRAINING_GAMES)) groups.set(keyOf(game), []);
	for (const moment of moments) {
		if (phase && phaseOfMoment(moment) !== phase) continue;
		if (source && !!moment.material !== (source === 'material')) continue;
		if (kind && moment.kind !== kind) continue;
		groups.set(moment.game, [...(groups.get(moment.game) ?? []), moment]);
	}
	return [...groups]
		.map(([key, all]) => {
			const game = ownKeys.get(key) ?? null;
			const any = game ?? byKey.get(key);
			const time = any ? Date.parse(any.timestamp) : NaN;
			const inPhase = game && phase ? lossByPhase([game]).find((l) => l.phase === phase) : null;
			return {
				at: Number.isNaN(time) ? Math.max(0, ...all.map((moment) => moment.savedAt)) : time,
				key,
				url: all[0]?.url ?? (key.startsWith('url:') ? key.slice(4) : null),
				own: game,
				title: all[0]?.title ?? '',
				imported: !!any?.imported,
				moments: all
					.filter((moment) => !status || momentStatus(moment) === status)
					.sort((a, b) => a.move - b.move),
				known: all.filter((moment) => momentStatus(moment) === 'known').length,
				total: all.length,
				points: game ? (inPhase?.points ?? (phase ? 0 : pointsLostIn(game))) : null
			};
		})
		.filter(
			(game) =>
				game.moments.length > 0 || (!status && !source && !kind && (!phase || !!game.points))
		)
		.sort((a, b) => b.at - a.at)
		.map(({ at: _at, ...game }) => game);
}
