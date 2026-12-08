import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Board from './Board.svelte';
import type { BoardState } from '#lib/model/types.ts';

function emptyBoard(size: number): BoardState {
	return Array.from({ length: size }, () => Array.from({ length: size }, () => null));
}

describe('Board', () => {
	it('draws stones, star points and the last move', async () => {
		const board = emptyBoard(19);
		board[3][3] = 'black';
		board[15][15] = 'white';
		const screen = await render(Board, { board, lastMove: { x: 15, y: 15 } });
		const svg = screen.container.querySelector('svg')!;
		expect(svg.querySelectorAll('.stone')).toHaveLength(2);
		expect(svg.querySelectorAll('.star')).toHaveLength(9);
		expect(svg.querySelector('.last.white')).not.toBeNull();
	});

	it('shows territory as small stones for the score estimate (as CGoban)', async () => {
		const board = emptyBoard(9);
		board[0][1] = 'white';
		const markup = {
			marks: {
				0: { 0: 'blackTerritory' as const, 1: 'dead' as const, 2: 'whiteTerritory' as const }
			},
			labels: {}
		};
		const plain = await render(Board, { board, markup });
		expect(plain.container.querySelectorAll('.territory')).toHaveLength(2);
		await plain.unmount();
		const screen = await render(Board, { board, markup, territoryStones: true });
		const small = screen.container.querySelectorAll('.territory-stone');
		// Two territory points and the dead white stone with a black one on it.
		expect(small).toHaveLength(3);
		expect(small[1].getAttribute('fill')).toContain('-black');
		expect(screen.container.querySelectorAll('.territory')).toHaveLength(0);
	});

	it('marks the five star points of a 9x9 board and reports clicks', async () => {
		let clicked: { x: number; y: number } | null = null;
		const screen = await render(Board, {
			board: emptyBoard(9),
			coordinates: false,
			onpoint: (p: { x: number; y: number }) => (clicked = p)
		});
		const svg = screen.container.querySelector('svg')!;
		expect(svg.querySelectorAll('.star')).toHaveLength(5);
		(svg.querySelectorAll('.hit')[9 * 4 + 4] as SVGElement).dispatchEvent(
			new MouseEvent('click', { bubbles: true })
		);
		expect(clicked).toEqual({ x: 4, y: 4 });
	});

	describe('zoom on touch screens (08.12.2026)', () => {
		// A finger at (clientX, clientY). WebKit cannot construct Touch or
		// TouchEvent in tests: a plain event with a `touches` list, which is
		// all the board reads.
		type Finger = { identifier: number; clientX: number; clientY: number };
		function touch(_target: Element, id: number, clientX: number, clientY: number): Finger {
			return { identifier: id, clientX, clientY };
		}
		function fire(target: Element, type: string, touches: Array<Finger>) {
			const event = new Event(type, { bubbles: true, cancelable: true });
			Object.defineProperty(event, 'touches', { value: type === 'touchend' ? [] : touches });
			Object.defineProperty(event, 'changedTouches', { value: touches });
			target.dispatchEvent(event);
		}

		it('zooms with two fingers, moves with one, and plays nothing meanwhile', async () => {
			const onpoint = vi.fn();
			const screen = await render(Board, { board: emptyBoard(19), zoomable: true, onpoint });
			const svg = screen.container.querySelector('svg')!;
			const box = svg.getBoundingClientRect();
			const full = svg.getAttribute('viewBox');
			const cx = box.left + box.width / 2;
			const cy = box.top + box.height / 2;
			// Two fingers spread apart around the centre.
			fire(svg, 'touchstart', [touch(svg, 1, cx - 20, cy), touch(svg, 2, cx + 20, cy)]);
			fire(svg, 'touchmove', [touch(svg, 1, cx - 60, cy), touch(svg, 2, cx + 60, cy)]);
			fire(svg, 'touchend', [touch(svg, 1, cx - 60, cy), touch(svg, 2, cx + 60, cy)]);
			await expect.poll(() => svg.getAttribute('viewBox')).not.toBe(full);
			const size = Number(svg.getAttribute('viewBox')!.split(' ')[2]);
			expect(size).toBeCloseTo(20.3 / 3, 1);
			// The click a gesture leaves behind plays nothing.
			(svg.querySelectorAll('rect.hit')[9 * 19 + 9] as SVGElement).dispatchEvent(
				new MouseEvent('click', { bubbles: true })
			);
			expect(onpoint).not.toHaveBeenCalled();
			// One finger moves the enlarged board.
			const before = svg.getAttribute('viewBox');
			fire(svg, 'touchstart', [touch(svg, 1, cx, cy)]);
			fire(svg, 'touchmove', [touch(svg, 1, cx + 50, cy)]);
			fire(svg, 'touchend', [touch(svg, 1, cx + 50, cy)]);
			await expect.poll(() => svg.getAttribute('viewBox')).not.toBe(before);
			// "1×" shows the whole board again.
			svg.querySelector('.zoom-reset')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
			await expect.poll(() => svg.getAttribute('viewBox')).toBe(full);
			expect(svg.querySelector('.zoom-reset')).toBeNull();
		});

		it('leaves a plain tap alone and does not zoom without the switch', async () => {
			const onpoint = vi.fn();
			const screen = await render(Board, { board: emptyBoard(9), onpoint });
			const svg = screen.container.querySelector('svg')!;
			const box = svg.getBoundingClientRect();
			const full = svg.getAttribute('viewBox');
			const cx = box.left + box.width / 2;
			const cy = box.top + box.height / 2;
			fire(svg, 'touchstart', [touch(svg, 1, cx - 20, cy), touch(svg, 2, cx + 20, cy)]);
			fire(svg, 'touchmove', [touch(svg, 1, cx - 60, cy), touch(svg, 2, cx + 60, cy)]);
			fire(svg, 'touchend', [touch(svg, 1, cx - 60, cy), touch(svg, 2, cx + 60, cy)]);
			expect(svg.getAttribute('viewBox')).toBe(full);
			(svg.querySelectorAll('rect.hit')[40] as SVGElement).dispatchEvent(
				new MouseEvent('click', { bubbles: true })
			);
			expect(onpoint).toHaveBeenCalledWith({ x: 4, y: 4 }, null, null);
		});
	});
});
