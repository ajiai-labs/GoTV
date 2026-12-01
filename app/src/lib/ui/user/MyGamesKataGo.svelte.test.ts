// "Meine letzten 10 Partien mit KataGo": the records through /kgs-sgf/, my
// mistakes only, the report by phase.
import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

const engine = vi.hoisted(() => ({
	evaluateGame: vi.fn(() => Promise.resolve([])),
	verifyMistakes: vi.fn((_tree: unknown, candidates: Array<{ move: number }>) =>
		Promise.resolve(candidates.map((c) => ({ ...c, pointsLost: c.move / 10 })))
	)
}));
vi.mock('#lib/model/KataGoEngine.ts', async (importOriginal) => ({
	...(await importOriginal<typeof import('#lib/model/KataGoEngine.ts')>()),
	getKataGoEngine: () => engine,
	// One mistake per colour in every game: only mine count.
	findMistakes: () => [
		{ move: 120, nodeId: 120, beforeNodeId: 119, color: 'black', pointsLost: 0, winRateLost: 0.2 },
		{ move: 60, nodeId: 60, beforeNodeId: 59, color: 'white', pointsLost: 0, winRateLost: 0.2 }
	]
}));

import type { GameSummary } from '#lib/model/types.ts';
import MyGamesKataGo from './MyGamesKataGo.svelte';

const games = [
	{
		timestamp: '2026-11-30T10:00:00Z',
		type: 'ranked',
		rules: { size: 19, komi: 6.5 },
		players: { black: { name: 'andy1975' }, white: { name: 'kim' } },
		score: 'W+RESIGN'
	}
] as Array<GameSummary>;

describe('MyGamesKataGo', () => {
	afterEach(() => vi.unstubAllGlobals());

	it('evaluates my last games and shows where I lose the most', async () => {
		const fetch = vi.fn(() => Promise.resolve(new Response('(;GM[1]SZ[19];B[pd];W[dp])')));
		vi.stubGlobal('fetch', fetch);
		await render(MyGamesKataGo, { games, me: 'andy1975' });
		await page.getByRole('button', { name: 'Auswerten' }).click();
		await expect.element(page.getByText(/1 Partie ausgewertet\./)).toBeVisible();
		expect(fetch).toHaveBeenCalledWith('/kgs-sgf/games/2026/11/30/kim-andy1975.sgf');
		// Only my (black) mistake was checked: move 120, middle game.
		expect(engine.verifyMistakes.mock.calls[0][1]).toHaveLength(1);
		await expect
			.element(page.getByText(/Die meisten Punkte verlierst du im Mittelspiel\./))
			.toBeVisible();
		await expect.element(page.getByText(/Zug 120 gegen kim/)).toBeVisible();
	});

	it('names games that could not be loaded', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(() => Promise.resolve(new Response('', { status: 404 })))
		);
		await render(MyGamesKataGo, { games, me: 'andy1975' });
		await page.getByRole('button', { name: 'Auswerten' }).click();
		await expect.element(page.getByText('1 Partie ließ sich nicht laden.')).toBeVisible();
	});
});
