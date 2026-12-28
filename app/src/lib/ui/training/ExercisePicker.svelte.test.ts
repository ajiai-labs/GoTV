import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
import { repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';

vi.mock('$app/navigation', () => ({ goto: vi.fn().mockResolvedValue(undefined) }));
const { default: ExercisePicker } = await import('./ExercisePicker.svelte');

function keep(list: Array<unknown>) {
	localStorage.setItem('gotv.reviewMoments', JSON.stringify(list));
	keptMoments.reload();
}

describe('ExercisePicker', () => {
	afterEach(() => {
		localStorage.clear();
		keptMoments.reload();
		repeatSession.end();
		repeatSession.picked = null;
	});

	it('practises a kept position and forgets it (05.12.2026)', async () => {
		keep([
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
		]);
		await render(ExercisePicker);
		await page.getByRole('button', { name: /Kravets – Jabarin/ }).click();
		expect(repeatSession.current).toMatchObject({ move: 126 });
		// Neither an address nor its position: it cannot open.
		await page.getByRole('button', { name: /Eingefügt/ }).click();
		await expect.element(page.getByRole('button', { name: /^Zug 41 ·/ })).toBeDisabled();
		expect(repeatSession.current).toMatchObject({ move: 126 });
		await page.getByRole('button', { name: /Kravets – Jabarin/ }).click();
		await page.getByRole('button', { name: 'Zug 127 nicht mehr merken' }).click();
		await expect
			.element(page.getByRole('button', { name: /Kravets – Jabarin/ }))
			.not.toBeInTheDocument();
		expect(JSON.parse(localStorage.getItem('gotv.reviewMoments') || '[]')).toHaveLength(1);
	});
});
