import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { app } from '#lib/app.svelte.ts';
import type { AppActions } from '#lib/model/AppActions.ts';
import { getInitialState } from '#lib/model/appState.ts';
import {
	WATCH_TILES_PER_PAGE as N,
	watchTilePage,
	watchTilePages
} from '#lib/model/game/watchTiles.ts';
import { parseSgf } from '#lib/model/sgf.ts';
import type { GameChannel } from '#lib/model/types.ts';
import WatchTiles from './WatchTiles.svelte';
import { followed } from '#lib/ui/user/followed.svelte.ts';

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

describe('watch tile pages', () => {
	it('cuts the games into pages of 24 (user, 30.11.2026)', () => {
		expect(N).toBe(24);
		const ids = Array.from({ length: 2 * N + 6 }, (_, i) => i);
		expect(watchTilePages(0)).toBe(1);
		expect(watchTilePages(ids.length)).toBe(3);
		expect(watchTilePage(ids, 0)).toEqual(ids.slice(0, N));
		expect(watchTilePage(ids, 2)).toEqual(ids.slice(2 * N));
		expect(watchTilePage(ids, 9)).toEqual(ids.slice(2 * N)); // past the end: the last page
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

	it('does not open any game when showing or paging through the tiles', async () => {
		const games = Array.from({ length: 2 * N + 6 }, (_, i) => game(100 + i));
		const onSelect = vi.fn();
		const screen = await render(WatchTiles, { games, resetKey: '', onSelect });
		expect(document.querySelectorAll('.BoardPreview')).toHaveLength(N);
		await expect.element(page.getByText(`Seite 1 von 3 · ${games.length} Partien`)).toBeVisible();
		// The old automatic joins began after 400 ms.
		await new Promise((resolve) => setTimeout(resolve, 450));
		expect(actions.onViewGame).not.toHaveBeenCalled();

		await page.getByRole('button', { name: 'Weiter ›' }).click();
		await expect.element(page.getByText(`Seite 2 von 3 · ${games.length} Partien`)).toBeVisible();
		await new Promise((resolve) => setTimeout(resolve, 450));
		expect(actions.onViewGame).not.toHaveBeenCalled();
		expect(onSelect).not.toHaveBeenCalled();

		await screen.unmount();
		expect(actions.onUnviewGame).not.toHaveBeenCalled();
	});

	it('shows 12 a page when chosen', async () => {
		const games = Array.from({ length: 30 }, (_, i) => game(100 + i));
		await render(WatchTiles, { games, resetKey: '', pageSize: 12, onSelect: vi.fn() });
		expect(document.querySelectorAll('.BoardPreview')).toHaveLength(12);
		await expect.element(page.getByText('Seite 1 von 3 · 30 Partien')).toBeVisible();
	});

	it('shows a known board and opens only the tile that was clicked', async () => {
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
		await expect.element(page.getByText('Brett nach Klick')).toBeVisible();
		await expect.element(page.getByText(/Private Partie/)).toBeVisible();
		await page.getByRole('button', { name: /Brett nach Klick.*b2/ }).click();
		expect(onSelect).toHaveBeenCalledExactlyOnceWith(2);
		expect(actions.onViewGame).not.toHaveBeenCalled();
	});

	it('says a finished game has no board coming (01.12.2026: "Brett lädt …" stayed)', async () => {
		await render(WatchTiles, {
			games: [game(1, { over: true })],
			resetKey: '',
			onSelect: vi.fn()
		});
		await expect.element(page.getByText('Partie beendet – Klick zum Nachspielen')).toBeVisible();
		await expect.element(page.getByText('Brett nach Klick')).not.toBeInTheDocument();
	});

	it('puts games of followed players first, with a star', async () => {
		followed.names = ['w105'];
		const games = Array.from({ length: 30 }, (_, i) => game(100 + i));
		await render(WatchTiles, { games, resetKey: '', pageSize: 12, onSelect: vi.fn() });
		const first = document.querySelector('.BoardPreview') as HTMLElement;
		expect(first.dataset.gameId).toBe('105');
		expect(first.className).toContain('BoardPreview-marked');
		expect(first.textContent).toContain('★ w105');
		followed.names = [];
	});

	it('marks a game in byo-yomi on its tile', async () => {
		const games = [
			game(1, { clocks: { black: { time: 20, periodsLeft: 2 }, white: { time: 500 } } }),
			game(2)
		];
		await render(WatchTiles, { games, resetKey: '', onSelect: vi.fn() });
		const badges = document.querySelectorAll('.BoardPreview-badge');
		expect(badges).toHaveLength(1);
		expect(badges[0].textContent).toBe('Byo-Yomi');
	});
});
