import { page } from 'vitest/browser';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { TvEvent } from '#lib/model/tv.ts';
import { liveStream } from './liveStream.svelte.ts';

const goto = vi.hoisted(() => vi.fn());
vi.mock('$app/navigation', () => ({ goto }));

const { default: LiveStreamPlayer } = await import('./LiveStreamPlayer.svelte');
const { default: StreamEmbed } = await import('./StreamEmbed.svelte');

// The local day, as the app reads it: in UTC it is still yesterday after midnight.
const today = new Date().toLocaleDateString('sv-SE');
const event = (extra: Partial<TvEvent> = {}): TvEvent => ({
	id: 'cup',
	name: 'Herbstpokal',
	date_start: today,
	platform: 'twitch',
	stream_url: 'https://www.twitch.tv/somechannel',
	...extra
});
const player = () => document.querySelector('iframe');
const small = () => document.querySelector('.stream.small');

beforeEach(async () => {
	await page.viewport(1000, 800);
	window.localStorage.clear();
	// The small window inside GoTV (the setting; the default is a window of its own).
	window.localStorage.setItem('gotv.streamOnLeave', 'mini');
	goto.mockClear();
});
afterEach(async () => {
	await page.viewport(414, 896);
	liveStream.leavingPage = false;
	liveStream.close();
});

it('a livestream goes on in a small window and comes back into its card (user, 12.12.2026)', async () => {
	await render(LiveStreamPlayer);
	const card = await render(StreamEmbed, { event: event() });
	expect(player()).toBeNull(); // nothing before the click
	await page.getByRole('button', { name: 'Stream laden' }).click();
	await expect.poll(player).not.toBeNull();
	const first = player();
	expect(first?.src).toContain('player.twitch.tv/?channel=somechannel');
	// Over the place the card keeps free.
	await expect
		.poll(() => Math.round(first!.getBoundingClientRect().width))
		.toBe(Math.round(document.querySelector('.StreamEmbed-frame')!.getBoundingClientRect().width));
	expect(small()).toBeNull();

	liveStream.leavingPage = true;
	await card.unmount();
	liveStream.leavingPage = false;
	await expect.poll(small).not.toBeNull();
	expect(player()).toBe(first); // never loaded again: no new advertisement
	await page.getByRole('button', { name: 'Zurück zum Stream' }).click();
	expect(goto).toHaveBeenCalledWith(window.location.pathname);

	await render(StreamEmbed, { event: event() });
	await expect.poll(small).toBeNull();
	expect(player()).toBe(first);
});

it('can be made larger, moved by keyboard and closed', async () => {
	await render(LiveStreamPlayer);
	const card = await render(StreamEmbed, { event: event() });
	await page.getByRole('button', { name: 'Stream laden' }).click();
	liveStream.leavingPage = true;
	await card.unmount();
	await expect.poll(small).not.toBeNull();
	const width = small()!.getBoundingClientRect().width;
	const grip = document.querySelector<HTMLElement>('.grip')!;
	for (let i = 0; i < 3; i++) {
		grip.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
	}
	await expect.poll(() => small()!.getBoundingClientRect().width).toBeLessThan(width);
	await page.getByRole('button', { name: 'Stream beenden' }).click();
	await expect.poll(player).toBeNull();
});

it('stops when its card is closed on the same page, and for recordings', async () => {
	await render(LiveStreamPlayer);
	const live = await render(StreamEmbed, { event: event() });
	await page.getByRole('button', { name: 'Stream laden' }).click();
	await expect.poll(player).not.toBeNull();
	await live.unmount();
	await expect.poll(player).toBeNull();

	// An old event's video: its own player in the card, gone with it.
	const recording = await render(StreamEmbed, {
		event: event({ id: 'old', date_start: '2026-01-01' })
	});
	await page.getByRole('button', { name: 'Stream laden' }).click();
	await expect.poll(() => document.querySelector('.StreamEmbed-frame iframe')).not.toBeNull();
	liveStream.leavingPage = true;
	await recording.unmount();
	expect(player()).toBeNull();
});

it('one livestream at a time: the other card offers its stream again', async () => {
	await render(LiveStreamPlayer);
	await render(StreamEmbed, { event: event() });
	await page.getByRole('button', { name: 'Stream laden' }).click();
	await expect.poll(player).not.toBeNull();
	await render(StreamEmbed, {
		event: event({ id: 'two', name: 'Zweitpokal', stream_url: 'https://www.twitch.tv/other' })
	});
	await page.getByRole('button', { name: 'Stream laden' }).click();
	await expect.poll(() => player()?.src ?? '').toContain('channel=other');
	expect(document.querySelectorAll('iframe')).toHaveLength(1);
	await expect.element(page.getByRole('button', { name: 'Stream laden' })).toBeVisible();
});

it('goes into a window of its own and ends here (13.12.2026)', async () => {
	const open = vi.spyOn(window, 'open').mockReturnValue({} as Window);
	await render(LiveStreamPlayer);
	const card = await render(StreamEmbed, { event: event({ ogs_players: ['a', 'b'] }) });
	await page.getByRole('button', { name: 'Stream laden' }).click();
	await expect.poll(player).not.toBeNull();
	await page.getByRole('button', { name: 'In eigenem Fenster' }).click();
	expect(open).toHaveBeenCalledWith('/stream?e=cup', 'gotv-stream', 'popup,width=1100,height=560');
	await expect.poll(player).toBeNull();
	await card.unmount();
	// The browser kept the window shut: the stream stays here.
	open.mockReturnValue(null);
	await render(StreamEmbed, { event: event() });
	await page.getByRole('button', { name: 'Stream laden' }).click();
	await page.getByRole('button', { name: 'In eigenem Fenster' }).click();
	expect(player()).not.toBeNull();
});

it('by default goes into a window of its own when the page changes (user, 13.12.2026)', async () => {
	window.localStorage.removeItem('gotv.streamOnLeave');
	const open = vi.spyOn(window, 'open').mockReturnValue({} as Window);
	await render(LiveStreamPlayer);
	const card = await render(StreamEmbed, { event: event() });
	await page.getByRole('button', { name: 'Stream laden' }).click();
	await expect.poll(player).not.toBeNull();
	liveStream.leavingPage = true;
	await card.unmount();
	liveStream.leavingPage = false;
	expect(open).toHaveBeenCalledWith('/stream?e=cup', 'gotv-stream', 'popup,width=1100,height=560');
	await expect.poll(player).toBeNull();
	// The browser kept the window shut: the small window, as before.
	open.mockReturnValue(null);
	const again = await render(StreamEmbed, { event: event() });
	await page.getByRole('button', { name: 'Stream laden' }).click();
	liveStream.leavingPage = true;
	await again.unmount();
	liveStream.leavingPage = false;
	await expect.poll(small).not.toBeNull();
});

it('loads straight into a window of its own - one start, one advertisement (13.12.2026)', async () => {
	const open = vi.spyOn(window, 'open').mockReturnValue({} as Window);
	await render(LiveStreamPlayer);
	await render(StreamEmbed, { event: event() });
	await page.getByRole('button', { name: 'In eigenem Fenster laden' }).click();
	expect(open).toHaveBeenCalledWith('/stream?e=cup', 'gotv-stream', 'popup,width=1100,height=560');
	expect(player()).toBeNull(); // never played here
	// The browser kept it shut: here, as with "Stream laden".
	open.mockReturnValue(null);
	await page.getByRole('button', { name: 'In eigenem Fenster laden' }).click();
	await expect.poll(player).not.toBeNull();
});

it('one stream at a time: loading another straight into its window ends the one here (Codex, 13.12.2026)', async () => {
	const open = vi.spyOn(window, 'open').mockReturnValue({} as Window);
	await render(LiveStreamPlayer);
	await render(StreamEmbed, { event: event() });
	await page.getByRole('button', { name: 'Stream laden' }).click();
	await expect.poll(player).not.toBeNull();
	await render(StreamEmbed, { event: event({ id: 'other', name: 'Anderes' }) });
	await page.getByRole('button', { name: 'In eigenem Fenster laden' }).click();
	expect(open).toHaveBeenCalled();
	await expect.poll(player).toBeNull();
});
