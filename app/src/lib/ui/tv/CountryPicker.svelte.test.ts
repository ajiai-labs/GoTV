import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import CountryPicker from './CountryPicker.svelte';
import { countries } from './countries.svelte.ts';

describe('CountryPicker: pick your country (Nutzer 19.12.2026)', () => {
	afterEach(() => {
		countries.set([]);
		localStorage.clear();
	});

	it('nothing chosen: all countries, and a hint to choose', async () => {
		await render(CountryPicker, { codes: ['FR', 'DE'] });
		await expect.element(page.getByText('Länder: alle')).toBeVisible();
		await expect.element(page.getByText(/Wähle dein Land/)).toBeVisible();
	});

	it('ticking countries narrows the calendar and is remembered', async () => {
		await render(CountryPicker, { codes: ['DE', 'FR'] });
		await page.getByText('Länder: alle').click();
		await page.getByRole('checkbox', { name: 'Deutschland' }).click();
		await page.getByRole('checkbox', { name: 'Frankreich' }).click();
		expect(countries.chosen).toEqual(['DE', 'FR']);
		expect(JSON.parse(localStorage.getItem('gotv.countries') ?? '[]')).toEqual(['DE', 'FR']);
		await expect.element(page.getByText('Länder: Deutschland, Frankreich')).toBeVisible();
		await page.getByRole('button', { name: 'Alle Länder' }).click();
		expect(countries.chosen).toEqual([]);
	});

	it('a chosen country with no tournament now stays to untick', async () => {
		countries.set(['IT']);
		await render(CountryPicker, { codes: ['DE'] });
		await page.getByText('Länder: Italien').click();
		await expect.element(page.getByRole('checkbox', { name: 'Italien' })).toBeChecked();
	});
});
