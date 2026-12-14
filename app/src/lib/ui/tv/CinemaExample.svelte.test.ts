import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { app } from '#lib/app.svelte.ts';
import { getKataGoEngine } from '#lib/model/KataGoEngine.ts';
import CinemaExample from './CinemaExample.svelte';

const SGF = '(;SZ[9]PB[Andrii Kravets]PW[Ali Jabarin]RE[B+R];B[aa];W[bb])';

describe('CinemaExample', () => {
	afterEach(() => vi.restoreAllMocks());

	it('loads the final only on click and keeps the board when the video is hidden', async () => {
		const fetch = vi
			.spyOn(globalThis, 'fetch')
			.mockImplementation(() => Promise.resolve(new Response(SGF)));
		await render(CinemaExample, {});
		await expect.element(page.getByText(/keine Live-Partie/)).toBeVisible();
		await expect.element(page.getByText(/unabhängig vom Video/)).toBeVisible();
		expect(fetch).not.toHaveBeenCalled();
		expect(document.querySelector('iframe')).toBeNull();

		await page.getByRole('button', { name: 'Stream laden' }).click();
		await expect
			.poll(() =>
				fetch.mock.calls.map(([url]) => (url instanceof Request ? url.url : url.toString()))
			)
			.toEqual(['/tv/em-finale-2026.sgf']);
		expect(document.querySelector('iframe')?.src).toContain(
			'player.twitch.tv/?channel=europeangofederation'
		);
		await expect
			.element(page.getByText('Finalpartie zum Nachspielen · Aufzeichnung'))
			.toBeVisible();
		await expect.element(page.getByText(/Andrii Kravets/).first()).toBeVisible();
		// No delay or chat for a recording.
		expect(document.querySelector('.BroadcastCard-delay')).toBeNull();

		// Hiding the video opens the whole replay with KataGo (user, 05.12.2026),
		// at the same move; showing it again returns to the compact board.
		const engine = getKataGoEngine();
		const close = vi.fn();
		const open = vi.spyOn(engine, 'open').mockReturnValue(close);
		const analyze = vi.spyOn(engine, 'analyze').mockResolvedValue({
			winRate: 0.5,
			scoreLead: 0,
			visits: 100,
			toPlay: 'white',
			backend: 'wasm',
			moves: []
		});
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		await page.getByRole('button', { name: 'Ein Zug vor' }).click();
		await page.getByRole('button', { name: 'Video ausblenden – mit KataGo analysieren' }).click();
		await expect.poll(() => document.querySelector('iframe')).toBeNull();
		await expect.element(page.getByRole('checkbox', { name: 'KataGo-Analyse' })).toBeChecked();
		await expect.poll(() => analyze.mock.calls.length).toBeGreaterThan(0);
		await expect.element(page.getByText(/^Zug 1 ·/).first()).toBeVisible();
		expect(page.getByText('Andere Partie laden').query()).toBeNull();
		// The event's notes give way to the analysis.
		await expect.element(page.getByText(/unabhängig vom Video/)).not.toBeVisible();
		// The analysis opens on its tab, the whole window wide (Codex, 06.12.2026).
		await expect
			.element(page.getByRole('tab', { name: 'Analyse' }))
			.toHaveAttribute('aria-selected', 'true');
		expect(app.wideViews).toBe(1);
		// Your own KGS game begins: the analysis here counts as closed, KataGo
		// does not stay loaded for it (Codex, 14.12.2026).
		const before = app.state;
		expect(open).toHaveBeenCalledOnce();
		app.state = {
			...before,
			currentUser: { name: 'me' },
			channelMembership: { 5: { type: 'game' } },
			gamesById: {
				5: { id: 5, type: 'free', players: { black: { name: 'me' }, white: { name: 'you' } } }
			}
		} as unknown as typeof before;
		await expect.poll(() => close.mock.calls.length).toBe(1);
		app.state = before;
		await expect.poll(() => open.mock.calls.length).toBe(2);
		// Kinomodus keeps the analysis and its move (Codex, 06.12.2026).
		await page.getByRole('button', { name: 'Kinomodus', exact: true }).click();
		await expect.element(page.getByRole('checkbox', { name: 'KataGo-Analyse' })).toBeChecked();
		await expect.element(page.getByText(/^Zug 1 ·/).first()).toBeVisible();
		await page.getByRole('button', { name: 'Kinomodus beenden (Esc)' }).click();
		await page.getByRole('button', { name: 'Video zuschalten' }).click();
		await expect.poll(() => app.wideViews).toBe(0);
		await expect.poll(() => document.querySelector('iframe')).not.toBeNull();
		await expect.element(page.getByText(/^Zug 1 ·/).first()).toBeVisible();
		expect(page.getByRole('checkbox', { name: 'KataGo-Analyse' }).query()).toBeNull();
		vi.restoreAllMocks();
	});
});
