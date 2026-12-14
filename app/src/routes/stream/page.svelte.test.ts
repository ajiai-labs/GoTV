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
	mocked.url = new URL('http://localhost/stream?e=cup&d=30');
	await render(Page);
	await expect.element(page.getByRole('heading', { name: 'Herbstpokal' })).toBeVisible();
	// Not opened by GoTV (a link from elsewhere): first the button.
	expect(document.querySelector('iframe')).toBeNull();
	await page.getByRole('button', { name: 'Stream laden' }).click();
	// The card's delay came along and can be set here.
	await expect.element(page.getByText('Brett 30 s hinter dem Server')).toBeVisible();
	await page.getByRole('button', { name: '+5 s' }).click();
	await expect.element(page.getByText('Brett 35 s hinter dem Server')).toBeVisible();
	await expect
		.poll(() => document.querySelector('iframe')?.src)
		.toContain('player.twitch.tv/?channel=somechannel');
	await expect.element(page.getByRole('complementary', { name: 'Brett' })).toBeVisible();
	await page.getByRole('button', { name: 'Brett' }).click();
	expect(page.getByRole('complementary', { name: 'Brett' }).query()).toBeNull();
});

it('takes the OGS game linked by hand on Live (Codex, 13.12.2026)', async () => {
	const { ogsTvSource } = await import('#lib/model/OgsTvSource.ts');
	const observe = vi.spyOn(ogsTvSource, 'observeEvent').mockReturnValue(() => {});
	window.localStorage.setItem('gotv.ogsLinks', JSON.stringify({ cup: 99 }));
	mocked.url = new URL('http://localhost/stream?e=cup');
	await render(Page);
	// The board comes with the video (Codex review: before, it ran ahead).
	expect(observe).not.toHaveBeenCalled();
	await page.getByRole('button', { name: 'Stream laden' }).click();
	await expect.poll(() => observe.mock.calls.length).toBeGreaterThan(0);
	expect(observe.mock.calls[0][0]).toMatchObject({ id: 'cup', ogs_game_id: 99 });
});

it('only the official players, nothing else', async () => {
	mocked.url = new URL(
		'http://localhost/stream?u=' + encodeURIComponent('https://evil.example/') + '&t=x'
	);
	await render(Page);
	expect(document.querySelector('iframe')).toBeNull();
	await expect.element(page.getByText('Diese Übertragung gibt es nicht mehr.')).toBeVisible();
});

it('keeps the title readable in a narrow window, the buttons go below it (CI, 13.12.2026)', async () => {
	await page.viewport(360, 700);
	mocked.url = new URL('http://localhost/stream?e=cup&d=30');
	await render(Page);
	await page.getByRole('button', { name: 'Stream laden' }).click();
	const title = page.getByRole('heading', { name: 'Herbstpokal' });
	await expect.element(title).toBeVisible();
	const heading = title.element();
	expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth);
	expect(document.querySelector('.bar')!.scrollWidth).toBeLessThanOrEqual(360);
	await page.viewport(414, 896);
});

it('leaves the board and its move bar enough width in a flat window (Codex, 14.12.2026)', async () => {
	await page.viewport(800, 260);
	mocked.url = new URL('http://localhost/stream?e=cup&d=30');
	await render(Page);
	await page.getByRole('button', { name: 'Stream laden' }).click();
	const side = page.getByRole('complementary', { name: 'Brett' });
	await expect.element(side).toBeVisible();
	// Four buttons and a bit of the slider (MiniStreamBoard test: 250 px).
	expect(side.element().getBoundingClientRect().width).toBeGreaterThanOrEqual(250);
	await page.viewport(414, 896);
});
