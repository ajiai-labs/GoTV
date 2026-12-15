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

	it('ends level with the board, snaps back there, keeps a chosen height (06.12.2026)', async () => {
		localStorage.removeItem('gotv.treeBox');
		const props: {
			tree: typeof TREE;
			currentNode: number;
			onJump: () => void;
			fitHeight: number | null;
		} = $state({
			tree: { ...TREE, currentLine: MAIN },
			currentNode: MAIN[0],
			onJump: vi.fn(),
			fitHeight: 300
		});
		const { container } = await render(GameTreeView, props);
		const box = () => container.querySelector<HTMLElement>('.tree')!.getBoundingClientRect().height;
		// by default the box ends level with the board (the parent's measure)
		await expect.poll(box).toBe(300);
		const grip = page.getByRole('slider', { name: /Höhe des Spielbaums/ });
		await expect.element(grip).toHaveAttribute('aria-valuetext', '300 Pixel, bündig mit dem Brett');
		// a chosen height stays, also when the board changes
		grip.element().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
		await expect.poll(box).toBe(274);
		props.fitHeight = 350;
		await expect.poll(box).toBe(274);
		// near the board's edge it snaps back and follows it again
		grip.element().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
		grip.element().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
		grip.element().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
		await expect.poll(box).toBe(350);
		expect(localStorage.getItem('gotv.treeBox')).toBe('auto');
		// no board edge (one column): the usual height
		props.fitHeight = null;
		await expect.poll(box).toBe(180);
		localStorage.removeItem('gotv.treeBox');
	});

	it('beside an exercise as high as its rows, the grip pulls it to any height (user, 15.12.2026)', async () => {
		localStorage.setItem('gotv.treeBox', '700');
		localStorage.removeItem('gotv.treeBoxExercise');
		const props = $state({
			tree: { ...TREE, currentLine: MAIN },
			currentNode: MAIN[0],
			onJump: vi.fn(),
			fitHeight: 300,
			snug: true
		});
		const { container } = await render(GameTreeView, props);
		const box = () => container.querySelector<HTMLElement>('.tree')!.getBoundingClientRect().height;
		const rows = box();
		expect(rows).toBeLessThan(150);
		// Pulled down with the mouse, past the board's edge too.
		const grip = page.getByRole('slider', { name: /Höhe des Spielbaums/ }).element();
		const drag = (type: string, clientY: number) =>
			grip.dispatchEvent(new PointerEvent(type, { clientY, bubbles: true, pointerId: 1 }));
		grip.setPointerCapture = () => {};
		drag('pointerdown', 100);
		drag('pointermove', 500);
		drag('pointerup', 500);
		await expect.poll(box).toBe(rows + 400);
		// The analysis keeps its own height, as in Nachspielen.
		props.snug = false;
		await expect.poll(box).toBe(700);
		expect(localStorage.getItem('gotv.treeBox')).toBe('700');
		props.snug = true;
		await expect.poll(box).toBe(rows + 400);
		localStorage.removeItem('gotv.treeBox');
		localStorage.removeItem('gotv.treeBoxExercise');
	});

	it('hides laid KataGo lines when KataGo is blocked (Codex, 06.12.2026)', async () => {
		const withLine = parseSgf('(;SZ[9];B[aa](;W[bb])(;W[cc]C[KataGo-Variante: C7];B[dd]))');
		const main = getMainLine(withLine);
		const props = $state({
			tree: { ...withLine, currentLine: main },
			currentNode: main[0],
			onJump: vi.fn(),
			hideKataGoLines: false
		});
		const { container } = await render(GameTreeView, props);
		expect(container.querySelectorAll('.tree .node')).toHaveLength(5);
		props.hideKataGoLines = true;
		await expect.poll(() => container.querySelectorAll('.tree .node').length).toBe(3);
	});
});
