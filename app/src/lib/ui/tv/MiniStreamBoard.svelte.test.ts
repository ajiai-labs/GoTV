import { page } from 'vitest/browser';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { app } from '#lib/app.svelte.ts';
import { getInitialState } from '#lib/model/appState.ts';
import { ogsTvSource } from '#lib/model/OgsTvSource.ts';
import { parseSgf } from '#lib/model/sgf.ts';
import type { TvEvent } from '#lib/model/tv.ts';
import type { GameChannel } from '#lib/model/types.ts';
import MiniStreamBoard from './MiniStreamBoard.svelte';

type Listener = (game: GameChannel | null, error: string | null) => unknown;

const event: TvEvent = {
	id: 'cup',
	name: 'Cup',
	date_start: '2026-06-15',
	platform: 'twitch',
	stream_url: 'https://www.twitch.tv/somechannel',
	channel: { platform: 'twitch', id: 'somechannel' },
	ogs_players: ['anna', 'bert']
};

function ogsGame(moves: number): GameChannel {
	const tree = parseSgf('(;SZ[9];B[aa];W[bb];B[cc])');
	const node = tree.currentLine[moves];
	return {
		id: 7,
		type: 'free',
		tvSource: 'ogs',
		players: { black: { name: 'anna', rank: '2d' }, white: { name: 'bert', rank: '1d' } },
		tree: { ...tree, activeNode: node, currentNode: tree.currentLine[0] }
	} as GameChannel;
}

let listener: Listener | null = null;
const release = vi.fn();

beforeEach(() => {
	window.localStorage.clear();
	app.state = getInitialState({ status: 'loggedOut', network: 'online', retryTimes: 0 });
	vi.spyOn(ogsTvSource, 'observeEvent').mockImplementation((_event, next) => {
		listener = next;
		return release;
	});
});
afterEach(() => {
	vi.restoreAllMocks();
	vi.useRealTimers();
	listener = null;
});

it('shows the newest move of the broadcast board, and stops watching with the window', async () => {
	const view = await render(MiniStreamBoard, { event });
	await expect.element(page.getByText(/sobald die Partie beginnt/)).toBeVisible();
	listener?.(ogsGame(2), null);
	await expect.element(page.getByText('anna – bert · Zug 2')).toBeVisible();
	// The latest move, not the position the card had scrolled back to.
	listener?.(ogsGame(3), null);
	await expect.element(page.getByText('anna – bert · Zug 3')).toBeVisible();
	expect(document.querySelectorAll('.mini-board .stone').length).toBeGreaterThan(0);
	await view.unmount();
	expect(release).toHaveBeenCalledOnce();
});

it('lags behind like the card, so the board never shows a move before the video', async () => {
	window.localStorage.setItem('gotv.boardDelay', '30');
	vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
	await render(MiniStreamBoard, { event });
	listener?.(ogsGame(3), null);
	await expect.element(page.getByText(/eingestellten Verzögerung/)).toBeVisible();
	vi.advanceTimersByTime(31_000);
	await expect.element(page.getByText('anna – bert · Zug 3')).toBeVisible();
});
