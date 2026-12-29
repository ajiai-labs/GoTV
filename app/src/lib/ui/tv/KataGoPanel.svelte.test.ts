import { page } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { parseSgf } from '#lib/model/sgf.ts';
import { getMainLine } from '#lib/model/ReplayVariation.ts';
import { getKataGoEngine } from '#lib/model/KataGoEngine.ts';
import type { GameMistake, KataGoAnalysis, PositionEval } from '#lib/model/KataGoEngine.ts';
import KataGoPanel from './KataGoPanel.svelte';
import { kataGoBoardValues, kataGoContinue, kataGoSwing } from './kataGoBoardValues.svelte.ts';
import { chooseKataGoNet, resetKataGoNetForTests, removeKataGoNet } from './kataGoNet.svelte.ts';
import { loadSavedNet } from '#lib/model/kataGoNet.ts';
import { kataGoCache } from '#lib/model/kataGoCache.ts';

const ANALYSIS: KataGoAnalysis = {
	winRate: 0.7,
	scoreLead: -2.5,
	visits: 100,
	toPlay: 'white',
	backend: 'wasm',
	moves: [
		{
			x: 4,
			y: 4,
			winRate: 0.68,
			scoreLead: -2.4,
			visits: 70,
			pointsLost: 0,
			order: 0,
			pv: ['E5', 'F4', 'pass']
		},
		{
			x: 6,
			y: 6,
			winRate: 0.75,
			scoreLead: -1.2,
			visits: 20,
			pointsLost: 1.2,
			order: 1,
			pv: ['G3']
		}
	]
};

// The real worker never runs in tests: the shared engine is stubbed.
function stubEngine() {
	const engine = getKataGoEngine();
	return {
		analyze: vi.spyOn(engine, 'analyze').mockResolvedValue(ANALYSIS),
		evaluateGame: vi
			.spyOn(engine, 'evaluateGame')
			.mockImplementation((_tree, onProgress: (done: number, total: number) => unknown) => {
				onProgress(3, 3);
				const evals: Array<PositionEval> = [
					{ nodeId: 0, move: 0, winRate: 0.5, scoreLead: 0.5 },
					{ nodeId: 1, move: 1, winRate: 0.55, scoreLead: 1 },
					{ nodeId: 2, move: 2, winRate: 0.8, scoreLead: 6 }
				];
				return Promise.resolve(evals);
			}),
		verifyMistakes: vi
			.spyOn(engine, 'verifyMistakes')
			.mockImplementation(
				(
					_tree,
					candidates: Array<GameMistake>,
					onProgress: (done: number, total: number) => unknown
				) => {
					onProgress(candidates.length, candidates.length);
					// The search confirms a smaller loss than the network alone.
					return Promise.resolve(
						candidates.map((candidate) => ({ ...candidate, pointsLost: 4.2 }))
					);
				}
			),
		cancel: vi.spyOn(engine, 'cancel').mockImplementation(() => {}),
		setModelUrl: vi.spyOn(engine, 'setModelUrl').mockImplementation(() => {})
	};
}

describe('KataGoPanel', () => {
	let engine: ReturnType<typeof stubEngine>;

	beforeEach(() => {
		window.localStorage.clear();
		// The settings are folded by default (06.12.2026); the tests use them.
		window.localStorage.setItem('gotv.foldKataGoOptions', '1');
		kataGoContinue.set(false);
		engine = stubEngine();
	});

	afterEach(() => {
		vi.restoreAllMocks();
		window.localStorage.clear();
	});

	it('stops at once when it gets blocked while open (Codex, 06.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const nodeId = getMainLine(tree)[1];
		const onMoves = vi.fn();
		const screen = await render(KataGoPanel, { tree, nodeId, onMoves });
		await expect.element(page.getByText(/Gewinnchance Weiß 30 %/)).toBeVisible();
		const cancel = vi.spyOn(engine, 'cancel');
		await screen.rerender({ blocked: true });
		await expect.element(page.getByText(/KataGo gibt es erst nach Partieende/)).toBeVisible();
		expect(onMoves).toHaveBeenLastCalledWith(nodeId, null);
		expect(cancel).toHaveBeenCalled();
		expect(page.getByText(/Gewinnchance Weiß 30 %/).query()).toBeNull();
	});

	it("stays off until switched on, then rates the game's move", async () => {
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const nodeId = getMainLine(tree)[1];
		const onMoves = vi.fn();
		const onLayLine = vi.fn();
		await render(KataGoPanel, { tree, nodeId, onMoves, onLayLine });
		await expect.element(page.getByText(/rechnet im Browser/)).toBeVisible();
		expect(engine.analyze).not.toHaveBeenCalled();

		await page.getByRole('checkbox', { name: 'KataGo-Analyse' }).click();
		// White is to move: the values are white's (05.12.2026).
		await expect.element(page.getByText(/Gewinnchance Weiß 30 %/)).toBeVisible();
		expect(engine.analyze).toHaveBeenCalledWith(tree, nodeId, 100, false, {
			region: null,
			reuse: false
		});
		await expect.element(page.getByText(/Weiß führt mit 2,5 Punkten/)).toBeVisible();
		// The game played G3 (6,6): KataGo's second choice, 1.2 points worse.
		await expect
			.element(page.getByText('Die Partie spielte G3: laut KataGo 1,2 Punkte schlechter als E5.'))
			.toBeVisible();
		expect(onMoves).toHaveBeenLastCalledWith(nodeId, ANALYSIS.moves, ANALYSIS);
		expect(window.localStorage.getItem('gotv.katago')).toBe('1');

		// KataGo's expected line becomes a variation.
		await expect.element(page.getByText(/erwartet E5 F4 pass/)).toBeVisible();
		await page
			.getByRole('button', { name: /^Variante 1 / })
			.first()
			.click();
		expect(onLayLine).toHaveBeenCalledWith(
			[
				{ x: 4, y: 4 },
				{ x: 5, y: 5 }
			],
			'KataGo-Variante: E5 · Schwarz 68 % · Weiß führt mit 2,4 Punkten'
		);

		// Switched off: the labels go, nothing is computed any more.
		await page.getByRole('checkbox', { name: 'KataGo-Analyse' }).click();
		expect(onMoves).toHaveBeenLastCalledWith(nodeId, null);
		expect(window.localStorage.getItem('gotv.katago')).toBe('0');
	});

	it('colours the numbers like the circles on the board (05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		kataGoBoardValues.set(true);
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const { container } = await render(KataGoPanel, {
			tree,
			nodeId: tree.rootNode,
			onMoves: vi.fn()
		});
		await expect.element(page.getByText(/Gewinnchance Schwarz 70 %/)).toBeVisible();
		const badges = () => [...container.querySelectorAll('.moves .badge')];
		expect(badges()[0].classList.contains('tone-best')).toBe(true);
		expect(badges().every((badge) => /tone-(best|good|fair|poor)/.test(badge.className))).toBe(
			true
		);
		// Values off: one colour, as the numbers on the board.
		kataGoBoardValues.set(false);
		await expect.poll(() => badges().some((badge) => badge.classList.contains('tone'))).toBe(false);
		kataGoBoardValues.set(true);
	});

	it('offers the strong net only where the graphics card computes (12.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		window.localStorage.removeItem('gotv.netTipClosed');
		resetKataGoNetForTests();
		await removeKataGoNet('own');
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const tip = page.getByRole('complementary', { name: /starken Modell/ });

		const slow = await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
		await expect.element(page.getByText(/100 Visits = Rechentiefe, Prozessor/)).toBeVisible();
		expect(tip.query()).toBeNull();
		await slow.unmount();

		kataGoCache.clear();
		engine.analyze.mockResolvedValue({ ...ANALYSIS, backend: 'webgpu' });
		await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
		await expect.element(page.getByText(/100 Visits = Rechentiefe, Grafikkarte/)).toBeVisible();
		// The web version: the file by hand (StrongNetGet).
		await expect
			.element(tip.getByRole('link', { name: '1. Herunterladen (98 MB)' }))
			.toHaveAttribute(
				'href',
				expect.stringMatching(/^https:\/\/media\.katagotraining\.org\/.*b18/)
			);
		await tip.getByRole('button', { name: 'Nicht mehr zeigen' }).click();
		expect(tip.query()).toBeNull();
		expect(window.localStorage.getItem('gotv.netTipClosed')).toBe('1');
	});

	it('keeps a chosen net for the next start, until the small one is chosen (05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		resetKataGoNetForTests();
		await removeKataGoNet('own');
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const first = await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
		const file = new File([new Uint8Array([1, 2, 3])], 'b18.bin.gz');
		const input = first.container.querySelector<HTMLInputElement>(
			'.row:last-of-type input[type="file"]'
		)!;
		const files = new DataTransfer();
		files.items.add(file);
		input.files = files.files;
		input.dispatchEvent(new Event('change', { bubbles: true }));
		const status = page.getByText(/^Aktiv: /);
		await expect
			.element(status)
			.toHaveTextContent('Aktiv: b18.bin.gz · Prozessor · auf diesem Gerät gespeichert');
		await first.unmount();

		// A new page: the net is there again, and the analysis uses it.
		resetKataGoNetForTests();
		engine.setModelUrl.mockClear();
		await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
		await expect
			.element(status)
			.toHaveTextContent('Aktiv: b18.bin.gz · Prozessor · auf diesem Gerät gespeichert');
		expect(engine.setModelUrl.mock.calls[0]?.[0]).toMatch(/^blob:/);

		// The small one: the file stays and is one click away (13.12.2026).
		await page.getByRole('radio', { name: /^Standard \(b6\)/ }).click();
		await expect.element(status).toHaveTextContent('Aktiv: Standard (b6) · Prozessor');
		expect((await loadSavedNet())?.name).toBe('b18.bin.gz');
		await page.getByRole('radio', { name: /^Eigene Datei b18\.bin\.gz/ }).click();
		await expect
			.element(status)
			.toHaveTextContent('Aktiv: b18.bin.gz · Prozessor · auf diesem Gerät gespeichert');
		await page.getByRole('button', { name: 'Eigene Datei vom Gerät löschen' }).click();
		await expect.element(status).toHaveTextContent('Aktiv: Standard (b6) · Prozessor');
		await expect.element(page.getByRole('radio', { name: /^Eigene Datei/ })).toBeDisabled();
		expect(await loadSavedNet()).toBeNull();
	});

	it('keeps searching the same position with more and more visits (05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		window.localStorage.setItem('gotv.katagoContinue', '1');
		kataGoContinue.set(true);
		engine.analyze.mockImplementation((_tree, _node, visits) =>
			Promise.resolve({ ...ANALYSIS, visits: visits ?? 100 })
		);
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
		await expect.element(page.getByText(/12800 Visits/)).toBeVisible();
		const steps = engine.analyze.mock.calls.map((call) => call[2]);
		expect(steps).toEqual([100, 200, 400, 800, 1600, 3200, 6400, 12800]);
		// The worker keeps its tree between the steps.
		expect(engine.analyze.mock.calls.every((call) => call[4]?.reuse === true)).toBe(true);
		// Back at the same position: every step comes from the kept answers,
		// the worker is not asked again (05.12.2026).
		engine.analyze.mockClear();
		await page.getByRole('checkbox', { name: 'Weiterrechnen' }).click();
		await page.getByRole('checkbox', { name: 'Weiterrechnen' }).click();
		await expect.element(page.getByText(/12800 Visits/)).toBeVisible();
		expect(engine.analyze).not.toHaveBeenCalled();

		// A step that ran out of time asks for the same visits again.
		kataGoCache.clear();
		engine.analyze.mockClear();
		let reached = 0;
		engine.analyze.mockImplementation((_tree, _node, visits) => {
			reached = Math.min(visits ?? 100, reached + 3000);
			return Promise.resolve({ ...ANALYSIS, visits: reached });
		});
		await page.getByRole('checkbox', { name: 'Weiterrechnen' }).click();
		await page.getByRole('checkbox', { name: 'Weiterrechnen' }).click();
		await expect
			.poll(() => engine.analyze.mock.calls.map((call) => call[2]))
			.toEqual([100, 200, 400, 800, 1600, 3200, 6400, 6400, 12800, 12800, 12800]);
		await expect.element(page.getByRole('combobox', { name: /^Visits/ })).toBeDisabled();
		kataGoContinue.set(false);
	});

	it('explains what Visits are (user, 07.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
		await expect.element(page.getByText(/100 Visits = Rechentiefe/)).toBeVisible();
		await expect
			.element(page.getByText(/\(Rechentiefe: so viele Stellungen rechnet KataGo durch/))
			.toBeInTheDocument();
		await expect
			.element(page.getByTitle(/So oft hat KataGo diesen Zug durchgerechnet/).first())
			.toBeInTheDocument();
	});

	it('pauses Weiterrechnen while GoTV is hidden and goes on when seen again (07.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		kataGoContinue.set(true);
		let hidden = true;
		const visibility = vi
			.spyOn(document, 'visibilityState', 'get')
			.mockImplementation(() => (hidden ? 'hidden' : 'visible'));
		engine.analyze.mockImplementation((_tree, _node, visits) =>
			Promise.resolve({ ...ANALYSIS, visits: visits ?? 100 })
		);
		try {
			const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
			await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
			await expect
				.element(page.getByText(/pausiert, solange GoTV im Hintergrund ist/))
				.toBeVisible();
			expect(engine.analyze.mock.calls.map((call) => call[2])).toEqual([100]);
			hidden = false;
			document.dispatchEvent(new Event('visibilitychange'));
			await expect.element(page.getByText(/12800 Visits/)).toBeVisible();
			expect(engine.analyze.mock.calls.map((call) => call[2])).toEqual([
				100, 200, 400, 800, 1600, 3200, 6400, 12800
			]);
		} finally {
			visibility.mockRestore();
			kataGoContinue.set(false);
		}
	});

	it('waits with Weiterrechnen while your own game runs and lets KataGo go (14.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		kataGoContinue.set(true);
		const close = vi.fn();
		const open = vi.spyOn(getKataGoEngine(), 'open').mockReturnValue(close);
		// The second step computes until it is canceled.
		engine.analyze.mockImplementation((_tree, _node, visits) =>
			visits === 200
				? new Promise(() => {})
				: Promise.resolve({ ...ANALYSIS, visits: visits ?? 100 })
		);
		try {
			const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
			const view = await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
			await expect.element(page.getByText(/rechnet weiter/)).toBeVisible();
			expect(open).toHaveBeenCalledOnce();
			engine.cancel.mockClear();

			await view.rerender({ ownGame: true });
			await expect.element(page.getByText(/pausiert, solange deine Partie läuft/)).toBeVisible();
			expect(engine.cancel).toHaveBeenCalled();
			expect(close).toHaveBeenCalledOnce();

			engine.analyze.mockImplementation((_tree, _node, visits) =>
				Promise.resolve({ ...ANALYSIS, visits: visits ?? 100 })
			);
			await view.rerender({ ownGame: false });
			await expect.element(page.getByText(/12800 Visits/)).toBeVisible();
			expect(open).toHaveBeenCalledTimes(2);
		} finally {
			kataGoContinue.set(false);
		}
	});

	it('says that it rests during your own game, and analyses afterwards (Sol, 29.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		engine.analyze.mockRejectedValue(
			new Error('Während deiner eigenen Partie rechnet KataGo nicht.')
		);
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const props = { tree, nodeId: tree.rootNode, onMoves: vi.fn() };
		const view = await render(KataGoPanel, { ...props, ownGame: true });
		await expect.element(page.getByText(/Während deiner eigenen Partie/)).toBeVisible();
		engine.analyze.mockResolvedValue(ANALYSIS);
		await view.rerender({ ownGame: false });
		await expect.element(page.getByText(/Während deiner eigenen Partie/)).not.toBeInTheDocument();
		await expect.element(page.getByText(/100 Visits/).first()).toBeVisible();
	});

	it('keeps the deeper analysis when Weiterrechnen starts over after your game (Codex, 14.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		kataGoContinue.set(true);
		engine.analyze.mockImplementation((_tree, _node, visits) =>
			visits === 1600
				? new Promise(() => {})
				: Promise.resolve({ ...ANALYSIS, visits: visits ?? 100 })
		);
		try {
			const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
			const view = await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
			await expect.element(page.getByText(/800 Visits/)).toBeVisible();
			await view.rerender({ ownGame: true });
			await expect.element(page.getByText(/pausiert, solange deine Partie läuft/)).toBeVisible();
			// The worker was ended meanwhile: its new tree only gets to 600 at first.
			let again: (visits: number) => void = () => {};
			const asked: Array<number | undefined> = [];
			engine.analyze.mockImplementation((_tree, _node, visits) => {
				asked.push(visits);
				if (asked.length === 1) return Promise.resolve({ ...ANALYSIS, visits: 600 });
				return new Promise((resolve) => {
					again = (reached) => resolve({ ...ANALYSIS, visits: reached });
				});
			});
			await view.rerender({ ownGame: false });
			await expect.poll(() => asked).toEqual([1600, 1600]);
			await expect.element(page.getByText(/800 Visits/)).toBeVisible();
			again(1600);
			await expect.element(page.getByText(/1600 Visits/)).toBeVisible();
		} finally {
			kataGoContinue.set(false);
		}
	});

	it('shows no old list while a new region is searched (Codex, 07.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const view = await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
		await expect.element(page.getByText(/^E5/).first()).toBeVisible();
		engine.analyze.mockImplementation(() => new Promise(() => {}));
		await view.rerender({
			tree,
			nodeId: tree.rootNode,
			onMoves: vi.fn(),
			region: { xMin: 5, xMax: 8, yMin: 5, yMax: 8 }
		});
		await expect.element(page.getByText('Bereich wird analysiert …')).toBeVisible();
		await expect.element(page.getByText(/^E5/)).not.toBeInTheDocument();
	});

	it('lets the area comparison go first while Weiterrechnen is on (user video, 07.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		kataGoContinue.set(true);
		kataGoSwing.set(true);
		let finishSwing = () => {};
		const swingDone = new Promise<void>((resolve) => (finishSwing = resolve));
		engine.analyze.mockImplementation(async (_tree, _node, visits, _background, options) => {
			if (options?.group?.startsWith('swing')) {
				await swingDone;
				return { ...ANALYSIS, ownership: Array.from({ length: 81 }, () => 0) };
			}
			return { ...ANALYSIS, visits: visits ?? 100 };
		});
		try {
			const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
			await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
			await expect.element(page.getByText('KataGo vergleicht die Gebiete …')).toBeVisible();
			const steps = () =>
				engine.analyze.mock.calls
					.filter((call) => !call[4]?.group?.startsWith('swing'))
					.map((call) => call[2]);
			// Weiterrechnen waits for the comparison.
			await new Promise((resolve) => setTimeout(resolve, 300));
			expect(steps()).toEqual([100]);
			finishSwing();
			await expect.element(page.getByText(/12800 Visits/)).toBeVisible();
		} finally {
			kataGoContinue.set(false);
			kataGoSwing.set(false);
		}
	});

	it('goes on after a comparison although KataGo was ended meanwhile (Codex, 14.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		kataGoContinue.set(true);
		kataGoSwing.set(true);
		let finishSwing = () => {};
		const swingDone = new Promise<void>((resolve) => (finishSwing = resolve));
		const asked: Array<number | undefined> = [];
		engine.analyze.mockImplementation(async (_tree, _node, visits, _background, options) => {
			if (options?.group?.startsWith('swing')) {
				await swingDone;
				return { ...ANALYSIS, ownership: Array.from({ length: 81 }, () => 0) };
			}
			asked.push(visits);
			// The new worker starts over: less than before at first.
			if (asked.length === 2) return { ...ANALYSIS, visits: 60 };
			return { ...ANALYSIS, visits: visits ?? 100 };
		});
		try {
			const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
			await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
			await expect.element(page.getByText('KataGo vergleicht die Gebiete …')).toBeVisible();
			expect(asked).toEqual([100]);
			getKataGoEngine()._endWorker();
			finishSwing();
			await expect.element(page.getByText(/12800 Visits/)).toBeVisible();
			expect(asked.slice(0, 3)).toEqual([100, 200, 200]);
		} finally {
			kataGoContinue.set(false);
			kataGoSwing.set(false);
		}
	});

	it('ends Weiterrechnen when the visits stop growing, also between comparisons (Codex, 14.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		kataGoContinue.set(true);
		kataGoSwing.set(true);
		// Never past 800 visits, and the best move changes every time - each
		// change compares the areas again.
		const asked: Array<number | undefined> = [];
		engine.analyze.mockImplementation((_tree, _node, visits, _background, options) => {
			if (options?.group?.startsWith('swing')) {
				return Promise.resolve({ ...ANALYSIS, ownership: Array.from({ length: 81 }, () => 0) });
			}
			asked.push(visits);
			const [first, second] = ANALYSIS.moves;
			return Promise.resolve({
				...ANALYSIS,
				visits: Math.min(800, visits ?? 100),
				moves: asked.length % 2 ? [first, second] : [second, first]
			});
		});
		try {
			const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
			await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
			await expect.poll(() => asked.filter((visits) => visits === 1600).length).toBeGreaterThan(0);
			await new Promise((resolve) => setTimeout(resolve, 500));
			expect(asked.filter((visits) => visits === 1600).length).toBeLessThanOrEqual(2);
		} finally {
			kataGoContinue.set(false);
			kataGoSwing.set(false);
		}
	});

	it('lists a pass KataGo suggests and measures the others against it (05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		kataGoBoardValues.set(true);
		engine.analyze.mockResolvedValue({
			...ANALYSIS,
			toPlay: 'black',
			moves: [
				{
					x: -1,
					y: -1,
					pass: true,
					winRate: 0.7,
					scoreLead: 3,
					visits: 80,
					pointsLost: 0,
					order: 0,
					pv: ['pass']
				},
				{
					x: 4,
					y: 4,
					winRate: 0.6,
					scoreLead: 0.5,
					visits: 10,
					pointsLost: 2.5,
					order: 1,
					pv: ['E5']
				}
			]
		});
		const tree = parseSgf('(;GM[1]SZ[9])');
		const { container } = await render(KataGoPanel, {
			tree,
			nodeId: tree.rootNode,
			onMoves: vi.fn(),
			onLayLine: vi.fn()
		});
		await expect.element(page.getByText(/^Passen/).first()).toBeVisible();
		// E5 is 2.5 points behind the pass: yellow, not blue.
		const badges = [...container.querySelectorAll('.moves .badge')];
		expect(badges[0].classList.contains('tone-best')).toBe(true);
		expect(badges[1].classList.contains('tone-fair')).toBe(true);
		// No line to lay for a pass.
		const lay = (row: number) =>
			container.querySelectorAll('.moves li')[row].querySelector<HTMLButtonElement>('.row-lay')!;
		expect(lay(0).disabled).toBe(true);
		expect(lay(1).disabled).toBe(false);
	});

	it('shows a position it already analysed at once, without asking again (05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const line = getMainLine(tree);
		const screen = await render(KataGoPanel, { tree, nodeId: line[0], onMoves: vi.fn() });
		await expect.poll(() => engine.analyze.mock.calls.length).toBe(1);
		await screen.rerender({ tree, nodeId: line[1], onMoves: vi.fn() });
		await expect.poll(() => engine.analyze.mock.calls.length).toBe(2);
		const onMoves = vi.fn();
		await screen.rerender({ tree, nodeId: line[0], onMoves });
		// Back at the first position: its moves at once, the worker not asked.
		expect(onMoves).toHaveBeenLastCalledWith(line[0], ANALYSIS.moves, ANALYSIS);
		await new Promise((resolve) => setTimeout(resolve, 400));
		expect(engine.analyze).toHaveBeenCalledTimes(2);
	});

	it('shows nothing of its analysis while the viewer practises (05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const onMoves = vi.fn();
		const { container } = await render(KataGoPanel, {
			tree,
			nodeId: tree.rootNode,
			onMoves,
			concealed: true
		});
		await expect.element(page.getByText(/bleibt KataGo verdeckt/)).toBeVisible();
		// It still analyses, to compare a guess with its best moves ...
		await expect.poll(() => onMoves.mock.calls.length).toBeGreaterThan(0);
		// ... but lists nothing.
		expect(container.querySelectorAll('.moves li')).toHaveLength(0);
		expect(page.getByText(/Gewinnchance/).query()).toBeNull();
	});

	it('keeps a late region answer off the whole-board analysis (Codex, 05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const onMoves = vi.fn();
		const props = { tree, nodeId: tree.rootNode, onMoves };
		const screen = await render(KataGoPanel, props);
		await expect.element(page.getByText(/Gewinnchance Schwarz 70 %/)).toBeVisible();
		// A region is picked; its answer comes late.
		let answerRegion: (value: KataGoAnalysis) => void = () => {};
		engine.analyze.mockImplementationOnce(
			() => new Promise<KataGoAnalysis>((resolve) => (answerRegion = resolve))
		);
		const region = { xMin: 0, xMax: 3, yMin: 0, yMax: 3 };
		await screen.rerender({ ...props, region });
		await expect.poll(() => engine.analyze.mock.calls.length).toBe(2);
		// Lifted again: the whole-board answer comes back at once ...
		await screen.rerender({ ...props, region: null });
		await expect.element(page.getByText(/Gewinnchance Schwarz 70 %/)).toBeVisible();
		// ... and the late region answer does not cover it.
		answerRegion({ ...ANALYSIS, winRate: 0.2 });
		await new Promise((resolve) => setTimeout(resolve, 50));
		await expect.element(page.getByText(/Gewinnchance Schwarz 70 %/)).toBeVisible();
		expect(page.getByText(/Gewinnchance Schwarz 20 %/).query()).toBeNull();
	});

	it('does not start after being switched off again (Codex, 05.12.2026)', async () => {
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
		const toggle = page.getByRole('checkbox', { name: 'KataGo-Analyse' });
		await toggle.click();
		await toggle.click();
		// Whatever ran before (under load the clicks can be far apart):
		// after switching off nothing new starts.
		const before = engine.analyze.mock.calls.length;
		await new Promise((resolve) => setTimeout(resolve, 500));
		expect(engine.analyze.mock.calls.length).toBe(before);
	});

	it('drops the whole-game report of the old net after a net change (Codex, 05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		resetKataGoNetForTests();
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn(), onJump: vi.fn() });
		await page.getByRole('button', { name: 'Ganze Partie auswerten' }).click();
		await expect.element(page.getByText(/^Bestätigte Fehler/)).toBeVisible();
		await chooseKataGoNet(new File([new Uint8Array([1])], 'b18.bin.gz'));
		await expect
			.element(page.getByRole('button', { name: 'Ganze Partie auswerten' }))
			.toBeVisible();
		expect(page.getByText(/^Bestätigte Fehler/).query()).toBeNull();
		await removeKataGoNet('own');
		resetKataGoNetForTests();
	});

	it('sets clicks back to playing moves when switched off (Codex, 05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const onTool = vi.fn();
		await render(KataGoPanel, {
			tree,
			nodeId: tree.rootNode,
			onMoves: vi.fn(),
			onTool,
			tool: 'rate'
		});
		await page.getByRole('checkbox', { name: 'KataGo-Analyse' }).click();
		expect(onTool).toHaveBeenLastCalledWith('play');
	});

	it('asks again with the chosen visits', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		await render(KataGoPanel, { tree, nodeId: tree.rootNode, onMoves: vi.fn() });
		await expect.element(page.getByText(/Gewinnchance Schwarz 70 %/)).toBeVisible();
		await page.getByRole('combobox', { name: /^Visits/ }).selectOptions('400');
		await expect.poll(() => engine.analyze.mock.lastCall?.[2]).toBe(400);
	});

	it('keeps the whole-game evaluation for the next visit of the game (07.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const line = getMainLine(tree);
		const props = { tree, nodeId: line[0], onMoves: vi.fn(), onJump: vi.fn(), reviewKey: 'url:x' };
		const first = await render(KataGoPanel, props);
		await page.getByRole('button', { name: 'Ganze Partie auswerten' }).click();
		await expect
			.element(page.getByRole('slider', { name: 'Gewinnchance Schwarz über die ganze Partie' }))
			.toBeVisible();
		await first.unmount();
		engine.evaluateGame.mockClear();
		// Opened again (the game read anew): the report is there at once.
		const again = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		await render(KataGoPanel, { ...props, tree: again, nodeId: getMainLine(again)[0] });
		await expect
			.element(page.getByRole('slider', { name: 'Gewinnchance Schwarz über die ganze Partie' }))
			.toBeVisible();
		await expect
			.element(page.getByText(/Auswertung vom .* · Modell: Standard \(b6\)/))
			.toBeVisible();
		await expect
			.element(
				page.getByRole('button', { name: 'Zug 2 · Weiß G3: −25 % · −4,2 Punkte', exact: true })
			)
			.toBeVisible();
		expect(engine.evaluateGame).not.toHaveBeenCalled();
		await page.getByRole('button', { name: 'Neu auswerten' }).click();
		expect(engine.evaluateGame).toHaveBeenCalled();
	});

	it('evaluates the whole game: curve and biggest mistakes', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const line = getMainLine(tree);
		const onJump = vi.fn();
		const onMistakes = vi.fn();
		await render(KataGoPanel, { tree, nodeId: line[0], onMoves: vi.fn(), onJump, onMistakes });
		await page.getByRole('button', { name: 'Ganze Partie auswerten' }).click();
		await expect
			.element(page.getByRole('slider', { name: 'Gewinnchance Schwarz über die ganze Partie' }))
			.toBeVisible();
		expect(engine.evaluateGame).toHaveBeenCalled();
		expect(engine.verifyMistakes.mock.calls[0][1].map((c) => c.move)).toEqual([2]);
		// W G3 let black's lead go from 1 to 6: white lost there.
		const mistake = page.getByRole('button', {
			name: 'Zug 2 · Weiß G3: −25 % · −4,2 Punkte',
			exact: true
		});
		await expect.element(mistake).toBeVisible();
		await mistake.click();
		await vi.waitFor(() => expect(onJump).toHaveBeenCalledWith(1));
		// The confirmed mistake goes to the game tree (red ring, 05.12.2026).
		expect(onMistakes).toHaveBeenLastCalledWith([2]);
		// The texts name how many moves were really checked (05.12.2026).
		await expect
			.element(
				page.getByText(
					'Bestätigte Fehler (KataGo hat den auffälligsten Zug mit Suche nachgerechnet):'
				)
			)
			.toBeVisible();
		// Who played better (05.12.2026): the mistakes the search confirmed.
		await expect.element(page.getByText('Weiß: 1 Fehler, zusammen 4,2 Punkte')).toBeVisible();
		await expect.element(page.getByText('Schwarz: 0 Fehler, zusammen 0,0 Punkte')).toBeVisible();
		// From mistake to mistake: at move 0 the next one is shown before move 2.
		onJump.mockClear();
		await page.getByRole('button', { name: 'Nächster Fehler ›' }).click();
		expect(onJump).toHaveBeenCalledWith(1);
		await expect.element(page.getByRole('button', { name: '‹ Voriger Fehler' })).toBeDisabled();
		onJump.mockClear();
		window.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' }));
		expect(onJump).toHaveBeenCalledWith(1);
		// On the focused curve Page Up/Down keep moving ten moves, no mistake jump.
		onJump.mockClear();
		const curve = page.getByRole('slider', { name: 'Gewinnchance Schwarz über die ganze Partie' });
		curve.element().dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }));
		expect(onJump.mock.calls).toEqual([[line[2]]]);
	});

	it('reviews three learning moments: guess, compare both lines, keep (05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		const tree = parseSgf('(;GM[1]SZ[9];B[cc](;W[gg])(;W[ee]))');
		const onJump = vi.fn();
		const onCompare = vi.fn();
		const props = {
			tree,
			nodeId: 0,
			onMoves: vi.fn(),
			onJump,
			onCompare,
			reviewKey: 'url:/x.sgf',
			reviewUrl: '/x.sgf',
			reviewTitle: 'a – b'
		};
		const screen = await render(KataGoPanel, props);
		await page.getByRole('button', { name: 'Ganze Partie auswerten' }).click();
		// White's move 2 is the one confirmed mistake: one moment for white.
		await expect.element(page.getByRole('button', { name: 'Schwarz (0)' })).toBeDisabled();
		await page.getByRole('button', { name: 'Weiß (1)' }).click();
		await vi.waitFor(() => expect(onJump).toHaveBeenLastCalledWith(1));
		await expect.element(page.getByText('Lernmoment 1 von 1')).toBeVisible();
		// At the position before the mistake KataGo's analysis arrives.
		await screen.rerender({ ...props, nodeId: 1 });
		await page.getByRole('button', { name: 'Auflösen' }).click();

		await page.getByRole('button', { name: 'Partie zeigen' }).click();
		expect(onCompare).toHaveBeenLastCalledWith({ nodeId: 1, points: [{ x: 6, y: 6 }] });
		await expect.element(page.getByText('Partie: G3')).toBeVisible();
		await page.getByRole('button', { name: 'KataGo zeigen' }).click();
		expect(onCompare).toHaveBeenLastCalledWith({
			nodeId: 1,
			points: [
				{ x: 4, y: 4 },
				{ x: 5, y: 5 }
			]
		});

		await page.getByRole('button', { name: 'Zum Wiederholen merken' }).click();
		await expect
			.element(page.getByText('Nachbesprechung fertig: 1 Lernmoment, 1 gemerkt.'))
			.toBeVisible();
		expect(JSON.parse(window.localStorage.getItem('gotv.reviewMoments') || '[]')).toMatchObject([
			{
				game: 'url:/x.sgf',
				url: '/x.sgf',
				title: 'a – b',
				move: 1,
				color: 'white',
				pointsLost: 4.2
			}
		]);
		// After the review: the kept position stays listed for this game.
		await page.getByRole('button', { name: 'Nachbesprechung beenden' }).click();
		expect(onCompare).toHaveBeenLastCalledWith(null);
		await page.getByRole('button', { name: 'Zug 2 · Weiß · −4,2' }).click();
		expect(onJump).toHaveBeenLastCalledWith(1);
	});

	it('turns the mistakes into exercises: guess without help, then the verdict', async () => {
		window.localStorage.setItem('gotv.katago', '1');
		// The game played W G3 (gg); a variation W E5 (ee) is the guess.
		const tree = parseSgf('(;GM[1]SZ[9];B[cc](;W[gg])(;W[ee]))');
		const onJump = vi.fn();
		const onMoves = vi.fn();
		const screen = await render(KataGoPanel, { tree, nodeId: 0, onMoves, onJump });
		await page.getByRole('button', { name: 'Ganze Partie auswerten' }).click();
		await page.getByRole('button', { name: 'Fehler als Aufgaben üben (1)' }).click();
		expect(onJump).toHaveBeenLastCalledWith(1);
		await screen.rerender({ nodeId: 1 });
		await expect.element(page.getByText(/Weiß ist am Zug \(Zug 2\)/)).toBeVisible();
		// No suggestions on the board, no evaluation shown before the answer.
		await expect.poll(() => engine.analyze.mock.lastCall?.[1]).toBe(1);
		await expect.poll(() => onMoves.mock.lastCall).toEqual([1, null, null]);
		expect(document.querySelector('.moves')).toBeNull();
		await screen.rerender({ nodeId: 3 }); // W E5 placed
		await expect.element(page.getByText('Stark - so gut wie KataGos bester Zug!')).toBeVisible();
		await expect
			.element(page.getByText('Die Partie spielte G3, KataGo empfiehlt E5.'))
			.toBeVisible();
		await page.getByRole('button', { name: 'Üben beenden' }).click();
		await expect
			.element(page.getByRole('button', { name: /Fehler als Aufgaben üben/ }))
			.toBeVisible();
	});
});
