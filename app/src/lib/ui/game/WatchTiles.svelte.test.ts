// Beobachten as tiles (user, 29.11.2026): all games one below the other
// with their board; GoTV joins only the games whose tile is on screen.
import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { app } from '#lib/app.svelte.ts';
import type { AppActions } from '#lib/model/AppActions.ts';
import { getInitialState } from '#lib/model/appState.ts';
import {
	WATCH_TILE_DWELL_MS,
	WATCH_TILES_MAX_JOINED,
	nextFollowed,
	readyTiles
} from '#lib/model/game/watchTiles.ts';
import { parseSgf } from '#lib/model/sgf.ts';
import type { GameChannel } from '#lib/model/types.ts';
import WatchTiles from './WatchTiles.svelte';

const LOGGED_IN = { status: 'loggedIn', network: 'online', retryTimes: 0 } as const;

function game(id: number, extra: Partial<GameChannel> = {}): GameChannel {
	return {
		id,
		type: 'free',
		moveNum: 10,
		players: { black: { name: 'b' + id, rank: '1d' }, white: { name: 'w' + id, rank: '2d' } },
		...extra
	} as GameChannel;
}

const viewed = (spy: ReturnType<typeof vi.fn>) => spy.mock.calls.map(([id]) => id as number);

describe('tiles to follow', () => {
	it('takes tiles on screen long enough, in list order, never private ones', () => {
		const games = Array.from({ length: 100 }, (_, i) => ({ id: i, private: i === 3 }));
		const now = 10_000;
		const enteredAt = new Map([
			[5, now - WATCH_TILE_DWELL_MS],
			[2, now - 5000],
			[3, now - 5000], // private
			[80, now - 100] // just scrolled past: not yet
		]);
		expect(readyTiles(games, enteredAt, now)).toEqual([2, 5]);
		const all = new Map(games.map((game) => [game.id, 0]));
		expect(readyTiles(games, all, now)).toHaveLength(WATCH_TILES_MAX_JOINED);
	});

	it('keeps boards scrolled away until the limit, the longest unseen go first', () => {
		const listed = new Set(Array.from({ length: 100 }, (_, i) => i));
		const top = Array.from({ length: 20 }, (_, i) => i);
		const bottom = Array.from({ length: 10 }, (_, i) => 90 + i);
		expect(nextFollowed([], top, listed)).toEqual(top);
		const after = nextFollowed(top, bottom, listed);
		expect(after).toHaveLength(WATCH_TILES_MAX_JOINED);
		expect(after.slice(-10)).toEqual(bottom);
		expect(after).not.toContain(0); // the first ones went
		// Scrolled back up: they come first again, nothing is lost twice.
		expect(nextFollowed(after, [0, 1], listed).slice(-2)).toEqual([0, 1]);
		// A game KGS no longer lists is let go.
		expect(nextFollowed([1, 2], [], new Set([2]))).toEqual([2]);
	});
});

describe('WatchTiles', () => {
	let actions: { onViewGame: ReturnType<typeof vi.fn>; onUnviewGame: ReturnType<typeof vi.fn> };

	beforeEach(() => {
		actions = { onViewGame: vi.fn(), onUnviewGame: vi.fn() };
		app.state = {
			...getInitialState(LOGGED_IN),
			currentUser: { name: 'viewer', rank: '3k' }
		};
		app._actions = actions as unknown as AppActions;
	});

	afterEach(() => {
		app._actions = null;
	});

	it('joins only the games on screen, and others once scrolled to', async () => {
		await page.viewport(1280, 800);
		const games = Array.from({ length: 120 }, (_, i) => game(100 + i));
		const screen = await render(WatchTiles, { games, onSelect: vi.fn() });
		expect(document.querySelectorAll('.BoardPreview')).toHaveLength(120);
		await expect.element(page.getByText('120 Partien')).toBeVisible();
		const wait = { timeout: WATCH_TILE_DWELL_MS + 2000 };
		await expect.poll(() => viewed(actions.onViewGame), wait).toContain(100);
		const first = viewed(actions.onViewGame);
		expect(first.length).toBeLessThan(60); // not all 120
		expect(first).not.toContain(219);

		window.scrollTo(0, document.documentElement.scrollHeight);
		await expect.poll(() => viewed(actions.onViewGame), wait).toContain(219);
		await expect.poll(() => viewed(actions.onUnviewGame), wait).toContain(100);

		await screen.unmount();
		// Leaving lets go of everything it joined.
		expect(new Set(viewed(actions.onUnviewGame))).toEqual(new Set(viewed(actions.onViewGame)));
		window.scrollTo(0, 0);
	});

	it('shows the board once KGS sent the game, and never joins a private game', async () => {
		const tree = parseSgf('(;SZ[9];B[ee])');
		const withBoard = game(1, {
			tree: { ...tree, activeNode: tree.currentLine[1], currentNode: tree.currentLine[1] }
		});
		const onSelect = vi.fn();
		await render(WatchTiles, {
			games: [withBoard, game(2), game(3, { private: true })],
			onSelect
		});
		expect(document.querySelectorAll('.BoardPreview svg')).toHaveLength(1);
		await expect.element(page.getByText('Brett lädt …')).toBeVisible();
		await expect.element(page.getByText(/Private Partie/)).toBeVisible();
		await expect
			.poll(() => viewed(actions.onViewGame), { timeout: WATCH_TILE_DWELL_MS + 1500 })
			.toEqual([1, 2]);
		(document.querySelectorAll('.BoardPreview')[1] as HTMLElement).click();
		expect(onSelect).toHaveBeenCalledWith(2);
	});
});
