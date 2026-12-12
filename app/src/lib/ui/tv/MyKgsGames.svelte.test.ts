// "Meine Partien auf KGS" under Nachspielen (user, 09.12.2026): the own
// finished games of the KGS archive, a click opens one for the analysis.
import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import MyKgsGames from './MyKgsGames.svelte';
import { saveEvaluation } from '#lib/model/savedEvaluations.ts';
import { parseSgf } from '#lib/model/sgf.ts';
import type { GameSummary } from '#lib/model/types.ts';

function summary(
	timestamp: string,
	black: string,
	white: string,
	extra: Partial<GameSummary> = {}
) {
	return {
		timestamp,
		type: 'ranked',
		rules: { size: 19, komi: 6.5 },
		players: { black: { name: black, rank: '1d' }, white: { name: white, rank: '2d' } },
		score: 'B+RESIGN',
		...extra
	} as GameSummary;
}

describe('MyKgsGames (09.12.2026)', () => {
	it('lists my finished games, newest first, and opens one through the local server', async () => {
		const onOpen = vi.fn();
		const games = [
			summary('2026-12-08T19:00:00.000Z', 'anna', 'andy1975', { score: 'W+TIME' }),
			summary('2026-12-09T20:25:00.000Z', 'andy1975', 'littlet'),
			summary('2026-12-09T21:00:00.000Z', 'andy1975', 'bert', { score: 'UNFINISHED' }),
			summary('2026-12-07T10:00:00.000Z', 'andy1975', 'carla', { private: true })
		];
		await render(MyKgsGames, { games, me: 'andy1975', onOpen });
		await expect
			.element(page.getByRole('heading', { name: 'Meine Partien auf KGS' }))
			.toBeVisible();
		const items = page.getByRole('button', { name: /^gegen / });
		const texts = items.elements().map((item) => item.textContent ?? '');
		expect(texts[0]).toContain('gegen littlet [2d]');
		expect(texts[0]).toContain('mit Schwarz');
		expect(texts[0]).toContain('S+Aufgabe');
		expect(texts[1]).toContain('gegen anna [1d]');
		// Unfinished (can go on - no KataGo) and private (not in KGS's public
		// archive) games are not listed.
		expect(items.elements()).toHaveLength(2);
		await page.getByRole('button', { name: /gegen littlet/ }).click();
		expect(onOpen).toHaveBeenCalledWith('/kgs-sgf/games/2026/12/9/littlet-andy1975.sgf');
		// Two games: nothing more to open.
		await expect
			.element(page.getByRole('button', { name: /^Alle Partien/ }))
			.not.toBeInTheDocument();
	});

	it('shows the ten latest and opens all the others right there (user, 09.12.2026)', async () => {
		const onOpen = vi.fn();
		const games = Array.from({ length: 13 }, (_, i) =>
			summary(`2026-11-${String(i + 10)}T10:00:00.000Z`, 'andy1975', `gegner${i + 1}`)
		);
		await render(MyKgsGames, { games, me: 'andy1975', onOpen });
		const items = () => page.getByRole('button', { name: /^gegen / }).elements();
		expect(items()).toHaveLength(10);
		expect(items()[0].textContent).toContain('gegner13');
		const all = page.getByRole('button', { name: 'Alle Partien (13)' });
		await expect.element(all).toHaveAttribute('aria-expanded', 'false');
		await all.click();
		await expect.element(all).toHaveAttribute('aria-expanded', 'true');
		expect(items()).toHaveLength(13);
		expect(items()[12].textContent).toContain('gegner1 ');
		await page.getByRole('button', { name: /gegen gegner1 / }).click();
		expect(onOpen).toHaveBeenCalledWith('/kgs-sgf/games/2026/11/10/gegner1-andy1975.sgf');
		await all.click();
		expect(items()).toHaveLength(10);
	});

	it('marks the evaluated games with my mistakes, also one evaluated meanwhile (12.12.2026)', async () => {
		window.localStorage.removeItem('gotv.gameEvaluations');
		const games = [
			summary('2026-12-08T19:00:00.000Z', 'anna', 'andy1975'),
			summary('2026-12-09T20:25:00.000Z', 'andy1975', 'littlet')
		];
		await render(MyKgsGames, { games, me: 'andy1975', onOpen: vi.fn() });
		const game = page.getByRole('button', { name: /^gegen littlet/ });
		await expect.element(game).toBeVisible();
		expect(document.body.textContent).not.toContain('ausgewertet');
		const mistake = { nodeId: 1, beforeNodeId: 0, pointsLost: 5, winRateLost: 0.1 };
		saveEvaluation(
			'url:/kgs-sgf/games/2026/12/9/littlet-andy1975.sgf',
			parseSgf('(;SZ[9];B[ee];W[cc];B[gg])'),
			null,
			{
				evals: [],
				confirmed: [
					{ ...mistake, move: 1, color: 'black' },
					{ ...mistake, move: 2, color: 'white' },
					{ ...mistake, move: 3, color: 'black' }
				],
				checked: 3
			}
		);
		// I was black there: the opponent's mistake does not count.
		await vi.waitFor(() =>
			expect(game.element().textContent).toContain('ausgewertet · 2 Fehler von dir')
		);
		expect(page.getByRole('button', { name: /^gegen anna/ }).element().textContent).not.toContain(
			'ausgewertet'
		);
		window.localStorage.removeItem('gotv.gameEvaluations');
	});

	it('shows nothing without finished games', async () => {
		await render(MyKgsGames, { games: [], me: 'andy1975', onOpen: vi.fn() });
		expect(document.body.textContent).not.toMatch(/Meine Partien/);
	});
});
