import { describe, expect, it } from 'vitest';
// The same cases tools/test_calendar_feed.py checks the subscription feed with:
// a downloaded event and a subscribed one are the same lines.
import shared from './__fixtures__/calendar-cases.json';
import {
	calendarFile,
	calendarFileName,
	eventLines,
	googleCalendarUrl,
	subscribeUrls
} from './calendarExport.ts';
import type { TvEvent } from './tv.ts';

const stamp = new Date(shared.stamp);
const cases = shared.cases as unknown as Array<{
	name: string;
	event: TvEvent;
	lines: Array<string> | null;
	google: string | null;
	location?: string | null;
}>;

describe('an event for your own calendar (Nutzer 19.12.2026)', () => {
	it.each(cases.map((item) => [item.name, item] as const))('%s', (_, item) => {
		expect(eventLines(item.event, stamp)).toEqual(item.lines);
	});

	it('the file: a calendar around the event, CRLF, no bare line feed', () => {
		const text = calendarFile(cases[0].event, stamp) ?? '';
		expect(text.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true);
		expect(text).toContain('\r\nUID:speedgo-2026-12-20-a-b@ajiai-labs.github.io\r\n');
		expect(text.endsWith('END:VCALENDAR\r\n')).toBe(true);
		expect(text.replaceAll('\r\n', '')).not.toContain('\n');
		expect(calendarFile(cases[cases.length - 1].event, stamp)).toBeNull();
	});

	it('the file name: the event id, nothing a file system would refuse', () => {
		expect(calendarFileName(cases[0].event)).toBe('speedgo-2026-12-20-a-b.ics');
		expect(calendarFileName({ ...cases[0].event, id: 'a/b:c' })).toBe('a-b-c.ics');
	});

	it('Google: the event filled in, the same times as the file', () => {
		for (const item of cases) {
			const url = googleCalendarUrl(item.event);
			if (!item.google) {
				expect(url).toBeNull();
				continue;
			}
			const link = new URL(url ?? '');
			expect(link.origin + link.pathname).toBe('https://calendar.google.com/calendar/render');
			expect(link.searchParams.get('action')).toBe('TEMPLATE');
			expect(link.searchParams.get('text')).toBe(item.event.name);
			expect(link.searchParams.get('dates')).toBe(item.google);
			if (item.location !== undefined)
				expect(link.searchParams.get('location')).toBe(item.location);
		}
		const details = new URL(googleCalendarUrl(cases[0].event) ?? '').searchParams.get('details');
		expect(details).toBe('Runde 1\n\nhttps://www.twitch.tv/egfgo');
	});

	it('the subscription: the feed on GitHub, for Google and for any app', () => {
		const urls = subscribeUrls();
		expect(urls.feed).toBe(
			'https://raw.githubusercontent.com/ajiai-labs/GoTV/master/public/tv/turniere.ics'
		);
		expect(urls.webcal).toBe(
			'webcal://raw.githubusercontent.com/ajiai-labs/GoTV/master/public/tv/turniere.ics'
		);
		const google = new URL(urls.google);
		expect(google.searchParams.get('cid')).toBe(urls.webcal);
		// one calendar per country, one for online and broadcasts
		expect(subscribeUrls('FR').feed).toBe(
			'https://raw.githubusercontent.com/ajiai-labs/GoTV/master/public/tv/kalender/fr.ics'
		);
		expect(subscribeUrls('online').feed).toBe(
			'https://raw.githubusercontent.com/ajiai-labs/GoTV/master/public/tv/kalender/online.ics'
		);
	});
});
