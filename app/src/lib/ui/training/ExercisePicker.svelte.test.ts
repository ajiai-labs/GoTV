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

	it('shows the kind of mistake and narrows the list to one (01.01.2027)', async () => {
		const kept = (move: number, kind?: string) => ({
			game: 'url:/tv/em.sgf',
			url: '/tv/em.sgf',
			title: 'Kravets – Jabarin',
			move,
			color: 'black',
			pointsLost: 3,
			savedAt: 1,
			kind
		});
		keep([kept(20)]);
		await render(ExercisePicker);
		const filter = page.getByRole('combobox', { name: 'Fehlerart' });
		// No kind noted yet: nothing to narrow by.
		expect(filter.query()).toBeNull();
		keep([kept(20, 'cut'), kept(40, 'slow'), kept(60)]);
		await expect.element(filter).toBeVisible();
		await filter.selectOptions('cut');
		await page.getByRole('button', { name: /Kravets – Jabarin/ }).click();
		const row = page.getByRole('button', { name: /^Zug 21 ·/ });
		await expect
			.poll(() => row.element().textContent.replace(/\s+/g, ' '))
			.toContain('Schnitt übersehen');
		expect(page.getByRole('button', { name: /^Zug 41 ·/ }).query()).toBeNull();
		await page.getByRole('button', { name: 'Diese Aufgabe üben' }).click();
		expect(repeatSession.queue).toHaveLength(1);
		// The last one of its kind goes: everything again.
		await page.getByRole('button', { name: 'Zug 21 nicht mehr merken' }).click();
		await expect.element(filter).toHaveValue('');
	});
});
