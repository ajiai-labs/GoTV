// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { applyTwitchAnswer, parseTwitchSchedule, TWITCH_SCHEDULES } from './twitchSchedule';

const EGF = TWITCH_SCHEDULES[0];
const entry = (lines: string) => `BEGIN:VEVENT\r\n${lines}\r\nEND:VEVENT\r\n`;
const calendar = (...entries: Array<string>) =>
	`BEGIN:VCALENDAR\r\nVERSION:2.0\r\n${entries.join('')}END:VCALENDAR\r\n`;

describe('parseTwitchSchedule', () => {
	it('gives the same broadcast as the daily import (tools/update_events.py)', () => {
		const text = calendar(
			entry(
				'UID:19728A0D-c3ab\r\nDTSTART;TZID=/Europe/Paris:20261212T150000\r\nSUMMARY:Velika Gorica R2\\, Live with Andrii Kra\r\n vets 4p'
			)
		);
		expect(parseTwitchSchedule(text, EGF)).toEqual([
			{
				id: 'twitch-egf-19728a0d-c3ab',
				name: 'Velika Gorica R2, Live with Andrii Kravets 4p',
				date_start: '2026-12-12',
				start: '2026-12-12T14:00:00.000Z',
				platform: 'twitch',
				stream_url: 'https://www.twitch.tv/europeangofederation',
				channel: { platform: 'twitch', id: 'europeangofederation' },
				source: 'twitch-egf'
			}
		]);
	});

	it('knows summer time, UTC and other zones', () => {
		const start = (from: string) =>
			parseTwitchSchedule(calendar(entry(`UID:a\r\nDTSTART${from}`)), EGF)?.[0]?.start;
		expect(start(';TZID=Europe/Berlin:20270701T190000')).toBe('2027-07-01T17:00:00.000Z');
		expect(start(':20261212T140000Z')).toBe('2026-12-12T14:00:00.000Z');
		expect(start(';TZID=America/New_York:20261212T230000')).toBe('2026-12-13T04:00:00.000Z');
		// Rather no broadcast than one at the wrong time.
		expect(start(';TZID=Nowhere/Land:20261212T230000')).toBeUndefined();
	});

	it('leaves out cancelled and repeated entries; an error page is no empty schedule', () => {
		const time = 'DTSTART:20261212T140000Z';
		expect(
			parseTwitchSchedule(
				calendar(
					entry(`UID:a\r\n${time}\r\nSTATUS:CANCELLED`),
					entry(`UID:b\r\n${time}\r\nRRULE:FREQ=WEEKLY`)
				),
				EGF
			)
		).toEqual([]);
		expect(parseTwitchSchedule('<html>503</html>', EGF)).toBeNull();
	});
});

it('replaces only the channels Twitch answered for', () => {
	const events = [
		{ id: 'hand' },
		{ id: 'old', source: 'twitch-egf' },
		{ id: 'aga', source: 'twitch-usgoweb' }
	];
	const answer = { bySource: { 'twitch-egf': [{ id: 'new', source: 'twitch-egf' }] } };
	expect(applyTwitchAnswer(events, answer).map((event) => event.id)).toEqual([
		'hand',
		'aga',
		'new'
	]);
	expect(applyTwitchAnswer(events, null)).toBe(events);
});
