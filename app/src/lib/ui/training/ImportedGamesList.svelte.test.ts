import { page } from 'vitest/browser';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { config } from '#lib/config.ts';
import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
import { importLibrary } from './importLibrary.svelte.ts';
import ImportedGamesList from './ImportedGamesList.svelte';
import { trainingRun } from './trainingRun.svelte.ts';
import AdoptImport from './AdoptImport.svelte';
import { readImport } from '#lib/model/trainingImport.ts';
import { loadTrainedGames } from '#lib/model/trainingGames.ts';

const KYLIE = '(;SZ[19]PB[andy1975]PW[Kylie]DT[2026-12-06]RE[W+3.5];B[pd];W[dp];B[dd])';
const OTHER = '(;SZ[19]PB[Kiesel]PW[Bert]DT[2026-12-01]RE[B+R];B[pd];W[dp])';
const apiUrl = config.apiUrl;
let folder: Record<string, string> = {};

// The local service's import folder, in memory.
function service(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
	const url = input instanceof Request ? input.url : input.toString();
	const name = new URLSearchParams(url.split('?')[1] ?? '').get('name') ?? '';
	if (url === '/desktop/imports')
		return Promise.resolve(
			Response.json({
				files: Object.keys(folder).map((file) => ({ name: file, size: 1, modified: 1 }))
			})
		);
	if (url.startsWith('/desktop/imports/file')) return Promise.resolve(new Response(folder[name]));
	if (url.startsWith('/desktop/imports/remove')) {
		delete folder[name];
		return Promise.resolve(Response.json({ ok: true }));
	}
	if (init?.method === 'POST') {
		folder[name] = typeof init.body === 'string' ? init.body : '';
		return Promise.resolve(Response.json({ name }));
	}
	return Promise.resolve(new Response('', { status: 404 }));
}

beforeEach(async () => {
	config.apiUrl = '/json/access';
	window.localStorage.clear();
	folder = { 'andy-Kylie.sgf': KYLIE, 'Kiesel-Bert.sgf': OTHER };
	vi.spyOn(globalThis, 'fetch').mockImplementation(service);
	const key = readImport('andy-Kylie.sgf', KYLIE, new Set(), new Set(), []).key;
	window.localStorage.setItem(
		'gotv.trainingGames',
		JSON.stringify([
			{
				url: key,
				me: 'andy1975',
				timestamp: '2026-12-06',
				opponent: 'Kylie',
				color: 'black',
				size: 19,
				net: null,
				evaluatedAt: 1,
				mistakes: [{ move: 31, points: 6.3 }],
				imported: { black: 'andy1975', white: 'Kylie' }
			}
		])
	);
	const moment = (move: number, made: boolean) => ({
		game: key,
		url: null,
		title: 'andy1975 – Kylie',
		move,
		color: 'black',
		pointsLost: 6,
		savedAt: 1,
		sgf: KYLIE,
		...(made ? { made: true } : {})
	});
	window.localStorage.setItem(
		'gotv.reviewMoments',
		JSON.stringify([moment(1, true), moment(2, true), moment(3, false)])
	);
	keptMoments.reload();
	trainingRun.reset();
	trainingRun.games = loadTrainedGames();
	await importLibrary.refresh();
});
afterEach(() => {
	vi.restoreAllMocks();
	config.apiUrl = apiUrl;
});

it('lists the imported games with where they came from (13.12.2026)', async () => {
	await render(ImportedGamesList, { onPreview: vi.fn() });
	await expect.element(page.getByText('Importierte Partien (2)')).toBeVisible();
	await expect
		.element(
			page.getByText(/Eigene Partie \(Schwarz\) · SGF-Import · andy-Kylie\.sgf · 2 Aufgaben/)
		)
		.toBeVisible();
	await expect
		.element(page.getByText(/Noch nicht ausgewertet · SGF-Import · Kiesel-Bert\.sgf/))
		.toBeVisible();
});

it('takes a game out of the training and keeps positions kept by hand and the copy', async () => {
	await render(ImportedGamesList, { onPreview: vi.fn() });
	await page.getByRole('button', { name: 'Aus dem Training entfernen …' }).click();
	await expect.element(page.getByText(/Entfernt werden 2 Aufgaben/)).toBeVisible();
	await page.getByRole('button', { name: 'Entfernen', exact: true }).click();
	await expect.poll(() => trainingRun.games.length).toBe(0);
	expect(keptMoments.list.map((moment) => moment.move)).toEqual([3]);
	expect(Object.keys(folder)).toContain('andy-Kylie.sgf');
});

it('deletes only the copy; the training keeps its evaluation', async () => {
	await render(ImportedGamesList, { onPreview: vi.fn() });
	await page.getByRole('button', { name: 'SGF-Kopie löschen …' }).first().click();
	await page.getByRole('button', { name: 'Kopie löschen' }).click();
	await expect.poll(() => Object.keys(folder)).toEqual(['Kiesel-Bert.sgf']);
	expect(trainingRun.games).toHaveLength(1);
	// Still listed, now without a copy.
	await expect.element(page.getByText(/keine Kopie in GoTV/)).toBeVisible();
});

it('a copy gone meanwhile counts as deleted, not as an error (user video, 13.12.2026)', async () => {
	await render(ImportedGamesList, { onPreview: vi.fn() });
	delete folder['Kiesel-Bert.sgf']; // removed elsewhere; the list is older
	const row = page.getByRole('listitem').filter({ hasText: 'Kiesel-Bert.sgf' });
	await row.getByRole('button', { name: 'SGF-Kopie löschen …' }).click();
	await page.getByRole('button', { name: 'Kopie löschen' }).click();
	await expect.poll(() => document.body.textContent?.includes('Kiesel-Bert.sgf')).toBe(false);
	expect(document.body.textContent).not.toContain('ließ sich nicht löschen');
});

it('hands the ones not evaluated yet to the preview', async () => {
	const onPreview = vi.fn();
	await render(ImportedGamesList, { onPreview });
	await page.getByRole('button', { name: '1 noch nicht ausgewertete Partie auswerten …' }).click();
	const handed = onPreview.mock.calls[0][0] as Array<{ file: { name: string } }>;
	expect(handed.map((entry) => entry.file.name)).toEqual(['Kiesel-Bert.sgf']);
});

it('Nachspielen: takes a game over, or says it is there already', async () => {
	window.localStorage.setItem('gotv.myNames', JSON.stringify(['Ponnuki']));
	const text = '(;SZ[19]PB[Ponnuki]PW[Stein]RE[B+5];B[pd];W[dp])';
	await render(AdoptImport, { text, name: 'Download.sgf' });
	await page.getByRole('button', { name: 'In importierte Partien übernehmen' }).click();
	await expect
		.element(page.getByRole('radio', { name: 'Meine Partie – ich war Schwarz (Ponnuki)' }))
		.toBeChecked();
	await page.getByRole('radio', { name: 'Übungsmaterial – beide Farben' }).click();
	await page.getByRole('button', { name: 'Übernehmen' }).click();
	await expect.element(page.getByText(/^Übernommen als „Download\.sgf“\./)).toBeVisible();
	expect(folder['Download.sgf']).toBe(text);
	const choices = JSON.parse(window.localStorage.getItem('gotv.importChoices')!) as Record<
		string,
		string
	>;
	expect(Object.values(choices)).toEqual(['study-both']);
	await render(AdoptImport, { text: KYLIE.replace(';W[dp]', '\n;W[dp]') });
	await expect.element(page.getByText(/^Bereits importiert \(„andy-Kylie\.sgf“\)\./)).toBeVisible();
});

it('opens a copy without a final result with KataGo locked, whatever its preview said (Codex, 13.12.2026)', async () => {
	folder = { 'Stellung.sgf': '(;SZ[19]AB[pd][dp]AW[dd])' };
	await importLibrary.refresh();
	const { app } = await import('#lib/app.svelte.ts');
	const open = vi.spyOn(app, 'openSgfText').mockImplementation(() => {});
	await render(ImportedGamesList, { onPreview: vi.fn() });
	const row = page.getByRole('listitem').filter({ hasText: 'Stellung.sgf' });
	await row.getByRole('button', { name: 'Ansehen' }).click();
	expect(open.mock.lastCall?.[2]).toEqual({ blocked: true });
});
