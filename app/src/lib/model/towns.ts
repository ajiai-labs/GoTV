// "Turniere in der Nähe" (Nutzer 28.12.2026): enter your town, and the
// tournaments on site come sorted by distance, for 3 or 6 months or the
// whole year. The towns and their coordinates ship with GoTV
// (public/tv/towns.tsv from GeoNames, made by tools/make_towns.py), so your
// town is sent nowhere; the way there is a plain link to Google Maps that
// names only the tournament's place.
import { getLiveWindow, type TvEvent } from './tv.ts';

export const NEARBY_KEY = 'gotv.nearby';
export const NEARBY_PERIODS = [3, 6, 12] as const;
export type NearbyMonths = (typeof NEARBY_PERIODS)[number];
const DEFAULT_MONTHS: NearbyMonths = 6;
const MAX_SUGGESTIONS = 6;
const MIN_QUERY = 2;
const EARTH_RADIUS_KM = 6371;

export type Town = { name: string; country: string; region: string; lat: number; lon: number };
export type Nearby = { town: Town | null; months: NearbyMonths };
export type NearbyPlace = { city: string; km: number; events: Array<TvEvent> };

// names: as they are compared, the town's own name first
type Entry = { town: Town; names: Array<{ key: string; shown: string }> };
export type TownList = { entries: Array<Entry>; byName: Map<string, Array<Entry>> };

const LETTERS: Record<string, string> = {
	ß: 'ss',
	ł: 'l',
	ø: 'o',
	đ: 'd',
	ð: 'd',
	þ: 'th',
	æ: 'ae',
	œ: 'oe',
	ı: 'i'
};
const UMLAUTS: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue' };

// "Żołędowo" and "zoledowo" are one name
function keyOf(name: string): string {
	return name
		.toLowerCase()
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replace(/[ßłøđðþæœı]/g, (letter) => LETTERS[letter])
		.replace(/[^\p{L}\p{N}]+/gu, ' ')
		.trim();
}

function keysOf(name: string): Array<string> {
	const lower = name.toLowerCase().normalize('NFC');
	const key = keyOf(lower);
	if (!/[äöü]/.test(lower)) return [key];
	// "Koeln" for "Köln"
	return [key, keyOf(lower.replace(/[äöü]/g, (letter) => UMLAUTS[letter]))];
}

export function parseTowns(text: string): TownList {
	const regions = new Map<string, string>();
	const entries: Array<Entry> = [];
	const byName = new Map<string, Array<Entry>>();
	for (const line of text.split('\n')) {
		if (!line || line.startsWith('#')) continue;
		const fields = line.split('\t');
		if (line.startsWith('@')) {
			regions.set(fields[0].slice(1), fields[1]);
			continue;
		}
		const [name, country, region, lat, lon, others] = fields;
		const town: Town = {
			name,
			country,
			region: regions.get(`${country}.${region}`) ?? '',
			lat: Number(lat),
			lon: Number(lon)
		};
		const all = others ? [name, ...others.split('|')] : [name];
		const entry: Entry = {
			town,
			names: all.flatMap((shown) => keysOf(shown).map((key) => ({ key, shown })))
		};
		entries.push(entry);
		for (const key of new Set(entry.names.map((item) => item.key))) {
			const same = byName.get(key);
			if (same) same.push(entry);
			else byName.set(key, [entry]);
		}
	}
	return { entries, byName };
}

// The towns beginning with what is typed, the largest first (as in the
// list), a full match before the others - under the name that was typed.
export function findTowns(list: TownList, query: string): Array<Town> {
	const wanted = keyOf(query);
	if (wanted.length < MIN_QUERY) return [];
	const exact: Array<Town> = [];
	const others: Array<Town> = [];
	for (const { town, names } of list.entries) {
		const full = names.find((name) => name.key === wanted);
		// Frankfurt am Main is also "Frankfurt": its own name says more
		const own = names[0].key.startsWith(wanted) ? names[0] : null;
		const match = own ?? full ?? names.find((name) => name.key.startsWith(wanted));
		if (match) (full ? exact : others).push({ ...town, name: match.shown });
	}
	return [...exact, ...others].slice(0, MAX_SUGGESTIONS);
}

// The town of a calendar entry: "Żołędowo (Bydgoszcz)", "Bochnia (near
// Krakow)" - the place itself, else the town named with it.
export function locateCity(list: TownList, city: string, country: string): Town | null {
	const parts = city
		.split(/[(),/;]/)
		.map((part) => part.replace(/^\s*(near|next to|bei|nahe)\s+/i, ''));
	for (const candidate of [city, ...parts]) {
		const key = keyOf(candidate);
		const same = (list.byName.get(key) ?? []).filter((entry) => entry.town.country === country);
		const best = same.find((entry) => keysOf(entry.town.name).includes(key)) ?? same[0];
		if (best) return best.town;
	}
	return null;
}

// As the crow flies (haversine), between the centres of the towns.
export function distanceKm(a: Pick<Town, 'lat' | 'lon'>, b: Pick<Town, 'lat' | 'lon'>): number {
	const rad = Math.PI / 180;
	const h =
		Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
		Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
	return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Tournaments on site that are not over and begin within the period, by
// place, the nearest first; those whose place is not in the list separately.
export function nearbyTournaments(
	list: TownList,
	events: ReadonlyArray<TvEvent>,
	home: Town,
	months: NearbyMonths,
	now: Date
): { places: Array<NearbyPlace>; unknown: Array<TvEvent> } {
	const until = new Date(now.getFullYear(), now.getMonth() + months, now.getDate() + 1);
	const coming = events
		.filter((event) => event.country && !event.online)
		.map((event) => ({ event, ...getLiveWindow(event) }))
		.filter(({ start, end }) => end >= now && start < until)
		.sort((a, b) => a.start.getTime() - b.start.getTime());
	const places = new Map<string, NearbyPlace>();
	const unknown: Array<TvEvent> = [];
	for (const { event } of coming) {
		const town = event.city ? locateCity(list, event.city, event.country ?? '') : null;
		if (!town || !event.city) {
			unknown.push(event);
			continue;
		}
		const key = `${town.lat} ${town.lon} ${town.name}`;
		const place = places.get(key);
		if (place) place.events.push(event);
		else places.set(key, { city: event.city, km: distanceKm(home, town), events: [event] });
	}
	return { places: [...places.values()].sort((a, b) => a.km - b.km), unknown };
}

// The way to a tournament in Google Maps, only opened by a click. It names
// the destination alone; where you start you enter there.
export function routeUrl(event: TvEvent): string | null {
	if (event.online || !(event.city || event.place)) return null;
	const country =
		event.country && new Intl.DisplayNames(['en'], { type: 'region' }).of(event.country);
	const parts = [event.place, event.city, country].filter((part) => !!part);
	const query = new URLSearchParams({ api: '1', destination: [...new Set(parts)].join(', ') });
	return `https://www.google.com/maps/dir/?${query}`;
}

function isTown(value: unknown): value is Town {
	if (!value || typeof value !== 'object') return false;
	const town = value as Record<string, unknown>;
	return (
		typeof town.name === 'string' &&
		typeof town.country === 'string' &&
		typeof town.region === 'string' &&
		Number.isFinite(town.lat) &&
		Number.isFinite(town.lon)
	);
}

export function parseNearby(text: string | null | undefined): Nearby {
	try {
		const value = JSON.parse(text ?? 'null') as Partial<Nearby> | null;
		return {
			town: isTown(value?.town) ? value.town : null,
			months: NEARBY_PERIODS.find((months) => months === value?.months) ?? DEFAULT_MONTHS
		};
	} catch {
		return { town: null, months: DEFAULT_MONTHS };
	}
}
