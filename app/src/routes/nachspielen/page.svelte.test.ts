import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { app } from '#lib/app.svelte.ts';
import { getInitialState } from '#lib/model/appState.ts';
import { parseSgf } from '#lib/model/sgf.ts';
import { getKataGoEngine } from '#lib/model/KataGoEngine.ts';
import type { GameChannel, GameSummary } from '#lib/model/types.ts';
import { config } from '#lib/config.ts';
import type { TvEvent } from '#lib/model/tv.ts';

const mocked = vi.hoisted(() => ({
	url: new URL('http://localhost/nachspielen'),
	events: [] as Array<unknown>
}));

vi.mock('$app/state', () => ({
	page: {
		get url() {
			return mocked.url;
		}
	}
}));

vi.mock('#lib/model/tv.ts', async (importOriginal) => ({
	...(await importOriginal<typeof import('#lib/model/tv.ts')>()),
	fetchTvEvents: () => Promise.resolve(mocked.events)
}));

const { default: Page } = await import('./+page.svelte');

const LOGGED_OUT = { status: 'loggedOut', network: 'online', retryTimes: 0 } as const;

describe('Nachspielen', () => {
	beforeEach(() => {
		window.localStorage.clear();
		mocked.url = new URL('http://localhost/nachspielen');
		mocked.events = [];
		app.state = getInitialState(LOGGED_OUT);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		window.localStorage.clear();
	});

	it('offers the loader when nothing is to be opened', async () => {
		await render(Page);
		await expect.element(page.getByRole('heading', { name: 'Partie laden' })).toBeVisible();
		await expect.element(page.getByLabelText('SGF einfügen:')).toBeVisible();
		await expect
			.element(page.getByRole('heading', { name: 'Turnierpartien der letzten 3 Monate' }))
			.toBeVisible();
	});

	it('opens the game of ?sgf=', async () => {
		mocked.url = new URL(
			'http://localhost/nachspielen?sgf=' + encodeURIComponent('https://example.org/g.sgf')
		);
		const fetch = vi
			.spyOn(globalThis, 'fetch')
			.mockResolvedValue(new Response('(;SZ[9]PB[Ann]PW[Bob];B[aa])'));
		await render(Page);
		await expect.element(page.getByRole('img', { name: /Ann gegen Bob/ })).toBeVisible();
		expect(fetch).toHaveBeenCalledWith('https://example.org/g.sgf');
		// The loader for another game sits behind a button in the head (06.12.2026).
		await page.getByRole('button', { name: 'Andere Partie …' }).click();
		await expect.element(page.getByRole('heading', { name: 'Andere Partie laden' })).toBeVisible();
	});

	it('shows only "Partie wird geladen" between the click and the board (user, 09.12.2026)', async () => {
		mocked.url = new URL(
			'http://localhost/nachspielen?sgf=' +
				encodeURIComponent('/kgs-sgf/games/2026/12/9/littlet-andy1975.sgf')
		);
		let answer: (response: Response) => void = () => {};
		vi.spyOn(globalThis, 'fetch').mockReturnValue(
			new Promise<Response>((resolve) => (answer = resolve))
		);
		await render(Page);
		await expect.element(page.getByRole('status').getByText('Partie wird geladen …')).toBeVisible();
		// Neither the loader nor the lists flash up meanwhile.
		expect(page.getByRole('heading', { name: 'Partie laden' }).query()).toBeNull();
		expect(
			page.getByRole('heading', { name: 'Turnierpartien der letzten 3 Monate' }).query()
		).toBeNull();
		answer(new Response('(;SZ[9]PB[andy1975]PW[littlet];B[aa])'));
		await expect.element(page.getByRole('img', { name: /andy1975 gegen littlet/ })).toBeVisible();
		expect(document.body.textContent).not.toContain('Partie wird geladen');
		// Below the open game the lists are back.
		await expect
			.element(page.getByRole('heading', { name: 'Turnierpartien der letzten 3 Monate' }))
			.toBeVisible();
	});

	it('opens the KGS game handed over after it ended', async () => {
		const game = { id: 77, type: 'free', tree: parseSgf('(;SZ[9]PB[kim]PW[lee];B[aa])') };
		app.state = {
			...getInitialState(LOGGED_OUT),
			tvReplayGameId: 77,
			gamesById: { 77: game as unknown as GameChannel }
		};
		await render(Page);
		await expect.element(page.getByRole('img', { name: /kim gegen lee/ })).toBeVisible();
		// Only the analysis: no lists of other games below (06.12.2026).
		expect(page.getByRole('heading', { name: 'Klassiker der Edo-Zeit' }).query()).toBeNull();
		// Its place is remembered under the KGS game.
		await page.getByRole('button', { name: 'Ein Zug vor' }).click();
		expect(
			Object.keys(JSON.parse(window.localStorage.getItem('gotv.replays') ?? '{}') as object)
		).toEqual(['game:kgs-77']);
	});

	it('shows the logo and "Zurück" only while a game is open', async () => {
		await render(Page);
		await expect.element(page.getByRole('heading', { name: 'Partie laden' })).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Zurück' })).not.toBeInTheDocument();

		const game = { id: 78, type: 'free', tree: parseSgf('(;SZ[9]PB[kim]PW[lee];B[aa])') };
		app.state = {
			...getInitialState(LOGGED_OUT),
			tvReplayGameId: 78,
			gamesById: { 78: game as unknown as GameChannel }
		};
		await expect.element(page.getByRole('link', { name: 'GoTV, zu Live' })).toBeVisible();
		const close = vi.spyOn(app, 'closeReplay');
		await page.getByRole('button', { name: 'Zurück' }).click();
		expect(close).toHaveBeenCalled();
	});

	it('opens a shared link at its move (zug)', async () => {
		mocked.url = new URL(
			'http://localhost/nachspielen?sgf=' +
				encodeURIComponent('https://example.org/g.sgf') +
				'&zug=2'
		);
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(
			new Response('(;SZ[9]PB[Ann]PW[Bob];B[aa];W[bb];B[cc])')
		);
		await render(Page);
		await expect
			.element(page.getByRole('img', { name: /Ann gegen Bob, Brett nach Zug 2/ }))
			.toBeVisible();
	});

	it('ignores an invalid zug', async () => {
		mocked.url = new URL(
			'http://localhost/nachspielen?sgf=' +
				encodeURIComponent('https://example.org/g.sgf') +
				'&zug=abc'
		);
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(
			new Response('(;SZ[9]PB[Ann]PW[Bob];B[aa];W[bb];B[cc])')
		);
		await render(Page);
		await expect
			.element(page.getByRole('img', { name: /Ann gegen Bob, Brett nach Zug 0/ }))
			.toBeVisible();
	});

	it('switches KataGo on with katago=1 only for a KGS game that is over', async () => {
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockReturnValue(new Promise(() => {}));
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		mocked.url = new URL('http://localhost/nachspielen?katago=1');
		const tree = parseSgf('(;SZ[9]PB[kim]PW[lee];B[aa])');
		app.state = {
			...getInitialState(LOGGED_OUT),
			tvReplayGameId: 77,
			// KGS's header says UNFINISHED for every game that starts - it
			// stays so after the end (user's video, 06.12.2026).
			gamesById: {
				77: {
					id: 77,
					type: 'free',
					over: true,
					tree,
					summary: { timestamp: 't', type: 'free', players: {}, score: 'UNFINISHED' }
				} as unknown as GameChannel
			}
		};
		const over = await render(Page);
		await expect.element(page.getByRole('checkbox', { name: 'KataGo-Analyse' })).toBeChecked();
		expect(window.localStorage.getItem('gotv.katago')).toBeNull();
		await over.unmount();

		// A running game: no KataGo at all - the same rule as "Lokal betrachten"
		// (Codex, 06.12.2026; before, the switch was only off).
		app.state = {
			...getInitialState(LOGGED_OUT),
			tvReplayGameId: 78,
			gamesById: { 78: { id: 78, type: 'free', tree } as unknown as GameChannel }
		};
		const running = await render(Page);
		await expect.element(page.getByText(/KataGo gibt es erst nach Partieende/)).toBeVisible();
		expect(page.getByRole('checkbox', { name: 'KataGo-Analyse' }).query()).toBeNull();
		await running.unmount();

		// A review of a finished archive game whose channel has no result: the
		// archive's result frees KataGo (user's video, 06.12.2026).
		app.state = {
			...getInitialState(LOGGED_OUT),
			tvReplayGameId: 79,
			archiveResults: { 79: 'W+RESIGN' },
			gamesById: { 79: { id: 79, type: 'review', tree } as unknown as GameChannel }
		};
		await render(Page);
		await expect.element(page.getByRole('checkbox', { name: 'KataGo-Analyse' })).toBeVisible();
	});

	it('analyses right away after "Mit KataGo analysieren", though KataGo was left off (12.12.2026)', async () => {
		const engine = getKataGoEngine();
		const analyze = vi.spyOn(engine, 'analyze').mockReturnValue(new Promise(() => {}));
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
			Promise.resolve(new Response('(;SZ[9]PB[andy1975]PW[littlet]RE[B+Resign];B[aa])'))
		);
		const open = (sgf: string) =>
			new URL('http://localhost/nachspielen?katago=1&sgf=' + encodeURIComponent(sgf));
		mocked.url = open('/kgs-sgf/games/2026/12/9/littlet-andy1975.sgf');
		const own = await render(Page);
		await expect.element(page.getByRole('checkbox', { name: 'KataGo-Analyse' })).toBeChecked();
		await vi.waitFor(() => expect(analyze).toHaveBeenCalled());
		// For this game only: the switch itself stays as it was left.
		expect(window.localStorage.getItem('gotv.katago')).toBeNull();
		await own.unmount();

		// Only records of KGS's archive are known to be finished games.
		mocked.url = open('https://example.org/g.sgf');
		await render(Page);
		await expect.element(page.getByRole('checkbox', { name: 'KataGo-Analyse' })).not.toBeChecked();
	});

	it('never gives KataGo a KGS record without a final result, however it is opened (Codex, 12.12.2026)', async () => {
		// Switched on as the stored default as well.
		window.localStorage.setItem('gotv.katago', '1');
		const analyze = vi.spyOn(getKataGoEngine(), 'analyze').mockReturnValue(new Promise(() => {}));
		const path = '/kgs-sgf/games/2026/12/9/littlet-andy1975.sgf';
		const absolute = new URL(path, window.location.href).href;
		for (const [result, address] of [
			['', path],
			['RE[?]', path],
			['RE[Void]', absolute],
			['C[RE[B+3]', path],
			['RE[B+3]RE[?]', absolute]
		]) {
			vi.spyOn(globalThis, 'fetch').mockResolvedValue(
				new Response(`(;SZ[9]PB[andy1975]PW[littlet]${result};B[aa])`)
			);
			mocked.url = new URL(
				'http://localhost/nachspielen?katago=1&sgf=' + encodeURIComponent(address)
			);
			const view = await render(Page);
			await expect.element(page.getByText(/KataGo gibt es erst nach Partieende/)).toBeVisible();
			expect(page.getByRole('checkbox', { name: 'KataGo-Analyse' }).query()).toBeNull();
			await view.unmount();
		}
		expect(analyze).not.toHaveBeenCalled();
	});

	it('opens a local copy of a running game at its move, without KataGo', async () => {
		// Even with KataGo switched on as the stored default.
		window.localStorage.setItem('gotv.katago', '1');
		const engine = getKataGoEngine();
		const analyze = vi.spyOn(engine, 'analyze').mockReturnValue(new Promise(() => {}));
		const tree = parseSgf('(;SZ[9]PB[kim]PW[lee];B[aa];W[bb];B[cc])');
		const live = {
			...tree,
			currentNode: tree.currentLine[2],
			currentLine: tree.currentLine
		};
		app.openLocalCopy({ id: 90, type: 'free', tree: live } as unknown as GameChannel);
		await render(Page);
		await expect.element(page.getByRole('img', { name: /kim gegen lee/ })).toBeVisible();
		await expect.element(page.getByText(/Zug 2\b/).first()).toBeVisible();
		await expect.element(page.getByText(/KataGo gibt es erst nach Partieende/)).toBeVisible();
		expect(page.getByRole('checkbox', { name: 'KataGo-Analyse' }).elements()).toHaveLength(0);
		expect(analyze).not.toHaveBeenCalled();
		app.closeReplay();
	});

	it('allows KataGo in a local copy of a finished game', async () => {
		const tree = parseSgf('(;SZ[9]PB[kim]PW[lee];B[aa])');
		app.openLocalCopy({ id: 91, type: 'free', over: true, tree } as unknown as GameChannel);
		await render(Page);
		await expect.element(page.getByRole('checkbox', { name: 'KataGo-Analyse' })).toBeVisible();
		app.closeReplay();
	});

	it('opens a tournament game on this page', async () => {
		const event: TvEvent = {
			id: 'finale',
			name: 'Finale',
			date_start: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString().slice(0, 10),
			platform: 'other',
			stream_url: 'https://example.org/finale',
			sgf_url: 'https://example.org/finale.sgf'
		};
		mocked.events = [event];
		const open = vi.spyOn(app, 'openReplay').mockImplementation(() => {});
		await render(Page);
		await page.getByRole('button', { name: 'SGF nachspielen' }).click();
		expect(open).toHaveBeenCalledWith('https://example.org/finale.sgf');
	});

	it('lists my finished KGS games on the desktop and opens one for the analysis (09.12.2026)', async () => {
		const apiUrl = config.apiUrl;
		config.apiUrl = '/json/access';
		try {
			const finished = {
				timestamp: '2026-12-09T20:25:00.000Z',
				type: 'ranked',
				rules: { size: 19 },
				players: {
					white: { name: 'littlet', rank: '2d' },
					black: { name: 'andy1975', rank: '1d' }
				},
				score: 'B+RESIGN'
			} as GameSummary;
			const loggedIn = getInitialState({ status: 'loggedIn', network: 'online', retryTimes: 0 });
			app.state = {
				...loggedIn,
				currentUser: { name: 'andy1975', rank: '1d', flags: {} },
				gameSummariesByUser: { andy1975: [finished] }
			};
			const open = vi.spyOn(app, 'openReplay').mockImplementation(() => {});
			await render(Page);
			await expect
				.element(page.getByRole('heading', { name: 'Meine Partien auf KGS' }))
				.toBeVisible();
			await page.getByRole('button', { name: /gegen littlet/ }).click();
			expect(open).toHaveBeenCalledWith(
				'/kgs-sgf/games/2026/12/9/littlet-andy1975.sgf',
				undefined,
				{ kataGo: true }
			);
		} finally {
			config.apiUrl = apiUrl;
		}
	});

	it('remembers a finished own game under its archive record, a running one never (12.12.2026)', async () => {
		const apiUrl = config.apiUrl;
		config.apiUrl = '/json/access';
		try {
			const header = {
				timestamp: '2026-12-09T20:25:00.000Z',
				type: 'ranked',
				players: { white: { name: 'littlet' }, black: { name: 'andy1975' } },
				score: 'UNFINISHED'
			} as GameSummary;
			const tree = parseSgf('(;SZ[9]PB[andy1975]PW[littlet];B[aa];W[bb])');
			const stored = () =>
				Object.keys(JSON.parse(window.localStorage.getItem('gotv.replays') ?? '{}') as object);
			const show = (over: boolean, archived: GameSummary) => {
				app.state = {
					...getInitialState(LOGGED_OUT),
					tvReplayGameId: 77,
					gameSummariesByUser: { andy1975: [archived] },
					gamesById: {
						77: { id: 77, type: 'ranked', over, tree, summary: header } as unknown as GameChannel
					}
				};
			};
			show(false, { ...header, inPlay: true });
			const running = await render(Page);
			await page.getByRole('button', { name: 'Ein Zug vor' }).click();
			expect(stored()).toEqual(['game:kgs-77']);
			await running.unmount();
			window.localStorage.removeItem('gotv.replays');

			show(true, { ...header, score: 'B+RESIGN' });
			await render(Page);
			await page.getByRole('button', { name: 'Ein Zug vor' }).click();
			const key = 'url:/kgs-sgf/games/2026/12/9/littlet-andy1975.sgf';
			expect(stored()).toEqual([key]);
			const all = JSON.parse(window.localStorage.getItem('gotv.replays') ?? '{}') as Record<
				string,
				{ move: number; url: string }
			>;
			// Opens again from "Zuletzt nachgespielt", at the same move.
			expect(all[key]).toMatchObject({ move: 1, url: key.slice(4) });
		} finally {
			config.apiUrl = apiUrl;
		}
	});

	it('has no list of own games when logged out', async () => {
		await render(Page);
		await expect
			.element(page.getByRole('heading', { name: 'Turnierpartien der letzten 3 Monate' }))
			.toBeVisible();
		expect(document.body.textContent).not.toContain('Meine Partien auf KGS');
	});
});
