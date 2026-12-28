// "Aktualisieren" (user, 12.12.2026): the stream schedules of the Twitch
// channels straight from Twitch - the calendar file collects them only once a
// day. The public iCalendar address needs no key and allows any page to read
// it. Asked only on a click; GoTV contacts Twitch for nothing else unasked.
// The same channels, ids and fields as tools/update_events.py, so the daily
// import and this one describe the same broadcast.
import type { TvEvent } from './tv';

type TwitchSchedule = { events: Array<TvEvent>; unread: Array<string> };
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

// What Twitch said about one channel. file: what the calendar file said about
// the same broadcasts at that moment (id -> start and name) - where it says
// something else later, the daily import is newer and counts.
// unread: ids Twitch lists with a time this browser cannot read (missing in
// answers stored before 28.12.2026).
export type TwitchAnswer = {
	at: number;
	events: Array<TvEvent>;
	unread?: Array<string>;
	file: Record<string, string>;
};
export type TwitchAnswers = Record<string, TwitchAnswer>;

const STORE_KEY = 'gotv.twitchSchedule';
const DAY_MS = 24 * 60 * 60 * 1000;
// By then the daily import has caught up.
const KEEP_MS = DAY_MS;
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
	// Without the seconds on both sides: 30 of them would round to a minute.
	return Math.round(local / 60_000) - Math.floor(time / 60_000);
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
			// When the clocks change an hour comes twice or not at all: the offset
			// before the change then, as in the daily import.
			const before = zoneOffset(local - DAY_MS, timeZone);
			const after = zoneOffset(local + DAY_MS, timeZone);
			const fits = (offset: number) => zoneOffset(local - offset * 60_000, timeZone) === offset;
			time = local - (!fits(before) && fits(after) ? after : before) * 60_000;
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
// entries are left out, as in the daily import. One with a time that cannot be
// read is named in "unread": still planned, only unknown when.
export function parseTwitchSchedule(text: string, schedule: Schedule): TwitchSchedule | null {
	if (!text.includes('BEGIN:VCALENDAR') || !text.includes('END:VCALENDAR')) return null;
	// By id: an entry named twice counts once, the last one.
	const events = new Map<string, TvEvent>();
	const unread = new Set<string>();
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
		if (!uid || !from || fields.has('RRULE')) continue;
		if (fields.get('STATUS')?.value.trim().toUpperCase() === 'CANCELLED') continue;
		const id = schedule.source + '-' + slug(unescape(uid));
		const time = parseTime(from.value.trim(), from.zone);
		if (!time) {
			unread.add(id);
			continue;
		}
		events.set(id, {
			id,
			name: unescape(fields.get('SUMMARY')?.value ?? '') || schedule.fallbackName,
			date_start: time.day,
			start: time.start,
			platform: 'twitch',
			stream_url: 'https://www.twitch.tv/' + schedule.login,
			channel: { platform: 'twitch', id: schedule.login },
			source: schedule.source
		});
	}
	return { events: [...events.values()], unread: [...unread] };
}

function slug(text: string): string {
	return text
		.replace(/[^a-zA-Z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.toLowerCase();
}

// Asks all channels at once, by source; one that does not answer is left out.
export async function askTwitch(): Promise<Record<string, TwitchSchedule>> {
	const answers: Record<string, TwitchSchedule> = {};
	await Promise.all(
		TWITCH_SCHEDULES.map(async (schedule) => {
			try {
				const response = await fetch(
					'https://api.twitch.tv/helix/schedule/icalendar?broadcaster_id=' + schedule.broadcasterId,
					{ cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(TIMEOUT_MS) }
				);
				const answer = response.ok ? parseTwitchSchedule(await response.text(), schedule) : null;
				if (answer) answers[schedule.source] = answer;
			} catch (err) {
				console.warn('[tv] Twitch schedule not available:', schedule.login, err);
			}
		})
	);
	return answers;
}

const signature = (event: TvEvent) =>
	`${event.start ? Date.parse(event.start) : event.date_start} ${event.name}`;

// Without storage (or when it is full) they count in this window only.
let _memory: TwitchAnswers = {};

// at: when Twitch was asked. An answer to a later question stays.
export function saveTwitchAnswers(
	answers: Record<string, TwitchSchedule>,
	fileEvents: Array<TvEvent>,
	at: number
) {
	const next = { ...loadTwitchAnswers(at) };
	for (const [source, answer] of Object.entries(answers)) {
		if (next[source] && next[source].at > at) continue;
		const file: Record<string, string> = {};
		for (const event of fileEvents) if (event.source === source) file[event.id] = signature(event);
		next[source] = { at, ...answer, file };
	}
	_memory = next;
	try {
		window.localStorage.setItem(STORE_KEY, JSON.stringify(next));
	} catch {
		// see _memory
	}
}

function isAnswer(value: unknown): value is TwitchAnswer {
	const answer = value as TwitchAnswer | null | undefined;
	return (
		!!answer &&
		typeof answer.at === 'number' &&
		Array.isArray(answer.events) &&
		answer.events.every((event) => !!event?.id && !!event.name && !!event.stream_url) &&
		(answer.unread === undefined || Array.isArray(answer.unread)) &&
		!!answer.file &&
		typeof answer.file === 'object'
	);
}

// The answers that still count. Read each time: another window may have asked.
export function loadTwitchAnswers(now: number = Date.now()): TwitchAnswers {
	let stored: Record<string, unknown> = {};
	try {
		stored = (JSON.parse(window.localStorage.getItem(STORE_KEY) || '{}') || {}) as typeof stored;
	} catch {
		// see _memory
	}
	const result: TwitchAnswers = {};
	for (const { source } of TWITCH_SCHEDULES) {
		const [latest] = [stored[source], _memory[source]]
			.filter(isAnswer)
			.filter(({ at }) => Math.abs(now - at) < KEEP_MS)
			.sort((a, b) => b.at - a.at);
		if (latest) result[source] = latest;
	}
	return result;
}

export function _resetTwitchAnswers() {
	_memory = {};
}

// The calendar with what Twitch said laid over it. A broadcast keeps its place
// in the list and what the file knows besides (boards, games, winner); only
// time and title come from Twitch. Where the file changed since, it counts.
export function applyTwitchAnswers(events: Array<TvEvent>, answers: TwitchAnswers): Array<TvEvent> {
	const known = new Set(events.map((event) => event.id));
	const merged = events.flatMap((event) => {
		const answer = event.source ? answers[event.source] : undefined;
		if (!answer || answer.file[event.id] !== signature(event)) return [event];
		const fresh = answer.events.find((item) => item.id === event.id);
		// Still listed, only its time is unreadable here: as in the file.
		if (!fresh && answer.unread?.includes(event.id)) return [event];
		if (!fresh) return []; // cancelled since the file was written
		return [{ ...event, name: fresh.name, date_start: fresh.date_start, start: fresh.start }];
	});
	// What the file had when Twitch was asked and has no longer: taken out since.
	const added = Object.values(answers).flatMap((answer) =>
		answer.events.filter(({ id }) => !known.has(id) && !(id in answer.file))
	);
	return [...merged, ...added];
}
