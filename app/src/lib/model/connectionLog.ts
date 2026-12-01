// Verbindungsbericht (user, 01.12.2026): GoTV notes every time KGS ended the
// session and every broken connection, with the reason, so the user sees
// himself whether GoTV runs steadily - also in the desktop apps, which have
// no protocol log (desktop/kgs_log.py is the script installation's). Kept in
// this browser only (gotv.connectionLog): time and kind, never names or
// channels; the last 30 days, at most 300 entries.

export const CONNECTION_LOG_KEY = 'gotv.connectionLog';
const MAX_ENTRIES = 300;
const KEEP_MS = 30 * 24 * 60 * 60_000;

export type ConnectionEventKind =
	// KGS ended the session with "Internal error ... Unknown channel".
	| 'unknownChannel'
	// Another "Internal error" (e.g. NullPointerException).
	| 'internalError'
	// "The connection to the server has been closed unexpectedly".
	| 'closed'
	// LOGOUT without a reason: logged in elsewhere with the same account.
	| 'elsewhere'
	| 'otherLogout'
	// No answer from KGS (network, standby); `ms` how long, once it is back.
	| 'network';

export type ConnectionEvent = {
	at: number;
	kind: ConnectionEventKind;
	// GoTV logged in again by itself (autoRelogin.ts).
	relogin?: boolean;
	ms?: number;
};

export function classifyLogout(text: unknown): ConnectionEventKind {
	if (typeof text !== 'string' || !text.trim()) return 'elsewhere';
	if (/unknown channel/i.test(text)) return 'unknownChannel';
	if (/internal error/i.test(text)) return 'internalError';
	if (/closed unexpectedly/i.test(text)) return 'closed';
	return 'otherLogout';
}

export function loadConnectionLog(storage: Storage = window.localStorage): Array<ConnectionEvent> {
	try {
		const value: unknown = JSON.parse(storage.getItem(CONNECTION_LOG_KEY) ?? '[]');
		if (!Array.isArray(value)) return [];
		return value.filter(
			(item): item is ConnectionEvent =>
				!!item &&
				typeof item === 'object' &&
				typeof (item as ConnectionEvent).at === 'number' &&
				typeof (item as ConnectionEvent).kind === 'string'
		);
	} catch {
		return []; // storage disabled or broken entry
	}
}

// The log with one more event: old ones (30 days) and the oldest beyond the
// limit go.
export function appendEvent(
	log: Array<ConnectionEvent>,
	event: ConnectionEvent,
	now: number = event.at
): Array<ConnectionEvent> {
	return [...log.filter((item) => now - item.at < KEEP_MS), event].slice(-MAX_ENTRIES);
}

export function recordConnectionEvent(
	event: ConnectionEvent,
	storage: Storage = window.localStorage
) {
	try {
		const log = appendEvent(loadConnectionLog(storage), event);
		storage.setItem(CONNECTION_LOG_KEY, JSON.stringify(log));
	} catch {
		// not remembered without storage
	}
}

// GoTV logged in again by itself: the last logout gets the mark.
export function markRelogin(storage: Storage = window.localStorage) {
	try {
		const log = loadConnectionLog(storage);
		const last = [...log].reverse().find((item) => item.kind !== 'network');
		if (!last) return;
		last.relogin = true;
		storage.setItem(CONNECTION_LOG_KEY, JSON.stringify(log));
	} catch {
		// not remembered without storage
	}
}

export type ConnectionSummary = {
	today: number;
	week: number;
	// Per kind over the last 7 days.
	byKind: Partial<Record<ConnectionEventKind, number>>;
	recent: Array<ConnectionEvent>;
};

function startOfDay(now: number): number {
	const day = new Date(now);
	day.setHours(0, 0, 0, 0);
	return day.getTime();
}

// Logouts by KGS and broken connections: today, the last 7 days, by kind,
// and the latest ten. Logging in elsewhere is no fault of GoTV and counts
// in the list only.
export function summarize(log: Array<ConnectionEvent>, now: number): ConnectionSummary {
	const counts = (item: ConnectionEvent) => item.kind !== 'elsewhere';
	const week = log.filter((item) => now - item.at < 7 * 24 * 60 * 60_000);
	const byKind: Partial<Record<ConnectionEventKind, number>> = {};
	for (const item of week) byKind[item.kind] = (byKind[item.kind] ?? 0) + 1;
	return {
		today: log.filter((item) => item.at >= startOfDay(now) && counts(item)).length,
		week: week.filter(counts).length,
		byKind,
		recent: [...log].reverse().slice(0, 10)
	};
}
