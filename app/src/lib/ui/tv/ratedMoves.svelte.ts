// Moves KataGo rated on request at a position: the game's move when it was
// no suggestion, and points the viewer asked about (Zug bewerten). Keyed by
// the position (stones, side to move, rules, history), not the node: a
// deleted variation's node id comes back for another position (Codex
// review, 05.12.2026).
import { getKataGoEngine, positionKeyOf, type KataGoMove } from '#lib/model/KataGoEngine.ts';
import type { GameTree, Point } from '#lib/model/types.ts';

export class RatedMoves {
	byPosition: Record<string, Array<KataGoMove>> = $state.raw({});
	// The game's move asked for last (position and point).
	#gameMoveAsked: string | null = null;
	#net: number | undefined;

	at(key: string): Array<KataGoMove> | undefined {
		return this.byPosition[key];
	}

	// Another game: no ratings of the one before.
	clear() {
		this.byPosition = {};
	}

	// Ratings belong to the net that made them: a net change forgets them, a
	// late answer of the old net is thrown away (05.12.2026).
	noteNet(net: number) {
		if (this.#net !== undefined && net !== this.#net) {
			this.byPosition = {};
			this.#gameMoveAsked = null;
		}
		this.#net = net;
	}

	#add(key: string, move: KataGoMove, model: number) {
		if (getKataGoEngine().getModelEpoch() !== model) return;
		const list = (this.byPosition[key] ?? []).filter((m) => m.x !== move.x || m.y !== move.y);
		this.byPosition = { ...this.byPosition, [key]: [...list, move] };
	}

	// Rates exactly this point of the position.
	rate(game: GameTree, nodeId: number, point: Point) {
		const key = positionKeyOf(game, nodeId);
		const engine = getKataGoEngine();
		const model = engine.getModelEpoch();
		engine
			.evaluateMove(game, nodeId, point)
			.then((move) => {
				if (move) this.#add(key, move, model);
			})
			.catch(() => {
				// not rated (canceled, illegal point, worker gone): nothing to show,
				// for the game's move the panel says "not listed"
			});
	}

	// The game's move not among the suggestions: rate it, once per position.
	rateGameMove(game: GameTree, nodeId: number, played: Point, suggestions: Array<KataGoMove>) {
		if (suggestions.some((m) => m.x === played.x && m.y === played.y)) return;
		const ratedKey = positionKeyOf(game, nodeId);
		if (this.byPosition[ratedKey]?.some((m) => m.x === played.x && m.y === played.y)) return;
		// By position: another game at the same node id is another question.
		const key = `${ratedKey}:${played.x},${played.y}`;
		if (this.#gameMoveAsked === key) return;
		this.#gameMoveAsked = key;
		this.rate(game, nodeId, played);
	}
}
