import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import CalendarEventCard from './CalendarEventCard.svelte';
import type { TvEvent } from '#lib/model/tv.ts';

const NOW = new Date(2026, 10, 22, 18, 30).getTime();

const SPEED_GO: TvEvent = {
	id: 'speedgo',
	name: 'Speed Go: Surma gegen Ovsiienko',
	date_start: '2026-11-22',
	start: new Date(2026, 10, 22, 18).toISOString(),
	duration_minutes: 180,
	platform: 'twitch',
	stream_url: 'https://www.twitch.tv/europeangofederation',
	channel: { platform: 'twitch', id: 'europeangofederation' },
	notes: 'Finale der Saison',
	ogs_players: ['mateusz.surma1995', 'OvsiienkoVsevolod']
};

const HUNGARIAN_OPEN: TvEvent = {
	id: 'egf-calendar-hungarian-open-go-championship-2026-2026-11-21',
	name: 'Hungarian Open Go Championship 2026',
	date_start: '2026-11-21',
	date_end: '2026-11-22',
	platform: 'other',
	stream_url: 'https://goszovetseg.hu/?page=competition',
	winner: 'Pal Balogh 7d (HU)',
	results_url: 'https://example.org/results'
};

describe('CalendarEventCard', () => {
	it('the way there: a link to Google Maps, until the tournament is over (Nutzer 28.12.2026)', async () => {
		const event = { ...HUNGARIAN_OPEN, id: 'orsay', country: 'FR', city: 'Orsay' };
		const { unmount } = await render(CalendarEventCard, { event, now: NOW });
		const link = page.getByRole('link', { name: 'Route in Google Maps' });
		await expect
			.element(link)
			.toHaveAttribute(
				'href',
				'https://www.google.com/maps/dir/?api=1&destination=Orsay%2C+France'
			);
		await expect.element(link).toHaveAttribute('rel', 'noopener noreferrer');
		await unmount();
		await render(CalendarEventCard, { event, now: NOW + 7 * 24 * 3600 * 1000 });
		await expect.element(page.getByText('Vor Ort · Orsay, Frankreich')).toBeVisible();
		expect(link.query()).toBeNull();
	});

	it('where a tournament is: on site with city and country, or online (Nutzer 19.12.2026)', async () => {
		const onSite = { ...HUNGARIAN_OPEN, id: 'orsay', country: 'FR', city: 'Orsay' };
		const { unmount } = await render(CalendarEventCard, { event: onSite, now: NOW });
		await expect.element(page.getByText('Vor Ort · Orsay, Frankreich')).toBeVisible();
		await unmount();
		await render(CalendarEventCard, {
			event: { ...HUNGARIAN_OPEN, id: 'liga', country: 'DE', online: true },
			now: NOW
		});
		await expect.element(page.getByText('Online-Turnier')).toBeVisible();
		await expect.element(page.getByText(/Vor Ort/)).not.toBeInTheDocument();
	});

	it('a coming or running tournament goes into your calendar: Google or a file (Nutzer 19.12.2026)', async () => {
		const clicked: Array<string> = [];
		const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
			this: HTMLAnchorElement
		) {
			clicked.push(this.download);
		});
		await render(CalendarEventCard, { event: SPEED_GO, now: NOW });
		const google = page.getByRole('link', { name: 'In Google Kalender' });
		await expect.element(google).toHaveAttribute('target', '_blank');
		const href = new URL(google.element().getAttribute('href') ?? '');
		expect(href.host).toBe('calendar.google.com');
		expect(href.searchParams.get('text')).toBe(SPEED_GO.name);
		await page.getByRole('button', { name: 'Kalenderdatei (.ics)' }).click();
		expect(clicked).toEqual(['speedgo.ics']);
		click.mockRestore();
	});

	it('no calendar buttons once a tournament is over', async () => {
		await render(CalendarEventCard, {
			event: HUNGARIAN_OPEN,
			now: new Date(2026, 10, 28).getTime()
		});
		await expect.element(page.getByText('Ergebnis anzeigen')).toBeVisible();
		await expect
			.element(page.getByRole('link', { name: 'In Google Kalender' }))
			.not.toBeInTheDocument();
	});

	it('shows the winner of a finished tournament only on request', async () => {
		await render(CalendarEventCard, {
			event: HUNGARIAN_OPEN,
			now: new Date(2026, 10, 28).getTime()
		});
		await expect.element(page.getByText(/Pal Balogh/)).not.toBeInTheDocument();
		await expect
			.element(page.getByRole('link', { name: 'Ergebnisse' }))
			.toHaveAttribute('href', 'https://example.org/results');
		await page.getByRole('button', { name: 'Ergebnis anzeigen' }).click();
		await expect.element(page.getByText('Sieger: Pal Balogh 7d (HU)')).toBeVisible();
	});

	it('shows no result before the tournament is over', async () => {
		await render(CalendarEventCard, {
			event: HUNGARIAN_OPEN,
			now: new Date(2026, 10, 21, 12).getTime()
		});
		await expect
			.element(page.getByRole('button', { name: 'Ergebnis anzeigen' }))
			.not.toBeInTheDocument();
	});

	it('shows name, badge, notes and board status', async () => {
		await render(CalendarEventCard, { event: SPEED_GO, now: NOW });
		await expect
			.element(page.getByRole('heading', { name: 'Speed Go: Surma gegen Ovsiienko' }))
			.toBeVisible();
		await expect.element(page.getByText('Twitch', { exact: true })).toBeVisible();
		await expect.element(page.getByText('Finale der Saison')).toBeVisible();
		await expect.element(page.getByText('OGS-Zuordnung hinterlegt', { exact: true })).toBeVisible();
		// Without a star handler there is no star.
		expect(document.querySelector('.FavoriteStar')).toBeNull();
	});

	it('loads the stream only after a click and offers the chat in the live window', async () => {
		const onStreamLoad = vi.fn();
		await render(CalendarEventCard, { event: SPEED_GO, now: NOW, onStreamLoad });
		expect(document.querySelector('iframe')).toBeNull();
		await expect.element(page.getByRole('button', { name: 'Twitch-Chat anzeigen' })).toBeVisible();

		await page.getByRole('button', { name: 'Stream laden' }).click();
		expect(onStreamLoad).toHaveBeenCalledTimes(1);
		const frame = page.getByTitle('Speed Go: Surma gegen Ovsiienko', { exact: true });
		await expect.element(frame).toBeInTheDocument();
		expect(frame.element().getAttribute('src')).toContain('player.twitch.tv');
	});

	it('has no chat outside the live window and no player with showVideo false', async () => {
		const view = await render(CalendarEventCard, {
			event: SPEED_GO,
			now: new Date(2026, 10, 1).getTime()
		});
		await expect.element(page.getByRole('button', { name: 'Stream laden' })).toBeVisible();
		expect(document.querySelector('.StreamChat')).toBeNull();
		await view.rerender({ now: NOW, showVideo: false });
		await expect
			.element(page.getByRole('button', { name: 'Stream laden' }))
			.not.toBeInTheDocument();
		expect(document.querySelector('.StreamChat')).toBeNull();
	});

	it('counts linked boards', async () => {
		await render(CalendarEventCard, {
			event: SPEED_GO,
			now: NOW,
			boardCount: 1,
			ogsBoardCount: 2
		});
		await expect
			.element(page.getByText('Stream + 3 Bretter (KGS + OGS) · Live-Züge und Partiechat'))
			.toBeVisible();
	});

	it('toggles the star and opens a recorded SGF', async () => {
		const onToggleFavorite = vi.fn();
		const onOpenReplay = vi.fn();
		await render(CalendarEventCard, {
			event: { ...SPEED_GO, ogs_players: undefined, sgf_url: 'https://example.org/a.sgf' },
			now: NOW,
			favorite: true,
			onToggleFavorite,
			onOpenReplay
		});
		await page
			.getByRole('button', { name: 'Speed Go: Surma gegen Ovsiienko aus Mein GoTV entfernen' })
			.click();
		expect(onToggleFavorite).toHaveBeenCalledWith('speedgo');
		await expect.element(page.getByText('SGF-Brett zum Nachspielen verfügbar')).toBeVisible();
		await page.getByRole('button', { name: 'SGF nachspielen' }).click();
		expect(onOpenReplay).toHaveBeenCalledWith('https://example.org/a.sgf');
	});
});
