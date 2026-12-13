import { page } from 'vitest/browser';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

const mocked = vi.hoisted(() => ({ url: new URL('http://localhost/stream') }));
vi.mock('$app/state', () => ({
	page: {
		get url() {
			return mocked.url;
		}
	}
}));
vi.mock('#lib/model/tv.ts', async (importOriginal) => {
	const original = await importOriginal<typeof import('#lib/model/tv.ts')>();
	return {
		...original,
		fetchTvEvents: () =>
			Promise.resolve([
				original.validateTvEvent({
					id: 'cup',
					name: 'Herbstpokal',
					date_start: new Date().toISOString().slice(0, 10),
					platform: 'twitch',
					stream_url: 'https://www.twitch.tv/somechannel',
					ogs_game_id: 7
				})
			])
	};
});

const { default: Page } = await import('./+page.svelte');

beforeEach(() => window.localStorage.clear());
afterEach(() => vi.restoreAllMocks());

it('shows a broadcast with its board in a window of its own (13.12.2026)', async () => {
	mocked.url = new URL('http://localhost/stream?e=cup');
	await render(Page);
	await expect.element(page.getByRole('heading', { name: 'Herbstpokal' })).toBeVisible();
	await expect
		.poll(() => document.querySelector('iframe')?.src)
		.toContain('player.twitch.tv/?channel=somechannel');
	await expect.element(page.getByRole('complementary', { name: 'Brett' })).toBeVisible();
	await page.getByRole('button', { name: 'Brett' }).click();
	expect(page.getByRole('complementary', { name: 'Brett' }).query()).toBeNull();
});

it('only the official players, nothing else', async () => {
	mocked.url = new URL(
		'http://localhost/stream?u=' + encodeURIComponent('https://evil.example/') + '&t=x'
	);
	await render(Page);
	expect(document.querySelector('iframe')).toBeNull();
	await expect.element(page.getByText('Diese Übertragung gibt es nicht mehr.')).toBeVisible();
});
