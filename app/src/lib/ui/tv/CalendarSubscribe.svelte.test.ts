import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import CalendarSubscribe from './CalendarSubscribe.svelte';

const FEED = 'https://raw.githubusercontent.com/ajiai-labs/GoTV/master/public/tv/turniere.ics';

describe('CalendarSubscribe: all tournaments in your calendar (Nutzer 19.12.2026)', () => {
	it('Google, any calendar app, and the address to copy', async () => {
		const writeText = vi.fn(() => Promise.resolve());
		vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
		await render(CalendarSubscribe);
		const google = page.getByRole('link', { name: 'In Google Kalender abonnieren' });
		await expect.element(google).toHaveAttribute('target', '_blank');
		expect(new URL(google.element().getAttribute('href') ?? '').searchParams.get('cid')).toBe(
			FEED.replace('https:', 'webcal:')
		);
		await expect
			.element(page.getByRole('link', { name: 'In Kalender-App öffnen' }))
			.toHaveAttribute('href', FEED.replace('https:', 'webcal:'));
		await expect
			.element(page.getByRole('textbox', { name: 'Adresse zum Abonnieren' }))
			.toHaveValue(FEED);
		await page.getByRole('button', { name: 'Adresse kopieren' }).click();
		expect(writeText).toHaveBeenCalledWith(FEED);
		await expect.element(page.getByRole('button', { name: 'Kopiert' })).toBeVisible();
		vi.unstubAllGlobals();
	});
});
