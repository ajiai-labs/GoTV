import { page } from 'vitest/browser';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { _resetTvEventsCache, fetchTvEvents, refreshTvData } from '#lib/model/tv.ts';
import { loadTwitchAnswers } from '#lib/model/twitchSchedule.ts';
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

it('a slow earlier load never turns the refresh back (Codex review, 12.12.2026)', async () => {
	let late: (response: Response) => void = () => {};
	const first = new Promise<Response>((done) => (late = done));
	vi.mocked(globalThis.fetch).mockImplementationOnce(() => first);
	const automatic = fetchTvEvents();
	await refreshTvData();
	late(new Response(JSON.stringify({ events: [] })));
	await automatic;
	expect((await fetchTvEvents()).length).toBeGreaterThan(0);
});

it('each channel has its own age: one that stays silent does not get younger', async () => {
	const start = Date.now();
	await refreshTvData();
	expect(Object.keys(loadTwitchAnswers())).toHaveLength(3);
	const clock = vi.spyOn(Date, 'now').mockReturnValue(start + 23 * 60 * 60_000);
	let count = 0;
	twitch = () =>
		count++ === 1
			? Promise.resolve(new Response(schedule('later')))
			: Promise.reject(new TypeError('offline'));
	expect((await refreshTvData()).missing).toBe(2);
	clock.mockReturnValue(start + 25 * 60 * 60_000);
	expect(Object.keys(loadTwitchAnswers())).toEqual(['twitch-usgoweb']);
});

it('a calendar file that stops halfway does not lock the button (Codex, 19.12.2026)', async () => {
	// Runs out at once instead of after many seconds.
	vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => AbortSignal.abort(new Error('late')));
	let files = 0;
	vi.mocked(globalThis.fetch).mockImplementation((input, init) => {
		const url = input instanceof Request ? input.url : input.toString();
		if (url.includes('api.twitch.tv')) return Promise.reject(new TypeError('offline'));
		files++;
		// HTTP 200, then the body never ends - except through the signal.
		const response = new Response('{');
		response.json = () =>
			new Promise((_, reject) => {
				if (init?.signal?.aborted) reject(init.signal.reason as Error);
			});
		return Promise.resolve(response);
	});
	await render(RefreshEvents, { onRefreshed: () => {} });
	await page.getByRole('button', { name: 'Aktualisieren' }).click();
	await expect.element(page.getByRole('button', { name: 'Aktualisieren' })).toBeEnabled();
	await expect.element(page.getByRole('status')).not.toHaveTextContent('Stand:');
	expect(files).toBe(2); // GitHub, then the copy that came with GoTV
});
