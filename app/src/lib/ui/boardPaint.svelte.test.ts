import { page } from 'vitest/browser';
import { afterEach, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import '../../app.css';
import type { BoardState } from '#lib/model/types.ts';
import Board from './Board.svelte';
import { design } from './design.svelte.ts';

// User, 14.12.2026 (Linux app, WebKit): replaying a handicap game, stones on D4
// and Q4 and some moves were not on the board - they were in the position and
// in the document, but not painted. So this looks at the pixels.
type Stone = [point: string, color: 'black' | 'white'];
const SIZE = 19;
const at = (point: string) => ({
	x: 'ABCDEFGHJKLMNOPQRST'.indexOf(point[0]),
	y: SIZE - Number(point.slice(1))
});
const HANDICAP = ['D4', 'D10', 'D16', 'Q4', 'Q10', 'Q16'].map((point): Stone => [point, 'black']);
const MOVES: Array<Stone> = [
	['F17', 'white'],
	['B17', 'black'],
	['F16', 'white'],
	['E17', 'black'],
	['K17', 'white'],
	['Q17', 'black'],
	['O17', 'white'],
	['R3', 'black'],
	['C14', 'white'],
	['H3', 'black'],
	['R6', 'white']
];

function boardWith(stones: Array<Stone>): BoardState {
	const board: BoardState = Array.from({ length: SIZE }, () => []);
	for (const [point, color] of stones) board[at(point).y][at(point).x] = color;
	return board;
}

async function painted(): Promise<(point: string) => Array<number>> {
	const shot: unknown = await page.screenshot({ base64: true, save: false });
	const data = typeof shot === 'string' ? shot : (shot as { base64: string }).base64;
	const image = new Image();
	image.src = data.startsWith('data:') ? data : 'data:image/png;base64,' + data;
	await image.decode();
	const canvas = document.createElement('canvas');
	canvas.width = image.width;
	canvas.height = image.height;
	const context = canvas.getContext('2d', { willReadFrequently: true })!;
	context.drawImage(image, 0, 0);
	const scale = image.width / innerWidth;
	const matrix = document.querySelector<SVGSVGElement>('svg.board')!.getScreenCTM()!;
	return (point) => {
		const { x, y } = at(point);
		// Beside the last-move mark and the sheen.
		const pixel = new DOMPoint(x + 0.12, y + 0.3).matrixTransform(matrix);
		const rgb = context.getImageData(pixel.x * scale, pixel.y * scale, 1, 1).data;
		return [rgb[0], rgb[1], rgb[2]];
	};
}
const looksLike = (rgb: Array<number>, color: 'black' | 'white') =>
	color === 'black' ? Math.max(...rgb) < 100 : Math.min(...rgb) > 165;

afterEach(async () => {
	design.current = 'modern';
	await page.viewport(414, 896);
});

for (const look of ['modern', 'oldschool'] as const) {
	it(`paints every stone while stepping through a handicap game (${look})`, async () => {
		design.current = look;
		await page.viewport(900, 900);
		const view = await render(Board, { board: boardWith([]) });
		Object.assign(view.container.style, { width: '840px', height: '840px' });
		const missing: Array<string> = [];
		for (const move of [0, 1, 5, 8, 11, 4, 0, 9]) {
			const stones = [...HANDICAP, ...MOVES.slice(0, move)];
			await view.rerender({ board: boardWith(stones) });
			await new Promise((next) => requestAnimationFrame(() => requestAnimationFrame(next)));
			const pixelAt = await painted();
			for (const [point, color] of stones) {
				if (!looksLike(pixelAt(point), color)) missing.push(`move ${move}: ${point}`);
			}
			// The measure itself: an empty point is neither.
			expect(looksLike(pixelAt('K8'), 'black') || looksLike(pixelAt('K8'), 'white')).toBe(false);
		}
		expect(missing).toEqual([]);
	});
}
