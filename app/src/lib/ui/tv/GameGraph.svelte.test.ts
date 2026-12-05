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
});
