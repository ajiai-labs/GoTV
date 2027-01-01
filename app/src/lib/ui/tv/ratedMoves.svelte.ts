// Moves KataGo rated on request at a position: the game's move when it was
// no suggestion, and points the viewer asked about (Zug bewerten). Keyed by
// the position (stones, side to move, rules, history), not the node: a
// deleted variation's node id comes back for another position (Codex
// review, 05.12.2026).
//
// Your own moves (set on the board or "Zug bewerten", 01.01.2027) are kept
// per position too and rated one after the other, each only once KataGo has
// answered for the shown position: its worker drops a background search as
// soon as a newer analysis is asked for.
import {
	DEFAULT_VISITS,
	getKataGoEngine,
	positionKeyOf,
	type KataGoMove
} from '#lib/model/KataGoEngine.ts';
import { pointsBehind } from '#lib/model/kataGoLabels.ts';
import { getColorToPlay } from '#lib/model/ReplayVariation.ts';
import type { GameTree, Point } from '#lib/model/types.ts';
import { errorMessage } from '#lib/util/error.ts';
import type { OwnMove } from './kataGoPanel.ts';

// Its own worker group: in one group the newer request replaces the older.
const OWN_GROUP = 'own-move';
// A move that looks better than KataGo's best is searched again this deep.
const CHECK_VISITS = DEFAULT_VISITS * 4;

type OwnEntry = OwnMove & {
	// the position it is a move in
	tree: GameTree;
	nodeId: number;
	// "Zug bewerten": also a rating for the comparison and the board
	asked: boolean;
};

const samePoint = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
const keyOfPoint = (point: Point) => `${point.x},${point.y}`;

// KataGo's rating of the move: its own, or as one of the suggestions.
const known = (entry: OwnEntry) =>
	entry.suggestions?.find((move) => samePoint(move, entry)) ?? entry.move;

// Better than KataGo's best and not yet searched again against it.
function needsCheck(entry: OwnEntry): boolean {
	const best = entry.suggestions?.[0];
	if (!best || best.pass || !entry.move) return false;
	if (entry.suggestions?.some((move) => samePoint(move, entry))) return false;
	if (entry.checked?.best === keyOfPoint(best)) return false;
	const toMove = getColorToPlay(entry.tree, entry.nodeId);
	return pointsBehind(entry.move, best, toMove) > 0;
}

const needsWork = (entry: OwnEntry) => !known(entry) || needsCheck(entry);

export class RatedMoves {
	byPosition: Record<string, Array<KataGoMove>> = $state.raw({});
	// The game's move asked for last (position and point).
	#gameMoveAsked: string | null = null;
	#net: number | undefined;
	#own: Record<string, Array<OwnEntry>> = $state.raw({});
	#running = false;
	// Answers of KataGo so far: one that came while a rating ran means a
	// canceled one can be asked again at once.
	#answers = 0;

	// A rating of an own move is still to do ("Weiterrechnen" waits for it).
	pending: boolean = $derived(Object.values(this.#own).some((list) => list.some(needsWork)));

	ownAt(key: string): Array<OwnMove> {
		return this.#own[key] ?? [];
	}

	at(key: string): Array<KataGoMove> | undefined {
		return this.byPosition[key];
	}

	// Another game: no ratings of the one before.
	clear() {
		this.byPosition = {};
		this.#own = {};
	}

	// Ratings belong to the net that made them: a net change forgets them, a
	// late answer of the old net is thrown away (05.12.2026).
	noteNet(net: number) {
		if (this.#net !== undefined && net !== this.#net) {
			this.byPosition = {};
			this.#own = {};
			this.#gameMoveAsked = null;
		}
		this.#net = net;
	}

	#add(key: string, move: KataGoMove, model: number) {
		if (getKataGoEngine().getModelEpoch() !== model) return;
		const list = (this.byPosition[key] ?? []).filter((m) => m.x !== move.x || m.y !== move.y);
		this.byPosition = { ...this.byPosition, [key]: [...list, move] };
	}

	// Your move in a position: set on the board, or asked for with "Zug
	// bewerten" (`asked`). `suggestions`: KataGo's answer there, if it has one.
	noteOwn(
		tree: GameTree,
		nodeId: number,
		point: Point,
		suggestions: Array<KataGoMove> | null,
		asked: boolean
	) {
		const key = positionKeyOf(tree, nodeId);
		const list = this.#own[key] ?? [];
		const before = list.find((entry) => samePoint(entry, point));
		const entry: OwnEntry = {
			...before,
			x: point.x,
			y: point.y,
			tree,
			nodeId,
			move: before?.move ?? null,
			suggestions: suggestions ?? before?.suggestions,
			asked: asked || !!before?.asked
		};
		this.#own = {
			...this.#own,
			[key]: before ? list.map((item) => (item === before ? entry : item)) : [...list, entry]
		};
		const move = known(entry);
		if (entry.asked && move) this.#add(key, move, getKataGoEngine().getModelEpoch());
	}

	// KataGo answered for a position: your moves there get their place, and
	// waiting ratings their turn.
	answered(tree: GameTree, nodeId: number, suggestions: Array<KataGoMove> | null) {
		const key = positionKeyOf(tree, nodeId);
		const list = this.#own[key];
		// null: a picked region's answer, no places from that.
		if (list && suggestions) {
			this.#own = { ...this.#own, [key]: list.map((entry) => ({ ...entry, suggestions })) };
		}
		this.#answers++;
		void this.flush();
	}

	// A deleted variation takes your moves in it along.
	forget(tree: GameTree, nodeId: number, point: Point) {
		const key = positionKeyOf(tree, nodeId);
		const without = <T extends Point>(map: Record<string, Array<T>>) => ({
			...map,
			[key]: (map[key] ?? []).filter((item) => !samePoint(item, point))
		});
		this.#own = without(this.#own);
		this.byPosition = without(this.byPosition);
	}

	#update(key: string, entry: OwnEntry, change: Partial<OwnEntry> | null) {
		const list = this.#own[key] ?? [];
		this.#own = {
			...this.#own,
			[key]: list.flatMap((item) => {
				if (!samePoint(item, entry)) return [item];
				return change ? [{ ...item, ...change }] : [];
			})
		};
	}

	// Rates the waiting own moves, one at a time.
	async flush() {
		if (this.#running) return;
		this.#running = true;
		try {
			for (;;) {
				const next = Object.entries(this.#own)
					.flatMap(([key, list]) => list.map((entry) => ({ key, entry })))
					.find(({ entry }) => needsWork(entry));
				if (!next) return;
				const answers = this.#answers;
				const done = await this.#work(next.key, next.entry);
				if (!done && answers === this.#answers) return;
			}
		} finally {
			this.#running = false;
		}
	}

	// false: canceled by a newer analysis - it stays for after the next answer.
	async #work(key: string, entry: OwnEntry): Promise<boolean> {
		const engine = getKataGoEngine();
		const model = engine.getModelEpoch();
		const ask = (point: Point, visits: number) =>
			engine.evaluateMove(entry.tree, entry.nodeId, point, visits, OWN_GROUP);
		const best = entry.suggestions?.[0];
		const checking = !!known(entry) && !!best;
		// A check that fails still counts as done, or it is asked for ever.
		const unproven = checking ? { checked: { best: keyOfPoint(best), beats: false } } : null;
		try {
			if (checking) {
				const own = await ask(entry, CHECK_VISITS);
				const other = await ask(best, CHECK_VISITS);
				if (engine.getModelEpoch() !== model) return true;
				const toMove = getColorToPlay(entry.tree, entry.nodeId);
				this.#update(
					key,
					entry,
					own && other
						? {
								move: own,
								checked: {
									best: keyOfPoint(best),
									beats: pointsBehind(own, other, toMove) > 0
								}
							}
						: unproven
				);
			} else {
				const move = await ask({ x: entry.x, y: entry.y }, DEFAULT_VISITS);
				if (engine.getModelEpoch() !== model) return true;
				// Forgotten or another game meanwhile: nothing left to fill.
				const current = this.#own[key]?.find((item) => samePoint(item, entry));
				if (!current) return true;
				this.#update(key, entry, move ? { move } : null);
				if (move && current.asked) this.#add(key, move, model);
			}
		} catch (error) {
			if (errorMessage(error) === 'canceled') return false;
			this.#update(key, entry, unproven);
		}
		return true;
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
