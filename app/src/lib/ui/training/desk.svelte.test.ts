// The sizes of list and board on KataGo-Training (Sol's review, 29.12.2026).
import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { desk } from './desk.svelte.ts';

async function box(room: number, height: number) {
	await page.viewport(1200, height);
	desk.beside = true;
	// Until the desk knows the new height: WebKit reports the resize later than
	// the size itself (CI, 29.12.2026). Here only the height limits the board.
	desk.room = 5000;
	await vi.waitFor(() => expect(desk.boardMax).toBe(height - 60));
	desk.room = room;
	desk.base = Math.min(room, 1384);
}

describe('desk', () => {
	beforeEach(() => {
		localStorage.clear();
		desk.reset();
	});
	afterEach(async () => {
		desk.reset();
		desk.beside = false;
		desk.room = desk.base = 0;
		localStorage.clear();
		await page.viewport(414, 896);
	});

	it('a wider list makes the board smaller, never lets it jump below its grips', async () => {
		await box(930, 800);
		const before = desk.board;
		desk.setList(desk.listMax);
		expect(desk.board).toBeLessThanOrEqual(before);
		expect(desk.split).toBe(true);
		expect(desk.list + 26 + desk.board + 210).toBeLessThanOrEqual(930);
	});

	it('pulling at the limit of a small window keeps the size of the big one', async () => {
		await box(1800, 1000);
		desk.setBoard(940);
		expect(desk.board).toBe(940);
		await box(1100, 1000);
		const largest = desk.board;
		expect(largest).toBe(desk.boardMax);
		desk.setBoard(largest + 24);
		expect(desk.board).toBe(largest);
		await box(1800, 1000);
		expect(desk.board).toBe(940);
		// Smaller is still taken.
		desk.setBoard(500);
		expect(desk.board).toBe(500);
	});

	it('without the list the text goes below a board in a narrow box', async () => {
		await box(500, 800);
		desk.beside = false;
		expect(desk.split).toBe(false);
		desk.room = 780;
		expect(desk.split).toBe(true);
	});
});
