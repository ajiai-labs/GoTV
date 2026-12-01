import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { GameSummary } from '#lib/model/types.ts';
import UserArchiveStats from './UserArchiveStats.svelte';

const games = [
	{
		timestamp: '2026-11-30T20:00:00Z',
		type: 'ranked',
		rules: { size: 19, komi: 6.5 },
		players: { black: { name: 'andy1975', rank: '1k' }, white: { name: 'kim', rank: '1d' } },
		score: 'B+RESIGN'
	},
	{
		timestamp: '2026-11-29T20:00:00Z',
		type: 'ranked',
		rules: { size: 19, komi: 6.5 },
		players: { black: { name: 'bert', rank: '2k' }, white: { name: 'andy1975', rank: '1k' } },
		score: 12.5
	}
] as Array<GameSummary>;

describe('UserArchiveStats', () => {
	it('shows the totals, the form and the groups', async () => {
		await render(UserArchiveStats, { games, player: 'andy1975' });
		await expect.element(page.getByText('1 gewonnen · 1 verloren · 50 %').first()).toBeVisible();
		await expect.element(page.getByText('aus 2 Partien')).toBeVisible();
		expect(
			[...document.querySelectorAll('.ArchiveStats-dot')].map((dot) => dot.textContent?.trim())
		).toEqual(['S', 'N']);
		await expect.element(page.getByRole('heading', { name: 'Nach Gegner' })).toBeVisible();
	});

	it('says when nothing is finished', async () => {
		await render(UserArchiveStats, { games: [], player: 'andy1975' });
		await expect.element(page.getByText('Im Archiv sind keine beendeten Partien.')).toBeVisible();
	});
});
