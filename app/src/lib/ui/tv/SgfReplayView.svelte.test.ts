import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { parseSgf } from '#lib/model/sgf.ts';
import { getKataGoEngine } from '#lib/model/KataGoEngine.ts';
import type { KataGoAnalysis, KataGoMove } from '#lib/model/KataGoEngine.ts';
import { language } from '#lib/i18n/index.svelte.ts';
import { chooseKataGoNet, resetKataGoNetForTests, removeKataGoNet } from './kataGoNet.svelte.ts';
import { media } from '#lib/ui/media.svelte.ts';
import {
	getMainLine,
	getNodeMove,
	getVariationEntries,
	playVariationLine
} from '#lib/model/ReplayVariation.ts';
import { saveReplayVariations } from '#lib/model/ReplayProgress.ts';
import SgfReplayView from './SgfReplayView.svelte';
import { kataGoContinue } from './kataGoBoardValues.svelte.ts';
import type { TrainingSnapshot } from './training.svelte.ts';
import { getReadableComment } from './replayView.ts';

const GAME = '(;SZ[9]PB[a]PW[b]RE[B+R];B[aa];W[bb])';

// A click on the board point (x, y) of a 9x9 board.
function clickPoint(container: HTMLElement, x: number, y: number) {
	const hits = container.querySelectorAll('rect.hit');
	hits[y * 9 + x].dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

// A KataGo candidate (black's view) and an analysis with these moves.
const candidate = (x: number, y: number, scoreLead: number, winRate: number) => ({
	x,
	y,
	winRate,
	scoreLead,
	visits: 40,
	pointsLost: 0,
	order: 0,
	pv: [] as Array<string>
});
const analysisOf = (moves: Array<ReturnType<typeof candidate>>): KataGoAnalysis => ({
	winRate: 0.5,
	scoreLead: 0,
	visits: 100,
	toPlay: 'black',
	backend: 'wasm',
	moves
});

const ownRowText = (container: HTMLElement) =>
	[...container.querySelectorAll('.moves li.own')].map((el) => el.textContent).join('|');
const headText = (container: HTMLElement) =>
	container.querySelector('.own-head')?.textContent?.trim() ?? '';

const next = () => page.getByRole('button', { name: 'Ein Zug vor' }).click();
const back = () => page.getByRole('button', { name: 'Ein Zug zurück' }).click();
// Ergebnis schätzen, SGF and Link sit behind "Mehr" (12.12.2026).
async function openMore() {
	const more = page.getByRole('button', { name: 'Mehr', exact: true });
	await expect.element(more).toBeVisible();
	if (more.element().getAttribute('aria-expanded') === 'false') await more.click();
}
const last = () => page.getByRole('button', { name: 'Zum letzten Zug' }).click();

describe('SgfReplayView', () => {
	beforeEach(() => {
		window.localStorage.clear();
		// The KataGo settings are folded by default (06.12.2026); tests use them.
		window.localStorage.setItem('gotv.foldKataGoOptions', '1');
	});
	afterEach(async () => {
		vi.restoreAllMocks();
		window.localStorage.clear();
		await page.viewport(414, 896);
	});

	it('loads pasted SGF text and steps through the moves', async () => {
		await render(SgfReplayView, {});
		await expect.element(page.getByRole('button', { name: 'Laden', exact: true })).toBeDisabled();
		await page.getByLabelText('SGF einfügen:').fill(GAME);
		await page.getByRole('button', { name: 'Laden', exact: true }).click();
		await expect.element(page.getByText(/Zug 0 · Gefangene/)).toBeVisible();
		await expect
			.element(page.getByRole('img', { name: 'a gegen b, Brett nach Zug 0' }))
			.toBeVisible();
		await next();
		await expect.element(page.getByText(/Zug 1 · Gefangene/)).toBeVisible();
		// The result only at the last move.
		expect(document.body.textContent).not.toContain('B+R');
		await last();
		await expect.element(page.getByText(/· B\+R/)).toBeVisible();
	});

	it('estimates the score of the position shown, with the komi of the SGF', async () => {
		await render(SgfReplayView, {});
		await page.getByLabelText('SGF einfügen:').fill('(;SZ[9]KM[7.5];B[cc];W[gg])');
		await page.getByRole('button', { name: 'Laden', exact: true }).click();
		await openMore();
		await page.getByRole('button', { name: 'Ergebnis schätzen' }).click();
		const dialog = page.getByRole('dialog', { name: 'Ergebnis schätzen' });
		await expect.element(dialog.getByText(/mit 7,5 Komi/)).toBeVisible();
		await dialog.getByRole('button', { name: /Schließen/ }).click();
		await expect.element(dialog).not.toBeInTheDocument();
	});

	it('speaks English, also for an error already shown', async () => {
		await render(SgfReplayView, {});
		await page.getByLabelText('SGF einfügen:').fill('kein sgf');
		await page.getByRole('button', { name: 'Laden', exact: true }).click();
		await expect.element(page.getByRole('alert').getByText(/SGF konnte nicht/)).toBeVisible();
		language.current = 'en';
		await expect.element(page.getByRole('alert').getByText(/Could not read the SGF/)).toBeVisible();
		await page.getByLabelText('Paste SGF:').fill(GAME);
		await page.getByRole('button', { name: 'Load', exact: true }).click();
		await expect.element(page.getByText(/Move 0 · Captures: Black 0, White 0/)).toBeVisible();
		await expect
			.element(page.getByRole('img', { name: 'a vs b, board after move 0' }))
			.toBeVisible();
	});

	it('reports SGF that cannot be read', async () => {
		await render(SgfReplayView, {});
		await page.getByLabelText('SGF einfügen:').fill('kein sgf');
		await page.getByRole('button', { name: 'Laden', exact: true }).click();
		await expect
			.element(page.getByRole('alert').getByText(/SGF konnte nicht gelesen werden/))
			.toBeVisible();
	});

	it('lets the viewer try an own move and return to the game', async () => {
		const { container } = await render(SgfReplayView, { initialTree: parseSgf(GAME) });
		await next();
		// White to play after B[aa]; an own move instead of the game's W[bb].
		clickPoint(container, 4, 4);
		await expect.element(page.getByText(/Variante ab Zug 1 · Schwarz ist am Zug/)).toBeVisible();
		// The end of the own line is not the end of the game: no result.
		expect(container.textContent).not.toContain('B+R');
		await page.getByRole('button', { name: 'Zurück zur Partie' }).click();
		await expect.element(page.getByText(/Variante ab Zug/)).not.toBeInTheDocument();
		await expect.element(page.getByRole('button', { name: 'Partie B8' })).toBeVisible();
		await expect
			.element(page.getByRole('button', { name: 'Variante E5' }))
			.toHaveAttribute('aria-pressed', 'false');
		await last();
		await expect.element(page.getByText(/· B\+R/)).toBeVisible();
	});

	it('removes an own variation', async () => {
		const { container } = await render(SgfReplayView, { initialTree: parseSgf(GAME) });
		await next();
		clickPoint(container, 4, 4);
		await page.getByRole('button', { name: 'Variante löschen' }).click();
		await expect.element(page.getByText('Weiter mit:')).not.toBeInTheDocument();
		await expect.element(page.getByText(/Zug 1 · Gefangene/)).toBeVisible();
	});

	it('explains why a ko retake is not played', async () => {
		const tree = parseSgf('(;SZ[9]AB[ba][ab][bc]AW[bb][ca][db][cc];B[cb])');
		const { container } = await render(SgfReplayView, { initialTree: tree });
		await last();
		clickPoint(container, 1, 1);
		await expect
			.element(page.getByRole('status'))
			.toHaveTextContent('Ko: sofort zurückschlagen ist verboten – erst woanders spielen.');
		expect(container.textContent).not.toContain('Variante ab Zug');
		await back();
		await expect.element(page.getByText(/Ko: sofort/)).not.toBeInTheDocument();
	});

	it('continues where the viewer stopped and keeps bookmarks', async () => {
		const sgf = '(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[cc])';
		const first = await render(SgfReplayView, { initialTree: parseSgf(sgf), replayKey: 'kgs-1' });
		await next();
		await next();
		await page.getByRole('button', { name: 'Lesezeichen bei Zug 2' }).click();
		await page.getByLabelText('Notiz zu Zug 2').fill('Kampf unklar');
		await page.getByRole('button', { name: 'Speichern' }).click();
		await expect.element(page.getByRole('button', { name: 'Zug 2: Kampf unklar' })).toBeVisible();
		await first.unmount();

		await render(SgfReplayView, { initialTree: parseSgf(sgf), replayKey: 'kgs-1' });
		await expect.element(page.getByText(/Weiter bei Zug 2/)).toBeVisible();
		await expect.element(page.getByText(/Zug 2 · Gefangene/)).toBeVisible();
		await page.getByRole('button', { name: 'Von vorn', exact: true }).click();
		await expect.element(page.getByText(/Zug 0 · Gefangene/)).toBeVisible();
		await page.getByRole('button', { name: 'Zug 2: Kampf unklar' }).click();
		await expect.element(page.getByText(/Zug 2 · Gefangene/)).toBeVisible();
		await page.getByRole('button', { name: 'Lesezeichen bei Zug 2 löschen' }).click();
		await expect
			.element(page.getByRole('button', { name: 'Zug 2: Kampf unklar' }))
			.not.toBeInTheDocument();
	});

	it('keeps variations for next time and saves the game as SGF', async () => {
		const sgf = '(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[cc])';
		const first = await render(SgfReplayView, { initialTree: parseSgf(sgf), replayKey: 'kgs-7' });
		await next();
		clickPoint(first.container, 4, 4);
		await expect.element(page.getByText(/Variante ab Zug 1/)).toBeVisible();
		await first.unmount();

		await render(SgfReplayView, { initialTree: parseSgf(sgf), replayKey: 'kgs-7' });
		// Reopened at the game's move 1, where the variation leaves the game.
		await expect.element(page.getByRole('button', { name: 'Partie B8' })).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Variante E5' })).toBeVisible();

		let saved: Blob | null = null;
		vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
			saved = blob as Blob;
			return 'blob:sgf';
		});
		vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
		const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
		await openMore();
		await page.getByRole('button', { name: 'Als SGF speichern' }).click();
		expect(click).toHaveBeenCalled();
		expect(saved).not.toBe(null);
		expect(await (saved as unknown as Blob).text()).toBe(
			'(;FF[4]GM[1]CA[UTF-8]SZ[9]PB[a]PW[b];B[aa](;W[bb];B[cc])(;W[ee]))\n'
		);
	});

	it('lists a game from an address as soon as it is opened', async () => {
		const url = 'https://online-go.com/api/v1/games/1/sgf';
		const fetch = vi
			.spyOn(globalThis, 'fetch')
			.mockResolvedValue(new Response('(;SZ[9]PB[Ann]PW[Bob];B[aa])'));
		await render(SgfReplayView, { initialUrl: url });
		await expect.element(page.getByText(/Zug 0 · Gefangene/)).toBeVisible();
		expect(fetch).toHaveBeenCalledWith(url);
		const stored = JSON.parse(window.localStorage.getItem('gotv.replays') ?? '{}') as Record<
			string,
			unknown
		>;
		expect(stored['url:' + url]).toMatchObject({ move: 0, title: 'Ann – Bob', url });
	});

	it('explains a failed download', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 403 }));
		await render(SgfReplayView, { initialUrl: 'https://example.org/game.sgf' });
		await expect.element(page.getByRole('alert').getByText(/CORS/)).toBeVisible();
	});

	it('shows board and navigation only in compact mode', async () => {
		await render(SgfReplayView, { initialTree: parseSgf(GAME), compact: true });
		await expect.element(page.getByText(/Zug 0 · Gefangene/)).toBeVisible();
		expect(document.body.textContent).not.toContain('KataGo-Analyse');
		expect(document.body.textContent).not.toContain('SGF einfügen');
		expect(document.body.textContent).not.toContain('Als SGF speichern');
		await expect
			.element(page.getByRole('slider', { name: 'Brett größer oder kleiner' }))
			.not.toBeInTheDocument();
	});

	it('shows the win curve below the board and the tree in the KataGo box (06.12.2026)', async () => {
		await page.viewport(1500, 950);
		window.localStorage.setItem('gotv.katago', '1');
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue({
			winRate: 0.5,
			scoreLead: 0,
			visits: 100,
			toPlay: 'black',
			backend: 'wasm',
			moves: []
		});
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		vi.spyOn(engine, 'evaluateGame').mockImplementation((tree) =>
			Promise.resolve(
				getMainLine(tree).map((nodeId, move) => ({ nodeId, move, winRate: 0.5, scoreLead: 0 }))
			)
		);
		vi.spyOn(engine, 'verifyMistakes').mockResolvedValue([]);
		await render(SgfReplayView, { initialTree: parseSgf(GAME) });
		await page.getByRole('button', { name: 'Ganze Partie auswerten' }).click();
		const graph = page.getByRole('slider', { name: 'Gewinnchance Schwarz über die ganze Partie' });
		await expect.element(graph).toBeVisible();
		const boardBox = page
			.getByRole('img', { name: /Brett nach Zug/ })
			.element()
			.getBoundingClientRect();
		const graphBox = graph.element().getBoundingClientRect();
		const treeBox = page
			.getByRole('checkbox', { name: 'KataGo-Vorschläge im Baum' })
			.element()
			.getBoundingClientRect();
		// the curve below the board, the tree inside KataGo's box (user, 06.12.2026)
		expect(graphBox.top).toBeGreaterThan(boardBox.bottom);
		expect(graphBox.width).toBeGreaterThan(boardBox.width * 0.9);
		expect(treeBox.left).toBeGreaterThan(boardBox.right);
		expect(
			page.getByRole('checkbox', { name: 'KataGo-Vorschläge im Baum' }).element().closest('.katago')
		).not.toBeNull();
		// The line between KataGo's list and the tree moves (06.12.2026), remembered.
		const split = document.querySelector<HTMLElement>('.box-split [role="slider"]')!;
		expect(split.getAttribute('aria-valuenow')).toBe('50');
		split.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
		await expect.poll(() => split.getAttribute('aria-valuenow')).toBe('45');
		expect(window.localStorage.getItem('gotv.katagoSplit')).toBe('0.45');
		window.localStorage.removeItem('gotv.katagoSplit');
		await graph.click();
		await expect.element(page.getByText(/Zug 1 · Gefangene/)).toBeVisible();
	});

	it('resizes the board with the splitter and remembers the width', async () => {
		await page.viewport(1500, 950);
		const tree = parseSgf(GAME);
		const view = await render(SgfReplayView, { initialTree: tree });
		const splitter = page.getByRole('slider', { name: 'Brett größer oder kleiner' });
		const board = page.getByRole('img', { name: /Brett nach Zug/ });
		const boardWidth = () => board.element().getBoundingClientRect().width;
		const initialWidth = boardWidth();
		(splitter.element() as HTMLElement).focus();
		await userEvent.keyboard('{End}');
		await expect.poll(boardWidth).toBeGreaterThan(initialWidth + 150);
		const maxWidth = boardWidth();
		await userEvent.dragAndDrop(splitter, board);
		await expect.poll(boardWidth).toBeLessThan(maxWidth - 150);
		await expect.element(page.getByText(/Zug 0 · Gefangene/)).toBeVisible();
		const adjustedWidth = boardWidth();
		await view.unmount();
		await render(SgfReplayView, { initialTree: tree });
		await expect.poll(boardWidth).toBeCloseTo(adjustedWidth);
		await page.viewport(414, 896);
		await expect.element(splitter).not.toBeInTheDocument();
		await expect.poll(boardWidth).toBeLessThan(414);
	});

	it("rates the game's move when KataGo did not suggest it, and rings it (05.12.2026)", async () => {
		window.localStorage.setItem('gotv.katago', '1');
		window.localStorage.removeItem('gotv.katagoOwnership');
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue({
			winRate: 0.6,
			scoreLead: 1,
			visits: 100,
			toPlay: 'black',
			backend: 'wasm',
			moves: [
				{ x: 4, y: 4, winRate: 0.6, scoreLead: 1, visits: 80, pointsLost: 0, order: 0, pv: [] }
			]
		});
		const rate = vi.spyOn(engine, 'evaluateMove').mockResolvedValue({
			x: 0,
			y: 0,
			winRate: 0.3,
			scoreLead: -3,
			visits: 20,
			pointsLost: 2,
			order: 0,
			pv: []
		});
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[cc])')
		});
		// At the start: black to move, the game played A9 (0,0) next.
		await expect.poll(() => rate.mock.calls.length).toBeGreaterThan(0);
		expect(rate.mock.calls[0][2]).toMatchObject({ x: 0, y: 0 });
		await expect.poll(() => container.querySelectorAll('.label-ring').length).toBe(1);
		expect(container.querySelector('.label-rated text')?.textContent).toBe('30');
		// 4 points behind E5 for black (1 against -3), not KataGo's pointsLost.
		await expect
			.element(page.getByText(/Die Partie spielte A9: laut KataGo 4,0 Punkte schlechter als E5/))
			.toBeVisible();
	});

	it("shows where the game move loses its points against KataGo's best (07.12.2026)", async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const engine = getKataGoEngine();
		const own = (value: number) => Array.from({ length: 81 }, (_, i) => (i === 40 ? value : 0));
		const analyze = vi
			.spyOn(engine, 'analyze')
			.mockImplementation((_tree, _node, _visits, _background, options) => {
				const group = options?.group;
				// After KataGo's E5 black owns the centre, after the game's A9 white does.
				const ownership =
					group === 'swing-best' ? own(1) : group === 'swing-game' ? own(-1) : own(0);
				return Promise.resolve({
					...analysisOf([candidate(4, 4, 1, 0.6)]),
					scoreLead: group === 'swing-game' ? -3 : 1,
					ownership
				});
			});
		vi.spyOn(engine, 'evaluateMove').mockResolvedValue(null);
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[cc])')
		});
		await page.getByRole('checkbox', { name: 'Wo gehen die Punkte verloren?' }).click();
		await expect
			.element(page.getByText('Rot: hier verliert A9 gegenüber E5 Gebiet. Grün: hier gewinnt A9.'))
			.toBeVisible();
		await expect.poll(() => container.querySelectorAll('rect.swing-lost').length).toBe(1);
		const groups = analyze.mock.calls.map((call) => call[4]?.group).filter(Boolean);
		expect(groups).toEqual(expect.arrayContaining(['swing-best', 'swing-game']));
		// A move you rate is compared next (user video, 07.12.2026), the
		// buttons switch back to the game's move.
		vi.spyOn(engine, 'evaluateMove').mockImplementation((_t, _n, point) =>
			Promise.resolve({ ...candidate(point.x, point.y, -2, 0.4) })
		);
		await page.getByRole('button', { name: 'Zug bewerten' }).click();
		clickPoint(container, 6, 6);
		await expect
			.element(page.getByText('Rot: hier verliert G3 gegenüber E5 Gebiet. Grün: hier gewinnt G3.'))
			.toBeVisible();
		await expect.element(page.getByRole('button', { name: 'G3', pressed: true })).toBeVisible();
		await page.getByRole('button', { name: 'Partie A9' }).click();
		await expect
			.element(page.getByText('Rot: hier verliert A9 gegenüber E5 Gebiet. Grün: hier gewinnt A9.'))
			.toBeVisible();
		// Off again: the map goes.
		await page.getByRole('checkbox', { name: 'Wo gehen die Punkte verloren?' }).click();
		await expect.poll(() => container.querySelectorAll('rect.swing').length).toBe(0);
	});

	it("shows KataGo's expected line while pointing at a suggestion (05.12.2026)", async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue({
			winRate: 0.6,
			scoreLead: 1,
			visits: 100,
			toPlay: 'black',
			backend: 'wasm',
			moves: [
				{
					x: 4,
					y: 4,
					winRate: 0.6,
					scoreLead: 1,
					visits: 80,
					pointsLost: 0,
					order: 0,
					pv: ['E5', 'F4', 'D4']
				}
			]
		});
		vi.spyOn(engine, 'evaluateMove').mockResolvedValue(null);
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb])')
		});
		const row = page.getByText(/^E5/).first();
		await expect.element(row).toBeVisible();
		await row.hover();
		await expect.poll(() => container.querySelectorAll('.preview').length).toBe(3);
		const numbers = [...container.querySelectorAll('.preview text')].map((el) => el.textContent);
		expect(numbers).toEqual(['1', '2', '3']);
		// The labels make room meanwhile.
		expect(container.querySelectorAll('.label')).toHaveLength(0);
	});

	it('rates a clicked point and searches only inside a picked region (05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const engine = getKataGoEngine();
		const analyze = vi.spyOn(engine, 'analyze').mockResolvedValue({
			winRate: 0.6,
			scoreLead: 1,
			visits: 100,
			toPlay: 'black',
			backend: 'wasm',
			moves: [
				{ x: 4, y: 4, winRate: 0.6, scoreLead: 1, visits: 80, pointsLost: 0, order: 0, pv: [] }
			]
		});
		const rate = vi.spyOn(engine, 'evaluateMove').mockImplementation((_t, _n, point) =>
			Promise.resolve({
				...point,
				winRate: 0.45,
				scoreLead: -1.5,
				visits: 20,
				pointsLost: 0,
				order: 0,
				pv: []
			})
		);
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb])')
		});
		await expect.element(page.getByText(/^E5/).first()).toBeVisible();

		// Rate a move: no stone is played, the point gets its values.
		const stones = container.querySelectorAll('.stone').length;
		await page.getByRole('button', { name: 'Zug bewerten' }).click();
		clickPoint(container, 6, 6);
		await expect.poll(() => rate.mock.calls.some(([, , p]) => p.x === 6 && p.y === 6)).toBe(true);
		// Framed in the list, below KataGo's move.
		await expect.poll(() => ownRowText(container)).toMatch(/G3.*45 %.*Platz 2/s);
		expect(container.querySelectorAll('.stone')).toHaveLength(stones);

		// Pick a region: two corners, then KataGo searches only inside.
		await page.getByRole('button', { name: 'Bereich wählen' }).click();
		clickPoint(container, 0, 0);
		clickPoint(container, 3, 2);
		// Named at the board and in the tools, with the way out at both.
		await expect.element(page.getByText('Nur Bereich A7–D9').first()).toBeVisible();
		expect(container.querySelector('.region-row')?.textContent).toContain('Nur Bereich A7–D9');
		expect(container.querySelectorAll('rect.region')).toHaveLength(1);
		await expect
			.poll(() => analyze.mock.calls.at(-1)?.[4])
			.toEqual({ region: { xMin: 0, xMax: 3, yMin: 0, yMax: 2 }, reuse: false });
		await page.getByRole('button', { name: 'Bereich aufheben ×' }).first().click();
		await expect.poll(() => container.querySelectorAll('rect.region').length).toBe(0);
	});

	it('shows the game tree and jumps into a variation from it (05.12.2026)', async () => {
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa](;W[bb])(;W[cc];B[dd]))')
		});
		const tree = page.getByRole('group', { name: 'Spielbaum: Partie und Varianten' });
		await expect.element(tree).toBeVisible();
		// Root, B aa, W bb in the main row; W cc, B dd in the variation row.
		expect(container.querySelectorAll('.tree .node')).toHaveLength(5);
		container
			.querySelector('.tree .node[aria-label="Zug 3, Schwarz"]')!
			.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		await expect.element(page.getByText(/^Zug 3 ·/).first()).toBeVisible();
		await expect
			.poll(() =>
				container.querySelector('.tree [aria-current="step"]')?.getAttribute('aria-label')
			)
			.toBe('Zug 3, Schwarz');
		// The main line's W bb is not on the shown line any more.
		expect(container.querySelectorAll('.tree .node.faded')).toHaveLength(1);
		// The stones: a slider without steps and − / + (06.12.2026), remembered.
		const svg = () => container.querySelector('.tree svg')!;
		const width = Number(svg().getAttribute('width'));
		const size = page.getByRole('slider', { name: 'Größe der Steine im Spielbaum' });
		await size.fill('138');
		await expect
			.poll(() => Number(svg().getAttribute('width')))
			.toBeCloseTo((width / 1.25) * 1.38, 1);
		expect(window.localStorage.getItem('gotv.treeZoom')).toBe('1.38');
		await page.getByRole('button', { name: /Spielbaum größer/ }).click();
		await expect
			.poll(() => Number(svg().getAttribute('width')))
			.toBeCloseTo((width / 1.25) * 1.5, 1);
		expect(window.localStorage.getItem('gotv.treeZoom')).toBe('1.5');
		window.localStorage.removeItem('gotv.treeZoom');
		// The grip: the box's height, remembered; End = level with the board.
		const grip = page.getByRole('slider', { name: /Höhe des Spielbaums/ });
		const before = Number(grip.element().getAttribute('aria-valuenow'));
		grip.element().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
		await expect.poll(() => Number(grip.element().getAttribute('aria-valuenow'))).toBe(before + 26);
		expect(window.localStorage.getItem('gotv.treeBox')).toBe(String(before + 26));
		grip.element().dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
		await expect.poll(() => window.localStorage.getItem('gotv.treeBox')).toBe('auto');
		window.localStorage.removeItem('gotv.treeBox');
	});

	it("shows KataGo's suggestions as branches of the tree and lays one on click (05.12.2026)", async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue({
			winRate: 0.6,
			scoreLead: 1,
			visits: 100,
			toPlay: 'black',
			backend: 'wasm',
			moves: [
				{
					x: 4,
					y: 4,
					winRate: 0.6,
					scoreLead: 1,
					visits: 80,
					pointsLost: 0,
					order: 0,
					pv: ['E5', 'F4', 'D4']
				},
				{
					x: 2,
					y: 6,
					winRate: 0.4,
					scoreLead: -4,
					visits: 10,
					pointsLost: 5,
					order: 1,
					pv: ['C3', 'G7']
				}
			]
		});
		vi.spyOn(engine, 'evaluateMove').mockResolvedValue(null);
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		// No stored choice: KataGo's branches are in the tree (user, 06.12.2026).
		window.localStorage.removeItem('gotv.treeKataGo');
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb])')
		});
		await expect
			.element(page.getByRole('checkbox', { name: 'KataGo-Vorschläge im Baum' }))
			.toBeChecked();
		await expect.poll(() => container.querySelectorAll('.tree .ghost').length).toBe(5);
		// Coloured as on the board: the best line blue, the one 5 points behind red.
		expect(container.querySelectorAll('.tree .ghost.tone-best')).toHaveLength(3);
		expect(container.querySelectorAll('.tree .ghost.tone-poor')).toHaveLength(2);
		// Each branch ends in a sign: its number in KataGo's list and its values
		// for the side to move (user, 06.12.2026).
		const signs = [...container.querySelectorAll('.tree .ghost-sign')].map((sign) =>
			[...sign.querySelectorAll('text')].map((text) => text.textContent).join(' ')
		);
		expect(signs).toEqual(['1 E5 · 60 % · +1,0', '2 C3 · 40 % · −4,0']);

		container
			.querySelector('.tree .ghost[aria-label^="KataGo-Vorschlag 1, Zug 2"]')!
			.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		// The line lies in the tree now, shown at its second move (F4).
		await expect.element(page.getByText(/^Zug 2 ·/).first()).toBeVisible();
		await expect.element(page.getByText(/Variante ab Zug 0/)).toBeVisible();
		expect(container.querySelectorAll('.tree circle.kataGo')).toHaveLength(3);

		// Switched off: no branches, remembered.
		await page.getByRole('checkbox', { name: 'KataGo-Vorschläge im Baum' }).click();
		await expect.poll(() => container.querySelectorAll('.tree .ghost').length).toBe(0);
		expect(window.localStorage.getItem('gotv.treeKataGo')).toBe('0');
		window.localStorage.removeItem('gotv.treeKataGo');
	});

	it('throws away a rating of the old net after a net change (05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		resetKataGoNetForTests();
		const engine = getKataGoEngine();
		const analyze = vi.spyOn(engine, 'analyze').mockResolvedValue({
			winRate: 0.6,
			scoreLead: 1,
			visits: 100,
			toPlay: 'black',
			backend: 'wasm',
			moves: [
				{ x: 4, y: 4, winRate: 0.6, scoreLead: 1, visits: 80, pointsLost: 0, order: 0, pv: [] }
			]
		});
		let answerOld: (move: Awaited<ReturnType<typeof engine.evaluateMove>>) => void = () => {};
		const rate = vi
			.spyOn(engine, 'evaluateMove')
			.mockImplementationOnce(() => new Promise((resolve) => (answerOld = resolve)))
			.mockImplementation(() => new Promise(() => {}));
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa])')
		});
		// The game's move A9 is no suggestion: GoTV asks the (old) net to rate it.
		await expect.poll(() => rate.mock.calls.length).toBe(1);
		await chooseKataGoNet(new File([new Uint8Array([1])], 'b18.bin.gz'));
		answerOld({
			x: 0,
			y: 0,
			winRate: 0.2,
			scoreLead: -9,
			visits: 20,
			pointsLost: 0,
			order: 0,
			pv: []
		});
		// The new net's analysis is on the board - without the old rating.
		await expect.poll(() => analyze.mock.calls.length).toBeGreaterThan(1);
		await expect.poll(() => container.querySelectorAll('.label').length).toBeGreaterThan(0);
		await new Promise((resolve) => setTimeout(resolve, 100));
		expect(container.querySelectorAll('.label-rated')).toHaveLength(0);
		await removeKataGoNet('own');
		resetKataGoNetForTests();
	});

	it('Züge finden: every move of one side, rated by KataGo, the other side plays (05.12.2026)', async () => {
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		try {
			const engine = getKataGoEngine();
			// KataGo: E5 best (+3 for black), A9 one point (+1).
			const analyze = vi
				.spyOn(engine, 'analyze')
				.mockResolvedValue(analysisOf([candidate(4, 4, 3, 0.6), candidate(0, 0, 1, 0.5)]));
			const rate = vi.spyOn(engine, 'evaluateMove').mockResolvedValue(candidate(2, 2, 1, 0.5));
			const { container } = await render(SgfReplayView, {
				initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[cc];W[dd];B[ee])')
			});
			await page.getByRole('tab', { name: 'Züge finden' }).click();
			await page.getByRole('button', { name: 'Ab hier üben' }).click();
			const ask1 = page.getByText('Zug 1: Schwarz am Zug – setze deinen Zug aufs Brett.');
			await expect.element(ask1).toBeVisible();
			// No tree while the question is open (Codex, 06.12.2026).
			expect(container.querySelector('.tree')).toBeNull();
			// The board stays while the question is open (no peeking ahead).
			await expect.element(page.getByRole('button', { name: 'Ein Zug vor' })).toBeDisabled();
			document.body.dispatchEvent(
				new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
			);
			await expect.element(ask1).toBeVisible();
			// The game's move A9 (aa).
			clickPoint(container, 0, 0);
			await expect.element(page.getByText('Getroffen – A9 ist der Partiezug!')).toBeVisible();
			// After the answer it is back.
			expect(container.querySelector('.tree')).not.toBeNull();
			// KataGo's best stays hidden until found or asked for (13.12.2026).
			await expect.element(page.getByText(/2,0 Punkte hinter KataGos bestem Zug\./)).toBeVisible();
			expect(container.querySelector('.label-own')).not.toBeNull();
			expect(page.getByRole('button', { name: 'KataGo', exact: true }).query()).toBeNull();
			// Hints: first the area, then three candidates.
			await page.getByRole('button', { name: 'Tipp: Bereich' }).click();
			expect(container.querySelector('.region')).not.toBeNull();
			await page.getByRole('button', { name: 'Tipp: drei Kandidaten' }).click();
			await expect
				.poll(() => [...container.querySelectorAll('.label text')].map((node) => node.textContent))
				.toContain('?');
			// More moves in the same position, rated, never counted.
			clickPoint(container, 2, 2);
			await expect.element(page.getByRole('button', { name: /^C7 −2,0/ })).toBeVisible();
			clickPoint(container, 4, 4);
			await expect
				.element(page.getByText('Gefunden: E5 ist so gut wie KataGos bester Zug.'))
				.toBeVisible();
			// Now the solution shows.
			await expect.element(page.getByText(/2,0 Punkte hinter KataGos bestem Zug E5/)).toBeVisible();
			await page.getByRole('button', { name: 'Weiter', exact: true }).click();
			// White's move plays by itself.
			await vi.advanceTimersByTimeAsync(800);
			await expect
				.element(page.getByText('Zug 3: Schwarz am Zug – setze deinen Zug aufs Brett.'))
				.toBeVisible();
			// E5 instead of the game's C7: KataGo's best, better than C7.
			clickPoint(container, 4, 4);
			await expect
				.element(page.getByText('Nicht getroffen – die Partie spielte C7.'))
				.toBeVisible();
			await expect
				.element(page.getByText(/Dein Zug E5 ist KataGos bester Zug – Gewinnchance 60 %/))
				.toBeVisible();
			await expect.element(page.getByText('2,0 Punkte besser als der Partiezug C7!')).toBeVisible();
			expect(rate).toHaveBeenCalled();
			// Its line on the board.
			await page.getByRole('button', { name: 'Dein Zug', exact: true }).click();
			await page.getByRole('button', { name: 'Weiter', exact: true }).click();
			await vi.advanceTimersByTimeAsync(800);
			await page.getByRole('button', { name: 'Überspringen' }).click();
			await expect.element(page.getByText('Übersprungen – die Partie spielte E5.')).toBeVisible();
			await page.getByRole('button', { name: 'Weiter', exact: true }).click();
			await expect.element(page.getByText('Fertig – Ende des Abschnitts.')).toBeVisible();
			await expect.element(page.getByText(/1 von 3 getroffen \(33 %\)/)).toBeVisible();
			await expect.element(page.getByText(/1 übersprungen/)).toBeVisible();
			// No hints during a round: the continuations are hidden.
			expect(page.getByText(/Weiter mit/).query()).toBeNull();
			expect(analyze).toHaveBeenCalled();
			await page.getByRole('button', { name: 'Training beenden' }).click();
			await expect.element(page.getByRole('button', { name: 'Ab hier üben' })).toBeVisible();
		} finally {
			vi.useRealTimers();
		}
	});

	it("Züge finden: KataGo's move counts when that is the target (05.12.2026)", async () => {
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue(
			analysisOf([candidate(4, 4, 3, 0.6), candidate(0, 0, 1, 0.5)])
		);
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb])')
		});
		await page.getByRole('tab', { name: 'Züge finden' }).click();
		// Folded (07.12.2026): what counts as a hit, the game's move by default.
		await expect.element(page.getByRole('button', { name: 'KataGos Zug' })).not.toBeInTheDocument();
		await page.getByText(/^Treffer zählt bei:/).click();
		await page.getByRole('button', { name: 'KataGos Zug' }).click();
		await page.getByRole('button', { name: 'Von vorn üben' }).click();
		clickPoint(container, 4, 4);
		await expect
			.element(page.getByText('Getroffen – E5 ist so gut wie KataGos bester Zug!'))
			.toBeVisible();
		await expect.element(page.getByText(/1 von 1 getroffen/)).toBeVisible();
	});

	it('on a tablet: tree and KataGo settings fold, a tap shows the line first (05.12.2026)', async () => {
		// Folded by default (the other tests open it).
		window.localStorage.removeItem('gotv.foldKataGoOptions');
		media.narrow = true;
		media.coarse = true;
		try {
			window.localStorage.setItem('gotv.katago', '1');
			const engine = getKataGoEngine();
			vi.spyOn(engine, 'analyze').mockResolvedValue({
				winRate: 0.6,
				scoreLead: 1,
				visits: 100,
				toPlay: 'black',
				backend: 'wasm',
				moves: [
					{
						x: 4,
						y: 4,
						winRate: 0.6,
						scoreLead: 1,
						visits: 80,
						pointsLost: 0,
						order: 0,
						pv: ['E5', 'F4']
					}
				]
			});
			vi.spyOn(engine, 'evaluateMove').mockResolvedValue(null);
			vi.spyOn(engine, 'cancel').mockImplementation(() => {});
			const { container } = await render(SgfReplayView, {
				initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb])')
			});
			// Folded: the tree and the settings, KataGo's answer is visible.
			expect(container.querySelector<HTMLDetailsElement>('details.fold-tree')?.open).toBe(false);
			expect(container.querySelector<HTMLDetailsElement>('details.options-fold')?.open).toBe(false);
			await expect.element(page.getByText(/^E5/).first()).toBeVisible();
			// A first tap on the suggestion shows its line ...
			const stones = container.querySelectorAll('.stone').length;
			clickPoint(container, 4, 4);
			await expect.poll(() => container.querySelectorAll('.preview').length).toBe(2);
			await expect.element(page.getByText(/nochmal tippen setzt den Zug/)).toBeVisible();
			expect(container.querySelectorAll('.stone')).toHaveLength(stones);
			// ... the second tap plays it.
			clickPoint(container, 4, 4);
			await expect.poll(() => container.querySelectorAll('.stone').length).toBe(stones + 1);
			// Opened once, the tree stays open (remembered).
			container
				.querySelector('details.fold-tree > summary')!
				.dispatchEvent(new MouseEvent('click', { bubbles: true }));
			await expect.poll(() => window.localStorage.getItem('gotv.foldTree')).toBe('1');
		} finally {
			media.narrow = false;
			media.coarse = false;
		}
	});

	it('keeps a rating with its position, not with a reused node (Codex, 05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue({
			winRate: 0.6,
			scoreLead: 1,
			visits: 100,
			toPlay: 'white',
			backend: 'wasm',
			moves: [
				{ x: 4, y: 4, winRate: 0.6, scoreLead: 1, visits: 80, pointsLost: 0, order: 0, pv: [] }
			]
		});
		vi.spyOn(engine, 'evaluateMove').mockImplementation((_t, _n, point) =>
			Promise.resolve({
				...point,
				winRate: 0.5,
				scoreLead: 0,
				visits: 10,
				pointsLost: 0,
				order: 0,
				pv: []
			})
		);
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb])')
		});
		// An own move (a variation), and a point rated there.
		clickPoint(container, 8, 8);
		await expect.element(page.getByText(/Variante ab Zug 0/)).toBeVisible();
		await expect.poll(() => container.querySelectorAll('.label').length).toBeGreaterThan(0);
		await page.getByRole('button', { name: 'Zug bewerten' }).click();
		clickPoint(container, 6, 6);
		await expect.poll(() => container.querySelectorAll('.label-rated').length).toBe(1);
		// The variation goes; another one takes the same node id.
		await page.getByRole('button', { name: 'Zug setzen' }).click();
		await page.getByText('Variante löschen').click();
		clickPoint(container, 7, 7);
		await expect.element(page.getByText(/Variante ab Zug 0/)).toBeVisible();
		await expect.poll(() => container.querySelectorAll('.label').length).toBeGreaterThan(0);
		expect(container.querySelectorAll('.label-rated')).toHaveLength(0);
	});

	it('says why a click does nothing while KataGo still searches tasks (user video, 06.12.2026)', async () => {
		vi.spyOn(getKataGoEngine(), 'findStrongMoves').mockImplementation(() => new Promise(() => {}));
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb])')
		});
		await page.getByRole('tab', { name: 'Züge finden' }).click();
		await page.getByRole('button', { name: 'Schlüsselzüge' }).click();
		await page.getByRole('button', { name: 'Aufgaben suchen' }).click();
		clickPoint(container, 4, 4);
		await expect.element(page.getByText(/Noch keine Aufgabe – KataGo sucht noch/)).toBeVisible();
		await page.getByRole('button', { name: 'Training beenden' }).click();
	});

	it('shows who is ahead in percent for both colours (06.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const engine = getKataGoEngine();
		// The position's value (KataGo's headline), not its best move's.
		vi.spyOn(engine, 'analyze').mockResolvedValue({
			...analysisOf([candidate(4, 4, 2, 0.58)]),
			winRate: 0.62,
			scoreLead: 3.5
		});
		vi.spyOn(engine, 'evaluateMove').mockResolvedValue(null);
		await render(SgfReplayView, { initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb])') });
		await expect
			.element(
				page.getByRole('img', { name: /Schwarz 62 %, Weiß 38 % – Schwarz führt mit 3,5 Punkten/ })
			)
			.toBeVisible();
	});

	it('hides the game chat during a training round (Codex, 06.12.2026)', async () => {
		await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa]C[a: hi];W[bb];B[cc]C[b: C7 was best])')
		});
		await expect.element(page.getByText('Partiechat (2)')).toBeVisible();
		await page.getByRole('tab', { name: 'Züge finden' }).click();
		await page.getByRole('button', { name: 'Von vorn üben' }).click();
		await expect.element(page.getByText(/Zug 1: Schwarz am Zug/)).toBeVisible();
		expect(page.getByText('Partiechat (2)').query()).toBeNull();
		await page.getByRole('button', { name: 'Training beenden' }).click();
	});

	it('shows no players chat for an own KGS game opened to analyse (user, 09.12.2026)', async () => {
		// A KGS game record keeps the chat as comments of the game's moves;
		// the chat belongs to the review on KGS, not to the analysis.
		await render(SgfReplayView, {
			initialTree: parseSgf(
				'(;SZ[9]PB[a]PW[b];B[aa]C[a: hi](;W[bb];B[cc]C[b: thx])(;W[ee]C[meine Idee]))'
			),
			noChat: true
		});
		await next();
		await expect.element(page.getByRole('button', { name: 'Ein Zug zurück' })).toBeEnabled();
		expect(page.getByText('Kommentar:').query()).toBeNull();
		expect(page.getByText(/Partiechat/).query()).toBeNull();
		expect(document.body.textContent).not.toContain('a: hi');
		// A comment of a variation (an own note, KataGo's line) still shows.
		await page.getByRole('button', { name: /Variante E5/ }).click();
		await expect.element(page.getByText('meine Idee')).toBeVisible();
	});

	it('lists the whole game chat and jumps to a line (06.12.2026)', async () => {
		await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa]C[a: hi];W[bb];B[cc]C[b: thx])')
		});
		await page.getByText('Partiechat (2)').click();
		await page.getByRole('button', { name: 'Zug 3' }).click();
		await expect.element(page.getByText(/^Zug 3 ·/).first()).toBeVisible();
	});

	it('ends a training round when another game is loaded (Codex, 05.12.2026)', async () => {
		const view = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb])')
		});
		await page.getByRole('tab', { name: 'Züge finden' }).click();
		await page.getByRole('button', { name: 'Von vorn üben' }).click();
		await expect.element(page.getByRole('button', { name: 'Training beenden' })).toBeVisible();
		await view.rerender({ initialTree: parseSgf('(;SZ[9]PB[c]PW[d];B[cc])') });
		await expect.element(page.getByRole('button', { name: 'Ab hier üben' })).toBeVisible();
	});

	it('takes in the variations another tab saved for the same game (Codex, 05.12.2026)', async () => {
		const sgf = '(;SZ[9]PB[a]PW[b];B[aa];W[bb])';
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf(sgf),
			replayKey: 'tabs-test'
		});
		await expect.poll(() => container.querySelectorAll('.tree .node').length).toBe(3);
		// The other tab: a variation E5 after B aa, saved.
		const other = parseSgf(sgf);
		const laid = playVariationLine(other, getMainLine(other)[1], [{ x: 4, y: 4 }])!;
		saveReplayVariations('game:tabs-test', getVariationEntries(laid.tree));
		window.dispatchEvent(new StorageEvent('storage', { key: 'gotv.replays' }));
		await expect.poll(() => container.querySelectorAll('.tree .node').length).toBe(4);
		window.localStorage.removeItem('gotv.replays');
	});

	it('Züge finden: key moves, kept to repeat, ended when the own game begins (05.12.2026)', async () => {
		const tree = parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[cc])');
		const engine = getKataGoEngine();
		const task = {
			nodeId: getMainLine(tree)[2],
			move: 3,
			color: 'black' as const,
			gamePoint: { x: 2, y: 2 },
			best: { x: 2, y: 2 },
			gap: 4,
			moves: [candidate(2, 2, 5, 0.6), candidate(6, 6, 1, 0.4)]
		};
		const search = vi.spyOn(engine, 'findStrongMoves').mockImplementation((_tree, options) => {
			options.onTask(task);
			return Promise.resolve(1);
		});
		const cancel = vi.spyOn(engine, 'cancelGroup');
		const view = await render(SgfReplayView, { initialTree: tree, replayKey: 'key-test' });
		await page.getByRole('tab', { name: 'Züge finden' }).click();
		await page.getByRole('button', { name: 'Schlüsselzüge' }).click();
		await page.getByRole('button', { name: 'Aufgaben suchen' }).click();
		expect(search.mock.calls[0][1]).toMatchObject({
			side: 'black',
			target: 'game'
		});
		// The first task comes at once.
		await expect
			.element(page.getByText('Aufgabe 1 · Zug 3: Schwarz am Zug – finde den besten Zug.'))
			.toBeVisible();
		clickPoint(view.container, 2, 2);
		await expect.element(page.getByText('Getroffen – C7 ist der Partiezug!')).toBeVisible();
		await expect.element(page.getByText(/Dein Zug C7 ist KataGos bester Zug/)).toBeVisible();
		await page.getByRole('button', { name: 'Zum Wiederholen merken' }).click();
		await expect.element(page.getByRole('button', { name: /Gemerkt/ })).toBeVisible();
		// The position itself comes along: it opens again without an address.
		const kept = JSON.parse(localStorage.getItem('gotv.reviewMoments') || '[]') as Array<{
			sgf?: string;
			move: number;
		}>;
		expect(kept[0].move).toBe(2);
		expect(getMainLine(parseSgf(kept[0].sgf ?? ''))).toHaveLength(4);
		// The own game begins: the training ends at once, KataGo stops for it.
		await view.rerender({ initialTree: tree, replayKey: 'key-test', ownGameRunning: true });
		await expect.element(page.getByText(/Deine Partie hat begonnen/)).toBeVisible();
		expect(cancel).toHaveBeenCalledWith('training-search');
		window.localStorage.removeItem('gotv.reviewMoments');
	});

	it('Heute üben: a kept position as a question, then "Später wiederholen" or "Sitzt" (07.12.2026)', async () => {
		const tree = parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[ee])');
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue(
			analysisOf([candidate(2, 2, 5, 0.6), candidate(4, 4, -3, 0.3)])
		);
		const findStrong = vi.spyOn(engine, 'findStrongMoves');
		const onResult = vi.fn();
		const view = await render(SgfReplayView, {
			initialTree: tree,
			repeat: { move: 2, number: 1, total: 3, onResult }
		});
		await expect
			.element(page.getByText(/Aufgabe 1 von 3: Zug 3, Schwarz ist am Zug/))
			.toBeVisible();
		// No search for more tasks, no "merken" here.
		expect(findStrong).not.toHaveBeenCalled();
		clickPoint(view.container, 2, 2);
		await expect.element(page.getByText(/Dein Zug C7 ist KataGos bester Zug/)).toBeVisible();
		await expect
			.element(page.getByRole('button', { name: 'Zum Wiederholen merken' }))
			.not.toBeInTheDocument();
		await page.getByRole('button', { name: 'Sitzt' }).click();
		// With what the answer was, for the exercise's history (13.12.2026).
		expect(onResult).toHaveBeenCalledWith('known', {
			at: expect.any(Number) as number,
			hit: true,
			rated: true,
			hints: 0,
			found: false,
			revealed: false,
			tries: 0
		});
		await page.getByRole('button', { name: 'Später wiederholen' }).click();
		expect(onResult.mock.lastCall?.[0]).toBe('again');
	});

	it('Heute üben: going on before KataGo rated counts neither way; the tree hides the solution (Codex, 13.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue(
			analysisOf([candidate(2, 2, 5, 0.6), candidate(4, 4, -3, 0.3)])
		);
		// The rating of the answer comes late, then fails.
		let fail: (reason: Error) => void = () => {};
		vi.spyOn(engine, 'evaluateMove').mockReturnValue(
			new Promise((_done, reject) => (fail = reject))
		);
		const onResult = vi.fn();
		const view = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[ee])'),
			repeat: { move: 2, number: 1, total: 1, onResult }
		});
		clickPoint(view.container, 0, 8);
		// While KataGo rates, no verdict of yours moves the exercise yet.
		await expect.element(page.getByRole('button', { name: 'Sitzt' })).toBeDisabled();
		fail(new Error('no search'));
		await page.getByRole('button', { name: 'Sitzt' }).click();
		expect(onResult.mock.lastCall?.[1]).toMatchObject({ rated: false, hit: false });
		// No KataGo branch in the tree while the solution is hidden.
		await new Promise((done) => setTimeout(done, 300));
		expect(view.container.querySelector('.node.ghost')).toBeNull();
	});

	it('Heute üben: the solution on request, back to the position, a better move checked deeper (13.12.2026)', async () => {
		const tree = parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[ee])');
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue(
			analysisOf([candidate(2, 2, 5, 0.6), candidate(4, 4, -3, 0.3)])
		);
		// G3 looks better than C7 at first; deeper both are equal.
		const rate = vi
			.spyOn(engine, 'evaluateMove')
			.mockImplementation((_tree, _node, point, visits) =>
				Promise.resolve(
					point.x === 6
						? candidate(6, 6, (visits ?? 0) > 100 ? 5 : 6, 0.62)
						: candidate(point.x, point.y, point.x === 2 ? 5 : -4, 0.4)
				)
			);
		const view = await render(SgfReplayView, {
			initialTree: tree,
			repeat: { move: 2, number: 1, total: 1, onResult: vi.fn() }
		});
		clickPoint(view.container, 0, 8);
		await expect.element(page.getByText(/Punkte hinter KataGos bestem Zug\./)).toBeVisible();
		clickPoint(view.container, 6, 6);
		// Praised only after the deeper search (Codex review, 13.12.2026).
		await expect.element(page.getByText(/^Gefunden: G3 – mit mehr Rechentiefe/)).toBeVisible();
		await expect.element(page.getByText(/Punkte hinter KataGos bestem Zug C7/)).toBeVisible();
		expect(rate.mock.calls.some(([, , , visits]) => (visits ?? 0) > 100)).toBe(true);
		// Its line, and the way back to the position.
		await page.getByRole('button', { name: /^G3/ }).click();
		await page.getByRole('button', { name: /^G3/ }).click();
		expect(page.getByRole('button', { name: 'Später wiederholen' })).toBeTruthy();
	});

	it('Heute üben: what the better move changes - its line move by move, the territory it gains (13.12.2026)', async () => {
		const engine = getKataGoEngine();
		const best = { ...candidate(2, 2, 5, 0.6), pv: ['C7', 'D6', 'E5'] };
		// The question: KataGo's list; after a move (the territory comparison):
		// the first column black's after C7, white's after the answer A1.
		const analyze = vi.spyOn(engine, 'analyze').mockImplementation((tree, node) => {
			const move = getNodeMove(tree, node);
			// The game's own positions: the list; a move laid after the question: territory.
			if (!move || node <= 3) return Promise.resolve(analysisOf([best, candidate(4, 4, -3, 0.3)]));
			const sign = move.x === 2 ? 1 : -1;
			return Promise.resolve({
				...analysisOf([]),
				ownership: Array.from({ length: 81 }, (_, i) => (i % 9 === 0 ? 0.9 * sign : 0))
			});
		});
		vi.spyOn(engine, 'evaluateMove').mockImplementation((_tree, _node, point) =>
			Promise.resolve(candidate(point.x, point.y, point.x === 2 ? 5 : -4, 0.4))
		);
		const view = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[ee])'),
			repeat: { move: 2, number: 1, total: 1, onResult: vi.fn() }
		});
		clickPoint(view.container, 0, 8);
		await expect.element(page.getByText(/Punkte hinter KataGos bestem Zug\./)).toBeVisible();
		// Before the solution: neither KataGo's line nor the territory.
		expect(
			page.getByRole('button', { name: 'Wo bringt der bessere Zug Gebiet?' }).query()
		).toBeNull();
		await page.getByRole('button', { name: 'Lösung zeigen' }).click();
		await page.getByRole('button', { name: 'KataGo', exact: true }).click();
		const stones = () => view.container.querySelectorAll('.preview text').length;
		await expect.poll(stones).toBe(3);
		await page.getByRole('button', { name: 'Ein Zug weniger' }).click();
		await expect.element(page.getByText('2 von 3')).toBeVisible();
		expect(stones()).toBe(2);
		await page.getByRole('button', { name: 'Ganze Folge' }).click();
		await expect.poll(stones).toBe(3);
		await page.getByRole('button', { name: 'Wo bringt der bessere Zug Gebiet?' }).click();
		await expect.element(page.getByText(/^Rot: hier kostet dein Zug Gebiet/)).toBeVisible();
		expect(view.container.querySelectorAll('.swing-lost')).toHaveLength(9);
		expect(analyze.mock.calls.length).toBeGreaterThanOrEqual(3);
	});

	it('Heute üben: back from the game, the exercise is where it was (13.12.2026)', async () => {
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue(
			analysisOf([candidate(2, 2, 5, 0.6), candidate(4, 4, -3, 0.3)])
		);
		vi.spyOn(engine, 'evaluateMove').mockImplementation((_tree, _node, point) =>
			Promise.resolve(candidate(point.x, point.y, point.x === 2 ? 5 : -4, 0.4))
		);
		const tree = '(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[ee])';
		const onState = vi.fn();
		const first = await render(SgfReplayView, {
			initialTree: parseSgf(tree),
			repeat: { move: 2, number: 1, total: 1, onResult: vi.fn(), onState }
		});
		clickPoint(first.container, 0, 8);
		await expect.element(page.getByText(/Punkte hinter KataGos bestem Zug\./)).toBeVisible();
		clickPoint(first.container, 4, 4);
		await expect.element(page.getByRole('button', { name: /^E5/ })).toBeVisible();
		await page.getByRole('button', { name: 'Lösung zeigen' }).click();
		await first.unmount();
		const snapshot = onState.mock.lastCall?.[0] as TrainingSnapshot;
		expect(snapshot).toMatchObject({ revealed: true });
		expect(snapshot.tries).toHaveLength(1);

		await render(SgfReplayView, {
			initialTree: parseSgf(tree),
			repeat: { move: 2, number: 1, total: 1, onResult: vi.fn(), resume: snapshot }
		});
		await expect.element(page.getByText(/Punkte hinter KataGos bestem Zug C7/)).toBeVisible();
		await expect.element(page.getByRole('button', { name: /^E5/ })).toBeVisible();
		expect(page.getByRole('button', { name: 'Lösung zeigen' }).query()).toBeNull();
	});

	it('Heute üben: the lab - tries taken away, a line played on and taken back, hints put away (13.12.2026)', async () => {
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue(
			analysisOf([candidate(2, 2, 5, 0.6), candidate(4, 4, -3, 0.3)])
		);
		vi.spyOn(engine, 'evaluateMove').mockImplementation((_tree, _node, point) =>
			Promise.resolve(candidate(point.x, point.y, point.x === 2 ? 5 : -4, 0.4))
		);
		const view = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[ee])'),
			repeat: { move: 2, number: 1, total: 1, onResult: vi.fn() }
		});
		clickPoint(view.container, 0, 8);
		await expect.element(page.getByText(/Punkte hinter KataGos bestem Zug\./)).toBeVisible();
		// The hint can be put away and back.
		await page.getByRole('button', { name: 'Tipp: Bereich' }).click();
		await page.getByRole('button', { name: 'Tipp ausblenden' }).click();
		await expect.element(page.getByRole('button', { name: 'Tipp zeigen' })).toBeVisible();
		// A try, taken away again.
		clickPoint(view.container, 6, 6);
		await expect.element(page.getByRole('button', { name: /^G3/ })).toBeVisible();
		await page.getByRole('button', { name: 'Versuch G3 entfernen' }).click();
		expect(page.getByRole('button', { name: /^G3/ }).query()).toBeNull();
		// Another try, played on: the lab.
		clickPoint(view.container, 4, 4);
		await page.getByRole('button', { name: /^E5/ }).click();
		await page.getByRole('button', { name: 'Mit E5 weiterspielen' }).click();
		await expect.poll(() => view.container.querySelector('.lab')?.textContent).toContain('E5');
		// The other side's move in the line, rated by KataGo.
		clickPoint(view.container, 6, 2);
		await expect.element(page.getByText(/G7 \(Weiß\): Gewinnchance/)).toBeVisible();
		await page.getByRole('button', { name: 'Zug zurück' }).click();
		await expect.element(page.getByText(/E5 \(Schwarz\)/)).toBeVisible();
		// From the start again: the lab is gone, the first answer stays.
		await page.getByRole('button', { name: 'Versuche zurücksetzen' }).click();
		expect(view.container.querySelector('.lab')).toBeNull();
		await expect.element(page.getByText(/Punkte hinter KataGos bestem Zug\./)).toBeVisible();
		// Nothing of the lab is stored with the game.
		expect(window.localStorage.getItem('gotv.replays') ?? '').not.toContain('"variations":[{');
	});

	it('Heute üben: back to an exercise, its lab lines are there again (13.12.2026)', async () => {
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue(
			analysisOf([candidate(2, 2, 5, 0.6), candidate(4, 4, -3, 0.3)])
		);
		vi.spyOn(engine, 'evaluateMove').mockImplementation((_tree, _node, point) =>
			Promise.resolve(candidate(point.x, point.y, point.x === 2 ? 5 : -4, 0.4))
		);
		const tree = '(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[ee])';
		const onState = vi.fn();
		const first = await render(SgfReplayView, {
			initialTree: parseSgf(tree),
			repeat: { move: 2, number: 1, total: 2, onResult: vi.fn(), onState }
		});
		clickPoint(first.container, 0, 8);
		await expect.element(page.getByText(/Punkte hinter KataGos bestem Zug\./)).toBeVisible();
		clickPoint(first.container, 6, 6);
		await page.getByRole('button', { name: /^G3/ }).click();
		await page.getByRole('button', { name: 'Mit G3 weiterspielen' }).click();
		clickPoint(first.container, 2, 6);
		await expect.element(page.getByText(/C3 \(Weiß\): Gewinnchance/)).toBeVisible();
		const snapshot = onState.mock.lastCall?.[0] as TrainingSnapshot;
		expect(snapshot.lab).toHaveLength(2);
		await first.unmount();
		const again = await render(SgfReplayView, {
			initialTree: parseSgf(tree),
			repeat: { move: 2, number: 1, total: 2, onResult: vi.fn(), resume: snapshot }
		});
		// The lab's moves are on the tree again; the board starts at the question.
		await expect.element(page.getByText(/Punkte hinter KataGos bestem Zug\./)).toBeVisible();
		await expect
			.poll(() => again.container.querySelectorAll('.tree .node, .tree [data-node]').length)
			.toBeGreaterThan(0);
		await page.getByRole('button', { name: 'Versuche zurücksetzen' }).click();
	});

	it('Heute üben: the arrow keys play the shown line, and the board comes back as left (Codex, 15.12.2026)', async () => {
		const engine = getKataGoEngine();
		const best = { ...candidate(2, 2, 5, 0.6), pv: ['C7', 'D6', 'E5'] };
		vi.spyOn(engine, 'analyze').mockResolvedValue(analysisOf([best, candidate(4, 4, -3, 0.3)]));
		const tree = '(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[ee])';
		const onState = vi.fn();
		const first = await render(SgfReplayView, {
			initialTree: parseSgf(tree),
			repeat: { move: 2, number: 1, total: 2, onResult: vi.fn(), onState }
		});
		clickPoint(first.container, 2, 2);
		await page.getByRole('button', { name: 'Dein Zug', exact: true }).click();
		const stones = (root: Element) => root.querySelectorAll('.preview text').length;
		await expect.poll(() => stones(first.container)).toBe(3);
		const press = (key: string) =>
			document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
		press('ArrowLeft');
		await expect.element(page.getByText('2 von 3')).toBeVisible();
		expect(stones(first.container)).toBe(2);
		press('Home');
		await expect.poll(() => stones(first.container)).toBe(0);
		press('ArrowRight');
		await expect.poll(() => stones(first.container)).toBe(1);
		const snapshot = onState.mock.lastCall?.[0] as TrainingSnapshot;
		await first.unmount();
		const again = await render(SgfReplayView, {
			initialTree: parseSgf(tree),
			repeat: { move: 2, number: 1, total: 2, onResult: vi.fn(), resume: snapshot }
		});
		await expect.element(page.getByText('1 von 3')).toBeVisible();
		expect(stones(again.container)).toBe(1);
	});

	it('Heute üben: after the answer "Analyse" opens KataGo\'s analysis, and leads back (user, 15.12.2026)', async () => {
		window.localStorage.removeItem('gotv.katago');
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue(
			analysisOf([candidate(2, 2, 5, 0.6), candidate(4, 4, -3, 0.3)])
		);
		vi.spyOn(engine, 'evaluateMove').mockImplementation((_tree, _node, point) =>
			Promise.resolve(candidate(point.x, point.y, point.x === 2 ? 5 : -4, 0.4))
		);
		const onResult = vi.fn();
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[ee])'),
			repeat: { move: 2, number: 1, total: 1, onResult }
		});
		const analysis = page.getByRole('tab', { name: 'Analyse' });
		// Before the answer it would give it away.
		await expect.element(analysis).toBeDisabled();
		clickPoint(container, 0, 8);
		await expect.element(page.getByText(/Punkte hinter KataGos bestem Zug\./)).toBeVisible();
		await expect.element(analysis).toBeEnabled();
		await analysis.click();
		// KataGo is on, its moves in the list and on the board.
		await expect.element(page.getByRole('button', { name: 'Variante 1 (C7) legen' })).toBeVisible();
		await expect.poll(() => container.querySelectorAll('.label').length).toBeGreaterThan(1);
		// A click plays a variation, as in Nachspielen.
		clickPoint(container, 6, 6);
		await expect.element(page.getByRole('button', { name: 'Zurück zur Partie' })).toBeVisible();
		// The exercise holds a part of the game only.
		expect(page.getByRole('button', { name: 'Ganze Partie auswerten' }).query()).toBeNull();
		// The same tool as in Nachspielen: the tree is pulled to any height.
		await expect.element(page.getByRole('slider', { name: /Höhe des Spielbaums/ })).toBeVisible();
		// "Sitzt" and "Später wiederholen" are here too.
		await expect.element(page.getByRole('button', { name: 'Sitzt' })).toBeVisible();
		// Back: the exercise as it was, the solution counts as seen.
		await page.getByRole('tab', { name: 'Züge finden' }).click();
		await expect.element(page.getByText(/Punkte hinter KataGos bestem Zug C7/)).toBeVisible();
		await page.getByRole('button', { name: 'Später wiederholen' }).click();
		expect(onResult.mock.lastCall?.[1]).toMatchObject({ hit: false, revealed: true, tries: 0 });
		// Neither the switch nor the chosen tab of Nachspielen changed.
		expect(window.localStorage.getItem('gotv.katago')).toBeNull();
	});

	it('Heute üben: an illegal point is no answer, and a second click while KataGo rates no try (Codex, 15.12.2026)', async () => {
		const engine = getKataGoEngine();
		const analyze = vi.spyOn(engine, 'analyze').mockReturnValue(new Promise(() => {}));
		const onState = vi.fn();
		// A9 is an eye of white: suicide for black.
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b]AW[ab][ba];B[ee];W[ff];B[gg])'),
			repeat: { move: 2, number: 1, total: 1, onResult: vi.fn(), onState }
		});
		await expect.element(page.getByText(/Aufgabe 1 von 1: Zug 3/)).toBeVisible();
		clickPoint(container, 0, 0);
		await expect.element(page.getByText(/Aufgabe 1 von 1: Zug 3/)).toBeVisible();
		expect(analyze).not.toHaveBeenCalled();
		clickPoint(container, 2, 2);
		await expect.element(page.getByText('KataGo bewertet deinen Zug …')).toBeVisible();
		clickPoint(container, 3, 3);
		const snapshot = onState.mock.lastCall?.[0] as TrainingSnapshot;
		expect(snapshot).toMatchObject({ pending: true, tried: 0 });
		expect(analyze).toHaveBeenCalledTimes(1);
	});

	it('Heute üben: placing the solution after "Lösung zeigen" is not finding it (Codex, 13.12.2026)', async () => {
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockResolvedValue(
			analysisOf([candidate(2, 2, 5, 0.6), candidate(4, 4, -3, 0.3)])
		);
		vi.spyOn(engine, 'evaluateMove').mockImplementation((_tree, _node, point) =>
			Promise.resolve(candidate(point.x, point.y, point.x === 2 ? 5 : -4, 0.4))
		);
		const onResult = vi.fn();
		const view = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[ee])'),
			repeat: { move: 2, number: 1, total: 1, onResult }
		});
		clickPoint(view.container, 0, 8);
		await expect.element(page.getByText(/Punkte hinter KataGos bestem Zug\./)).toBeVisible();
		await page.getByRole('button', { name: 'Lösung zeigen' }).click();
		clickPoint(view.container, 2, 2);
		await expect.element(page.getByRole('button', { name: /^C7/ })).toBeVisible();
		expect(page.getByText(/^Gefunden: C7/).query()).toBeNull();
		await page.getByRole('button', { name: 'Später wiederholen' }).click();
		expect(onResult.mock.lastCall?.[1]).toMatchObject({ found: false, revealed: true });
	});

	it('shows the territory map when switched on (05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		window.localStorage.removeItem('gotv.katagoOwnership');
		const engine = getKataGoEngine();
		// 9x9: the left three columns black's, the right three white's.
		const ownership = Array.from({ length: 81 }, (_, i) =>
			i % 9 < 3 ? 0.9 : i % 9 > 5 ? -0.9 : 0
		);
		vi.spyOn(engine, 'analyze').mockResolvedValue({
			winRate: 0.5,
			scoreLead: 0,
			visits: 100,
			toPlay: 'white',
			backend: 'wasm',
			moves: [],
			ownership
		});
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[ee])')
		});
		await next();
		// Off by default.
		await expect.element(page.getByRole('checkbox', { name: 'Gebietskarte' })).toBeVisible();
		expect(container.querySelectorAll('rect.owner')).toHaveLength(0);
		await page.getByRole('checkbox', { name: 'Gebietskarte' }).click();
		await expect.poll(() => container.querySelectorAll('rect.owner-black').length).toBe(27);
		expect(container.querySelectorAll('rect.owner-white')).toHaveLength(27);
		expect(window.localStorage.getItem('gotv.katagoOwnership')).toBe('1');
		await page.getByRole('checkbox', { name: 'Gebietskarte' }).click();
		await expect.poll(() => container.querySelectorAll('rect.owner').length).toBe(0);
	});

	it("lays KataGo's line as a variation and switches between the lines", async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const engine = getKataGoEngine();
		const analysis: KataGoAnalysis = {
			winRate: 0.6,
			scoreLead: 1,
			visits: 100,
			toPlay: 'white',
			backend: 'wasm',
			moves: [
				{
					x: 4,
					y: 4,
					winRate: 0.6,
					scoreLead: 1,
					visits: 80,
					pointsLost: 0,
					order: 0,
					pv: ['E5', 'F4']
				}
			]
		};
		vi.spyOn(engine, 'analyze').mockResolvedValue(analysis);
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb];B[cc])')
		});
		await next();
		// KataGo's candidate on the board with its values for the player to
		// move: white is to move, black's 60 % are white's 40 % (05.12.2026).
		await expect.poll(() => container.querySelector('.label text')?.textContent).toBe('40');
		expect(container.querySelector('.label text.sub')?.textContent).toBe('−1,0');
		// Values off: the rank as before.
		await page.getByRole('checkbox', { name: 'Werte auf dem Brett' }).click();
		await expect.poll(() => container.querySelector('.label text')?.textContent).toBe('1');
		await page.getByRole('checkbox', { name: 'Werte auf dem Brett' }).click();
		await page.getByRole('button', { name: 'Variante 1 (E5) legen' }).click();
		await expect.element(page.getByText('Kommentar:')).toBeVisible();
		await expect.element(page.getByText(/^KataGo-Variante: E5/)).toBeVisible();
		await back();
		await expect
			.element(page.getByRole('button', { name: 'KataGo E5' }))
			.toHaveAttribute('aria-pressed', 'true');
		await page.getByRole('button', { name: 'Partie B8' }).click();
		await expect.element(page.getByText(/Variante ab Zug/)).not.toBeInTheDocument();
	});
});

describe('getReadableComment', () => {
	it('drops OGS chat lines without readable text', () => {
		expect(getReadableComment('Kravets: [object Object]')).toBe(null);
		expect(getReadableComment('Fan: schöner Zug\nKravets: [object Object]\n')).toBe(
			'Fan: schöner Zug'
		);
		expect(getReadableComment(undefined)).toBe(null);
	});
});

describe('SgfReplayView: sharing and opening at a move', () => {
	const URL_SGF = 'https://example.org/final.sgf';
	const LONG = '(;SZ[9]PB[Ann]PW[Bob];B[aa];W[bb];B[cc];W[dd])';
	const shareLink = (sgf: string, move?: number) =>
		'https://ajiai-labs.github.io/GoTV/nachspielen?sgf=' +
		encodeURIComponent(sgf) +
		(move ? '&zug=' + String(move) : '');

	beforeEach(() => window.localStorage.clear());
	afterEach(() => {
		vi.restoreAllMocks();
		window.localStorage.clear();
	});

	it('copies a link to the public web version at the current move', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(LONG));
		const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
		await render(SgfReplayView, { initialUrl: URL_SGF });
		await expect.element(page.getByText(/Zug 0 · Gefangene/)).toBeVisible();
		await next();
		await next();
		await openMore();
		await page.getByRole('button', { name: 'Link kopieren' }).click();
		expect(write).toHaveBeenCalledWith(shareLink(URL_SGF, 2));
		await expect.element(page.getByRole('status').getByText('Link kopiert')).toBeVisible();
	});

	it('makes bundled files absolute with the public address', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(LONG));
		const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
		await render(SgfReplayView, { initialUrl: '/tv/em-finale-2026.sgf' });
		await expect.element(page.getByText(/Zug 0 · Gefangene/)).toBeVisible();
		await openMore();
		await page.getByRole('button', { name: 'Link kopieren' }).click();
		const link = write.mock.calls[0][0];
		expect(link).toBe(shareLink('https://ajiai-labs.github.io/GoTV/tv/em-finale-2026.sgf'));
		expect(link).not.toContain(window.location.host);
	});

	it('shows the link selected in a field when the clipboard refuses', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(LONG));
		vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
		await render(SgfReplayView, { initialUrl: URL_SGF });
		await expect.element(page.getByText(/Zug 0 · Gefangene/)).toBeVisible();
		await next();
		await openMore();
		await page.getByRole('button', { name: 'Link kopieren' }).click();
		const field = page.getByRole('textbox', { name: 'Link zu dieser Partie bei Zug 1' });
		await expect.element(field).toHaveValue(shareLink(URL_SGF, 1));
		await expect.element(field).toHaveAttribute('readonly');
		await expect.element(field).toHaveFocus();
		await expect.element(page.getByText(/Der Link ist markiert/)).toBeVisible();
	});

	it('cannot share an own KGS game from the local server - nobody else could open it (12.12.2026)', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(LONG));
		await render(SgfReplayView, { initialUrl: '/kgs-sgf/games/2026/12/9/a-b.sgf', noChat: true });
		await expect.element(page.getByText(/Zug 0 · Gefangene/)).toBeVisible();
		// Not in the way until asked for.
		expect(document.body.textContent).not.toContain('Teilen geht nicht');
		await openMore();
		await expect.element(page.getByRole('button', { name: 'Link kopieren' })).toBeDisabled();
		await expect
			.element(page.getByText(/KGS-Partien haben keine öffentliche Adresse/))
			.toBeVisible();
		// "Mehr" stays open for the next game.
		expect(window.localStorage.getItem('gotv.foldReplayMore')).toBe('1');
	});

	it('cannot share pasted SGF or a KGS game, and says why', async () => {
		const pasted = await render(SgfReplayView, {});
		await page.getByLabelText('SGF einfügen:').fill(LONG);
		await page.getByRole('button', { name: 'Laden', exact: true }).click();
		await openMore();
		await expect.element(page.getByRole('button', { name: 'Link kopieren' })).toBeDisabled();
		await expect.element(page.getByText(/nicht bei Dateien oder eingefügtem SGF/)).toBeVisible();
		await pasted.unmount();

		await render(SgfReplayView, { initialTree: parseSgf(LONG), replayKey: 'kgs-5' });
		await openMore();
		await expect.element(page.getByRole('button', { name: 'Link kopieren' })).toBeDisabled();
		await expect
			.element(page.getByText(/KGS-Partien haben keine öffentliche Adresse/))
			.toBeVisible();
	});

	it('opens a shared link at its move, before "Weiter bei Zug N"', async () => {
		window.localStorage.setItem(
			'gotv.replays',
			JSON.stringify({
				['url:' + URL_SGF]: {
					move: 1,
					title: 'Ann – Bob',
					url: URL_SGF,
					updatedAt: 1,
					bookmarks: []
				}
			})
		);
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(LONG));
		await render(SgfReplayView, { initialUrl: URL_SGF, initialMove: 3 });
		await expect.element(page.getByText(/Zug 3 · Gefangene/)).toBeVisible();
		expect(document.body.textContent).not.toContain('Weiter bei Zug');
	});

	it('ignores a move beyond the game and resumes as usual', async () => {
		window.localStorage.setItem(
			'gotv.replays',
			JSON.stringify({
				['url:' + URL_SGF]: {
					move: 1,
					title: 'Ann – Bob',
					url: URL_SGF,
					updatedAt: 1,
					bookmarks: []
				}
			})
		);
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(LONG));
		await render(SgfReplayView, { initialUrl: URL_SGF, initialMove: 99 });
		await expect.element(page.getByText(/Weiter bei Zug 1/)).toBeVisible();
		await expect.element(page.getByText(/Zug 1 · Gefangene/)).toBeVisible();
	});

	it('switches KataGo on for the opened game without changing the stored default', async () => {
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockReturnValue(new Promise(() => {}));
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		await render(SgfReplayView, {
			initialTree: parseSgf(LONG),
			replayKey: 'kgs-8',
			kataGo: true
		});
		await expect.element(page.getByRole('checkbox', { name: 'KataGo-Analyse' })).toBeChecked();
		expect(window.localStorage.getItem('gotv.katago')).toBeNull();
	});
});

// Own moves (01.01.2027): a stone you place is rated and framed among
// KataGo's suggestions.
describe('SgfReplayView: an own move among the suggestions', () => {
	beforeEach(() => {
		window.localStorage.clear();
		window.localStorage.setItem('gotv.foldKataGoOptions', '1');
	});
	afterEach(() => {
		vi.restoreAllMocks();
		window.localStorage.clear();
	});
	const SUGGESTIONS = [candidate(4, 4, 3, 0.6), candidate(2, 2, 1, 0.55)];
	const rating = (point: { x: number; y: number }, scoreLead = 2) => ({
		...candidate(point.x, point.y, scoreLead, 0.5),
		visits: 100
	});
	function mockKataGo(
		evaluate: (point: { x: number; y: number }, visits?: number) => Promise<KataGoMove> = (point) =>
			Promise.resolve(rating(point))
	) {
		window.localStorage.setItem('gotv.katago', '1');
		const engine = getKataGoEngine();
		const analyze = vi.spyOn(engine, 'analyze').mockResolvedValue(analysisOf(SUGGESTIONS));
		const rate = vi
			.spyOn(engine, 'evaluateMove')
			.mockImplementation((_t, _n, point, visits) => evaluate(point, visits));
		vi.spyOn(engine, 'cancel').mockImplementation(() => {});
		return { analyze, rate };
	}
	const setOf = (rate: ReturnType<typeof mockKataGo>['rate']) =>
		rate.mock.calls.filter((call) => call[4] === 'own-move');
	const show = (props: Record<string, unknown> = {}) =>
		render(SgfReplayView, { initialTree: parseSgf('(;SZ[9]PB[a]PW[b])'), ...props });
	const ready = () => expect.element(page.getByText(/^E5/).first()).toBeVisible();

	it('is rated at the position before it and named above the answers', async () => {
		const { rate } = mockKataGo();
		const { container } = await show();
		await ready();
		await expect.element(page.getByText('Setz einen Stein aufs Brett')).toBeVisible();
		clickPoint(container, 6, 6);
		await expect
			.poll(() => headText(container))
			.toBe('Eigener Zug G3 · Platz 2 · Schwarz 50 % · 1,0 Punkte hinter E5');
		const [tree, nodeId, point] = setOf(rate)[0];
		expect(nodeId).toBe(tree.rootNode);
		expect(point).toEqual({ x: 6, y: 6 });
		expect(setOf(rate)).toHaveLength(1);
		// One framed place only.
		expect(container.querySelectorAll('.moves li.own, .moves li.own-hint')).toHaveLength(0);
		await back();
		await expect.poll(() => ownRowText(container)).toMatch(/G3.*Platz 2/s);
		expect(headText(container)).toBe('');
	});

	it("frames KataGo's row without rating it again", async () => {
		const { rate } = mockKataGo();
		const { container } = await show();
		await ready();
		clickPoint(container, 2, 2);
		await expect.poll(() => headText(container)).toMatch(/C7 · Platz 2/);
		expect(setOf(rate)).toHaveLength(0);
		await back();
		await expect.poll(() => ownRowText(container)).toMatch(/C7/);
	});

	it('asks again after KataGo canceled the rating', async () => {
		let calls = 0;
		const { rate } = mockKataGo((point) =>
			++calls === 1 ? Promise.reject(new Error('canceled')) : Promise.resolve(rating(point))
		);
		const { container } = await show();
		await ready();
		clickPoint(container, 6, 6);
		await expect.poll(() => setOf(rate).length).toBe(1);
		await expect.poll(() => headText(container)).toMatch(/wird bewertet/);
		await back();
		await expect.poll(() => ownRowText(container)).toMatch(/G3.*Platz 2/s);
		expect(setOf(rate)).toHaveLength(2);
	});

	it('has no place when placed before KataGo answered, until going back', async () => {
		const { analyze, rate } = mockKataGo();
		let answer: (value: KataGoAnalysis) => void = () => {};
		analyze.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
		const { container } = await show();
		await expect.poll(() => analyze.mock.calls.length).toBe(1);
		clickPoint(container, 6, 6);
		answer(analysisOf(SUGGESTIONS));
		await expect.poll(() => headText(container)).toBe('Eigener Zug G3 · Schwarz 50 %');
		expect(setOf(rate)).toHaveLength(1);
		await back();
		await expect.poll(() => ownRowText(container)).toMatch(/G3.*Platz 2/s);
	});

	it('goes above number 1 once a four times deeper search agrees', async () => {
		const { rate } = mockKataGo((point) => Promise.resolve(rating(point, point.x === 6 ? 7 : 3)));
		const { container } = await show();
		await ready();
		clickPoint(container, 6, 6);
		await expect
			.poll(() => headText(container))
			.toBe('Eigener Zug G3 · Platz 1 · Schwarz 50 % · besser als KataGos E5');
		expect(setOf(rate).map((call) => call[3])).toEqual([100, 400, 400]);
	});

	it('goes with its variation', async () => {
		mockKataGo();
		const { container } = await show();
		await ready();
		clickPoint(container, 6, 6);
		await expect.poll(() => headText(container)).toMatch(/Platz 2/);
		await page.getByRole('button', { name: 'Variante löschen' }).click();
		await ready();
		await expect.element(page.getByText('Setz einen Stein aufs Brett')).toBeVisible();
		expect(ownRowText(container)).toBe('');
	});

	it('is not rated while your own game runs, and not with KataGo blocked', async () => {
		const { rate } = mockKataGo();
		const running = await show({ ownGameRunning: true });
		clickPoint(running.container, 6, 6);
		await expect.element(page.getByText(/Variante ab Zug 0/)).toBeVisible();
		expect(setOf(rate)).toHaveLength(0);
		expect(headText(running.container)).toBe('');
		await running.unmount();
		const blocked = await show({ kataGoBlocked: true });
		clickPoint(blocked.container, 6, 6);
		await expect.element(page.getByText(/Variante ab Zug 0/)).toBeVisible();
		expect(setOf(rate)).toHaveLength(0);
	});

	it('holds "Weiterrechnen" until the own move is rated', async () => {
		window.localStorage.setItem('gotv.katagoContinue', '1');
		kataGoContinue.set(true);
		let finish: () => void = () => {};
		const { analyze } = mockKataGo(
			(point) => new Promise((resolve) => (finish = () => resolve(rating(point))))
		);
		analyze.mockImplementation(
			(_t, _n, visits) =>
				new Promise((resolve) =>
					setTimeout(() => resolve({ ...analysisOf(SUGGESTIONS), visits: visits! }), 100)
				)
		);
		const { container } = await show();
		await ready();
		clickPoint(container, 6, 6);
		await expect.poll(() => headText(container)).toMatch(/wird bewertet/);
		await new Promise((resolve) => setTimeout(resolve, 900));
		const held = analyze.mock.calls.length;
		await new Promise((resolve) => setTimeout(resolve, 400));
		expect(analyze.mock.calls.length).toBe(held);
		finish();
		await expect.poll(() => analyze.mock.calls.length).toBeGreaterThan(held);
		kataGoContinue.set(false);
	});

	it('is not rated as the answer of a mistake exercise', async () => {
		const { rate } = mockKataGo();
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'evaluateGame').mockResolvedValue([
			{ nodeId: 0, move: 0, winRate: 0.5, scoreLead: 0.5 },
			{ nodeId: 1, move: 1, winRate: 0.55, scoreLead: 1 },
			{ nodeId: 2, move: 2, winRate: 0.8, scoreLead: 6 }
		]);
		vi.spyOn(engine, 'verifyMistakes').mockImplementation((_t, candidates) =>
			Promise.resolve(candidates.map((candidate) => ({ ...candidate, pointsLost: 4.2 })))
		);
		const { container } = await render(SgfReplayView, {
			initialTree: parseSgf('(;SZ[9]PB[a]PW[b];B[aa];W[bb])')
		});
		await page.getByRole('button', { name: 'Ganze Partie auswerten' }).click();
		await page.getByRole('button', { name: 'Fehler als Aufgaben üben (1)' }).click();
		await expect.element(page.getByRole('button', { name: 'Üben beenden' })).toBeVisible();
		clickPoint(container, 6, 6);
		await expect.element(page.getByText(/Variante ab Zug 1/)).toBeVisible();
		await new Promise((resolve) => setTimeout(resolve, 500));
		expect(setOf(rate)).toHaveLength(0);
	});
});
