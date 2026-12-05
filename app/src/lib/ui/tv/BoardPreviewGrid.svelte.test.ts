// The small boards of a broadcast: players, board and - for running games -
// both clocks, the player to move in bold (DeepSeek review, 05.12.2026).
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { parseSgf } from '#lib/model/sgf.ts';
import type { GameChannel } from '#lib/model/types.ts';
import BoardPreviewGrid from './BoardPreviewGrid.svelte';

function game(id: number, extra: Partial<GameChannel> = {}): GameChannel {
	const tree = parseSgf('(;GM[1]SZ[9];B[ee])');
	return {
		id,
		type: 'tournament',
		moveNum: 1,
		players: { black: { name: 'Kravets', rank: '7d' }, white: { name: 'Jabarin', rank: '6d' } },
		tree: { ...tree, activeNode: tree.currentLine[1], currentNode: tree.currentLine[1] },
		...extra
	} as GameChannel;
}

const props = (games: Array<GameChannel>) => ({
	games,
	selectedKey: null,
	getKey: (g: GameChannel) => String(g.id),
	onSelect: vi.fn()
});

describe('BoardPreviewGrid', () => {
	it('shows both clocks of a running game', async () => {
		await render(
			BoardPreviewGrid,
			props([
				game(1, {
					clocks: { black: { time: 754, running: false }, white: { time: 1203, running: true } }
				})
			])
		);
		// Inside the tile button: read the clocks from the page itself.
		const clocks = () =>
			[...document.querySelectorAll('[role="timer"]')].map((el) => el.textContent?.trim() ?? '');
		await expect.poll(clocks).toHaveLength(2);
		expect(clocks()[0]).toMatch(/^12:34/);
		expect(clocks()[1]).toMatch(/^20:0\d/); // white's clock runs down
		// The player to move is bold.
		expect(document.querySelector('.BoardPreview-toMove')?.textContent).toContain('Jabarin');
	});

	it('shows no clocks for a finished game or one without clocks', async () => {
		await render(
			BoardPreviewGrid,
			props([
				game(1, { over: true, clocks: { black: { time: 60 }, white: { time: 60 } } }),
				game(2)
			])
		);
		await expect.poll(() => document.querySelectorAll('.BoardPreview').length).toBe(2);
		expect(document.querySelectorAll('[role="timer"]')).toHaveLength(0);
	});
});
