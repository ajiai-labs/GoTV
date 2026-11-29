// Beobachten as tiles (user, 29.11.2026): twelve games per page with their
// board; GoTV joins only the games on screen.
import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { app } from '#lib/app.svelte.ts';
import type { AppActions } from '#lib/model/AppActions.ts';
import { getInitialState } from '#lib/model/appState.ts';
import {
	WATCH_TILES_JOIN_DELAY_MS,
	watchTilePage,
	watchTilePages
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

describe('watch tile pages', () => {
	it('cuts the games into pages of twelve', () => {
		const ids = Array.from({ length: 30 }, (_, i) => i);
		expect(watchTilePages(0)).toBe(1);
		expect(watchTilePages(30)).toBe(3);
		expect(watchTilePage(ids, 0)).toEqual(ids.slice(0, 12));
		expect(watchTilePage(ids, 2)).toEqual(ids.slice(24));
		expect(watchTilePage(ids, 9)).toEqual(ids.slice(24)); // past the end: the last page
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

	it('joins only the twelve games on screen, and the next page instead', async () => {
		const games = Array.from({ length: 30 }, (_, i) => game(100 + i));
		const screen = await render(WatchTiles, { games, resetKey: '', onSelect: vi.fn() });
		expect(document.querySelectorAll('.BoardPreview')).toHaveLength(12);
		await expect.element(page.getByText('Seite 1 von 3 · 30 Partien')).toBeVisible();
		await expect
			.poll(() => viewed(actions.onViewGame), { timeout: WATCH_TILES_JOIN_DELAY_MS + 1000 })
			.toHaveLength(12);
		expect(viewed(actions.onViewGame)).toEqual(games.slice(0, 12).map((g) => g.id));

		await page.getByRole('button', { name: 'Weiter ›' }).click();
		await expect.poll(() => viewed(actions.onViewGame), { timeout: 2000 }).toHaveLength(24);
		expect(viewed(actions.onUnviewGame)).toEqual(games.slice(0, 12).map((g) => g.id));

		await screen.unmount();
		expect(viewed(actions.onUnviewGame)).toHaveLength(24); // leaving lets all go
	});

	it('shows the board once KGS sent the game, and never joins a private game', async () => {
		const tree = parseSgf('(;SZ[9];B[ee])');
		const withBoard = game(1, {
			tree: { ...tree, activeNode: tree.currentLine[1], currentNode: tree.currentLine[1] }
		});
		const onSelect = vi.fn();
		await render(WatchTiles, {
			games: [withBoard, game(2), game(3, { private: true })],
			resetKey: '',
			onSelect
		});
		expect(document.querySelectorAll('.BoardPreview svg')).toHaveLength(1);
		await expect.element(page.getByText('Brett lädt …')).toBeVisible();
		await expect.element(page.getByText(/Private Partie/)).toBeVisible();
		await expect
			.poll(() => viewed(actions.onViewGame), { timeout: WATCH_TILES_JOIN_DELAY_MS + 1000 })
			.toEqual([1, 2]);
		(document.querySelectorAll('.BoardPreview')[1] as HTMLElement).click();
		expect(onSelect).toHaveBeenCalledWith(2);
	});
});
