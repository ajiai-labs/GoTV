import { page } from 'vitest/browser';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { app } from '#lib/app.svelte.ts';
import { getInitialState } from '#lib/model/appState.ts';
import { liveStream } from '#lib/ui/tv/liveStream.svelte.ts';

const mocked = vi.hoisted(() => ({ events: [] as Array<Record<string, unknown>> }));
const CHANNEL = {
	id: 'egf',
	name: 'EGF',
	platform: 'twitch',
	channel_id: 'somechannel',
	url: 'https://www.twitch.tv/somechannel'
};

// events.json without the network: the raw entries, validated as usual.
vi.mock('#lib/model/tv.ts', async (importOriginal) => {
	const original = await importOriginal<typeof import('#lib/model/tv.ts')>();
	return {
		...original,
		fetchTvEvents: () =>
			Promise.resolve(mocked.events.map((raw) => original.validateTvEvent(raw)).filter(Boolean)),
		fetchTvChannels: () => Promise.resolve([original.validateTvChannel(CHANNEL)].filter(Boolean)),
		fetchTvVideos: () => Promise.resolve([])
	};
});
vi.mock('$app/navigation', () => ({ goto: vi.fn() }));

const { default: Page } = await import('./+page.svelte');
const { default: LiveStreamPlayer } = await import('#lib/ui/tv/LiveStreamPlayer.svelte');

const NOON = new Date(2026, 11, 12, 12).getTime();
const MINUTE = 60_000;
const cup = (id: string, name: string, start: number, minutes = 60) => ({
	id,
	name,
	date_start: '2026-12-12',
	start: new Date(start).toISOString(),
	duration_minutes: minutes,
	platform: 'twitch',
	stream_url: 'https://www.twitch.tv/somechannel'
});
const player = () => document.querySelector('iframe');
const small = () => document.querySelector('.stream.small');
const card = () => document.querySelector('.live-broadcast');

let minute: () => void = () => {};
// The page's own minute timer, at a given time.
function at(time: number) {
	vi.setSystemTime(time);
	minute();
}

beforeEach(async () => {
	await page.viewport(1000, 800);
	window.localStorage.clear();
	app.state = getInitialState({ status: 'loggedOut', network: 'online', retryTimes: 0 });
	vi.useFakeTimers({ toFake: ['Date'], now: NOON });
	const setTimer = window.setInterval.bind(window);
	vi.spyOn(window, 'setInterval').mockImplementation(((run: () => void, ms?: number) => {
		if (ms === MINUTE) minute = run;
		return setTimer(run, ms);
	}) as typeof window.setInterval);
});
afterEach(async () => {
	vi.restoreAllMocks();
	vi.useRealTimers();
	liveStream.close();
	window.localStorage.clear();
	await page.viewport(414, 896);
});

it('a stream playing on a channel goes on when its broadcast begins and ends (Codex, 19.12.2026)', async () => {
	mocked.events = [
		cup('first', 'Herbstpokal', NOON + 60 * MINUTE),
		cup('second', 'Winterpokal', NOON + 150 * MINUTE)
	];
	await render(LiveStreamPlayer);
	await render(Page);
	await page.getByRole('button', { name: 'Stream laden' }).click();
	await expect.poll(player).not.toBeNull();
	const stream = player();
	expect(card()).toBeNull();

	at(NOON + 50 * MINUTE); // the broadcast card, with the stream inside
	await expect.poll(() => card()?.textContent).toContain('Herbstpokal');
	await expect.poll(() => card()?.querySelector('.StreamEmbed-frame')).toBeTruthy();
	expect(liveStream.current?.event?.id).toBe('first');
	expect(player()).toBe(stream); // never loaded again: no new advertisement
	expect(small()).toBeNull();

	at(NOON + 125 * MINUTE); // over: the channel card again, still playing
	await expect.poll(card).toBeNull();
	expect(player()).toBe(stream);
	await expect.poll(() => document.querySelector('.ChannelCard .StreamEmbed-frame')).toBeTruthy();
	expect(small()).toBeNull();

	at(NOON + 140 * MINUTE); // and the next one
	await expect.poll(() => card()?.textContent).toContain('Winterpokal');
	expect(liveStream.current?.event?.id).toBe('second');
	expect(player()).toBe(stream);
	expect(small()).toBeNull();
	await page.getByRole('button', { name: 'Übertragung schließen' }).click();
	await expect.poll(player).toBeNull();
});

it('goes on when one broadcast follows the other without a break', async () => {
	mocked.events = [
		cup('first', 'Herbstpokal', NOON, 60),
		cup('second', 'Winterpokal', NOON + 90 * MINUTE)
	];
	await render(LiveStreamPlayer);
	await render(Page);
	await expect.poll(() => card()?.textContent).toContain('Herbstpokal');
	await page.getByRole('button', { name: 'Stream laden' }).click();
	await expect.poll(player).not.toBeNull();
	const stream = player();
	at(NOON + 80 * MINUTE);
	await expect.poll(() => card()?.textContent).toContain('Winterpokal');
	await expect.poll(() => liveStream.current?.event?.id).toBe('second');
	expect(player()).toBe(stream);
	expect(small()).toBeNull();
	await expect.poll(() => card()?.querySelector('.StreamEmbed-frame')).toBeTruthy();
});
