// On a match day the games of the team mates go into the Brettübersicht by
// themselves if it is open, otherwise they wait for one click (a browser
// opens no window without one).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { flushSync } from 'svelte';

const windows = vi.hoisted(() => ({ open: false, full: false, added: [] as Array<number> }));
vi.mock('#lib/gameWindows.ts', async (importOriginal) => ({
	...(await importOriginal<typeof import('#lib/gameWindows.ts')>()),
	loadGameWindows: () => true,
	addToOpenBoards: (id: number) => {
		if (!windows.open) return 'closed';
		if (windows.full) return 'full';
		windows.added.push(id);
		return 'added';
	}
}));

import { app } from '#lib/app.svelte.ts';
import { getInitialState } from '#lib/model/appState.ts';
import type { GameChannel } from '#lib/model/types.ts';
import MyTeamWatcher from './MyTeamWatcher.svelte';
import { myTeam } from './myTeam.svelte.ts';

function game(id: number, black: string, white: string): GameChannel {
	return {
		id,
		type: 'ranked',
		players: { black: { name: black }, white: { name: white } }
	} as GameChannel;
}

function setGames(games: Array<GameChannel>) {
	app.state = { ...app.state, activeGames: games };
	flushSync();
}

describe('MyTeamWatcher', () => {
	beforeEach(() => {
		localStorage.clear();
		windows.open = false;
		windows.full = false;
		windows.added = [];
		app.state = {
			...getInitialState({ status: 'loggedIn', network: 'online', retryTimes: 0 }),
			currentUser: { name: 'andy1975', rank: '1d' }
		};
		myTeam.setEnabled(true);
		myTeam.setPlayers(['andy1975', 'anna', 'bert']);
		myTeam.setMatchDay(false);
	});

	// Leave the team as other test files expect it (localStorage is shared).
	afterEach(() => {
		myTeam.setMatchDay(false);
		myTeam.setPlayers([]);
		myTeam.setEnabled(false);
	});

	it('does nothing without the match day', async () => {
		await render(MyTeamWatcher);
		setGames([game(1, 'anna', 'x')]);
		expect(myTeam.pending).toEqual([]);
	});

	it('does nothing for an account outside the team', async () => {
		myTeam.setMatchDay(true);
		app.state = { ...app.state, currentUser: { name: 'other', rank: '3k' } };
		await render(MyTeamWatcher);
		setGames([game(1, 'anna', 'x')]);
		expect(myTeam.pending).toEqual([]);
	});

	it('does nothing with the function turned off', async () => {
		myTeam.setMatchDay(true);
		myTeam.setEnabled(false);
		await render(MyTeamWatcher);
		setGames([game(1, 'anna', 'x')]);
		expect(myTeam.pending).toEqual([]);
		expect(myTeam.players).toEqual(['andy1975', 'anna', 'bert']);
	});

	it('leaves your own game to the preview', async () => {
		myTeam.setMatchDay(true);
		await render(MyTeamWatcher);
		setGames([game(1, 'andy1975', 'x'), game(2, 'anna', 'y')]);
		expect(myTeam.pending).toEqual([2]);
	});

	it('waits with the games while the overview is closed, then adds them once', async () => {
		myTeam.setMatchDay(true);
		await render(MyTeamWatcher);
		setGames([game(1, 'anna', 'x'), game(2, 'carl', 'y')]);
		expect(myTeam.pending).toEqual([1]);
		// Opened meanwhile: the waiting game goes in, a new one at once.
		windows.open = true;
		await vi.waitFor(() => expect(myTeam.pending).toEqual([]), { timeout: 4000 });
		setGames([game(1, 'anna', 'x'), game(3, 'z', 'bert')]);
		expect(windows.added).toEqual([1, 3]);
		// Taken off the overview (×) and still running: not brought again.
		setGames([game(1, 'anna', 'x'), game(3, 'z', 'bert'), game(4, 'q', 'r')]);
		expect(windows.added).toEqual([1, 3]);
	});

	it('forgets a waiting game that ended', async () => {
		myTeam.setMatchDay(true);
		await render(MyTeamWatcher);
		setGames([game(1, 'anna', 'x')]);
		expect(myTeam.pending).toEqual([1]);
		setGames([]);
		expect(myTeam.pending).toEqual([]);
	});

	it('does nothing after KGS ended the session (review 01.12.2026)', async () => {
		myTeam.setMatchDay(true);
		app.state = {
			...app.state,
			clientState: { status: 'loggedOut', network: 'online', retryTimes: 0 }
		};
		await render(MyTeamWatcher);
		setGames([game(1, 'anna', 'x')]);
		expect(myTeam.pending).toEqual([]);
	});

	it('keeps a game waiting while the overview is full, adds it once there is room', async () => {
		myTeam.setMatchDay(true);
		windows.open = true;
		windows.full = true;
		await render(MyTeamWatcher);
		setGames([game(1, 'anna', 'x')]);
		expect(myTeam.pending).toEqual([1]);
		windows.full = false;
		await vi.waitFor(() => expect(myTeam.pending).toEqual([]), { timeout: 4000 });
		expect(windows.added).toEqual([1]);
	});

	it('follows a team changed in another window', () => {
		localStorage.setItem(
			'gotv.myTeam',
			JSON.stringify({ enabled: true, players: ['andy1975', 'carl'], matchDay: null })
		);
		window.dispatchEvent(new StorageEvent('storage', { key: 'gotv.myTeam' }));
		expect(myTeam.players).toEqual(['andy1975', 'carl']);
	});
});
