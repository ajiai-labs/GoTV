import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { parseSgf } from '#lib/model/sgf.ts';
import { getMainLine } from '#lib/model/ReplayVariation.ts';
import GameGraph from './GameGraph.svelte';

describe('GameGraph', () => {
	const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
	const evals = getMainLine(tree).map((nodeId, move) => ({
		nodeId,
		move,
		winRate: 0.5,
		scoreLead: 0
	}));

	it('says how many moves were checked when none lost 2 points (05.12.2026)', async () => {
		await render(GameGraph, {
			tree,
			evals,
			mistakes: [],
			confirmed: [],
			checked: 7,
			currentMove: 0,
			onJump: vi.fn()
		});
		await expect
			.element(page.getByText('Unter den 7 geprüften Zügen kein Verlust ab 2 Punkten bestätigt.'))
			.toBeVisible();
	});

	it('says when no move stood out at all', async () => {
		await render(GameGraph, {
			tree,
			evals,
			mistakes: [],
			confirmed: [],
			checked: 0,
			currentMove: 0,
			onJump: vi.fn()
		});
		await expect
			.element(page.getByText('Kein Zug fiel auf – KataGo musste nichts nachrechnen.').first())
			.toBeVisible();
	});

	it('switches to the points curve, averaged over two moves, remembered (05.12.2026)', async () => {
		// The network's leads jump with the side to move: 10, -10, 10 ...
		const jumpy = getMainLine(tree).map((nodeId, move) => ({
			nodeId,
			move,
			winRate: 0.5,
			scoreLead: move % 2 ? -10 : 10
		}));
		const { container } = await render(GameGraph, {
			tree,
			evals: jumpy,
			mistakes: [],
			confirmed: [],
			checked: 0,
			currentMove: 0,
			onJump: vi.fn()
		});
		await page.getByRole('button', { name: 'Punkte' }).click();
		await expect.element(page.getByText(/Skala ±10/)).toBeVisible();
		// Averaged: after the first move the curve sits on the middle line.
		const line = container.querySelector('polyline.line')!.getAttribute('points')!;
		const ys = line.split(' ').map((point) => Number(point.split(',')[1]));
		expect(ys.slice(1)).toEqual([45, 45]);
		expect(localStorage.getItem('gotv.graphMode')).toBe('points');
		localStorage.removeItem('gotv.graphMode');
	});

	it('leaves Page Down to the page when no mistake lies that way (Codex, 05.12.2026)', async () => {
		await render(GameGraph, {
			tree,
			evals,
			mistakes: [],
			confirmed: [],
			checked: 3,
			currentMove: 0,
			onJump: vi.fn()
		});
		const event = new KeyboardEvent('keydown', { key: 'PageDown', cancelable: true });
		window.dispatchEvent(event);
		expect(event.defaultPrevented).toBe(false);
	});
});
