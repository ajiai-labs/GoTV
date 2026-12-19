import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { GameSummary } from '#lib/model/types.ts';
import { importLibrary } from '#lib/ui/training/importLibrary.svelte.ts';
import { trainingRun } from '#lib/ui/training/trainingRun.svelte.ts';
import ArchivePicker from './ArchivePicker.svelte';

const game = (day: number, fields: Partial<GameSummary> = {}): GameSummary => ({
	timestamp: `2026-12-0${day}T18:30:00.000Z`,
	type: 'ranked',
	rules: { rules: 'japanese', size: 19, komi: 6.5 },
	players: {
		black: { name: 'alpha', rank: '1d' },
		white: { name: 'beta', rank: '1k' }
	},
	score: 'B+RESIGN',
	...fields
});
const sgf = (day: number) =>
	`(;GM[1]FF[4]SZ[19]PB[alpha]PW[beta]RE[B+Resign]DT[2026-12-0${day}];B[pd];W[dp];B[p${'abcdefgh'[day]}])`;

describe("ArchivePicker: a profile's games into the training (Nutzer 19.12.2026)", () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it('tick, fetch from KGS, copy as study material, start the run', async () => {
		const fetch = vi.fn((url: string) => {
			const day = Number(/\/12\/(\d)\//.exec(url)?.[1]);
			return Promise.resolve(new Response(sgf(day)));
		});
		vi.stubGlobal('fetch', fetch);
		vi.spyOn(importLibrary, 'ready').mockResolvedValue(undefined);
		const add = vi.spyOn(importLibrary, 'add').mockImplementation((name) => Promise.resolve(name));
		const start = vi.spyOn(trainingRun, 'start').mockResolvedValue(undefined);
		const games = [game(1), game(2), game(3, { private: true })];
		await render(ArchivePicker, { games, player: 'alpha', onSelect: vi.fn() });

		await page.getByRole('button', { name: 'Partien ins Training …' }).click();
		await expect.poll(() => page.getByRole('checkbox').elements().length).toBe(2);
		await page.getByRole('checkbox').nth(0).click();
		await page.getByRole('checkbox').nth(1).click();
		await expect.element(page.getByText('2 Partien ausgewählt')).toBeVisible();
		await page.getByRole('button', { name: 'Ins Training übernehmen' }).click();

		await expect.element(page.getByText(/2 Partien übernommen/)).toBeVisible();
		expect(fetch.mock.calls.map(([url]) => url)).toEqual([
			'/kgs-sgf/games/2026/12/1/beta-alpha.sgf',
			'/kgs-sgf/games/2026/12/2/beta-alpha.sgf'
		]);
		expect(add.mock.calls.map(([name, , , choice]) => [name, choice])).toEqual([
			['2026-12-01 alpha-beta.sgf', { mine: false, side: 'both' }],
			['2026-12-02 alpha-beta.sgf', { mine: false, side: 'both' }]
		]);
		expect(start).toHaveBeenCalledTimes(1);
		expect(start.mock.calls[0][0]).toHaveLength(2);
		await expect.element(page.getByRole('link', { name: 'Zum KataGo-Training' })).toBeVisible();
	});

	it('no more than 20 at once', async () => {
		const games = Array.from({ length: 22 }, (_, i) =>
			game(1, { timestamp: `2026-11-${String(i + 1).padStart(2, '0')}T10:00:00.000Z` })
		);
		await render(ArchivePicker, { games, player: 'alpha', onSelect: vi.fn() });
		await page.getByRole('button', { name: 'Partien ins Training …' }).click();
		await expect.poll(() => page.getByRole('checkbox').elements().length).toBe(22);
		for (let i = 0; i < 20; i++) await page.getByRole('checkbox').nth(i).click();
		await expect.element(page.getByRole('checkbox').nth(21)).toBeDisabled();
	});
});
