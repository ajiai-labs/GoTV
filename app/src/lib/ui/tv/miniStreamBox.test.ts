// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { BAR_HEIGHT, boardFits, clampBox, moveBox, sizeBox, sizeOf } from './miniStreamBox';

const PC = { width: 1280, height: 800 };
const box = { right: 16, bottom: 16, width: 480 };

describe('the small livestream window', () => {
	it('keeps at least the 400 x 300 Twitch asks for', () => {
		const least = clampBox({ ...box, width: 100 }, PC);
		expect(least.width).toBe(400);
		expect(sizeOf(least, PC).height).toBe(300);
		expect(sizeOf({ ...box, width: 800 }, PC)).toEqual({ width: 800, height: 450 });
	});

	it('never leaves the window, however far it is moved or made larger', () => {
		for (const wild of [
			moveBox(box, 5000, 5000),
			moveBox(box, -5000, -5000),
			sizeBox(box, -5000, 0),
			{ right: 900, bottom: 700, width: 1200 }
		]) {
			const { right, bottom, width } = clampBox(wild, PC);
			const height = sizeOf({ right, bottom, width }, PC).height + BAR_HEIGHT;
			expect(right).toBeGreaterThanOrEqual(8);
			expect(bottom).toBeGreaterThanOrEqual(8);
			expect(right + width).toBeLessThanOrEqual(PC.width - 8);
			expect(bottom + height).toBeLessThanOrEqual(PC.height - 8);
		}
	});

	it('fits on a phone', () => {
		const phone = { width: 390, height: 844 };
		const small = clampBox(box, phone);
		expect(small).toEqual({ width: 374, right: 8, bottom: 16 });
		expect(sizeOf(small, phone).height).toBe(210);
	});

	it('grows from its upper left corner', () => {
		expect(sizeBox(box, -160, -20)).toEqual({ ...box, width: 640 });
	});

	it('makes room for the board beside the video, on a screen wide enough for both', () => {
		const wide = clampBox({ right: 16, bottom: 16, width: 1200 }, PC, true);
		const side = sizeOf(wide, PC).height;
		expect(wide.width + side + wide.right).toBeLessThanOrEqual(PC.width - 8);
		expect(wide.width).toBeGreaterThanOrEqual(400);
		expect(boardFits(PC)).toBe(true);
		expect(boardFits({ width: 390, height: 844 })).toBe(false);
	});

	it('never below the 400 px Twitch asks for, also with the board (Codex, 13.12.2026)', () => {
		expect(
			clampBox({ right: 8, bottom: 8, width: 419 }, { width: 716, height: 900 }, true).width
		).toBe(400);
	});
});
