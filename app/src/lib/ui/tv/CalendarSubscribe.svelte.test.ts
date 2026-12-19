import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import CalendarSubscribe from './CalendarSubscribe.svelte';
import { countries } from './countries.svelte.ts';

const BASE = 'https://raw.githubusercontent.com/ajiai-labs/GoTV/master/public/tv/';
const webcal = (url: string) => url.replace('https:', 'webcal:');

describe('CalendarSubscribe: tournaments in your own calendar (Nutzer 19.12.2026)', () => {
	afterEach(() => {
		countries.set([]);
		localStorage.clear();
		vi.unstubAllGlobals();
	});

	it('no country chosen: all tournaments - Google, any calendar app, the address to copy', async () => {
		const writeText = vi.fn(() => Promise.resolve());
		vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
		await render(CalendarSubscribe);
		const all = page.getByRole('group', { name: 'Alle Turniere' });
		const google = all.getByRole('link', { name: 'In Google Kalender abonnieren' });
		await expect.element(google).toHaveAttribute('target', '_blank');
		expect(new URL(google.element().getAttribute('href') ?? '').searchParams.get('cid')).toBe(
			webcal(BASE + 'turniere.ics')
		);
		await expect
			.element(all.getByRole('link', { name: 'In Kalender-App öffnen' }))
			.toHaveAttribute('href', webcal(BASE + 'turniere.ics'));
		await all.getByRole('button', { name: 'Adresse kopieren' }).click();
		expect(writeText).toHaveBeenCalledWith(BASE + 'turniere.ics');
		await expect.element(all.getByRole('button', { name: 'Kopiert' })).toBeVisible();
		await expect.element(page.getByText(/Wähle oben dein Land/)).toBeVisible();
	});

	it('countries chosen: one calendar each, one for online, and still all', async () => {
		countries.set(['DE', 'FR']);
		await render(CalendarSubscribe);
		for (const [name, file] of [
			['Deutschland', 'kalender/de.ics'],
			['Frankreich', 'kalender/fr.ics'],
			['Online-Turniere und Übertragungen', 'kalender/online.ics'],
			['Alle Turniere', 'turniere.ics']
		]) {
			await expect
				.element(
					page.getByRole('group', { name }).getByRole('link', { name: 'In Kalender-App öffnen' })
				)
				.toHaveAttribute('href', webcal(BASE + file));
		}
		await expect.element(page.getByText(/Wähle oben dein Land/)).not.toBeInTheDocument();
	});
});
