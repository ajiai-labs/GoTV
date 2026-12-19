import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { summaries } from '#lib/model/__fixtures__/challenge.ts';
import GameSummaryList from './GameSummaryList.svelte';
import type { GameSummary } from '#lib/model/types.ts';

describe('GameSummaryList', () => {
	it('shows players, result and a game in play, and selects a game on click', async () => {
		const onSelect = vi.fn();
		await render(GameSummaryList, { games: summaries, player: 'gotvfan', onSelect });
		const items = page.getByRole('button');
		await expect.element(items.nth(0)).toMatchTextContent(/gotvfan\s*\[3k\]\s*bernd\s*\[5k\]/);
		// Won from gotvfan's view (white, won by resignation)
		await expect.element(items.nth(0)).toMatchTextContent('Gewonnen: W+Aufgabe');
		// The winner's name is bold, the loser's not (user, 06.12.2026).
		const weight = (selector: string) =>
			Number(getComputedStyle(items.nth(0).element().querySelector(selector)!).fontWeight);
		expect(weight('.GamePlayersList-player1')).toBeGreaterThanOrEqual(700);
		expect(weight('.GamePlayersList-player2')).toBeLessThan(600);
		await expect.element(items.nth(1)).toMatchTextContent('Läuft gerade');
		// Open on KGS right now: bold, as in CGoban's "Fortsetzen" list.
		await expect.element(items.nth(1)).toHaveClass('GameSummaryList-item-open');
		await expect.element(items.nth(0)).not.toHaveClass('GameSummaryList-item-open');
		await items.nth(1).click();
		expect(onSelect).toHaveBeenCalledWith(summaries[1]);
	});

	it('renders long archives completely', async () => {
		const games = Array.from({ length: 20 }, (_, i) => ({
			...summaries[0],
			timestamp: `2026-10-${String(i + 1).padStart(2, '0')}T18:00:00.000Z`
		}));
		await render(GameSummaryList, { games, onSelect: vi.fn() });
		await expect.poll(() => page.getByRole('button').elements().length).toBe(20);
	});

	it('the date first, in one column: the days are seen at a glance (Nutzer 19.12.2026)', async () => {
		const games = [
			{ ...summaries[0], timestamp: '2026-12-09T21:54:00.000Z' },
			{ ...summaries[0], timestamp: '2026-12-19T07:51:00.000Z', score: 8.5 }
		];
		await render(GameSummaryList, { games, player: 'gotvfan', onSelect: vi.fn() });
		await expect.poll(() => page.getByRole('button').elements().length).toBe(2);
		const rows = page.getByRole('button').elements();
		const parts = rows.map((row) => ({
			date: row.querySelector('.GameSummaryList-item-date')!,
			result: row.querySelector('.GameSummaryList-item-result')!
		}));
		for (const { date, result } of parts)
			expect(date.compareDocumentPosition(result) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		// a short date ("9. Dez.") and a long one ("19. Dez."): the results still line up
		const left = parts.map(({ result }) => Math.round(result.getBoundingClientRect().left));
		expect(left[0]).toBe(left[1]);
	});

	it('ticks for the games that may be picked, none for the rest; full: no more (Nutzer 19.12.2026)', async () => {
		const onToggle = vi.fn();
		const games = [
			{ ...summaries[0], timestamp: '2026-12-09T21:54:00.000Z' },
			{ ...summaries[0], timestamp: '2026-12-10T21:54:00.000Z' },
			{ ...summaries[0], timestamp: '2026-12-11T21:54:00.000Z', private: true }
		];
		const { rerender } = await render(GameSummaryList, {
			games,
			onSelect: vi.fn(),
			pick: {
				canPick: (game: GameSummary) => !game.private,
				picked: [],
				onToggle,
				full: false
			}
		});
		const boxes = page.getByRole('checkbox');
		await expect.poll(() => boxes.elements().length).toBe(2);
		await boxes.nth(1).click();
		expect(onToggle).toHaveBeenCalledWith(games[1]);
		await rerender({
			pick: {
				canPick: (game: GameSummary) => !game.private,
				picked: [games[1].timestamp],
				onToggle,
				full: true
			}
		});
		await expect.element(boxes.nth(1)).toBeChecked();
		await expect.element(boxes.nth(0)).toBeDisabled();
		await expect.element(boxes.nth(1)).toBeEnabled();
	});
});
