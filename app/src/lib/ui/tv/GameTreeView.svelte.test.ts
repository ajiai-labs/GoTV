import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { parseSgf } from '#lib/model/sgf.ts';
import { getMainLine } from '#lib/model/ReplayVariation.ts';
import GameTreeView from './GameTreeView.svelte';

// The game: B aa, W bb (with a comment); a variation W cc, B dd at move 2.
const TREE = parseSgf('(;SZ[9];B[aa](;W[bb]C[Schöner Zug])(;W[cc];B[dd]))');
const MAIN = getMainLine(TREE);

function node(container: HTMLElement, label: string): Element | null {
	return container.querySelector(`.tree .node[aria-label="${label}"]`);
}

describe('GameTreeView', () => {
	it('marks confirmed mistakes, comments and bookmarks (05.12.2026)', async () => {
		const { container } = await render(GameTreeView, {
			tree: { ...TREE, currentLine: MAIN },
			currentNode: MAIN[0],
			onJump: vi.fn(),
			mistakes: [MAIN[1]],
			bookmarkMoves: [2]
		});
		expect(
			node(container, 'Zug 1, Schwarz · bestätigter Fehler')?.querySelector('.mistake')
		).not.toBeNull();
		const commented = node(container, 'Zug 2, Weiß · Kommentar · Lesezeichen');
		expect(commented?.querySelector('.mark-comment')).not.toBeNull();
		expect(commented?.querySelector('.mark-bookmark')).not.toBeNull();
		// The variation's move 2 has neither.
		expect(node(container, 'Zug 2, Weiß')).not.toBeNull();
	});

	it('switches to the variation below and back with the arrow keys', async () => {
		const onJump = vi.fn();
		await render(GameTreeView, {
			tree: { ...TREE, currentLine: MAIN },
			currentNode: MAIN[2],
			onJump
		});
		const tree = page.getByRole('toolbar', { name: /Spielbaum – Tab hinein/ });
		tree.element().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
		const variation = TREE.nodes[MAIN[1]].children[1];
		expect(onJump).toHaveBeenLastCalledWith(variation);
		// Nothing above the game's row.
		onJump.mockClear();
		tree.element().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
		expect(onJump).not.toHaveBeenCalled();
	});

	it('a short tree takes a short box, never more than it needs (06.12.2026)', async () => {
		const { container } = await render(GameTreeView, {
			tree: { ...TREE, currentLine: MAIN },
			currentNode: MAIN[0],
			onJump: vi.fn()
		});
		const box = container.querySelector<HTMLElement>('.tree')!;
		const svg = container.querySelector('.tree svg')!;
		// two rows of stones: the box ends right below them, not at 180 px
		expect(box.getBoundingClientRect().height).toBeLessThan(180);
		expect(box.getBoundingClientRect().height).toBeGreaterThanOrEqual(
			svg.getBoundingClientRect().height
		);
	});
});
