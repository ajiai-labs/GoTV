// "Genauer rechnen" (01.01.2027): KataGo's suggestions have a handful of
// visits each, your own move a hundred - their places are rough. Here every
// move of an exercise is searched on its own, all equally deep.
import { DEFAULT_VISITS, type KataGoMove } from '#lib/model/KataGoEngine.ts';
import type { Point } from '#lib/model/types.ts';

export const DEEP_VISITS = DEFAULT_VISITS * 4;

export type DeepState = { status: 'running' | 'done' | 'failed'; done: number; total: number };

export const pointKey = (point: Point) => `${point.x},${point.y}`;

// Rates the wanted points one after another, each once. `wanted` is asked
// again after every move: one tried meanwhile is rated too. `goOn` false:
// given up (null). A move KataGo gives nothing for throws.
export async function rateAll(
	wanted: () => Array<Point>,
	rate: (point: Point) => Promise<KataGoMove | null>,
	goOn: (done: number, total: number) => boolean
): Promise<Map<string, KataGoMove> | null> {
	const found = new Map<string, KataGoMove>();
	for (;;) {
		const all = new Map(wanted().map((point) => [pointKey(point), point]));
		const open = [...all].filter(([key]) => !found.has(key));
		if (!goOn(all.size - open.length, all.size)) return null;
		if (!open.length) return found;
		const [key, point] = open[0];
		const move = await rate(point);
		if (!move) throw new Error('not rated');
		found.set(key, move);
	}
}
