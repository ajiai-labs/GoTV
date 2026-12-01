// "Meine Mannschaft" on Beobachten and the notice when boards wait.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';

const brought = vi.hoisted(() => [] as Array<number>);
vi.mock('#lib/gameWindows.ts', async (importOriginal) => ({
	...(await importOriginal<typeof import('#lib/gameWindows.ts')>()),
	loadGameWindows: () => true,
	bringToBoards: (id: number) => {
		brought.push(id);
		return brought.length === 1 ? 'shown' : 'added';
	}
}));

import { app } from '#lib/app.svelte.ts';
import { getInitialState } from '#lib/model/appState.ts';
import type { GameChannel } from '#lib/model/types.ts';
import MyTeamBanner from './MyTeamBanner.svelte';
import MyTeamPanel from './MyTeamPanel.svelte';
import { myTeam } from './myTeam.svelte.ts';

describe('Meine Mannschaft', () => {
	beforeEach(() => {
		localStorage.clear();
		brought.length = 0;
		myTeam.setPlayers([]);
		myTeam.setMatchDay(false);
		app.state = {
			...getInitialState({ status: 'loggedIn', network: 'online', retryTimes: 0 }),
			currentUser: { name: 'andy1975', rank: '1d' },
			activeGames: [
				{
					id: 7,
					type: 'ranked',
					moveNum: 31,
					players: { black: { name: 'anna', rank: '2d' }, white: { name: 'kim', rank: '3d' } }
				} as GameChannel
			]
		};
	});

	afterEach(() => myTeam.setMatchDay(false));

	it('saves the names, switches the match day on and shows who plays', async () => {
		await render(MyTeamPanel);
		await page.getByRole('textbox', { name: 'Spieler 1' }).fill('anna');
		await page.getByRole('textbox', { name: 'Spieler 2' }).fill('bert');
		await expect.poll(() => myTeam.players).toEqual(['anna', 'bert']);
		expect(
			(JSON.parse(localStorage.getItem('gotv.myTeam') ?? '{}') as { players: Array<string> })
				.players
		).toEqual(['anna', 'bert']);
		await expect.element(page.getByText(/spielt gegen kim \[3d\] · Zug 31/)).toBeVisible();
		await page.getByRole('checkbox', { name: /Spieltag/ }).click();
		expect(myTeam.isMatchDay()).toBe(true);
	});

	it('names an invalid KGS name', async () => {
		await render(MyTeamPanel);
		await page.getByRole('textbox', { name: 'Spieler 1' }).fill('zu langer name');
		await expect.element(page.getByText(/Kein gültiger KGS-Name/)).toBeVisible();
	});

	it('brings the waiting boards in with one click', async () => {
		myTeam.pending = [7, 8];
		await render(MyTeamBanner);
		await expect.element(page.getByText('Deine Mannschaft spielt: 2 neue Bretter')).toBeVisible();
		await page.getByRole('button', { name: 'In die Brettübersicht' }).click();
		expect(brought).toEqual([7, 8]);
		expect(myTeam.pending).toEqual([]);
	});
});
