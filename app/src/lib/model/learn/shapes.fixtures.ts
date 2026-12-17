// Textbook shapes for the solver's tests (docs/plan-go-lernen.md).
import type { PlayerColor, Point } from '../types.ts';
import type { LifeProblem } from './lifeSolver.ts';

// Black's eye space: these points, black stones all around them, white around
// those - the rest of the board white's. Built from the shape alone.
export function eyeSpace(
	size: number,
	space: ReadonlyArray<readonly [number, number]>,
	toPlay: PlayerColor
): LifeProblem {
	const key = (x: number, y: number) => `${x},${y}`;
	const inside = new Set(space.map(([x, y]) => key(x, y)));
	const around = (points: Iterable<string>) => {
		const out = new Set<string>();
		for (const point of points) {
			const [x, y] = point.split(',').map(Number);
			for (const dx of [-1, 0, 1])
				for (const dy of [-1, 0, 1])
					if (x + dx >= 0 && y + dy >= 0 && x + dx < size && y + dy < size)
						out.add(key(x + dx, y + dy));
		}
		return out;
	};
	const black = new Set([...around(inside)].filter((p) => !inside.has(p)));
	const white = new Set([...around(black)].filter((p) => !inside.has(p) && !black.has(p)));
	const board = Array.from({ length: size }, (_, y) =>
		Array.from({ length: size }, (__, x): PlayerColor | undefined =>
			black.has(key(x, y)) ? 'black' : white.has(key(x, y)) ? 'white' : undefined
		)
	);
	const [x, y] = [...black][0].split(',').map(Number);
	return {
		board,
		region: space.map(([px, py]): Point => ({ x: px, y: py })),
		target: { x, y },
		toPlay
	};
}

// KataGo on the same positions, measured 15.12.2026 in Chromium (small model
// b6, 200 visits): the ownership of black's wall, +1 black's … -1 white's.
// Row shapes along the top edge from the corner; `first`: black's move there
// (null: black still to play). To repeat after a change of the worker.
export const KATAGO_ROWS: Array<{
	size: number;
	length: number;
	first: number | null;
	ownership: number;
}> = [
	{ size: 7, length: 2, first: null, ownership: -0.96 },
	{ size: 7, length: 2, first: 0, ownership: -0.99 },
	{ size: 7, length: 2, first: 1, ownership: -0.99 },
	{ size: 7, length: 3, first: null, ownership: 0.37 },
	{ size: 7, length: 3, first: 0, ownership: -0.98 },
	{ size: 7, length: 3, first: 1, ownership: 0.91 },
	{ size: 7, length: 3, first: 2, ownership: -0.98 },
	{ size: 7, length: 4, first: null, ownership: 0.97 },
	{ size: 7, length: 4, first: 0, ownership: -0.74 },
	{ size: 7, length: 4, first: 1, ownership: 0.98 },
	{ size: 7, length: 4, first: 2, ownership: 0.99 },
	{ size: 7, length: 4, first: 3, ownership: -0.63 },
	{ size: 9, length: 2, first: null, ownership: -0.89 },
	{ size: 9, length: 2, first: 0, ownership: -0.96 },
	{ size: 9, length: 2, first: 1, ownership: -0.96 },
	{ size: 9, length: 3, first: null, ownership: -0.15 },
	{ size: 9, length: 3, first: 0, ownership: -0.78 },
	{ size: 9, length: 3, first: 1, ownership: 0.79 },
	{ size: 9, length: 3, first: 2, ownership: -0.77 },
	{ size: 9, length: 4, first: null, ownership: 0.82 },
	{ size: 9, length: 4, first: 0, ownership: -0.58 },
	{ size: 9, length: 4, first: 1, ownership: 0.88 },
	{ size: 9, length: 4, first: 2, ownership: 0.89 },
	{ size: 9, length: 4, first: 3, ownership: -0.44 }
];

export const row = (length: number) =>
	Array.from({ length }, (_, x): readonly [number, number] => [x, 0]);

// [name, space, black to play, white to play]
export const SHAPES: Array<
	[string, ReadonlyArray<readonly [number, number]>, 'lives' | 'dead', 'lives' | 'dead']
> = [
	['two', row(2), 'dead', 'dead'],
	['straight three', row(3), 'lives', 'dead'],
	[
		'bent three',
		[
			[3, 3],
			[4, 3],
			[3, 4]
		],
		'lives',
		'dead'
	],
	['straight four', row(4), 'lives', 'lives'],
	[
		'bent four in the open',
		[
			[2, 3],
			[3, 3],
			[4, 3],
			[4, 4]
		],
		'lives',
		'lives'
	],
	[
		'zigzag four',
		[
			[2, 3],
			[3, 3],
			[3, 4],
			[4, 4]
		],
		'lives',
		'lives'
	],
	[
		'T four',
		[
			[2, 3],
			[3, 3],
			[4, 3],
			[3, 4]
		],
		'lives',
		'dead'
	],
	[
		'square four',
		[
			[3, 3],
			[4, 3],
			[3, 4],
			[4, 4]
		],
		'dead',
		'dead'
	],
	['straight five', row(5), 'lives', 'lives'],
	[
		'bulky five',
		[
			[3, 3],
			[4, 3],
			[3, 4],
			[4, 4],
			[5, 4]
		],
		'lives',
		'dead'
	],
	[
		'crossed five',
		[
			[3, 3],
			[2, 3],
			[4, 3],
			[3, 2],
			[3, 4]
		],
		'lives',
		'dead'
	]
];
