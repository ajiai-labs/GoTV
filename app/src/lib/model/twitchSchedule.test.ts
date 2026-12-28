// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { TvEvent } from './tv';
import { applyTwitchAnswers, parseTwitchSchedule, TWITCH_SCHEDULES } from './twitchSchedule';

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
		expect(parseTwitchSchedule(text, EGF)?.events).toEqual([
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
			parseTwitchSchedule(calendar(entry(`UID:a\r\nDTSTART${from}`)), EGF)?.events[0]?.start;
		expect(start(';TZID=Europe/Berlin:20270701T190000')).toBe('2027-07-01T17:00:00.000Z');
		expect(start(':20261212T140000Z')).toBe('2026-12-12T14:00:00.000Z');
		expect(start(';TZID=America/New_York:20261212T230000')).toBe('2026-12-13T04:00:00.000Z');
		// An hour that comes twice: the first time, as Python reads it.
		expect(start(';TZID=Europe/Berlin:20261025T023000')).toBe('2026-10-25T00:30:00.000Z');
		expect(start(';TZID=Europe/Berlin:20261025T180000')).toBe('2026-10-25T17:00:00.000Z');
		// Rather no broadcast than one at the wrong time.
		expect(start(';TZID=Nowhere/Land:20261212T230000')).toBeUndefined();
	});

	it('reads a start with seconds in another zone to the second (Codex, 19.12.2026)', () => {
		const start = (from: string) =>
			parseTwitchSchedule(calendar(entry(`UID:a\r\nDTSTART${from}`)), EGF)?.events[0]?.start;
		expect(start(';TZID=Europe/Berlin:20261212T150030')).toBe('2026-12-12T14:00:30.000Z');
		expect(start(';TZID=Europe/Berlin:20261212T150045')).toBe('2026-12-12T14:00:45.000Z');
		expect(start(';TZID=America/New_York:20270701T190059')).toBe('2027-07-01T23:00:59.000Z');
	});

	it('names the broadcasts whose time it cannot read (Codex, 19.12.2026)', () => {
		const odd = 'DTSTART;TZID=Nowhere/Land:20261212T230000';
		const text = calendar(
			entry(`UID:odd\r\n${odd}`),
			entry(`UID:off\r\n${odd}\r\nSTATUS:CANCELLED`),
			entry('UID:good\r\nDTSTART:20261212T140000Z')
		);
		const schedule = parseTwitchSchedule(text, EGF);
		expect(schedule?.events.map(({ id }) => id)).toEqual(['twitch-egf-good']);
		expect(schedule?.unread).toEqual(['twitch-egf-odd']);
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
		).toEqual({ events: [], unread: [] });
		expect(parseTwitchSchedule('<html>503</html>', EGF)).toBeNull();
	});
});

describe('applyTwitchAnswers', () => {
	const event = (id: string, extra: Partial<TvEvent> = {}): TvEvent => ({
		id,
		name: id,
		date_start: '2026-12-12',
		start: '2026-12-12T15:00:00+01:00',
		platform: 'twitch',
		stream_url: 'https://www.twitch.tv/europeangofederation',
		source: 'twitch-egf',
		...extra
	});
	const START = Date.parse('2026-12-12T15:00:00+01:00');

	it('keeps boards, games and places of the calendar file (Codex review, 12.12.2026)', () => {
		const file = [event('r2', { ogs_players: ['A', 'B'], ogs_game_ids: [7] }), event('r3')];
		const later = '2026-12-12T14:30:00.000Z';
		const answer = {
			at: 1,
			events: [event('new'), event('r3'), event('r2', { name: 'Runde 2', start: later })],
			file: { r2: `${START} r2`, r3: `${START} r3` }
		};
		const shown = applyTwitchAnswers(file, { 'twitch-egf': answer });
		expect(shown.map(({ id }) => id)).toEqual(['r2', 'r3', 'new']);
		expect(shown[0]).toMatchObject({
			name: 'Runde 2',
			start: later,
			ogs_players: ['A', 'B'],
			ogs_game_ids: [7]
		});
	});

	it('drops what was cancelled, unless the file says something newer', () => {
		const answer = { at: 1, events: [], file: { r2: `${START} r2`, r3: `${START} old title` } };
		const file = [
			event('hand', { source: undefined }),
			event('r2'),
			event('r3'),
			event('r4'),
			event('aga', { source: 'twitch-usgoweb' })
		];
		expect(applyTwitchAnswers(file, { 'twitch-egf': answer }).map(({ id }) => id)).toEqual([
			'hand',
			'r3',
			'r4',
			'aga'
		]);
	});

	it('a broadcast Twitch still lists with an unreadable time was not cancelled (Codex, 19.12.2026)', () => {
		const file = { odd: `${START} odd`, off: `${START} off` };
		const answer = { at: 1, events: [], unread: ['odd'], file };
		const shown = applyTwitchAnswers([event('odd'), event('off')], { 'twitch-egf': answer });
		expect(shown).toEqual([event('odd')]);
	});

	it('what a newer file no longer has does not come back from an older answer (Codex, 19.12.2026)', () => {
		const answer = { at: 1, events: [event('r2'), event('new')], file: { r2: `${START} r2` } };
		const shown = applyTwitchAnswers([event('r3')], { 'twitch-egf': answer });
		expect(shown.map(({ id }) => id)).toEqual(['r3', 'new']);
	});
});
