// "Aktualisieren" (user, 12.12.2026): the stream schedules of the Twitch
// channels straight from Twitch - the calendar file collects them only once a
// day. The public iCalendar address needs no key and allows any page to read
// it. Asked only on a click; GoTV contacts Twitch for nothing else unasked.
// The same channels, ids and fields as tools/update_events.py, so the daily
// import and this one describe the same broadcast.
import type { TvEvent } from './tv';

type Schedule = { login: string; broadcasterId: string; source: string; fallbackName: string };

export const TWITCH_SCHEDULES: Array<Schedule> = [
	{
		login: 'europeangofederation',
		broadcasterId: '154830311',
		source: 'twitch-egf',
		fallbackName: 'EGF Twitch Stream'
	},
	{
		login: 'usgoweb',
		broadcasterId: '105720862',
		source: 'twitch-usgoweb',
		fallbackName: 'AGA Twitch Stream'
	},
	{
		login: 'yungusengdojang',
		broadcasterId: '564494977',
		source: 'twitch-yungusengdojang',
		fallbackName: 'Yunguseng Dojang Twitch Stream'
	}
];

// What Twitch said, by source; kept in this browser until the daily import has
// caught up.
export type TwitchAnswer = { at: number; bySource: Record<string, Array<TvEvent>> };

const STORE_KEY = 'gotv.twitchSchedule';
const KEEP_MS = 24 * 60 * 60 * 1000;
const TIMEOUT_MS = 10_000;
const DATE_RE = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/;

// Minutes the zone is ahead of UTC at this moment.
function zoneOffset(time: number, timeZone: string): number {
	const parts: Record<string, number> = {};
	const format = new Intl.DateTimeFormat('en-US', {
		timeZone,
		hourCycle: 'h23',
		year: 'numeric',
		month: 'numeric',
		day: 'numeric',
		hour: 'numeric',
		minute: 'numeric'
	});
	for (const { type, value } of format.formatToParts(time)) parts[type] = Number(value);
	const local = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
	return Math.round((local - time) / 60_000);
}

// "20261212T150000" in a zone; Twitch writes it with a slash in front
// ("/Europe/Paris"). Null: not a time.
function parseTime(value: string, zone: string | undefined): { day: string; start: string } | null {
	const match = DATE_RE.exec(value);
	if (!match) return null;
	const [year, month, day, hour, minute, second] = match.slice(1, 7).map(Number);
	const local = Date.UTC(year, month - 1, day, hour, minute, second);
	let time = local;
	const timeZone = zone?.replace(/^\//, '');
	if (!match[7] && timeZone) {
		try {
			time = local - zoneOffset(local, timeZone) * 60_000;
			// Once more with the offset of that moment (clock changes).
			time = local - zoneOffset(time, timeZone) * 60_000;
		} catch {
			return null; // unknown zone: no time rather than a wrong one
		}
	}
	return {
		day: value.slice(0, 8).replace(DAY_RE, '$1-$2-$3'),
		start: new Date(time).toISOString()
	};
}
const DAY_RE = /^(\d{4})(\d{2})(\d{2})$/;

const unescape = (text: string) => text.replace(/\\([,;\\])/g, '$1').trim();

// The broadcasts of one schedule; null when it is no calendar at all (an
// error page must not read as "no broadcasts"). Cancelled and weekly repeated
// entries are left out, as in the daily import.
export function parseTwitchSchedule(text: string, schedule: Schedule): Array<TvEvent> | null {
	if (!text.includes('BEGIN:VCALENDAR') || !text.includes('END:VCALENDAR')) return null;
	const events: Array<TvEvent> = [];
	// Long lines go on in the next one after a space.
	const lines = text.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '');
	for (const block of lines.split('BEGIN:VEVENT').slice(1)) {
		const fields = new Map<string, { value: string; zone?: string }>();
		for (const line of block.split('END:VEVENT')[0].split('\n')) {
			const match = /^([A-Z-]+)((?:;[^:]*)?):(.*)$/.exec(line);
			if (!match) continue;
			fields.set(match[1], { value: match[3], zone: /;TZID=([^;]+)/.exec(match[2])?.[1] });
		}
		const uid = fields.get('UID')?.value;
		const from = fields.get('DTSTART');
		const time = from && parseTime(from.value.trim(), from.zone);
		if (!uid || !time || fields.has('RRULE')) continue;
		if (fields.get('STATUS')?.value.trim().toUpperCase() === 'CANCELLED') continue;
		events.push({
			id: schedule.source + '-' + slug(unescape(uid)),
			name: unescape(fields.get('SUMMARY')?.value ?? '') || schedule.fallbackName,
			date_start: time.day,
			start: time.start,
			platform: 'twitch',
			stream_url: 'https://www.twitch.tv/' + schedule.login,
			channel: { platform: 'twitch', id: schedule.login },
			source: schedule.source
		});
	}
	return events;
}

function slug(text: string): string {
	return text
		.replace(/[^a-zA-Z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.toLowerCase();
}

// Asks all channels at once; a channel that does not answer is left out (its
// broadcasts stay as they were). Null when none answered.
export async function askTwitch(now: number = Date.now()): Promise<TwitchAnswer | null> {
	const bySource: TwitchAnswer['bySource'] = {};
	await Promise.all(
		TWITCH_SCHEDULES.map(async (schedule) => {
			try {
				const response = await fetch(
					'https://api.twitch.tv/helix/schedule/icalendar?broadcaster_id=' + schedule.broadcasterId,
					{ cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(TIMEOUT_MS) }
				);
				const events = response.ok ? parseTwitchSchedule(await response.text(), schedule) : null;
				if (events) bySource[schedule.source] = events;
			} catch (err) {
				console.warn('[tv] Twitch schedule not available:', schedule.login, err);
			}
		})
	);
	return Object.keys(bySource).length ? { at: now, bySource } : null;
}

export function saveTwitchAnswer(answer: TwitchAnswer) {
	try {
		window.localStorage.setItem(STORE_KEY, JSON.stringify(answer));
	} catch {
		// not remembered without storage
	}
}

export function loadTwitchAnswer(now: number = Date.now()): TwitchAnswer | null {
	try {
		const answer = JSON.parse(window.localStorage.getItem(STORE_KEY) || 'null') as TwitchAnswer;
		if (!answer || typeof answer.at !== 'number' || typeof answer.bySource !== 'object')
			return null;
		if (now - answer.at > KEEP_MS || answer.at > now) return null;
		return Object.values(answer.bySource).every(Array.isArray) ? answer : null;
	} catch {
		return null;
	}
}

// The calendar with these channels as Twitch has them.
export function applyTwitchAnswer<T extends { source?: string }>(
	events: Array<T>,
	answer: { bySource: Record<string, Array<T>> } | null
): Array<T> {
	if (!answer) return events;
	const { bySource } = answer;
	return [
		...events.filter((event) => !event.source || !(event.source in bySource)),
		...Object.values(bySource).flat()
	];
}
