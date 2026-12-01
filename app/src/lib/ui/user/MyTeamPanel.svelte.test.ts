// "Meine Mannschaft" (user, 01.12.2026): four names in the settings, on
// Beobachten only the match-day switch, and the notice when boards wait.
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
import MyTeamBanner from './MyTeamBanner.svelte';
import MyTeamPanel from './MyTeamPanel.svelte';
import MyTeamSettings from './MyTeamSettings.svelte';
import { myTeam } from './myTeam.svelte.ts';

describe('Meine Mannschaft', () => {
	beforeEach(() => {
		localStorage.clear();
		brought.length = 0;
		myTeam.setEnabled(false);
		myTeam.setPlayers([]);
		myTeam.setMatchDay(false);
		app.state = {
			...getInitialState({ status: 'loggedIn', network: 'online', retryTimes: 0 }),
			currentUser: { name: 'andy1975', rank: '1d' }
		};
	});

	afterEach(() => myTeam.setEnabled(false));

	it('turns the function on in the settings and saves four names', async () => {
		await render(MyTeamSettings);
		// The steps stand there before the switch is on.
		await expect.element(page.getByText('So funktioniert es')).toBeVisible();
		await expect.element(page.getByText(/eine Herausforderung anklicken/)).toBeVisible();
		await expect.element(page.getByRole('textbox', { name: 'Spieler 1' })).not.toBeInTheDocument();
		await page.getByRole('checkbox', { name: /Mannschaftsfunktion aktivieren/ }).click();
		expect(myTeam.enabled).toBe(true);
		await expect.element(page.getByRole('textbox', { name: 'Spieler 4' })).toBeVisible();
		await expect.element(page.getByRole('textbox', { name: 'Spieler 5' })).not.toBeInTheDocument();
		await page.getByRole('textbox', { name: 'Spieler 1' }).fill('andy1975');
		await page.getByRole('textbox', { name: 'Spieler 2' }).fill('anna');
		await expect.poll(() => myTeam.players).toEqual(['andy1975', 'anna']);
		expect(
			(JSON.parse(localStorage.getItem('gotv.myTeam') ?? '{}') as { enabled: boolean }).enabled
		).toBe(true);
	});

	it('keeps the names when the function is turned off', async () => {
		myTeam.setEnabled(true);
		myTeam.setPlayers(['andy1975', 'anna']);
		await render(MyTeamSettings);
		await page.getByRole('checkbox', { name: /Mannschaftsfunktion aktivieren/ }).click();
		expect(myTeam.enabled).toBe(false);
		expect(myTeam.players).toEqual(['andy1975', 'anna']);
	});

	it('names an invalid KGS name', async () => {
		myTeam.setEnabled(true);
		await render(MyTeamSettings);
		await page.getByRole('textbox', { name: 'Spieler 1' }).fill('zu langer name');
		await expect.element(page.getByText(/Kein gültiger KGS-Name/)).toBeVisible();
	});

	it('shows on Beobachten only the match-day switch, and only with the function on', async () => {
		myTeam.setPlayers(['andy1975', 'anna']);
		const screen = await render(MyTeamPanel);
		await expect.element(page.getByRole('checkbox', { name: /Spieltag/ })).not.toBeInTheDocument();
		await screen.unmount();

		myTeam.setEnabled(true);
		await render(MyTeamPanel);
		await expect.element(page.getByRole('textbox')).not.toBeInTheDocument();
		await page.getByRole('checkbox', { name: /Spieltag/ }).click();
		expect(myTeam.isMatchDay()).toBe(true);
		await expect
			.element(page.getByText(/nicht mit einem Namen deiner Mannschaft/))
			.not.toBeInTheDocument();
	});

	it('says so when the account is not one of the team', async () => {
		myTeam.setEnabled(true);
		myTeam.setPlayers(['anna', 'bert']);
		myTeam.setMatchDay(true);
		await render(MyTeamPanel);
		await expect.element(page.getByText(/nicht mit einem Namen deiner Mannschaft/)).toBeVisible();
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
