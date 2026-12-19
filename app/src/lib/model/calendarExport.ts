// A tournament for your own calendar (Nutzer 19.12.2026): an .ics file
// (Apple, Outlook, Google on the PC), a link that opens Google Calendar with
// the event filled in, and the subscription to all tournaments that the daily
// import writes (tools/calendar_feed.py). One event is the same lines in the
// file and in the subscription - both are tested against
// app/src/lib/model/__fixtures__/calendar-cases.json. Your calendar app reminds you, also
// while GoTV is closed (GoTV's own reminders need it open).
import { REMOTE_EVENTS_URL, type TvEvent } from './tv.ts';

const UID_DOMAIN = 'ajiai-labs.github.io';
// as the live window (getLiveWindow in tv.ts)
const DEFAULT_MINUTES = 240;
const MAX_MINUTES = 48 * 60;
const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})/;

// The subscription feed next to events.json on GitHub.
const FEED_URL = REMOTE_EVENTS_URL.replace(/events\.json$/, 'turniere.ics');

type Timing = { allDay: boolean; start: string; end: string };

// a date of events.json as a day in UTC, null when it is none
function dayOf(text: string | undefined): number | null {
	const match = DATE_RE.exec(text ?? '');
	if (!match) return null;
	const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
	const value = Date.UTC(year, month - 1, day);
	const back = new Date(value);
	return back.getUTCMonth() === month - 1 && back.getUTCDate() === day ? value : null;
}

// an instant with its time zone ("2026-12-20T18:00:00+01:00", "…Z")
function instantOf(text: string | undefined): number | null {
	if (!text || !/(Z|[+-]\d{2}:?\d{2})$/.test(text)) return null;
	const value = Date.parse(text);
	return isNaN(value) ? null : value;
}

const pad = (value: number) => String(value).padStart(2, '0');
const dayText = (value: number) => {
	const at = new Date(value);
	return `${at.getUTCFullYear()}${pad(at.getUTCMonth() + 1)}${pad(at.getUTCDate())}`;
};
const utcText = (value: number) => {
	const at = new Date(value);
	return `${dayText(value)}T${pad(at.getUTCHours())}${pad(at.getUTCMinutes())}${pad(at.getUTCSeconds())}Z`;
};

// One day with a start time: from the start for its length; else whole days
// (the end is the day after, as calendars count).
function timingOf(event: TvEvent): Timing | null {
	const first = dayOf(event.date_start);
	if (first === null) return null;
	const last = dayOf(event.date_end) ?? first;
	const start = instantOf(event.start);
	if (start !== null && last === first) {
		const minutes = Math.min(event.duration_minutes || DEFAULT_MINUTES, MAX_MINUTES);
		return { allDay: false, start: utcText(start), end: utcText(start + minutes * 60_000) };
	}
	return { allDay: true, start: dayText(first), end: dayText(last + DAY_MS) };
}

// events.json is edited by pull requests and filled by imports: a line break
// or control character must never start a calendar line of its own.
// C0 except tab, DEL, C1 and the Unicode line and paragraph separators
// eslint-disable-next-line no-control-regex -- exactly these are removed
const CONTROL = /[\x00-\x08\x0a-\x1f\x7f-\x9f\u2028\u2029]/g;
// only the characters of an address (RFC 3986)
const SAFE_URL = /^https:\/\/[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]+$/;

const escapeText = (text: string) =>
	text
		.replaceAll('\\', '\\\\')
		.replaceAll(';', '\\;')
		.replaceAll(',', '\\,')
		.replace(/\r\n|\r|\n/g, '\\n')
		.replace(CONTROL, '');
const plain = (text: string) => text.replace(CONTROL, '');

// lines of at most 75 bytes (RFC 5545), never inside a character
function fold(line: string): Array<string> {
	const encoder = new TextEncoder();
	const parts: Array<string> = [];
	let current = '';
	let size = 0;
	for (const char of line) {
		const width = encoder.encode(char).length;
		if (size + width > 75) {
			parts.push(current);
			current = ' ';
			size = 1;
		}
		current += char;
		size += width;
	}
	parts.push(current);
	return parts;
}

const detailsOf = (event: TvEvent) =>
	[event.notes, event.stream_url].filter((text) => !!text).join('\n\n');

export function eventLines(event: TvEvent, stamp: Date): Array<string> | null {
	const timing = timingOf(event);
	if (!timing) return null;
	const kind = timing.allDay ? ';VALUE=DATE' : '';
	const lines = [
		'BEGIN:VEVENT',
		`UID:${plain(event.id)}@${UID_DOMAIN}`,
		`DTSTAMP:${utcText(stamp.getTime())}`,
		`DTSTART${kind}:${timing.start}`,
		`DTEND${kind}:${timing.end}`,
		`SUMMARY:${escapeText(event.name)}`
	];
	const details = detailsOf(event);
	if (details) lines.push(`DESCRIPTION:${escapeText(details)}`);
	if (SAFE_URL.test(event.stream_url ?? '')) lines.push(`URL:${event.stream_url}`);
	lines.push('END:VEVENT');
	return lines.flatMap(fold);
}

// The .ics file of one event; null without a readable date.
export function calendarFile(event: TvEvent, stamp = new Date()): string | null {
	const lines = eventLines(event, stamp);
	if (!lines) return null;
	return [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//GoTV//Go-Turniere//DE',
		'CALSCALE:GREGORIAN',
		'METHOD:PUBLISH',
		...lines,
		'END:VCALENDAR'
	]
		.map((line) => line + '\r\n')
		.join('');
}

export const calendarFileName = (event: TvEvent) =>
	`${event.id.replace(/[^A-Za-z0-9._-]+/g, '-')}.ics`;

// Google Calendar with the event filled in - one click on "Save" there. Name,
// time and notes go to Google only on that click (PRIVACY.md).
export function googleCalendarUrl(event: TvEvent): string | null {
	const timing = timingOf(event);
	if (!timing) return null;
	const params = new URLSearchParams({
		action: 'TEMPLATE',
		text: event.name,
		dates: `${timing.start}/${timing.end}`
	});
	const details = detailsOf(event);
	if (details) params.set('details', details);
	return `https://calendar.google.com/calendar/render?${params}`;
}

// All tournaments to subscribe to: the address for any calendar app, as
// webcal:// (opens the app) and as Google's "add by URL".
export function subscribeUrls() {
	const webcal = FEED_URL.replace(/^https:/, 'webcal:');
	return {
		feed: FEED_URL,
		webcal,
		google: `https://calendar.google.com/calendar/render?${new URLSearchParams({ cid: webcal })}`
	};
}
