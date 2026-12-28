import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import CalendarView from './CalendarView.svelte';
import { countries } from './countries.svelte.ts';
import { nearby } from './nearby.svelte.ts';

const LIST = [
	'@DE.07\tNordrhein-Westfalen',
	'@DE.05\tHessen',
	'@DE.11\tBrandenburg',
	'Berlin\tDE\t16\t52.52\t13.41\t',
	'Köln\tDE\t07\t50.93\t6.95\tCologne',
	'Frankfurt am Main\tDE\t05\t50.12\t8.68\tFrankfurt',
	'Nijmegen\tNL\t03\t51.84\t5.86\t',
	'Neustadt\tDE\t05\t50.85\t9.12\t',
	'Neustadt\tDE\t11\t52.85\t12.44\t'
].join('\n');

const NOW = new Date(2026, 11, 28, 12);
const entry = (id: string, city: string, date: string, country = 'DE') => ({
	id,
	name: `Turnier ${id}`,
	date_start: date,
	platform: 'other',
	stream_url: 'https://example.org',
	country,
	city
});
const EVENTS = [
	entry('berlin', 'Berlin', '2027-01-16'),
	entry('koeln', 'Köln', '2027-06-05'),
	entry('main', 'Frankfurt', '2027-02-27'),
	entry('waal', 'Nijmegen', '2027-03-06', 'NL'),
	entry('herbst', 'Köln', '2027-10-30')
];

const headings = () =>
	[...document.querySelectorAll('.nearby h2')].map((heading) => heading.textContent);

describe('"In der Nähe": tournaments near your town (Nutzer 28.12.2026)', () => {
	let answer: () => Promise<Response>;
	let requests: Array<string>;

	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['Date'], now: NOW });
		requests = [];
		answer = () => Promise.resolve(new Response(LIST));
		vi.spyOn(window, 'fetch').mockImplementation((input) => {
			requests.push(input instanceof Request ? input.url : input.toString());
			return answer();
		});
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
		localStorage.clear();
		nearby.reload();
		nearby.towns = null;
		countries.set([]);
	});

	const open = async () => {
		await render(CalendarView, { props: { events: EVENTS } });
		await page.getByRole('button', { name: 'In der Nähe' }).click();
	};
	const input = page.getByRole('textbox', { name: 'Deine Stadt' });

	it('type a town, choose it: the nearest first, with the distance', async () => {
		await open();
		await input.fill('köl');
		await page.getByRole('button', { name: /^Köln/ }).click();
		await expect
			.element(page.getByRole('heading', { name: 'Köln · in deiner Stadt' }))
			.toBeVisible();
		expect(headings()).toEqual([
			'Köln · in deiner Stadt',
			'Nijmegen · 126 km',
			'Frankfurt · 152 km',
			'Berlin · 479 km'
		]);
		await expect.element(page.getByText(/^4 Turniere vor Ort/)).toBeVisible();
		// only the list that ships with GoTV was asked for, never your town
		expect(requests).toEqual([expect.stringMatching(/\/tv\/towns\.tsv$/)]);
	});

	it('three months, half a year or the whole year', async () => {
		await open();
		await input.fill('Köln');
		await userEvent.keyboard('{Enter}');
		await page.getByRole('button', { name: '3 Monate' }).click();
		await expect.element(page.getByText(/^3 Turniere vor Ort in den nächsten 3/)).toBeVisible();
		await page.getByRole('button', { name: 'Ganzes Jahr' }).click();
		await expect.element(page.getByText('Turnier herbst')).toBeVisible();
	});

	it('town, period and view are remembered', async () => {
		localStorage.setItem('gotv.calendarView', 'near');
		localStorage.setItem(
			'gotv.nearby',
			JSON.stringify({
				town: { name: 'Berlin', country: 'DE', region: '', lat: 52.52, lon: 13.41 },
				months: 12
			})
		);
		nearby.reload();
		await render(CalendarView, { props: { events: EVENTS } });
		await expect
			.element(page.getByRole('heading', { name: 'Berlin · in deiner Stadt' }))
			.toBeVisible();
		await expect
			.element(page.getByRole('button', { name: 'Ganzes Jahr' }))
			.toHaveAttribute('aria-pressed', 'true');
	});

	it('changing keeps the old town until another one is chosen', async () => {
		await open();
		await input.fill('Berlin');
		await userEvent.keyboard('{Enter}');
		await page.getByRole('button', { name: 'Ändern' }).click();
		await expect.element(input).toHaveFocus();
		expect(nearby.town?.name).toBe('Berlin');
		await input.fill('Neustadt');
		await page.getByRole('button', { name: 'Neustadt Hessen, Deutschland' }).click();
		expect(nearby.town?.region).toBe('Hessen');
	});

	it('the country choice does not hide a tournament across the border', async () => {
		countries.set(['DE']);
		await open();
		await input.fill('Köln');
		await userEvent.keyboard('{Enter}');
		await expect.element(page.getByText('Turnier waal')).toBeVisible();
	});

	it('says so when a town is not in the list', async () => {
		await open();
		await input.fill('Xyzhausen');
		await expect.element(page.getByText(/Kein Ort mit diesem Namen/)).toBeVisible();
	});

	it('a list that could not be loaded can be asked for again', async () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		answer = () => Promise.resolve(new Response('', { status: 404 }));
		await open();
		await expect.element(page.getByText(/Städteliste konnte nicht/)).toBeVisible();
		answer = () => Promise.resolve(new Response(LIST));
		await page.getByRole('button', { name: 'Erneut versuchen' }).click();
		await input.fill('Köln');
		await expect.element(page.getByRole('button', { name: /^Köln/ })).toBeVisible();
	});
});
