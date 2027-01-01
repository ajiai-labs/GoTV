import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { app } from '#lib/app.svelte.ts';
import { config } from '#lib/config.ts';
import { getInitialState } from '#lib/model/appState.ts';
import { resetGraphicsCardForTests } from '#lib/model/gpu.ts';
import { getKataGoEngine } from '#lib/model/KataGoEngine.ts';
import type { GameChannel, GameSummary } from '#lib/model/types.ts';
import { dueMoments } from '#lib/model/learningMoments.ts';
import { media } from '#lib/ui/media.svelte.ts';
import { trainingKataGo } from '#lib/ui/tv/kataGoBoardValues.svelte.ts';
import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
import { STRONG_NET } from '#lib/model/kataGoNet.ts';
import { strongNet } from '#lib/ui/tv/strongNet.svelte.ts';
import { kataGoNet, resetKataGoNetForTests } from '#lib/ui/tv/kataGoNet.svelte.ts';
import { repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';
import { trainingCount, trainingNews } from '#lib/ui/training/ownGames.svelte.ts';
import { desk } from '#lib/ui/training/desk.svelte.ts';
import TrainGameButton from '#lib/ui/training/TrainGameButton.svelte';
import { trainingRun } from '#lib/ui/training/trainingRun.svelte.ts';

const mocked = vi.hoisted(() => ({ url: new URL('http://localhost/training'), goto: vi.fn() }));
vi.mock('$app/state', () => ({
	page: {
		get url() {
			return mocked.url;
		}
	}
}));
vi.mock('$app/navigation', () => ({ goto: mocked.goto }));

const { default: Page } = await import('./+page.svelte');

const LOGGED_IN = { status: 'loggedIn', network: 'online', retryTimes: 0 } as const;
const summary = (day: number) =>
	({
		timestamp: `2026-12-0${day}T10:00:00.000Z`,
		type: 'ranked',
		rules: { size: 19 },
		players: { black: { name: 'andy1975' }, white: { name: 'kim' } },
		score: 'B+3.5'
	}) as unknown as GameSummary;
const URL_1 = '/kgs-sgf/games/2026/12/1/kim-andy1975.sgf';
const moment = (move: number, extra = {}) => ({
	game: 'url:' + URL_1,
	url: URL_1,
	title: 'andy1975 – kim',
	move,
	color: 'black',
	pointsLost: 4,
	savedAt: 1,
	sgf: '(;SZ[19]PB[andy1975]PW[kim];B[aa];W[bb];B[cc])',
	made: true,
	finished: true,
	...extra
});
// A record long enough for an exercise at this move.
const long = (moves: number) =>
	'(;SZ[19]PB[andy1975]PW[kim]' +
	Array.from({ length: moves }, (_, i) => {
		const at = (n: number) => String.fromCharCode(97 + n);
		return `;${i % 2 ? 'W' : 'B'}[${at((i * 2) % 19)}${at(Math.floor((i * 2) / 19))}]`;
	}).join('') +
	')';
const trained = (day: number, mistakes: Array<{ move: number; points: number }>) => ({
	url: `/kgs-sgf/games/2026/12/${day}/kim-andy1975.sgf`,
	me: 'andy1975',
	timestamp: `2026-12-0${day}T10:00:00.000Z`,
	opponent: 'kim',
	color: 'black',
	size: 19,
	net: null,
	evaluatedAt: day,
	mistakes
});

function store(moments: Array<unknown>, games: Array<unknown>) {
	window.localStorage.setItem('gotv.reviewMoments', JSON.stringify(moments));
	window.localStorage.setItem('gotv.trainingGames', JSON.stringify(games));
	keptMoments.reload();
	trainingRun.reset();
}

// The local service's import folder, empty, taking every copy.
function library() {
	return (input: RequestInfo | URL, init?: RequestInit) => {
		const url = input instanceof Request ? input.url : input.toString();
		if (init?.method === 'POST' && url.startsWith('/desktop/imports?name=')) {
			const name = decodeURIComponent(url.split('name=')[1]);
			return Promise.resolve(Response.json({ name }));
		}
		if (url === '/desktop/imports') return Promise.resolve(Response.json({ files: [] }));
		return Promise.resolve(new Response('', { status: 404 }));
	};
}

describe('KataGo-Training', () => {
	const apiUrl = config.apiUrl;

	beforeEach(() => {
		config.apiUrl = '/json/access';
		mocked.url = new URL('http://localhost/training');
		mocked.goto.mockReset().mockResolvedValue(undefined);
		resetKataGoNetForTests();
		repeatSession.end();
		repeatSession.choosePhase(null);
		repeatSession.picked = null;
		store([], []);
		app.state = {
			...getInitialState(LOGGED_IN),
			currentUser: { name: 'andy1975', rank: '1d', flags: {} },
			gameSummariesByUser: { andy1975: [summary(3), summary(2), summary(1)] }
		};
	});

	afterEach(() => {
		vi.restoreAllMocks();
		config.apiUrl = apiUrl;
		window.localStorage.clear();
		keptMoments.reload();
		trainingRun.reset();
		repeatSession.end();
	});

	it('never starts by itself; the button evaluates the new games only', async () => {
		const start = vi.spyOn(trainingRun, 'start').mockResolvedValue();
		const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(library());
		const first = await render(Page);
		await expect.element(page.getByText(/Noch keine Aufgaben/)).toBeVisible();
		const make = page.getByRole('button', { name: 'Aufgaben aus meinen Partien erstellen' });
		await expect.element(make).toBeEnabled();
		expect(start).not.toHaveBeenCalled();
		// Only the list of imported copies, nothing from KGS or files.gokgs.com.
		expect(
			fetch.mock.calls.map(([url]) => (url instanceof Request ? url.url : url.toString()))
		).toEqual(['/desktop/imports']);
		await make.click();
		expect(start.mock.calls[0][0]).toHaveLength(3);
		await first.unmount();

		store([], [trained(1, [])]);
		await render(Page);
		await page.getByRole('button', { name: '2 neue Partien auswerten' }).click();
		expect(
			start.mock.calls[1][0].map((entry) => ('url' in entry ? entry.url : entry.file.key))
		).toEqual([
			'/kgs-sgf/games/2026/12/3/kim-andy1975.sgf',
			'/kgs-sgf/games/2026/12/2/kim-andy1975.sgf'
		]);
	});

	it('keeps the button and says how far it is, also with nothing to do (12.12.2026)', async () => {
		const start = vi.spyOn(trainingRun, 'start').mockResolvedValue();
		const now = Date.now();
		store(
			[],
			[1, 2, 3].map((day) => ({ ...trained(day, []), evaluatedAt: now }))
		);
		const all = await render(Page);
		await expect.element(page.getByText('3 von 3 Partien ausgewertet')).toBeVisible();
		await expect.element(page.getByText(/^zuletzt heute um \d\d:\d\d/)).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Alles ausgewertet' })).toBeDisabled();
		await all.unmount();

		// Seven games: the latest five of them, with the measured time.
		window.localStorage.setItem('gotv.trainingPace', JSON.stringify({ small: 600 }));
		app.state = {
			...app.state,
			gameSummariesByUser: { andy1975: [1, 2, 3, 4, 5, 6, 7].map(summary) }
		};
		store([], []);
		await render(Page);
		await expect.element(page.getByText('etwa 14 Minuten')).toBeVisible();
		await page.getByRole('button', { name: '5', exact: true }).click();
		await expect.element(page.getByText('0 von 5 Partien ausgewertet')).toBeVisible();
		await expect.element(page.getByText('etwa 10 Minuten')).toBeVisible();
		await page.getByRole('button', { name: 'Aufgaben aus meinen Partien erstellen' }).click();
		expect(start.mock.calls[0][0]).toHaveLength(5);
		trainingCount.set(20);
	});

	it('says what the run waits for and how long it still takes, in seconds (13.12.2026)', async () => {
		window.localStorage.setItem('gotv.trainingPace', JSON.stringify({ small: 12 }));
		vi.spyOn(globalThis, 'fetch').mockImplementation(library());
		await render(Page);
		await expect.element(page.getByText('etwa 10 Sekunden', { exact: true })).toBeVisible();
		Object.assign(trainingRun, {
			running: true,
			kind: 'kgs',
			total: 3,
			current: 2,
			fraction: 0,
			opponent: 'kim',
			phase: 'fetch'
		});
		await expect
			.element(page.getByText('Partie 2 von 3: gegen kim – wird von KGS geholt …'))
			.toBeVisible();
		await expect.element(page.getByText('noch etwa 5 Sekunden')).toBeVisible();
		Object.assign(trainingRun, { phase: 'evaluate', fraction: 0.5 });
		await expect
			.element(page.getByText('Partie 2 von 3: gegen kim – KataGo rechnet …'))
			.toBeVisible();
		await expect
			.element(page.getByRole('progressbar', { name: 'Partie 2 von 3: gegen kim' }))
			.toHaveAttribute('value', '1.5');
	});

	it('practises the due exercises of the chosen part of the game', async () => {
		store([moment(2), moment(90), moment(95), moment(160, { due: Date.now() + 1e9 })], []);
		await render(Page);
		await expect.element(page.getByText(/^Aufgabe 1 von 3: Zug 3, Schwarz/)).toBeVisible();
		await page.getByRole('button', { name: /^Endspiel/ }).click();
		await expect.element(page.getByText('Hier ist heute nichts fällig.')).toBeVisible();
		await page.getByRole('button', { name: /^Mittelspiel/ }).click();
		await vi.waitFor(() => expect(repeatSession.queue).toHaveLength(2));
		await page.getByRole('button', { name: 'Brett vergrößern' }).click();
		expect(repeatSession.queue.map((item) => item.move)).toEqual([90, 95]);
		expect(mocked.goto).toHaveBeenCalledWith('/training?ueben=1');
	});

	it('has your games on top, with every kind of practice at hand (user, 28.12.2026)', async () => {
		const start = vi.spyOn(trainingRun, 'start').mockResolvedValue();
		const first = await render(Page);
		const games = page.getByRole('region', { name: 'Meine Partien', exact: true });
		// Before anything else on the page, also without exercises.
		expect(document.querySelector('section.panel')).toBe(games.element());
		const kinds = games.getByRole('group', { name: 'Üben' }).getByRole('button');
		expect(kinds.elements().map((button) => button.textContent?.trim())).toEqual([
			'Alle Phasen',
			'Eröffnung',
			'Mittelspiel',
			'Endspiel',
			'Zählen'
		]);
		await games.getByRole('button', { name: 'Aufgaben aus meinen Partien erstellen' }).click();
		expect(start).toHaveBeenCalledOnce();
		await games.getByRole('button', { name: 'Zählen', exact: true }).click();
		await expect.element(games.getByText(/^Drei Stellen aus einer beendeten Partie/)).toBeVisible();
		await first.unmount();

		// A bar of "Wo deine Punkte bleiben" leads back to the exercises.
		store([moment(90)], [trained(1, [{ move: 91, points: 12 }])]);
		await render(Page);
		await expect.element(page.getByText(/^Drei Stellen aus einer/)).toBeVisible();
		await page.getByRole('button', { name: /^Mittelspiel 1 Fehler/ }).click();
		await expect.element(page.getByRole('button', { name: 'Brett vergrößern' })).toBeVisible();
		await games.getByRole('button', { name: /^Alle Phasen/ }).click();
	});

	it('Heute üben stays current on an open page (13.12.2026)', async () => {
		store([moment(90, { sgf: long(95), due: Date.now() + 800 })], []);
		await render(Page);
		await expect.element(page.getByText('Heute ist nichts fällig.')).toBeVisible();
		// The exercise falls due while the page is open: the round appears.
		await expect.element(page.getByText(/^Aufgabe 1 von 1/), { timeout: 5000 }).toBeVisible();
	});

	it('shows the games and exercises of the chosen part of the game (user video, 12.12.2026)', async () => {
		store(
			[moment(20), moment(90), moment(95, { game: 'text:x', url: null, title: 'Uli – Vera' })],
			[
				trained(1, [
					{ move: 21, points: 3 },
					{ move: 91, points: 12 }
				])
			]
		);
		await render(Page);
		const list = page.getByRole('region', { name: 'Partien und Aufgaben' });
		await expect.element(list.getByRole('button', { name: /· kim.*−15,0/ })).toBeVisible();
		await page.getByRole('button', { name: /^Eröffnung 1$/ }).click();
		await expect
			.element(list.getByRole('button', { name: /· kim.*−3,0.*0 von 1 sitzt/ }))
			.toBeVisible();
		expect(list.getByRole('button', { name: /Uli – Vera/ }).query()).toBeNull();
		// The bar chooses as well, a second click shows everything again.
		const bar = page.getByRole('button', { name: /^Mittelspiel 1 Fehler/ });
		await bar.click();
		await expect.element(list.getByRole('button', { name: /· kim.*−12,0/ })).toBeVisible();
		await expect.element(list.getByRole('button', { name: /Uli – Vera/ })).toBeVisible();
		await bar.click();
		await expect.element(list.getByRole('button', { name: /· kim.*−15,0/ })).toBeVisible();
	});

	it('recommends the strong net only where a graphics card computes (12.12.2026)', async () => {
		const gpu = vi.fn();
		vi.stubGlobal(
			'navigator',
			Object.create(navigator, { gpu: { value: { requestAdapter: gpu } } })
		);
		for (const [adapter, text] of [
			[{ info: { vendor: 'amd' } }, /lade es am besten vorher/],
			[{ info: { vendor: 'google' } }, /Bleib beim Standardmodell/],
			[null, /Bleib beim Standardmodell/]
		] as const) {
			resetGraphicsCardForTests();
			gpu.mockResolvedValue(adapter);
			const view = await render(Page);
			await expect.element(page.getByText(text)).toBeVisible();
			await view.unmount();
		}
		vi.unstubAllGlobals();
		resetGraphicsCardForTests();
	});

	it('gets the strong model with one click and offers the old games again (13.12.2026)', async () => {
		store([], [trained(1, []), trained(2, []), trained(3, [])]);
		vi.spyOn(globalThis, 'fetch').mockImplementation(library());
		const get = vi.spyOn(strongNet, 'start').mockResolvedValue();
		const start = vi.spyOn(trainingRun, 'start').mockResolvedValue();
		await render(Page);
		await expect.element(page.getByText(/^Aktiv: Standard \(b6\)/)).toBeVisible();
		await page.getByRole('button', { name: 'Modell ändern' }).click();
		await expect.element(page.getByRole('radio', { name: /^Stark \(b18\)/ })).toBeDisabled();
		await page.getByRole('button', { name: 'Herunterladen und verwenden · 98 MB' }).click();
		expect(get).toHaveBeenCalledOnce();
		expect(page.getByRole('button', { name: /neu auswerten/ }).query()).toBeNull();

		Object.assign(strongNet, { running: true, received: 49_000_000 });
		await expect.element(page.getByText('49 von 98 MB')).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Abbrechen' })).toBeVisible();
		Object.assign(strongNet, { running: false, received: 0 });

		// In use: never by itself, one click evaluates the old games again.
		Object.assign(kataGoNet, {
			name: STRONG_NET.file,
			id: STRONG_NET.id,
			choice: 'strong',
			strong: true
		});
		await expect
			.element(page.getByText(/^Aktiv: Stark \(b18\) · .*auf diesem Gerät gespeichert$/))
			.toBeVisible();
		expect(start).not.toHaveBeenCalled();
		await page.getByRole('button', { name: '3 Partien mit Stark (b18) neu auswerten' }).click();
		expect(start.mock.calls[0][0]).toHaveLength(3);
	});

	it('practises exactly the position picked in the list, also one that is not due', async () => {
		store([moment(2), moment(160, { box: 1, due: Date.now() + 1e9 })], []);
		await render(Page);
		await page.getByRole('button', { name: /^Zug 161 ·/ }).click();
		expect(repeatSession.current?.move).toBe(160);
		expect(mocked.goto).not.toHaveBeenCalled();
	});

	it('shows where the points go and opens a game for the analysis', async () => {
		store(
			[],
			[
				trained(1, [
					{ move: 20, points: 3 },
					{ move: 100, points: 12.4 }
				]),
				trained(2, [{ move: 30, points: 2 }]),
				// Another account of this computer.
				{ ...trained(3, [{ move: 30, points: 50 }]), me: 'kim' }
			]
		);
		const open = vi.spyOn(app, 'openReplay').mockImplementation(() => {});
		await render(Page);
		await expect.element(page.getByText(/2 Partien ausgewertet/)).toBeVisible();
		await expect
			.element(page.getByText('Die meisten Punkte verlierst du im Mittelspiel.'))
			.toBeVisible();
		expect(document.body.textContent).not.toContain('50');
		// No exercise in it: the whole game is still at hand, by its own button.
		await page.getByRole('button', { name: /1\. Dez\. · kim.*−15,4.*keine Aufgabe/ }).click();
		expect(open).not.toHaveBeenCalled();
		await page.getByRole('button', { name: 'Ganze Partie analysieren' }).click();
		expect(open).toHaveBeenCalledWith(URL_1, undefined, { kataGo: true });
	});

	it('opens the folder with the games through the local server', async () => {
		const fetch = vi
			.spyOn(globalThis, 'fetch')
			.mockResolvedValueOnce(new Response('{}'))
			.mockResolvedValueOnce(new Response('', { status: 500 }));
		await render(Page);
		const button = page.getByRole('button', { name: 'Ordner öffnen' });
		await button.click();
		expect(fetch).toHaveBeenCalledWith('/desktop/open-sgf-folder', { method: 'POST' });
		expect(document.body.textContent).not.toContain('ließ sich nicht öffnen');
		await button.click();
		await expect.element(page.getByText('Der Ordner ließ sich nicht öffnen.')).toBeVisible();
	});

	it('shows the learning state of every exercise and practises a selection (13.12.2026)', async () => {
		const later = Date.now() + 3 * 86_400_000;
		store(
			[
				moment(20),
				moment(30, { tried: 5 }),
				moment(90, { box: 0, due: Date.now() - 1 }),
				moment(95, { box: 2, due: later }),
				moment(160, { box: 1, due: later })
			],
			[]
		);
		await render(Page);
		const list = page.getByRole('region', { name: 'Partien und Aufgaben' });
		await expect
			.element(list.getByRole('button', { name: /andy1975 – kim.*2 von 5 sitzt/ }))
			.toBeVisible();
		await expect.element(list.getByRole('button', { name: /^Zug 31 .*Versucht/ })).toBeVisible();
		const states = list.getByRole('group', { name: 'Lernstand' });
		for (const name of ['Alle 5', 'Neu 1', 'Versucht 1', 'Wiederholen 1', 'Sitzt 2']) {
			await expect.element(states.getByRole('button', { name })).toBeVisible();
		}
		await states.getByRole('button', { name: 'Sitzt 2' }).click();
		await list.getByRole('button', { name: 'Diese 2 Aufgaben üben' }).click();
		expect(repeatSession.queue.map((item) => item.move).sort()).toEqual([160, 95]);
		expect(mocked.goto).not.toHaveBeenCalled();
	});

	it('imports SGF files with a preview, apart from the own KGS games (13.12.2026)', async () => {
		const start = vi.spyOn(trainingRun, 'start').mockResolvedValue(undefined);
		const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(library());
		window.localStorage.setItem('gotv.myNames', JSON.stringify(['Ponnuki']));
		await render(Page);
		const section = page.getByRole('region', { name: 'Importierte Partien' });
		await expect.element(section).toBeVisible();
		const game = (white: string, result = 'W+2.5') =>
			new File(
				[`(;SZ[19]PB[Kiesel]PW[${white}]DT[2026-12-01]RE[${result}];B[pd];W[dp])`],
				`${white}.sgf`
			);
		const input = section.element().querySelector<HTMLInputElement>('input[type=file][multiple]')!;
		const transfer = new DataTransfer();
		for (const file of [
			game('Ponnuki'),
			game('Bert'),
			game('Open', '?'),
			new File(['x'], 'notiz.txt')
		]) {
			transfer.items.add(file);
		}
		input.files = transfer.files;
		input.dispatchEvent(new Event('change', { bubbles: true }));
		await expect.element(section.getByText(/^3 Dateien/)).toBeVisible();
		expect(section.getByRole('status').element().textContent?.replace(/\s+/g, ' ').trim()).toBe(
			'3 Dateien · 2 auswertbar · 1 ohne Endergebnis'
		);
		// Your name: your game; the other one study material.
		const boxes = section.getByRole('combobox').all();
		expect(boxes.map((box) => (box.element() as HTMLSelectElement).value)).toEqual([
			'mine-white',
			'study-both'
		]);
		await section.getByRole('button', { name: '2 Partien auswerten' }).click();
		await expect.poll(() => start.mock.calls.length).toBe(1);
		const entries = start.mock.calls[0][0] as Array<{
			file: { white: string; choice: unknown; stored?: string };
		}>;
		expect(entries.map(({ file }) => [file.white, file.choice, file.stored])).toEqual([
			['Ponnuki', { mine: true, side: 'white' }, 'Ponnuki.sgf'],
			['Bert', { mine: false, side: 'both' }, 'Bert.sgf']
		]);
		// A copy of each went into the import folder first.
		const posted = fetch.mock.calls
			.filter(([, init]) => init?.method === 'POST')
			.map(([url]) => (url instanceof Request ? url.url : url.toString()));
		expect(posted).toEqual(['/desktop/imports?name=Ponnuki.sgf', '/desktop/imports?name=Bert.sgf']);
	});

	it('asks to log in, and in the web version offers only the kept positions', async () => {
		app.state = getInitialState({ status: 'loggedOut', network: 'online', retryTimes: 0 });
		const desktop = await render(Page);
		await expect.element(page.getByText(/Melde dich bei KGS an/)).toBeVisible();
		await desktop.unmount();

		config.apiUrl = '';
		store([moment(2)], []);
		await render(Page);
		await expect.element(page.getByText(/gibt es in der Desktop-App/)).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Brett vergrößern' })).toBeVisible();
		expect(page.getByRole('button', { name: 'Ordner öffnen' }).query()).toBeNull();
	});

	it('asks for the better move on the board, then leads to the whole game', async () => {
		const engine = getKataGoEngine();
		const analysis = {
			winRate: 0.5,
			scoreLead: 0,
			visits: 100,
			toPlay: 'black' as const,
			backend: 'wasm',
			moves: [
				{ x: 3, y: 3, winRate: 0.6, scoreLead: 5, visits: 60, pointsLost: 0, order: 0, pv: [] },
				{ x: 2, y: 2, winRate: 0.4, scoreLead: 1, visits: 20, pointsLost: 4, order: 1, pv: [] }
			]
		};
		vi.spyOn(engine, 'analyze').mockResolvedValue(analysis);
		const open = vi.spyOn(app, 'openReplay').mockImplementation(() => {});
		store([moment(2)], []);
		mocked.url = new URL('http://localhost/training?ueben=1');
		const { container } = await render(Page);
		await expect.element(page.getByText(/Aufgabe 1 von 1: Zug 3/)).toBeVisible();
		expect(page.getByRole('button', { name: 'Zur Partie' }).query()).toBeNull();
		// KataGo's best move: "Sitzt" is what the answer suggests.
		container
			.querySelectorAll('rect.hit')
			[3 * 19 + 3].dispatchEvent(new MouseEvent('click', { bubbles: true }));
		const known = page.getByRole('button', { name: 'Sitzt' });
		await expect.element(known).toBeVisible();
		await vi.waitFor(() => expect(known.element().classList.contains('primary')).toBe(true));
		await page.getByRole('button', { name: 'Zur Partie' }).click();
		expect(open).toHaveBeenCalledWith(URL_1, 2, { kataGo: true });
		await known.click();
		await expect.element(page.getByText('Geschafft.')).toBeVisible();
		expect(keptMoments.list[0].box).toBe(1);
		// The teacher: the attempt is kept, the round told by part of the game.
		expect(keptMoments.list[0].history).toMatchObject([{ hit: true, hints: 0, tries: 0 }]);
		await expect.element(page.getByText('Eröffnung 1 von 1 getroffen')).toBeVisible();
	});

	it('one way on after the answer, counted over the round; "Sitzt" is done with it (user, 15.12.2026)', async () => {
		const kata = (x: number, y: number, scoreLead: number) => ({
			x,
			y,
			winRate: 0.5,
			scoreLead,
			visits: 60,
			pointsLost: 0,
			order: 0,
			pv: []
		});
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue({
			winRate: 0.5,
			scoreLead: 0,
			visits: 100,
			toPlay: 'black',
			backend: 'wasm',
			// 0.7 points behind is a hit; 2 behind, but better than the game's move.
			moves: [kata(3, 3, 5), kata(2, 2, 4.3), kata(4, 4, 3)]
		});
		vi.spyOn(engine, 'evaluateMove').mockImplementation((_tree, _node, point) =>
			Promise.resolve(kata(point.x, point.y, -4))
		);
		const sgf = '(;SZ[19]PB[andy1975]PW[kim];B[aa];W[bb];B[sa];W[sb];B[sc])';
		store([moment(2, { sgf }), moment(4, { sgf, savedAt: 2 })], []);
		mocked.url = new URL('http://localhost/training?ueben=1');
		const { container } = await render(Page);
		const click = (x: number, y: number) =>
			container
				.querySelectorAll('rect.hit')
				[y * 19 + x].dispatchEvent(new MouseEvent('click', { bubbles: true }));
		await expect.element(page.getByText(/Aufgabe 1 von 2: Zug/)).toBeVisible();
		// Open: skipping, once on the page.
		expect(page.getByRole('button', { name: 'Überspringen' }).elements()).toHaveLength(1);
		click(2, 2);
		await expect.element(page.getByText(/^Getroffen – C17 ist fast so gut/)).toBeVisible();
		await expect.element(page.getByText(/bisher 1 von 1 getroffen/)).toBeVisible();
		// Answered: on with your verdict only - no button that drops the answer.
		expect(page.getByRole('button', { name: /Überspringen|Nächste Aufgabe/ }).query()).toBeNull();
		await page
			.getByRole('group', { name: /^Weiter zur nächsten Aufgabe/ })
			.getByRole('button', { name: 'Sitzt' })
			.click();

		await expect.element(page.getByText(/Aufgabe 2 von 2: Zug/)).toBeVisible();
		click(4, 4);
		await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
		await expect.element(page.getByText(/bisher 1 von 2 getroffen/)).toBeVisible();
		// Back to the first: judged already, so it just goes on.
		await page.getByRole('button', { name: '‹ Vorige Aufgabe' }).click();
		await page.getByRole('button', { name: 'Nächste Aufgabe ›' }).click();
		await page
			.getByRole('group', { name: /^Runde abschließen/ })
			.getByRole('button', { name: 'Später wiederholen' })
			.click();
		await expect.element(page.getByText('Geschafft.')).toBeVisible();
		// The known one is not due any more, however long you wait.
		const open = dueMoments(keptMoments.list, Date.now() + 365 * 86_400_000);
		expect(open).toHaveLength(1);
	});

	describe('the small board right on the page (user, 28.12.2026)', () => {
		const kata = (x: number, y: number, scoreLead: number) => ({
			x,
			y,
			winRate: 0.5,
			scoreLead,
			visits: 60,
			pointsLost: 0,
			order: 0,
			pv: []
		});
		const sgf = '(;SZ[19]PB[andy1975]PW[kim];B[aa];W[bb];B[sa];W[sb];B[sc])';
		let analyze: MockInstance;
		let evaluate: MockInstance;
		const two = () => store([moment(2, { sgf }), moment(4, { sgf, savedAt: 2 })], []);
		const click = (container: Element, x: number, y: number) =>
			container
				.querySelectorAll('rect.hit')
				[y * 19 + x].dispatchEvent(new MouseEvent('click', { bubbles: true }));

		beforeEach(() => {
			trainingKataGo.reload();
			const engine = getKataGoEngine();
			analyze = vi.spyOn(engine, 'analyze').mockResolvedValue({
				winRate: 0.5,
				scoreLead: 0,
				visits: 100,
				toPlay: 'black',
				backend: 'wasm',
				moves: [kata(3, 3, 5), kata(4, 4, 1)]
			});
			evaluate = vi
				.spyOn(engine, 'evaluateMove')
				.mockImplementation((_tree, _node, point) => Promise.resolve(kata(point.x, point.y, -4)));
		});

		it('solves the exercises due without leaving the page', async () => {
			two();
			const { container } = await render(Page);
			await expect.element(page.getByText(/^Aufgabe 1 von 2: Zug 3/)).toBeVisible();
			// Nothing computes before the first answer.
			expect(analyze).not.toHaveBeenCalled();
			// A stone is no answer.
			click(container, 0, 0);
			await expect.element(page.getByText(/^Aufgabe 1 von 2: Zug 3/)).toBeVisible();
			click(container, 4, 4);
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
			// Another try finds it; the first answer stays the one that counts.
			click(container, 3, 3);
			await expect.element(page.getByText(/^Gefunden: D16/)).toBeVisible();
			await page.getByRole('button', { name: 'Später wiederholen' }).click();

			await expect.element(page.getByText(/^Aufgabe 2 von 2: Zug 5/)).toBeVisible();
			click(container, 3, 3);
			await expect.element(page.getByText(/^Getroffen/)).toBeVisible();
			await page.getByRole('button', { name: 'Sitzt', exact: true }).click();
			await expect.element(page.getByText('Geschafft.')).toBeVisible();
			await expect.element(page.getByText(/Sitzt: 1 · kommt nochmal: 1/)).toBeVisible();
			expect(mocked.goto).not.toHaveBeenCalled();
			expect(keptMoments.list.find((item) => item.move === 2)?.history).toMatchObject([
				{ hit: false, found: true, tries: 1 }
			]);
			expect(keptMoments.list.find((item) => item.move === 4)?.box).toBe(1);
		});

		it('shows KataGo in a box of its own below the board: its moves with yours among them (user, 01.01.2027)', async () => {
			two();
			const { container, unmount } = await render(Page);
			const box = page.getByRole('region', { name: 'KataGo-Analyse' });
			const kataGo = box.getByRole('checkbox', {
				name: /^KataGos Züge gleich nach meiner Antwort/
			});
			const rows = () =>
				[...container.querySelectorAll('.moves li')].map((row) =>
					(row.textContent ?? '').replace(/\s+/g, ' ').trim()
				);
			await expect.element(page.getByText(/^Aufgabe 1 von 2: Zug 3/)).toBeVisible();
			// On before the answer: nothing is given away, nothing computes.
			await kataGo.click();
			await expect.element(page.getByText(/^KataGo zeigt seine Züge, sobald/)).toBeVisible();
			expect(rows()).toEqual([]);
			expect(analyze).not.toHaveBeenCalled();

			click(container, 4, 4);
			await expect.poll(rows).toHaveLength(2);
			expect(rows()[0]).toMatch(/^1 D16/);
			expect(rows()[1]).toMatch(/E15.*Eigener Zug · Platz 2 · 4,0 Punkte hinter D16/);
			// "Zug bewerten": any other point, placed by its points.
			click(container, 9, 9);
			await expect.poll(rows).toHaveLength(3);
			expect(rows()[2]).toMatch(/K10.*Eigener Zug · Platz 3 · 9,0 Punkte hinter D16/);
			// The position is searched once, not again for the list.
			expect(analyze).toHaveBeenCalledTimes(1);

			// Remembered, and where you were.
			await unmount();
			await render(Page);
			await expect.element(kataGo).toBeChecked();
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
			expect(analyze).toHaveBeenCalledTimes(1);
			// KataGo's moves were seen: not "found by trying".
			await page.getByRole('button', { name: 'Später wiederholen' }).click();
			expect(keptMoments.list.find((item) => item.move === 2)?.history).toMatchObject([
				{ hit: false, found: false, revealed: true }
			]);
		});

		it("keeps KataGo's moves hidden after a miss until you find the best or ask for it", async () => {
			two();
			const { container } = await render(Page);
			const box = page.getByRole('region', { name: 'KataGo-Analyse' });
			await expect.element(box.getByText(/^KataGo zeigt seine Züge, sobald/)).toBeVisible();
			click(container, 9, 9);
			await expect.element(box.getByText(/^KataGos Züge sind noch verdeckt/)).toBeVisible();
			expect(box.getByText('D16').query()).toBeNull();
			await page.getByRole('button', { name: 'Lösung zeigen' }).click();
			await expect.element(box.getByText(/^Eigener Zug · Platz 3/)).toBeVisible();
			// A click on a move shows its line on the board, or takes it away.
			await box.getByRole('button', { name: /^1 D16/ }).click();
			// Counting has no use for the box.
			await page.getByRole('button', { name: 'Zählen', exact: true }).click();
			await expect.poll(() => box.query()).toBeNull();
		});

		it('"Genauer rechnen" rates every move equally deep and places them anew (01.01.2027)', async () => {
			two();
			const { container } = await render(Page);
			const box = page.getByRole('region', { name: 'KataGo-Analyse' });
			const rows = () =>
				[...container.querySelectorAll('.moves li')].map((row) =>
					(row.textContent ?? '').replace(/\s+/g, ' ').trim()
				);
			click(container, 9, 9);
			await expect.element(page.getByRole('button', { name: 'Lösung zeigen' })).toBeVisible();
			await page.getByRole('button', { name: 'Lösung zeigen' }).click();
			await expect.poll(rows).toHaveLength(3);
			// Deeper, your answer leads by more than KataGo's first.
			const done: Array<() => void> = [];
			evaluate.mockImplementation(
				(_tree, _node, point: { x: number; y: number }) =>
					new Promise((resolve) =>
						done.push(() => resolve(kata(point.x, point.y, point.x === 9 ? 7 : 2)))
					)
			);
			const button = box.getByRole('button', { name: 'Genauer rechnen' });
			await button.click();
			await expect.element(button).toBeDisabled();
			await expect
				.element(box.getByRole('status'))
				.toHaveTextContent('KataGo rechnet genauer … 0 von 4');
			for (let i = 0; i < 4; i++) {
				await expect.poll(() => done.length).toBe(i + 1);
				done[i]();
			}
			await expect.element(box.getByText(/gleich tief gerechnet \(400 Visits\)/)).toBeVisible();
			expect(rows()[0]).toMatch(/K10.*Eigener Zug · Platz 1 · besser als KataGos D16/);
			expect(box.getByRole('button', { name: 'Genauer rechnen' }).query()).toBeNull();
		});

		it('takes the win chance given away from the percentages as shown, beside the board as in the box (01.01.2027)', async () => {
			const move = (x: number, y: number, winRate: number, lead = 1) => ({
				...kata(x, y, lead),
				winRate
			});
			analyze.mockResolvedValue({
				winRate: 0.956,
				scoreLead: 1,
				visits: 100,
				toPlay: 'black',
				backend: 'wasm',
				moves: [move(3, 3, 0.956)]
			});
			evaluate.mockImplementation((_tree, _node, point: { x: number; y: number }) =>
				Promise.resolve(move(point.x, point.y, 0.934, -1))
			);
			two();
			const { container } = await render(Page);
			click(container, 9, 9);
			// 96 % and 93 % on view: three, although 2.2 points lie between them.
			await expect.element(page.getByText(/Gewinnchance 93 % \(3 Prozentpunkte/)).toBeVisible();
		});

		it('has KataGo beside the board in a wide window, below it in a narrower one (01.01.2027)', async () => {
			// As in the layout: a page of normal width, wider on request.
			const open = async () => {
				const shown = await render(Page);
				shown.container.classList.add('app');
				Object.assign(shown.container.style, { maxWidth: '1440px', margin: '0 auto' });
				window.dispatchEvent(new Event('resize'));
				await expect.element(page.getByText(/^Aufgabe 1 von 2/)).toBeVisible();
				return shown;
			};
			const boxes = () =>
				[...document.querySelectorAll('h2')].filter((h) => h.textContent === 'KataGo-Analyse');
			const beside = () => !!boxes()[0]?.closest('.exercise');
			try {
				await page.viewport(1920, 1080);
				two();
				const wide = await open();
				await expect.poll(beside).toBe(true);
				expect(boxes()).toHaveLength(1);
				expect(app.pageWidth).toBeGreaterThan(1440);
				// The board dragged to its largest: below again.
				desk.setBoard(desk.boardMax);
				await expect.poll(beside).toBe(false);
				expect(boxes()).toHaveLength(1);
				desk.reset();
				await wide.unmount();
				await page.viewport(1134, 1062);
				await open();
				await expect.poll(() => boxes().length).toBe(1);
				expect(beside()).toBe(false);
			} finally {
				desk.reset();
				await page.viewport(414, 896);
			}
		});

		it('keeps the buttons right below the board, however long the box beside it is (01.01.2027)', async () => {
			try {
				await page.viewport(1920, 1080);
				two();
				const { container } = await render(Page);
				container.classList.add('app');
				Object.assign(container.style, { maxWidth: '1440px', margin: '0 auto' });
				window.dispatchEvent(new Event('resize'));
				await expect.element(page.getByText(/^Aufgabe 1 von 2/)).toBeVisible();
				desk.setBoard(desk.boardMin);
				click(container, 9, 9);
				await page.getByRole('button', { name: 'Lösung zeigen' }).click();
				const rect = (selector: string) =>
					container.querySelector(selector)!.getBoundingClientRect();
				const board = () => container.querySelector('.exercise rect.hit')!.closest('svg')!;
				const button = page.getByRole('button', { name: 'Brett vergrößern' });
				await expect.poll(() => container.querySelectorAll('.exercise .moves li').length).toBe(3);
				// The text with KataGo's box reaches further down than the board.
				expect(rect('.exercise .side').bottom).toBeGreaterThan(
					board().getBoundingClientRect().bottom + 60
				);
				await expect
					.poll(
						() =>
							button.element().getBoundingClientRect().top - board().getBoundingClientRect().bottom
					)
					.toBeLessThan(60);
				expect(button.elements()).toHaveLength(1);
			} finally {
				desk.reset();
				await page.viewport(414, 896);
			}
		});

		it('comes back from another move of the game on the big board to the question (01.01.2027)', async () => {
			two();
			const first = await render(Page);
			const stones = () => document.querySelectorAll('.exercise .stone').length;
			await expect.element(page.getByText(/^Aufgabe 1 von 2/)).toBeVisible();
			const before = stones();
			click(first.container, 4, 4);
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
			await first.unmount();

			mocked.url = new URL('http://localhost/training?ueben=1');
			const big = await render(Page);
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
			await userEvent.keyboard('{ArrowLeft}');
			await expect
				.poll(() => repeatSession.states[0]?.view?.node)
				.not.toBe(repeatSession.states[0]?.nodeId);
			await big.unmount();

			mocked.url = new URL('http://localhost/training');
			const back = await render(Page);
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
			await expect.poll(stones).toBe(before);
			// A click is another try again, not a move of the lab.
			click(back.container, 3, 3);
			await expect.element(page.getByText(/^Gefunden: D16/)).toBeVisible();
		});

		it('keeps "weiterspielen" clear of the values on a phone (01.01.2027)', async () => {
			try {
				await page.viewport(390, 844);
				two();
				const { container } = await render(Page);
				click(container, 9, 9);
				await page.getByRole('button', { name: 'Lösung zeigen' }).click();
				await expect.poll(() => container.querySelectorAll('.moves li').length).toBe(3);
				const overlapping = [...container.querySelectorAll('.moves li')].flatMap((row) => {
					const play = row.querySelector('.play')!.getBoundingClientRect();
					return [...row.querySelectorAll('.move-cols > span')].filter((value) => {
						const range = document.createRange();
						range.selectNodeContents(value);
						return [...range.getClientRects()].some(
							(text) =>
								text.right > play.left + 1 &&
								text.left < play.right - 1 &&
								text.bottom > play.top + 1 &&
								text.top < play.bottom - 1
						);
					});
				});
				expect(overlapping.map((value) => value.textContent)).toEqual([]);
			} finally {
				await page.viewport(414, 896);
			}
		});

		it('shows on the small board where the better move gains territory (01.01.2027)', async () => {
			two();
			analyze.mockImplementation((_tree, _node, _visits, _root, options?: { group?: string }) =>
				Promise.resolve({
					winRate: 0.5,
					scoreLead: 0,
					visits: 100,
					toPlay: 'black',
					backend: 'wasm',
					moves: [kata(3, 3, 5), kata(4, 4, 1)],
					ownership: new Array(361).fill(options?.group?.includes('swing-best') ? 1 : 0)
				})
			);
			const { container } = await render(Page);
			const squares = () => container.querySelectorAll('.exercise rect.swing').length;
			const box = page.getByRole('region', { name: 'KataGo-Analyse' });
			const button = box.getByRole('button', { name: 'Wo bringt der bessere Zug Gebiet?' });
			click(container, 4, 4);
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
			expect(button.query()).toBeNull();
			await page.getByRole('button', { name: 'Lösung zeigen' }).click();
			await button.click();
			await expect.poll(squares).toBe(361);
			// A line shown, or a click on the board: no map that does not fit.
			await page.getByRole('button', { name: 'Partie', exact: true }).click();
			await page.getByRole('button', { name: 'Partie', exact: true }).click();
			click(container, 9, 9);
			await expect.poll(squares).toBe(0);
			await expect.element(button).toHaveAttribute('aria-pressed', 'false');
			// Asked again, it is back.
			await button.click();
			await expect.poll(squares).toBe(361);
		});

		it('plays on from any move on the small board, with KataGo rating each (01.01.2027)', async () => {
			two();
			const first = await render(Page);
			const box = page.getByRole('region', { name: 'KataGo-Analyse' });
			const line = () =>
				[...document.querySelectorAll('.lab li')].map((row) =>
					(row.textContent ?? '').replace(/\s+/g, ' ').trim()
				);
			const stones = () => document.querySelectorAll('.exercise .stone').length;
			await expect.element(page.getByText(/^Aufgabe 1 von 2/)).toBeVisible();
			click(first.container, 4, 4);
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
			await page.getByRole('button', { name: 'Lösung zeigen' }).click();
			const before = stones();
			await box.getByRole('button', { name: 'Mit D16 weiterspielen' }).click();
			await expect.poll(stones).toBe(before + 1);
			await expect.poll(line).toHaveLength(1);
			expect(line()[0]).toMatch(/Schwarz D16 .*KataGos erste Wahl/);
			await expect.element(box.getByText(/Weiß ist am Zug/)).toBeVisible();
			// The next move, the other colour's.
			evaluate.mockImplementation((_tree, _node, point: { x: number; y: number }) =>
				Promise.resolve(kata(point.x, point.y, 9))
			);
			click(first.container, 9, 9);
			await expect.poll(line).toHaveLength(2);
			await expect.poll(() => line()[1]).toMatch(/Weiß K10 .*Punkte hinter/);
			// The big board and back, or the page left: position and moves stay.
			await first.unmount();
			await render(Page);
			await expect.poll(line).toHaveLength(2);
			await expect.poll(stones).toBe(before + 2);
			await box.getByRole('button', { name: 'Zug zurück' }).click();
			await expect.poll(line).toHaveLength(1);
			await box.getByRole('button', { name: 'Zur Ausgangsstellung' }).click();
			await expect.poll(stones).toBe(before);
			expect(line()).toHaveLength(0);
			await expect.element(box.getByRole('button', { name: /^Mit D16/ })).toBeVisible();
		});

		it('notes what kind of mistake it was, also when KataGo cannot rate (01.01.2027)', async () => {
			two();
			evaluate.mockRejectedValue(new Error('no'));
			const { container } = await render(Page);
			const box = page.getByRole('region', { name: 'KataGo-Analyse' });
			const button = box.getByRole('button', { name: 'Schnitt übersehen' });
			const kept = () => keptMoments.list.find((item) => item.move === 2);
			await expect.element(page.getByText(/^Aufgabe 1 von 2/)).toBeVisible();
			expect(button.query()).toBeNull();
			click(container, 4, 4);
			await button.click();
			await expect.element(button).toHaveAttribute('aria-pressed', 'true');
			expect(kept()?.kind).toBe('cut');
			await page.getByRole('button', { name: 'Sitzt', exact: true }).click();
			// The verdict keeps it.
			expect(kept()).toMatchObject({ kind: 'cut', box: 1 });
		});

		it('takes the kind of mistake back with a second click', async () => {
			two();
			const { container } = await render(Page);
			await expect.element(page.getByText(/^Aufgabe 1 von 2/)).toBeVisible();
			click(container, 4, 4);
			const button = page.getByRole('button', { name: 'Zu langsam' });
			await button.click();
			await expect.element(button).toHaveAttribute('aria-pressed', 'true');
			await button.click();
			await expect.element(button).toHaveAttribute('aria-pressed', 'false');
			expect(keptMoments.list.some((item) => item.kind)).toBe(false);
		});

		it('goes on where it stands on the big board, and back', async () => {
			two();
			const first = await render(Page);
			click(first.container, 4, 4);
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
			await page.getByRole('button', { name: 'Brett vergrößern' }).click();
			expect(mocked.goto).toHaveBeenCalledWith('/training?ueben=1');
			await first.unmount();

			mocked.url = new URL('http://localhost/training?ueben=1');
			const big = await render(Page);
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
			await page.getByRole('button', { name: 'Lösung zeigen' }).click();
			await big.unmount();

			mocked.url = new URL('http://localhost/training');
			const back = await render(Page);
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
			expect(page.getByRole('button', { name: 'Lösung zeigen' }).query()).toBeNull();
			await back.unmount();
		});

		it('choose a game or an exercise on the left, solve it on the right (user, 28.12.2026)', async () => {
			const other = { game: 'text:x', url: null, title: 'Uli – Vera', sgf };
			store(
				[
					moment(2, { sgf }),
					moment(2, { ...other, box: 1, savedAt: 3 }),
					moment(4, { ...other, savedAt: 3 })
				],
				[]
			);
			const { container } = await render(Page);
			const list = page.getByRole('region', { name: 'Partien und Aufgaben' });
			await expect.element(page.getByText(/^Aufgabe 1 von 2: Zug 3/)).toBeVisible();

			// The game's first open position, not the one that sits.
			const game = list.getByRole('button', { name: /Uli – Vera/ });
			await game.click();
			await expect.element(game).toHaveAttribute('aria-expanded', 'true');
			await expect.element(page.getByText(/^Aufgabe 2 von 2: Zug 5/)).toBeVisible();

			// Tried, then another one: the list says so, the answer is still there.
			const five = list.getByRole('button', { name: /^Zug 5 ·/ });
			await expect.poll(() => five.element().textContent).toContain('Neu');
			click(container, 4, 4);
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
			await expect.poll(() => five.element().textContent).toContain('Versucht');
			await list.getByRole('button', { name: /^Zug 3 ·/ }).click();
			await expect.element(page.getByText(/^Aufgabe 1 von 2: Zug 3/)).toBeVisible();
			await five.click();
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();

			await page.getByRole('button', { name: 'Sitzt', exact: true }).click();
			await expect.poll(() => game.element().textContent).toContain('2 von 2 sitzt');
			await expect.element(list.getByText('1× geübt · 0× getroffen')).toBeVisible();
			expect(mocked.goto).not.toHaveBeenCalled();
		});

		it('keeps an answer without a verdict when its game is chosen from the round', async () => {
			two();
			const { container } = await render(Page);
			await expect.element(page.getByText(/^Aufgabe 1 von 2: Zug 3/)).toBeVisible();
			click(container, 4, 4);
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
			// Another part of the game and back to this exercise.
			repeatSession.open([keptMoments.list.find((item) => item.move === 2)!], keptMoments.list[0]);
			await expect.element(page.getByText(/^Besser als in der Partie/)).toBeVisible();
		});

		it('on a narrow window the board is right below the chosen game', async () => {
			media.narrow = true;
			try {
				store(
					[moment(2, { sgf }), moment(4, { game: 'text:x', url: null, title: 'Uli – Vera', sgf })],
					[]
				);
				await render(Page);
				const list = page.getByRole('region', { name: 'Partien und Aufgaben' });
				await expect.element(page.getByText(/^Aufgabe 1 von 2/)).toBeVisible();
				expect(list.getByRole('button', { name: /Uli – Vera/ }).query()).toBeNull();
				await list.getByRole('button', { name: 'Andere Partie wählen (1)' }).click();
				await list.getByRole('button', { name: /Uli – Vera/ }).click();
				await expect.element(page.getByText(/^Aufgabe 1 von 1: Zug 5/)).toBeVisible();
				expect(list.getByRole('button', { name: /andy1975 – kim/ }).query()).toBeNull();
			} finally {
				media.narrow = false;
			}
		});

		it('drags the small board bigger, to the side and down, up to the window (user, 29.12.2026)', async () => {
			await page.viewport(1900, 1000);
			try {
				two();
				const first = await render(Page);
				// As in the layout: a page of normal width, wider on request.
				const frame = first.container;
				frame.classList.add('app');
				Object.assign(frame.style, { maxWidth: '1440px', margin: '0 auto' });
				window.dispatchEvent(new Event('resize'));
				await expect.element(page.getByText(/^Aufgabe 1 von 2/)).toBeVisible();
				const width = () =>
					Math.round(frame.querySelector('.exercise svg')!.getBoundingClientRect().width);
				await vi.waitFor(() => expect(Math.abs(width() - desk.board)).toBeLessThan(6));
				// The size must not take the name of the wood's colour (--board): the
				// board was black.
				const wood = (element: Element) => getComputedStyle(element).getPropertyValue('--board');
				expect(wood(frame.querySelector('.exercise svg')!)).toBe(wood(document.documentElement));
				const beside = page.getByRole('slider', { name: 'Brett größer oder kleiner', exact: true });
				const below = page.getByRole('slider', { name: /nach unten oder oben ziehen/ });
				const list = page.getByRole('slider', { name: /^Breite von Liste/ });
				// Made-up pointers cannot be captured.
				vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => {});
				vi.spyOn(Element.prototype, 'releasePointerCapture').mockImplementation(() => {});
				const drag = (slider: typeof list, x: number, y: number) => {
					const at = (type: string, clientX: number, clientY: number) =>
						slider
							.element()
							.dispatchEvent(new PointerEvent(type, { clientX, clientY, bubbles: true }));
					at('pointerdown', 500, 500);
					at('pointermove', 500 + x, 500 + y);
					at('pointerup', 500 + x, 500 + y);
				};
				const before = width();
				drag(beside, 40, 0);
				await vi.waitFor(() => expect(Math.abs(width() - before - 40)).toBeLessThan(3));
				drag(below, 0, 50);
				await vi.waitFor(() => expect(Math.abs(width() - before - 90)).toBeLessThan(3));
				drag(below, 0, -30);
				await vi.waitFor(() => expect(Math.abs(width() - before - 60)).toBeLessThan(3));
				const listBefore = desk.list;
				drag(list, -40, 0);
				expect(Math.abs(desk.list - listBefore + 40)).toBeLessThan(3);

				// Wider already for KataGo's column beside the board (01.01.2027);
				// the largest board, as high as the window, takes the column's place.
				expect(app.pageWidth).toBeGreaterThan(1440);
				(below.element() as HTMLElement).focus();
				await userEvent.keyboard('{End}');
				expect(desk.board).toBe(1000 - 60);
				await vi.waitFor(() => expect(app.pageWidth).toBeGreaterThan(1440));
				expect(app.pageWidth).toBeLessThanOrEqual(1900);
				frame.style.maxWidth = `${app.pageWidth}px`;
				await vi.waitFor(() => expect(Math.abs(width() - 940)).toBeLessThan(6));
				expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(1900);
				expect(Number(window.localStorage.getItem('gotv.trainingBoardHeight'))).toBe(1);

				await first.unmount();
				expect(app.pageWidth).toBe(0);
			} finally {
				await page.viewport(414, 896);
				desk.reset();
			}
		});

		it('counts in the game chosen in the list', async () => {
			const record = long(120).replace('PW[kim]', 'PW[kim]RE[B+3.5]KM[6.5]');
			const fetched = vi
				.spyOn(globalThis, 'fetch')
				.mockImplementation((input) =>
					Promise.resolve(
						input === URL_1 ? new Response(record) : new Response('', { status: 404 })
					)
				);
			store([moment(2, { sgf })], []);
			await render(Page);
			const list = page.getByRole('region', { name: 'Partien und Aufgaben' });
			const game = list.getByRole('button', { name: /andy1975 – kim/ });
			// Open already (it is due): closed, and chosen.
			await game.click();
			await game.click();
			await page.getByRole('button', { name: 'Zählen', exact: true }).click();
			await expect.element(page.getByText(/^Stelle 1 von 3/)).toBeVisible();
			expect(fetched).toHaveBeenCalledWith(URL_1, expect.anything());
			await expect.element(page.getByText('In welcher Partie zählen?')).toBeVisible();
			// Exercises again.
			await page.getByRole('button', { name: /^Alle Phasen/ }).click();
			await expect.element(page.getByText(/^Aufgabe 1 von 1: Zug 3/)).toBeVisible();
		});

		it('makes room for your own game, without KataGo', async () => {
			two();
			const { container } = await render(Page);
			await expect.element(page.getByText(/^Aufgabe 1 von 2/)).toBeVisible();
			app.state = {
				...app.state,
				playGameId: 7,
				channelMembership: { 7: { type: 'game', complete: true, stale: false } },
				gamesById: {
					7: {
						id: 7,
						type: 'ranked',
						players: { black: { name: 'andy1975' }, white: { name: 'kim' } }
					} as unknown as GameChannel
				}
			};
			await expect.element(page.getByText(/^Aufgabe 1 von 2/)).not.toBeInTheDocument();
			expect(container.querySelector('rect.hit')).toBeNull();
		});

		it('leaves an older exercise whose game may still run to the big board', async () => {
			store([moment(2, { sgf, finished: undefined })], []);
			const { container } = await render(Page);
			await expect
				.element(page.getByText('Diese Aufgabe geht nur auf dem großen Brett.'))
				.toBeVisible();
			expect(container.querySelector('rect.hit')).toBeNull();
		});
	});

	it('counts new games for the menu only once the training is used, else exercises due', () => {
		store([moment(2), moment(90, { due: Date.now() + 1e9 })], []);
		expect(trainingNews(Date.now())).toEqual({ games: 0, due: 1 });
		store([moment(2)], [trained(1, [])]);
		expect(trainingNews(Date.now())).toEqual({ games: 2, due: 1 });
	});

	describe('"Meine Fehler üben" for one game, right after it (user, 28.12.2026)', () => {
		const find = () => page.getByRole('button', { name: 'Meine Fehler üben', exact: true });
		const started = (start: MockInstance<typeof trainingRun.start>) =>
			start.mock.calls[0][0].map((entry) => ('url' in entry ? entry.url : entry.file.key));
		// The run as it ends: what it found is stored, then it is finished.
		const evaluates = (
			moments: Array<unknown>,
			mistakes: Array<{ move: number; points: number }>
		) =>
			vi.spyOn(trainingRun, 'start').mockImplementation(() => {
				store(moments, [trained(1, mistakes)]);
				trainingRun.finished = true;
				return Promise.resolve();
			});

		it('one click: KataGo looks for them, then the first exercise', async () => {
			const start = evaluates(
				[moment(90), moment(2), moment(40, { color: 'white' }), moment(7, { game: 'url:/other' })],
				[{ move: 3, points: 4 }]
			);
			await render(TrainGameButton, { url: URL_1 });
			await find().click();
			expect(started(start)).toEqual([URL_1]);
			await expect.poll(() => mocked.goto.mock.calls).toEqual([['/training?ueben=1']]);
			// Only this game's, only mine, in the order of the game.
			expect(repeatSession.active).toBe(true);
			expect(repeatSession.queue.map(({ game, move }) => [game, move])).toEqual([
				['url:' + URL_1, 2],
				['url:' + URL_1, 90]
			]);
		});

		it('evaluated before: straight to the exercises', async () => {
			const start = vi.spyOn(trainingRun, 'start').mockResolvedValue();
			store([moment(2), moment(90)], [trained(1, [{ move: 3, points: 4 }])]);
			await render(TrainGameButton, { url: URL_1 });
			await page.getByRole('button', { name: 'Meine Fehler üben (2)' }).click();
			expect(start).not.toHaveBeenCalled();
			expect(mocked.goto).toHaveBeenCalledWith('/training?ueben=1');
			expect(repeatSession.queue).toHaveLength(2);
		});

		it('says so when there is nothing to practise, or nothing left of it', async () => {
			evaluates([], []);
			await render(TrainGameButton, { url: URL_1 });
			await find().click();
			await expect.element(page.getByText(/Kein Fehler ab 2 Punkten/)).toBeVisible();
			expect(mocked.goto).not.toHaveBeenCalled();
			// Mistakes, but their exercises were removed.
			store([], [trained(1, [{ move: 3, points: 4 }])]);
			await expect.element(page.getByRole('link', { name: 'Im Training' })).toBeVisible();
		});

		it('stays where you are: it failed, the button is gone, or your next game runs', async () => {
			// KGS did not have the record; a position kept by hand is no result.
			store([moment(2, { made: undefined })], []);
			const start = vi.spyOn(trainingRun, 'start').mockImplementation(() => {
				trainingRun.finished = true;
				trainingRun.failed = [URL_1];
				return Promise.resolve();
			});
			const first = await render(TrainGameButton, { url: URL_1 });
			await find().click();
			await expect.element(page.getByText(/^Ging gerade nicht/)).toBeVisible();
			expect(mocked.goto).not.toHaveBeenCalled();
			await first.unmount();

			// You went on to another page while KataGo was at it.
			store([], []);
			let done = () => {};
			start.mockImplementation(
				() =>
					new Promise((resolve) => {
						done = () => {
							store([moment(2)], [trained(1, [{ move: 3, points: 4 }])]);
							trainingRun.finished = true;
							resolve();
						};
					})
			);
			const second = await render(TrainGameButton, { url: URL_1 });
			await find().click();
			await second.unmount();
			done();
			await Promise.resolve();
			expect(mocked.goto).not.toHaveBeenCalled();
			expect(repeatSession.active).toBe(false);
		});

		it('not for a game that is not yours, and not during your own game', async () => {
			const other = await render(TrainGameButton, {
				url: '/kgs-sgf/games/2026/12/1/bert-carla.sgf'
			});
			expect(other.container.textContent?.trim()).toBe('');
			await other.unmount();
			store([moment(2)], [trained(1, [{ move: 3, points: 4 }])]);
			const running = { id: 7, type: 'ranked', players: summary(1).players };
			app.state = {
				...app.state,
				gamesById: { 7: running as unknown as GameChannel },
				channelMembership: {
					7: { type: 'gameId' }
				} as unknown as typeof app.state.channelMembership
			};
			await render(TrainGameButton, { url: URL_1 });
			await expect
				.element(page.getByRole('button', { name: 'Meine Fehler üben (1)' }))
				.toBeDisabled();
		});
	});

	it('lets KataGo answer an older KGS exercise only when its record is over, and goes on (Codex, 12.12.2026)', async () => {
		const analyze = vi.spyOn(getKataGoEngine(), 'analyze').mockReturnValue(new Promise(() => {}));
		store([moment(2, { finished: undefined })], []);
		mocked.url = new URL('http://localhost/training?ueben=1');
		const fetch = vi
			.spyOn(globalThis, 'fetch')
			.mockResolvedValue(new Response('(;SZ[19]RE[?];B[aa])'));
		const open = await render(Page);
		await expect.element(page.getByText(/KataGo gibt es erst nach Partieende/)).toBeVisible();
		expect(fetch.mock.calls[0][0]).toBe(URL_1);
		expect(analyze).not.toHaveBeenCalled();
		// Never stuck in the round.
		await page.getByRole('button', { name: 'Überspringen' }).click();
		await expect.element(page.getByText('Geschafft.')).toBeVisible();
		await open.unmount();

		repeatSession.end();
		fetch.mockResolvedValue(new Response('(;SZ[19]RE[B+3.5];B[aa])'));
		await render(Page);
		await expect.element(page.getByText(/Aufgabe 1 von 1: Zug 3/)).toBeVisible();
		// Known from now on, also for a device without the local server.
		expect(keptMoments.list[0].finished).toBe(true);
	});

	it('a late answer for a skipped exercise does not hide the next one (Codex and DeepSeek, 12.12.2026)', async () => {
		const other = '/kgs-sgf/games/2026/12/2/kim-andy1975.sgf';
		store(
			[
				moment(2, { finished: undefined }),
				moment(2, { finished: undefined, game: 'url:' + other, url: other })
			],
			[]
		);
		mocked.url = new URL('http://localhost/training?ueben=1');
		const finished = () => new Response('(;SZ[19]RE[B+3.5];B[aa])');
		let late: (response: Response) => void = () => {};
		vi.spyOn(globalThis, 'fetch')
			.mockReturnValueOnce(new Promise((done) => (late = done)))
			.mockImplementation(() => Promise.resolve(finished()));
		await render(Page);
		await page.getByRole('button', { name: 'Überspringen' }).click();
		await expect.element(page.getByText(/Aufgabe 2 von 2: Zug 3/)).toBeVisible();
		late(finished());
		await new Promise((done) => setTimeout(done, 50));
		await expect.element(page.getByText(/Aufgabe 2 von 2: Zug 3/)).toBeVisible();
	});
});
