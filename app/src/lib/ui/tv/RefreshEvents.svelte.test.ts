import { page } from 'vitest/browser';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { _resetTvEventsCache, fetchTvEvents } from '#lib/model/tv.ts';
import RefreshEvents from './RefreshEvents.svelte';

const schedule = (uid: string) =>
	`BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:${uid}\nDTSTART:20301212T140000Z\nSUMMARY:${uid}\nEND:VEVENT\nEND:VCALENDAR`;
const FILE = {
	events: [
		{
			id: 'twitch-egf-old',
			name: 'old',
			date_start: '2030-12-01',
			platform: 'twitch',
			stream_url: 'https://www.twitch.tv/europeangofederation',
			source: 'twitch-egf'
		}
	]
};
let asked: Array<string> = [];
let twitch: () => Promise<Response>;

beforeEach(() => {
	window.localStorage.clear();
	_resetTvEventsCache();
	asked = [];
	twitch = () => Promise.resolve(new Response(schedule('new')));
	vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
		const url = input instanceof Request ? input.url : input.toString();
		asked.push(url);
		return url.includes('api.twitch.tv')
			? twitch()
			: Promise.resolve(new Response(JSON.stringify(FILE)));
	});
});
afterEach(() => {
	vi.restoreAllMocks();
	_resetTvEventsCache();
	window.localStorage.clear();
});

it('asks Twitch only on the click and keeps the answer for the next loads', async () => {
	const onRefreshed = vi.fn();
	expect((await fetchTvEvents()).map((event) => event.id)).toEqual(['twitch-egf-old']);
	await render(RefreshEvents, { onRefreshed });
	await expect.element(page.getByText('Termine aus der täglichen Sammlung')).toBeVisible();
	expect(asked.some((url) => url.includes('twitch'))).toBe(false);

	await page.getByRole('button', { name: 'Aktualisieren' }).click();
	await expect.element(page.getByText(/^Stand: heute, .* Uhr · 3 neue Termine$/)).toBeVisible();
	expect(onRefreshed).toHaveBeenCalledOnce();
	expect((await fetchTvEvents()).map((event) => event.id)).toContain('twitch-egf-new');
	// A restart reads the older calendar file again: still there.
	_resetTvEventsCache();
	expect((await fetchTvEvents()).map((event) => event.id)).toContain('twitch-egf-new');

	await page.getByRole('button', { name: 'Aktualisieren' }).click();
	await expect.element(page.getByText(/· nichts Neues$/)).toBeVisible();
});

it('says so when Twitch does not answer, and keeps the dates', async () => {
	twitch = () => Promise.reject(new TypeError('offline'));
	await render(RefreshEvents, { onRefreshed: () => {} });
	await page.getByRole('button', { name: 'Aktualisieren' }).click();
	await expect.element(page.getByText(/^Twitch antwortet nicht/)).toBeVisible();
	expect((await fetchTvEvents()).map((event) => event.id)).toEqual(['twitch-egf-old']);
});
