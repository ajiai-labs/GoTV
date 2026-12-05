import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import KeptMomentsList from './KeptMomentsList.svelte';
import { keptMoments } from './keptMoments.svelte.ts';

describe('KeptMomentsList', () => {
	afterEach(() => {
		localStorage.clear();
		keptMoments.reload();
	});

	it('opens a kept position at its move and forgets it (05.12.2026)', async () => {
		localStorage.setItem(
			'gotv.reviewMoments',
			JSON.stringify([
				{
					game: 'url:/tv/em.sgf',
					url: '/tv/em.sgf',
					title: 'Kravets – Jabarin',
					move: 126,
					color: 'black',
					pointsLost: 27.5,
					savedAt: 2
				},
				{
					game: 'text:abc',
					url: null,
					title: 'Eingefügt',
					move: 40,
					color: 'white',
					pointsLost: 3,
					savedAt: 1
				}
			])
		);
		keptMoments.reload();
		const onOpen = vi.fn();
		await render(KeptMomentsList, { onOpen });
		await page.getByRole('button', { name: /Kravets – Jabarin/ }).click();
		expect(onOpen).toHaveBeenCalledWith('/tv/em.sgf', 126);
		// Without an address it cannot open.
		await expect.element(page.getByRole('button', { name: /Eingefügt/ })).toBeDisabled();
		await page.getByRole('button', { name: 'Zug 127 nicht mehr merken' }).click();
		await expect
			.element(page.getByRole('button', { name: /Kravets – Jabarin/ }))
			.not.toBeInTheDocument();
		expect(JSON.parse(localStorage.getItem('gotv.reviewMoments') || '[]')).toHaveLength(1);
	});
});
