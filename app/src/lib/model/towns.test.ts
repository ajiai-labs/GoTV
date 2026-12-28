import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { TvEvent } from './tv.ts';
import {
	distanceKm,
	findTowns,
	locateCity,
	nearbyTournaments,
	parseNearby,
	parseTowns,
	routeUrl
} from './towns.ts';

const LIST = [
	'# Source: GeoNames',
	'@DE.07\tNordrhein-Westfalen',
	'@DE.05\tHessen',
	'@DE.11\tBrandenburg',
	'Berlin\tDE\t16\t52.52\t13.41\t',
	'Köln\tDE\t07\t50.93\t6.95\tCologne|Kolonia',
	'Frankfurt am Main\tDE\t05\t50.12\t8.68\tFrankfurt',
	"'s-Hertogenbosch\tNL\t06\t51.70\t5.30\tDen Bosch",
	'Frankfurt (Oder)\tDE\t11\t52.35\t14.55\t',
	'Żołędowo\tPL\t73\t53.20\t18.12\t',
	'Neustadt\tDE\t05\t50.85\t9.12\t',
	'Neustadt\tDE\t11\t52.85\t12.44\t'
].join('\n');
const towns = parseTowns(LIST);

const event = (id: string, extra: Partial<TvEvent>): TvEvent => ({
	id,
	name: id,
	date_start: '2027-01-16',
	platform: 'other',
	stream_url: 'https://example.org',
	country: 'DE',
	...extra
});
const names = (query: string) => findTowns(towns, query).map((town) => town.name);

describe('finding your town', () => {
	it('while typing, whatever the accents and spelling', () => {
		expect(names('köl')).toEqual(['Köln']);
		expect(names('koln')).toEqual(['Köln']);
		expect(names('KOELN')).toEqual(['Köln']);
		expect(names('zoledowo')).toEqual(['Żołędowo']);
	});

	it('by a name in another language, shown as typed', () => {
		expect(names('Colo')).toEqual(['Cologne']);
		expect(names('den bosch')).toEqual(['Den Bosch']);
	});

	it('the larger one first, a full match before everything', () => {
		expect(names('Frankf')).toEqual(['Frankfurt am Main', 'Frankfurt (Oder)']);
		expect(names('frankfurt oder')).toEqual(['Frankfurt (Oder)']);
	});

	it('two of one name differ by their region', () => {
		expect(findTowns(towns, 'Neustadt').map((town) => town.region)).toEqual([
			'Hessen',
			'Brandenburg'
		]);
	});

	it('nothing for a single letter, for spaces or an unknown name', () => {
		expect(names('k')).toEqual([]);
		expect(names('   ')).toEqual([]);
		expect(names('Xyzstadt')).toEqual([]);
	});
});

describe('where a tournament is', () => {
	it.each([
		['Köln', 'DE', 'Köln'],
		['Koeln', 'DE', 'Köln'],
		['Frankfurt', 'DE', 'Frankfurt am Main'],
		['Den Bosch', 'NL', "'s-Hertogenbosch"],
		['Żołędowo (Bydgoszcz)', 'PL', 'Żołędowo'],
		['Drübber (Köln)', 'DE', 'Köln'],
		['Rodenkirchen / Köln', 'DE', 'Köln']
	])('%s, %s', (city, country, expected) => {
		expect(locateCity(towns, city, country)?.name).toBe(expected);
	});

	it('never a town of the same name in another country', () => {
		expect(locateCity(towns, 'Köln', 'AT')).toBeNull();
		expect(locateCity(towns, 'Baltic Sea', 'FI')).toBeNull();
	});
});

it('distance as the crow flies', () => {
	const [berlin] = findTowns(towns, 'Berlin');
	const [koeln] = findTowns(towns, 'Köln');
	expect(distanceKm(berlin, koeln)).toBeGreaterThan(470);
	expect(distanceKm(berlin, koeln)).toBeLessThan(482);
	expect(distanceKm(berlin, berlin)).toBe(0);
});

describe('tournaments near you', () => {
	const [home] = findTowns(towns, 'Köln');
	const now = new Date(2026, 11, 28, 12);
	const events = [
		event('berlin', { city: 'Berlin' }),
		event('frankfurt-spaeter', { city: 'Frankfurt am Main', date_start: '2027-02-20' }),
		event('frankfurt', { city: 'Frankfurt', date_start: '2027-01-30' }),
		event('bosch', { city: 'Den Bosch', country: 'NL', date_start: '2027-07-24' }),
		event('laeuft', { city: 'Köln', date_start: '2026-12-27', date_end: '2026-12-29' }),
		event('vorbei', { city: 'Köln', date_start: '2026-12-20' }),
		event('unbekannt', { city: 'Nirgendwo' }),
		event('ohne-stadt', {}),
		event('online', { online: true }),
		event('stream', { country: undefined })
	];
	const ids = (months: 3 | 6 | 12) => {
		const { places, unknown } = nearbyTournaments(towns, events, home, months, now);
		return {
			places: places.map((place) => [place.city, ...place.events.map((e) => e.id)]),
			unknown: unknown.map((e) => e.id)
		};
	};

	it('by distance, one place once, its dates in order; without online and past ones', () => {
		expect(ids(3)).toEqual({
			places: [
				['Köln', 'laeuft'],
				['Frankfurt', 'frankfurt', 'frankfurt-spaeter'],
				['Berlin', 'berlin']
			],
			unknown: ['unbekannt', 'ohne-stadt']
		});
	});

	it('the whole year brings the later ones, in other countries too', () => {
		expect(ids(6).places.flat()).not.toContain('bosch');
		expect(ids(12).places[1]).toEqual(['Den Bosch', 'bosch']);
	});
});

describe('the way there', () => {
	const destination = (e: TvEvent) => {
		const url = routeUrl(e);
		return url && new URL(url).searchParams.get('destination');
	};

	it('Google Maps to the venue, or to the town; never your own town', () => {
		const url = new URL(routeUrl(event('a', { city: 'Köln', place: 'Aula & Mensa, Weg 1' }))!);
		expect(url.origin + url.pathname).toBe('https://www.google.com/maps/dir/');
		expect([...url.searchParams.keys()]).toEqual(['api', 'destination']);
		expect(url.searchParams.get('destination')).toBe('Aula & Mensa, Weg 1, Köln, Germany');
		expect(destination(event('b', { city: 'Köln' }))).toBe('Köln, Germany');
		expect(destination(event('c', { city: 'Köln', place: 'Köln' }))).toBe('Köln, Germany');
	});

	it('none online or without a place', () => {
		expect(routeUrl(event('a', { city: 'Köln', online: true }))).toBeNull();
		expect(routeUrl(event('b', {}))).toBeNull();
	});
});

describe('what is remembered', () => {
	it('town and period', () => {
		const town = { name: 'Köln', country: 'DE', region: '', lat: 50.93, lon: 6.95 };
		expect(parseNearby(JSON.stringify({ town, months: 12 }))).toEqual({ town, months: 12 });
	});

	it.each([null, '', 'kaputt', '[]', '{"town":{"name":"Köln"},"months":7}', '{"town":5}'])(
		'%s: no town, six months',
		(text) => {
			expect(parseNearby(text)).toEqual({ town: null, months: 6 });
		}
	);
});

it('the list that ships with GoTV finds the cities of real tournaments', () => {
	const real = parseTowns(readFileSync('../public/tv/towns.tsv', 'utf8'));
	const cities: Array<[string, string]> = [
		['Mülheim an der Ruhr', 'DE'],
		['Muelheim an der Ruhr', 'DE'],
		['hamburg', 'DE'],
		['Marbach am Neckar', 'DE'],
		['Alpirsbach', 'DE'],
		['Dörverden', 'DE'],
		['Munich', 'DE'],
		['Vienna', 'AT'],
		['Zurich', 'CH'],
		['Den Bosch', 'NL'],
		['Prague', 'CZ'],
		['Pisek', 'CZ'],
		['Porec', 'HR'],
		['Żołędowo (Bydgoszcz)', 'PL'],
		['Bochnia (near Krakow)', 'PL'],
		['Szazhalombatta (next to Budapest)', 'HU'],
		['İzmir', 'TR'],
		['Astana', 'KZ'],
		['Belgrade', 'RS'],
		['Seville', 'ES'],
		['A Coruña', 'ES'],
		['Liptovsky Mikuláš', 'SK'],
		['Ghent', 'BE']
	];
	expect(cities.filter(([city, country]) => !locateCity(real, city, country))).toEqual([]);
});
