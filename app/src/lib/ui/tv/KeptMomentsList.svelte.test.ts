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

	it('practises a kept position and forgets it (05.12.2026)', async () => {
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
		const onPractise = vi.fn();
		await render(KeptMomentsList, { onPractise });
		// Always straight to the question, also for a game with an address.
		await page.getByRole('button', { name: /Kravets – Jabarin/ }).click();
		expect(onPractise).toHaveBeenCalledWith(expect.objectContaining({ move: 126 }));
		// Without an address it cannot open.
		await expect.element(page.getByRole('button', { name: /Eingefügt/ })).toBeDisabled();
		await page.getByRole('button', { name: 'Zug 127 nicht mehr merken' }).click();
		await expect
			.element(page.getByRole('button', { name: /Kravets – Jabarin/ }))
			.not.toBeInTheDocument();
		expect(JSON.parse(localStorage.getItem('gotv.reviewMoments') || '[]')).toHaveLength(1);
	});

	it('opens a position kept with its own SGF as a question and offers the due ones (07.12.2026)', async () => {
		const now = Date.now();
		localStorage.setItem(
			'gotv.reviewMoments',
			JSON.stringify([
				{
					game: 'game:kgs-12',
					url: null,
					title: 'Ich – Du',
					move: 40,
					color: 'white',
					pointsLost: 6,
					savedAt: now - 1000,
					sgf: '(;SZ[19];B[pd];W[dp])'
				},
				{
					game: 'game:kgs-13',
					url: null,
					title: 'Später',
					move: 8,
					color: 'black',
					pointsLost: 3,
					savedAt: now - 1000,
					sgf: '(;SZ[19];B[pd])',
					box: 2,
					due: now + 3 * 24 * 60 * 60 * 1000
				}
			])
		);
		keptMoments.reload();
		const onPractise = vi.fn();
		await render(KeptMomentsList, { onPractise });
		await expect.element(page.getByText('1 fällig')).toBeVisible();
		await page.getByRole('button', { name: '1 Aufgabe üben' }).click();
		expect(onPractise).toHaveBeenCalledWith(null);
		await page.getByRole('button', { name: /Ich – Du/ }).click();
		expect(onPractise).toHaveBeenLastCalledWith(expect.objectContaining({ game: 'game:kgs-12' }));
	});
});
