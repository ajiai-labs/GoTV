import { describe, expect, it } from 'vitest';
import {
	countryName,
	eventCountries,
	matchesCountries,
	parseCountries,
	placeOf
} from './countries.ts';
import type { TvEvent } from './tv.ts';

const event = (fields: Partial<TvEvent>): TvEvent => ({
	id: 'x',
	name: 'X',
	date_start: '2027-01-01',
	platform: 'other',
	stream_url: '',
	...fields
});

describe('countries in the calendar (Nutzer 19.12.2026: pick your country)', () => {
	it('nothing chosen: every tournament', () => {
		expect(matchesCountries(event({ country: 'FR' }), [])).toBe(true);
	});

	it('chosen: tournaments of those countries, and all without one (online, broadcasts)', () => {
		expect(matchesCountries(event({ country: 'DE' }), ['DE', 'FR'])).toBe(true);
		expect(matchesCountries(event({ country: 'PL' }), ['DE', 'FR'])).toBe(false);
		expect(matchesCountries(event({}), ['DE'])).toBe(true);
		expect(matchesCountries(event({ online: true }), ['DE'])).toBe(true);
	});

	it('the countries of the calendar, sorted by their name in the language shown', () => {
		const events = [
			event({ country: 'FR' }),
			event({ country: 'DE' }),
			event({ country: 'FR' }),
			event({})
		];
		expect(eventCountries(events, 'de')).toEqual(['DE', 'FR']);
		expect(eventCountries([event({ country: 'DE' }), event({ country: 'AT' })], 'en')).toEqual([
			'AT',
			'DE'
		]);
	});

	it('the name of a country in the language shown', () => {
		expect(countryName('DE', 'de')).toBe('Deutschland');
		expect(countryName('FR', 'en')).toBe('France');
		expect(countryName('QM', 'de')).toBe('QM');
	});

	it('only two capital letters count as a country, a broken entry as none', () => {
		expect(parseCountries('["DE","fr","XYZ",3,"PL","DE"]')).toEqual(['DE', 'PL']);
		expect(parseCountries('{')).toEqual([]);
		expect(parseCountries(null)).toEqual([]);
	});

	it('where a tournament is, in words: on site with city and country, or online', () => {
		expect(placeOf(event({ country: 'FR', city: 'Orsay' }), 'de')).toEqual({
			online: false,
			text: 'Orsay, Frankreich'
		});
		expect(placeOf(event({ country: 'DE' }), 'de')).toEqual({ online: false, text: 'Deutschland' });
		expect(placeOf(event({ country: 'DE', online: true }), 'de')).toEqual({
			online: true,
			text: ''
		});
		expect(placeOf(event({}), 'de')).toBeNull();
	});
});
