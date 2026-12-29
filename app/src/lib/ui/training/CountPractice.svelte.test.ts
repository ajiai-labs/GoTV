import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { app } from '#lib/app.svelte.ts';
import { config } from '#lib/config.ts';
import { getInitialState } from '#lib/model/appState.ts';
import { getKataGoEngine, type KataGoAnalysis } from '#lib/model/KataGoEngine.ts';
import type { GameChannel, GameSummary } from '#lib/model/types.ts';
import { repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';
import { chosenCountGame } from './countGames.ts';
import { importLibrary } from './importLibrary.svelte.ts';
import { trainingRun } from './trainingRun.svelte.ts';

vi.mock('$app/navigation', () => ({ goto: vi.fn().mockResolvedValue(undefined) }));
const { default: CountPractice } = await import('./CountPractice.svelte');
const { default: CountAverage } = await import('./CountAverage.svelte');

const LOGGED_IN = { status: 'loggedIn', network: 'online', retryTimes: 0 } as const;
const LETTERS = 'abcdefghijklmnopqrs';

// 120 moves, nothing captured: Black fills rows from the top, White from the
// bottom, every second point.
function record(root = 'RE[B+3.5]KM[6.5]PB[Anna]PW[Ben]') {
	let moves = '';
	for (let i = 0; i < 60; i++) {
		const x = LETTERS[(i % 9) * 2];
		const y = Math.floor(i / 9);
		moves += `;B[${x}${LETTERS[y]}];W[${x}${LETTERS[18 - y]}]`;
	}
	return `(;SZ[19]${root}${moves})`;
}

const answerOf = (scoreLead: number): KataGoAnalysis => ({
	winRate: 0.6,
	scoreLead,
	visits: 400,
	moves: [],
	toPlay: 'black',
	backend: 'wasm',
	ownership: Array.from({ length: 361 }, (_, i) => (i < 180 ? 0.9 : -0.9))
});

function serve(texts: (url: string) => string | null) {
	return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
		const url = input instanceof Request ? input.url : input.toString();
		if (url === '/desktop/imports') return Promise.resolve(Response.json({ files: [] }));
		const text = texts(url);
		return Promise.resolve(new Response(text ?? '', { status: text === null ? 404 : 200 }));
	});
}
const classics = (url: string) => (url.includes('/tv/klassiker/') ? record() : null);

describe('Zählen üben', () => {
	const apiUrl = config.apiUrl;

	beforeEach(() => {
		config.apiUrl = '/json/access';
		window.localStorage.clear();
		trainingRun.reset();
		app.state = getInitialState({ status: 'loggedOut', network: 'online', retryTimes: 0 });
	});

	afterEach(() => {
		vi.restoreAllMocks();
		config.apiUrl = apiUrl;
		importLibrary.entries = [];
		window.localStorage.clear();
	});

	it('shows KataGo’s value and territory only after your answer, over three places', async () => {
		serve(classics);
		const analyze = vi.spyOn(getKataGoEngine(), 'analyze').mockResolvedValue(answerOf(7.5));
		const view = await render(CountPractice);
		await expect.element(page.getByText(/^Stelle 1 von 3/)).toBeVisible();
		await vi.waitFor(() => expect(analyze).toHaveBeenCalledOnce());
		await expect.element(page.getByText('Schwarz +7,5')).not.toBeInTheDocument();
		await expect.element(page.getByText(/^Quadrate auf dem Brett/)).not.toBeInTheDocument();

		const check = page.getByRole('button', { name: 'Vergleichen' });
		await expect.element(check).toBeDisabled();
		await page.getByText('Schwarz', { exact: true }).click();
		await page.getByRole('button', { name: '5 mehr' }).click();
		await check.click();
		await expect.element(page.getByText('Sehr gut gezählt')).toBeVisible();
		await expect.element(page.getByText('Schwarz +7,5')).toBeVisible();
		await expect.element(page.getByText('2,5 Punkte daneben')).toBeVisible();
		await expect.element(page.getByText(/^Quadrate auf dem Brett/)).toBeVisible();

		await page.getByRole('button', { name: 'Nächste Stelle' }).click();
		await expect.element(page.getByText(/^Stelle 2 von 3/)).toBeVisible();
		await page.getByText('Weiß', { exact: true }).click();
		await page.getByRole('spinbutton').fill('2.5');
		await check.click();
		await expect.element(page.getByText('Die andere Farbe liegt vorn')).toBeVisible();
		await expect.element(page.getByText('10 Punkte daneben')).toBeVisible();

		await page.getByRole('button', { name: 'Nächste Stelle' }).click();
		await page.getByText('Schwarz', { exact: true }).click();
		await check.click();
		await expect
			.element(page.getByText('Runde fertig: im Schnitt 6,7 Punkte daneben'))
			.toBeVisible();
		await view.unmount();

		// Remembered for the training page.
		await render(CountAverage);
		await expect.element(page.getByText('Zuletzt im Schnitt 6,7 Punkte daneben.')).toBeVisible();
	});

	it('waits for KataGo when you are quicker, and tries again after a failure', async () => {
		serve(classics);
		let fail: (err: Error) => void = () => {};
		const analyze = vi
			.spyOn(getKataGoEngine(), 'analyze')
			.mockImplementationOnce(() => new Promise((_, reject) => (fail = reject)))
			.mockResolvedValue(answerOf(-3));
		await render(CountPractice);
		await page.getByText('Weiß', { exact: true }).click();
		await page.getByRole('button', { name: 'Vergleichen' }).click();
		await expect.element(page.getByText('KataGo zählt noch …')).toBeVisible();
		await vi.waitFor(() => expect(analyze).toHaveBeenCalledOnce());
		fail(new Error('kaputt'));
		await expect.element(page.getByText('KataGo konnte nicht zählen: kaputt')).toBeVisible();
		await page.getByRole('button', { name: 'Nochmal versuchen' }).click();
		await expect.element(page.getByText('Weiß +3')).toBeVisible();
	});

	it('takes your own finished KGS game, never one without a final result', async () => {
		const summary = (day: number) =>
			({
				timestamp: `2026-12-0${day}T10:00:00.000Z`,
				type: 'ranked',
				rules: { size: 19 },
				players: { black: { name: 'andy1975' }, white: { name: 'kim' } },
				score: 'B+3.5'
			}) as unknown as GameSummary;
		app.state = {
			...getInitialState(LOGGED_IN),
			currentUser: { name: 'andy1975', rank: '1d', flags: {} },
			gameSummariesByUser: { andy1975: [summary(2), summary(1)] }
		};
		vi.spyOn(getKataGoEngine(), 'analyze').mockResolvedValue(answerOf(1));
		serve((url) =>
			url.includes('/2026/12/1/')
				? record('RE[B+3.5]KM[6.5]PB[andy1975]PW[kim]')
				: url.includes('/kgs-sgf/')
					? record('KM[6.5]PB[andy1975]PW[laeuft]')
					: null
		);
		await render(CountPractice);
		await expect.element(page.getByText('kim', { exact: false }).first()).toBeVisible();
		await expect.element(page.getByText('laeuft')).not.toBeInTheDocument();
	});

	it('goes on at the same place between the small board and the big one', async () => {
		serve(classics);
		vi.spyOn(getKataGoEngine(), 'analyze').mockResolvedValue(answerOf(7.5));
		const small = await render(CountPractice, { small: true });
		await page.getByText('Schwarz', { exact: true }).click();
		await page.getByRole('button', { name: 'Vergleichen' }).click();
		await page.getByRole('button', { name: 'Nächste Stelle' }).click();
		const place = page.getByText(/^Stelle 2 von 3/).element().textContent;
		await page.getByRole('button', { name: 'Brett vergrößern' }).click();
		await small.unmount();
		await render(CountPractice);
		await expect.element(page.getByText(/^Stelle 2 von 3/)).toBeVisible();
		expect(page.getByText(/^Stelle 2 von 3/).element().textContent).toBe(place);
	});

	it('takes a given answer along to the other board (Sol, 29.12.2026)', async () => {
		serve(classics);
		let settle: (value: KataGoAnalysis) => void = () => {};
		vi.spyOn(getKataGoEngine(), 'analyze').mockImplementation(
			() => new Promise((resolve) => (settle = resolve))
		);
		const small = await render(CountPractice, { small: true });
		await expect.element(page.getByText(/^Stelle 1 von 3/)).toBeVisible();
		await page.getByText('Schwarz', { exact: true }).click();
		await page.getByRole('button', { name: 'Vergleichen' }).click();
		await page.getByRole('button', { name: 'Brett vergrößern' }).click();
		await small.unmount();
		await render(CountPractice);
		await expect.element(page.getByText(/^Stelle 1 von 3/)).toBeVisible();
		expect(page.getByRole('button', { name: 'Vergleichen' }).query()).toBeNull();
		settle(answerOf(7.5));
		await expect.element(page.getByText('Schwarz +7,5')).toBeVisible();
	});

	it('goes back to the counting on the page, also when opened by its address (MiniMax, 29.12.2026)', async () => {
		serve(classics);
		vi.spyOn(getKataGoEngine(), 'analyze').mockResolvedValue(answerOf(7.5));
		repeatSession.counting = false;
		await render(CountPractice);
		await expect.element(page.getByText(/^Stelle 1 von 3/)).toBeVisible();
		const link = page.getByRole('link', { name: 'Brett verkleinern' });
		link.element().addEventListener('click', (event) => event.preventDefault());
		await link.click();
		expect(repeatSession.counting).toBe(true);
		repeatSession.counting = false;
	});

	it('counts in no chosen game without komi, or whose end nobody confirmed (Sol, 29.12.2026)', async () => {
		serve((url) => (url === '/alt.sgf' ? record('RE[B+3.5]PB[Anna]PW[Ben]') : null));
		const signal = new AbortController().signal;
		expect(await chosenCountGame('url:/alt.sgf', signal)).toBeNull();
		vi.spyOn(importLibrary, 'ready').mockResolvedValue(undefined);
		const entry = (finished: boolean) =>
			[
				{ game: { key: 'text:1', fingerprint: 'f', finished }, text: record('RE[?]KM[6.5]') }
			] as never;
		importLibrary.entries = entry(false);
		expect(await chosenCountGame('text:1', signal)).toBeNull();
		importLibrary.entries = entry(true);
		expect(await chosenCountGame('text:1', signal)).not.toBeNull();
	});

	it('stops when your own game begins', async () => {
		serve(classics);
		vi.spyOn(getKataGoEngine(), 'analyze').mockReturnValue(new Promise(() => {}));
		const cancel = vi.spyOn(getKataGoEngine(), 'cancelGroup');
		await render(CountPractice);
		await expect.element(page.getByText(/^Stelle 1 von 3/)).toBeVisible();
		cancel.mockClear();
		app.state = {
			...getInitialState(LOGGED_IN),
			currentUser: { name: 'andy1975', rank: '1d', flags: {} },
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
		await expect
			.element(page.getByText('Während deiner eigenen Partie rechnet KataGo nicht.'))
			.toBeVisible();
		await expect.element(page.getByText(/^Stelle 1 von 3/)).not.toBeInTheDocument();
		expect(cancel).toHaveBeenCalledWith('count-practice');
	});
});
