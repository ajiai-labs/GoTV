// Countries in the calendar (Nutzer 19.12.2026): everyone picks their
// country (or several) and finds its tournaments - city tournaments to
// travel to, too. Events carry an ISO 3166 code (country, from the DGoB and
// EGF imports); those without one (broadcasts, tournaments online for all)
// are shown whatever is chosen. Remembered in this browser (gotv.countries,
// also in "Meine Daten"); no account.
import type { TvEvent } from './tv.ts';

export const COUNTRIES_KEY = 'gotv.countries';
const CODE = /^[A-Z]{2}$/;

// none chosen: every tournament
export function matchesCountries(event: TvEvent, chosen: ReadonlyArray<string>): boolean {
	return !chosen.length || !event.country || chosen.includes(event.country);
}

export function countryName(code: string, locale: string): string {
	try {
		return new Intl.DisplayNames([locale], { type: 'region', fallback: 'code' }).of(code) ?? code;
	} catch {
		return code;
	}
}

// the countries of these events, by their name in the language shown
export function eventCountries(events: ReadonlyArray<TvEvent>, locale: string): Array<string> {
	const codes = [...new Set(events.flatMap((event) => (event.country ? [event.country] : [])))];
	return codes.sort((a, b) => countryName(a, locale).localeCompare(countryName(b, locale), locale));
}

export function parseCountries(text: string | null | undefined): Array<string> {
	try {
		const value: unknown = JSON.parse(text ?? '[]');
		if (!Array.isArray(value)) return [];
		return [...new Set(value.filter((code): code is string => typeof code === 'string'))].filter(
			(code) => CODE.test(code)
		);
	} catch {
		return [];
	}
}

// Where a tournament is: on site ("Orsay, Frankreich") or online; null when
// nothing is known (a broadcast).
export function placeOf(event: TvEvent, locale: string): { online: boolean; text: string } | null {
	if (event.online) return { online: true, text: '' };
	if (!event.country) return null;
	const country = countryName(event.country, locale);
	return { online: false, text: event.city ? `${event.city}, ${country}` : country };
}
