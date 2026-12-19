import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { GameSummary } from '#lib/model/types.ts';
import { importLibrary } from '#lib/ui/training/importLibrary.svelte.ts';
import StudyMaterialButton from './StudyMaterialButton.svelte';

const game: GameSummary = {
	timestamp: '2026-12-01T18:30:00.000Z',
	type: 'ranked',
	rules: { rules: 'japanese', size: 19, komi: 6.5 },
	players: { black: { name: 'alpha', rank: '1d' }, white: { name: 'beta', rank: '1k' } },
	score: 'B+RESIGN'
};
const SGF = '(;GM[1]FF[4]SZ[19]PB[alpha]PW[beta]RE[B+Resign]DT[2026-12-01];B[pd];W[dp];B[pp])';

describe('StudyMaterialButton: one archive game as study material (Nutzer 19.12.2026)', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it('fetches the game from KGS and lays a copy down, both colours, nothing evaluated yet', async () => {
		const fetch = vi.fn(() => Promise.resolve(new Response(SGF)));
		vi.stubGlobal('fetch', fetch);
		vi.spyOn(importLibrary, 'ready').mockResolvedValue(undefined);
		vi.spyOn(importLibrary, 'find').mockReturnValue(null);
		const add = vi.spyOn(importLibrary, 'add').mockImplementation((name) => Promise.resolve(name));
		await render(StudyMaterialButton, { game, onCloseUserDetail: vi.fn() });
		await page.getByRole('button', { name: 'Als Studienmaterial übernehmen' }).click();
		await expect.element(page.getByText(/Übernommen/)).toBeVisible();
		expect(fetch).toHaveBeenCalledWith(
			'/kgs-sgf/games/2026/12/1/beta-alpha.sgf',
			expect.anything()
		);
		expect(add.mock.calls.map(([name, , , choice]) => [name, choice])).toEqual([
			['2026-12-01 alpha-beta.sgf', { mine: false, side: 'both' }]
		]);
		await expect.element(page.getByRole('link', { name: 'Zum KataGo-Training' })).toBeVisible();
	});

	it('a game laid down before is not laid down twice', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(() => Promise.resolve(new Response(SGF)))
		);
		vi.spyOn(importLibrary, 'ready').mockResolvedValue(undefined);
		vi.spyOn(importLibrary, 'find').mockReturnValue({
			game: { key: 'sgf:x', fingerprint: 'sgf:y' },
			file: { name: '2026-12-01 alpha-beta.sgf' }
		} as unknown as ReturnType<typeof importLibrary.find>);
		const add = vi.spyOn(importLibrary, 'add');
		await render(StudyMaterialButton, { game, onCloseUserDetail: vi.fn() });
		await page.getByRole('button', { name: 'Als Studienmaterial übernehmen' }).click();
		await expect.element(page.getByText(/Liegt schon bei den importierten Partien/)).toBeVisible();
		expect(add).not.toHaveBeenCalled();
	});

	it('KGS gives nothing: said, and it can be tried again', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(() => Promise.resolve(new Response('', { status: 404 })))
		);
		vi.spyOn(importLibrary, 'ready').mockResolvedValue(undefined);
		await render(StudyMaterialButton, { game, onCloseUserDetail: vi.fn() });
		await page.getByRole('button', { name: 'Als Studienmaterial übernehmen' }).click();
		await expect.element(page.getByText(/bekam die Partie nicht von KGS/)).toBeVisible();
		await expect
			.element(page.getByRole('button', { name: 'Als Studienmaterial übernehmen' }))
			.toBeEnabled();
	});
});
