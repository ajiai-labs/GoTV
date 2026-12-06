import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import ClassicGames from './ClassicGames.svelte';

describe('ClassicGames (06.12.2026)', () => {
	it('opens an AlphaGo game, and Lee Sedol game 2 at move 37', async () => {
		const onOpen = vi.fn();
		await render(ClassicGames, { group: 'alphago', onOpen });
		await expect.element(page.getByRole('heading', { name: 'AlphaGo (2015–2017)' })).toBeVisible();
		await page.getByRole('button', { name: /Fan Hui – AlphaGo/ }).click();
		expect(onOpen).toHaveBeenLastCalledWith(
			expect.stringMatching(/\/tv\/klassiker\/alphago-fanhui-2015\.sgf$/)
		);
		await page.getByRole('button', { name: 'AlphaGo – Lee Sedol bei Zug 37 öffnen' }).click();
		expect(onOpen).toHaveBeenLastCalledWith(
			expect.stringMatching(/alphago-leesedol-2016-2\.sgf$/),
			37
		);
		// No results in the list (no spoiler).
		expect(document.body.textContent).not.toMatch(/[BW]\+/);
	});

	it('lists the classics of the Edo period with what they are known for', async () => {
		await render(ClassicGames, { group: 'history', onOpen: vi.fn() });
		await expect
			.element(page.getByRole('heading', { name: 'Klassiker der Edo-Zeit' }))
			.toBeVisible();
		await expect.element(page.getByText('1846 · die „Partie der roten Ohren“')).toBeVisible();
		await expect.element(page.getByRole('button', { name: /bei Zug 127 öffnen/ })).toBeVisible();
		await expect
			.element(page.getByRole('link', { name: 'homepages.cwi.nl/~aeb/go' }))
			.toBeVisible();
	});
});
