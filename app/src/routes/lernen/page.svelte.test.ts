import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';

const mocked = vi.hoisted(() => {
	const state: { url: URL; goto: ReturnType<typeof vi.fn> } = {
		url: new URL('http://localhost/lernen'),
		goto: vi.fn(() => Promise.resolve())
	};
	return state;
});
vi.mock('$app/navigation', () => ({ goto: mocked.goto }));
vi.mock('$app/state', () => ({
	page: {
		get url() {
			return mocked.url;
		}
	}
}));

vi.mock('#lib/model/game/ownGame.ts', { spy: true });

import * as ownGame from '#lib/model/game/ownGame.ts';
import { getKataGoEngine } from '#lib/model/KataGoEngine.ts';
import { solution } from '#lib/model/learn/judge.ts';
import { poolItem } from '#lib/model/learn/pool.ts';
import { NEW_TASKS, TASKS } from '#lib/model/learn/tasks.ts';
import { media } from '#lib/ui/media.svelte.ts';
import Page from './+page.svelte';

const open = (id: string | null) =>
	(mocked.url = new URL(`http://localhost/lernen${id ? `?a=${id}` : ''}`));
const click = (container: Element, x: number, y: number) =>
	container
		.querySelectorAll('rect.hit')
		[y * 7 + x].dispatchEvent(new MouseEvent('click', { bubbles: true }));
const stones = (container: Element, color: 'black' | 'white') =>
	container.querySelectorAll(`circle.stone.${color}`).length;
const button = (name: string) => page.getByRole('button', { name, exact: true });
const SHOWN = 'Jetzt du!';
type Stored = { done: Array<string>; results: Record<string, { solved: boolean }> };

describe('Go lernen', () => {
	beforeEach(() => {
		localStorage.clear();
		mocked.goto.mockClear();
	});
	afterEach(() => {
		vi.restoreAllMocks();
		vi.mocked(ownGame.hasOwnRunningGame).mockReset();
		media.coarse = false;
		localStorage.clear();
	});

	it('the overview: every chapter, open where one is', async () => {
		localStorage.setItem('gotv.learn', '{"done":["1-1","1-2"]}');
		open(null);
		const { container } = await render(Page);
		await expect.element(page.getByText(`2 von ${TASKS.length} geschafft`)).toBeVisible();
		await expect
			.element(page.getByRole('link', { name: 'Weiter lernen' }))
			.toHaveAttribute('href', '/lernen?a=1-3');
		await expect.element(page.getByRole('link', { name: /^Fang den weißen Stein/ })).toBeVisible();
		expect(container.querySelectorAll('details')).toHaveLength(6);
		expect(container.querySelectorAll('details[open]')).toHaveLength(1);
		await page.getByText(/Leben und Tod/).click();
		await expect.element(page.getByRole('link', { name: /^Rette deine Gruppe/ })).toBeVisible();
	});

	it('chapter 6 shows its tasks as cards with a little board, open or solved', async () => {
		localStorage.setItem('gotv.learn', '{"done":["6-1"]}');
		open(null);
		const { container } = await render(Page);
		const cards = container.querySelectorAll('.cards .card');
		expect(cards).toHaveLength(4);
		expect(cards[0].querySelector('svg')).not.toBeNull();
		expect(cards[0].textContent).toContain('Gelöst');
		expect(cards[1].textContent).toContain('Offen');
	});

	it('6-2: after the first board the same on a second one, then it counts', async () => {
		open('6-2');
		const { container } = await render(Page);
		click(container, 3, 0);
		await button('Weiter').click();
		await expect.element(page.getByText('Und hier, an einer anderen Seite?')).toBeVisible();
		expect(localStorage.getItem('gotv.learn')).toBeNull();
		click(container, 0, 3);
		await expect.element(button('Weiter')).toBeVisible();
		expect(localStorage.getItem('gotv.learn')).toBe('{"done":["6-2"]}');
	});

	it('6-3: the closed board is told closed, the open one is picked and closed', async () => {
		open('6-3');
		const { container } = await render(Page);
		await button('Brett 1').click();
		await expect.element(page.getByText(/^Hier ist schon alles zu/)).toBeVisible();
		await button('Brett 2').click();
		await expect.element(page.getByText(/^Genau, hier ist noch ein Loch/)).toBeVisible();
		container
			.querySelectorAll('rect.hit')
			[7 * 9 + 3].dispatchEvent(new MouseEvent('click', { bubbles: true }));
		await expect.element(button('Weiter')).toBeVisible();
	});

	it('6-1: "Zeig es mir" plays the move on a tap', async () => {
		open('6-1');
		const { container } = await render(Page);
		const white = stones(container, 'white');
		await button('Zeig es mir').click();
		await expect.poll(() => stones(container, 'white')).toBe(white - 2);
	});

	it('who solved the old course sees 28 of 37 and the new tasks marked new', async () => {
		localStorage.setItem(
			'gotv.learn',
			JSON.stringify({ done: TASKS.filter((t) => !NEW_TASKS.includes(t.id)).map((t) => t.id) })
		);
		open(null);
		const { container } = await render(Page);
		await expect.element(page.getByText('28 von 37 geschafft')).toBeVisible();
		expect(container.querySelectorAll('.new')).toHaveLength(9);
	});

	it('6-4: a wasted move is told and taken back, then the game is closed and counted', async () => {
		open('6-4');
		const { container } = await render(Page);
		const at = (x: number, y: number) =>
			container
				.querySelectorAll('rect.hit')
				[y * 9 + x].dispatchEvent(new MouseEvent('click', { bubbles: true }));
		at(1, 1);
		await expect.element(page.getByText(/^Das ist dein eigenes Gebiet/)).toBeVisible();
		await button('Zurücknehmen').click();
		at(4, 0);
		await expect
			.element(page.getByText(/^Weiß kommt an der anderen offenen Stelle herein/))
			.toBeVisible();
		at(3, 8);
		await button('Passen').click();
		await expect
			.element(page.getByText('Nimm die toten Steine vom Brett: Tipp sie an.'))
			.toBeVisible();
	});

	it('the overview offers "Alles gemischt" in three levels, easy first', async () => {
		open(null);
		await render(Page);
		await page.getByText(/Jetzt selbst/).click();
		await expect
			.element(page.getByRole('link', { name: 'Leicht' }))
			.toHaveAttribute('href', '/lernen?runde=easy');
		await expect.element(page.getByRole('link', { name: 'Schwer' })).toBeVisible();
	});

	// Solves the position shown, the way a learner would: the moves of the
	// solution, or the right answers of a counting task.
	async function solveShown(container: Element) {
		const id = container.querySelector('[data-pool]')!.getAttribute('data-pool');
		const item = poolItem(id)!;
		if (item.task.kind === 'move') {
			const size = item.task.rows.length;
			for (const p of solution(item.task))
				container
					.querySelectorAll('rect.hit')
					[p.y * size + p.x].dispatchEvent(new MouseEvent('click', { bubbles: true }));
		} else {
			for (const question of item.task.questions ?? []) {
				const option = question.options[question.right];
				await page
					.getByRole('button', {
						name:
							option.n === undefined
								? option.key === 'learn.white'
									? 'Weiß'
									: 'Schwarz'
								: `${option.n} Punkte`,
						exact: true
					})
					.click();
				await button('Weiter').click();
			}
			return id;
		}
		await button('Weiter').click();
		return id;
	}

	it('a round of five: the summary counts the solved, "Zeig es mir" makes one missed, the course stays', async () => {
		localStorage.setItem('gotv.learn', '{"done":["1-1"]}');
		mocked.url = new URL('http://localhost/lernen?runde=easy');
		const { container } = await render(Page);
		// the first board with moves: "Zeig es mir" first, then solved by hand
		let last = '';
		for (let i = 0; i < 5; i++) {
			const id = container.querySelector('[data-pool]')!.getAttribute('data-pool')!;
			if (!last && poolItem(id)!.task.kind === 'move') {
				last = id;
				await button('Zeig es mir').click();
				await expect.element(page.getByText(SHOWN)).toBeVisible();
			}
			await solveShown(container);
		}
		await expect.element(page.getByText('4 von 5 geschafft, 4 ohne Tipp')).toBeVisible();
		await expect.element(button('Nochmal ansehen')).toBeVisible();
		const stored = JSON.parse(localStorage.getItem('gotv.learn')!) as Stored;
		expect(stored.done).toEqual(['1-1']);
		expect(Object.keys(stored.results)).toHaveLength(5);
		expect(stored.results[last].solved).toBe(false);
		await button('Noch eine Runde').click();
		await expect
			.poll(() => container.querySelector('[data-pool]')?.getAttribute('data-pool'))
			.toBe(last);
	});

	it('a solved position is saved at once, an open one when the page goes away (Codex)', async () => {
		mocked.url = new URL('http://localhost/lernen?runde=easy');
		const { container } = await render(Page);
		let id = container.querySelector('[data-pool]')!.getAttribute('data-pool')!;
		while (poolItem(id)!.task.kind !== 'move') {
			await solveShown(container);
			id = container.querySelector('[data-pool]')!.getAttribute('data-pool')!;
		}
		const item = poolItem(id)!;
		if (item.task.kind !== 'move') throw new Error('move');
		const size = item.task.rows.length;
		for (const p of solution(item.task))
			container
				.querySelectorAll('rect.hit')
				[p.y * size + p.x].dispatchEvent(new MouseEvent('click', { bubbles: true }));
		await expect.element(button('Weiter')).toBeVisible();
		const stored = () => (JSON.parse(localStorage.getItem('gotv.learn')!) as Stored).results;
		expect(stored()[id].solved).toBe(true);
		await button('Weiter').click();
		const open = container.querySelector('[data-pool]')!.getAttribute('data-pool')!;
		window.dispatchEvent(new Event('pagehide'));
		expect(stored()[open].solved).toBe(false);
	});

	it('leaving a round in the middle counts the open position as missed', async () => {
		mocked.url = new URL('http://localhost/lernen?runde=hard');
		const { container, unmount } = await render(Page);
		const id = container.querySelector('[data-pool]')!.getAttribute('data-pool')!;
		await unmount();
		expect((JSON.parse(localStorage.getItem('gotv.learn')!) as Stored).results[id].solved).toBe(
			false
		);
	});

	it('back and on: the task before and after, across chapters, none before the first (Nutzer 19.12.2026)', async () => {
		const back = () => page.getByRole('link', { name: 'Vorige Aufgabe' });
		const on = () => page.getByRole('link', { name: 'Nächste Aufgabe' });
		const last = TASKS[TASKS.length - 1].id;
		for (const [id, before, after] of [
			['4-4', '4-3a', '4-5'],
			['2-1', '1-6', '2-2'],
			['1-1', null, '1-2'],
			[last, TASKS[TASKS.length - 2].id, null]
		] as const) {
			open(id);
			const { unmount } = await render(Page);
			if (before) await expect.element(back()).toHaveAttribute('href', `/lernen?a=${before}`);
			else await expect.element(back()).not.toBeInTheDocument();
			if (after) await expect.element(on()).toHaveAttribute('href', `/lernen?a=${after}`);
			else await expect.element(on()).not.toBeInTheDocument();
			await unmount();
		}
	});

	it('an unknown task shows the overview', async () => {
		open('9-9');
		await render(Page);
		await expect.element(page.getByRole('heading', { name: 'Go lernen' })).toBeVisible();
	});

	it('a miss: white answers, the reason, "Nochmal" - then solved and on', async () => {
		open('1-3');
		const { container } = await render(Page);
		await expect
			.element(page.getByRole('heading', { name: 'Fang den weißen Stein.' }))
			.toBeVisible();
		click(container, 0, 0);
		// While white's answer is on its way, another click does nothing.
		click(container, 4, 3);
		await expect
			.element(page.getByText(/^Weiß ist entkommen und hat jetzt 3 Freiheiten/))
			.toBeVisible();
		expect(stones(container, 'black')).toBe(4);
		expect(stones(container, 'white')).toBe(2);
		expect(localStorage.getItem('gotv.learn')).toBeNull();
		await button('Nochmal').click();
		expect(stones(container, 'black')).toBe(3);
		click(container, 4, 3);
		await expect.element(page.getByText(/^Gefangen! Der weiße Stein/)).toBeVisible();
		expect(stones(container, 'white')).toBe(0);
		expect(localStorage.getItem('gotv.learn')).toBe('{"done":["1-3"]}');
		await button('Weiter').click();
		expect(mocked.goto).toHaveBeenCalledWith('/lernen?a=1-4');
	});

	it('a taken point: told, the task stays', async () => {
		open('1-3');
		const { container } = await render(Page);
		click(container, 3, 3);
		await expect.element(page.getByText(/Da liegt schon ein Stein/)).toBeVisible();
		expect(stones(container, 'black')).toBe(3);
		click(container, 4, 3);
		await expect.element(button('Weiter')).toBeVisible();
	});

	it('"Zeig es mir" plays the solution and gives the turn back, without counting it', async () => {
		open('1-5');
		const { container } = await render(Page);
		await button('Zeig es mir').click();
		await expect.element(page.getByText(/^Raus aus dem Atari/)).toBeVisible();
		expect(stones(container, 'black')).toBe(2);
		await expect.element(page.getByText('Jetzt du!'), { timeout: 8000 }).toBeVisible();
		expect(stones(container, 'black')).toBe(1);
		expect(localStorage.getItem('gotv.learn')).toBeNull();
		await button('Tipp').click();
		await expect.element(page.getByText(/Setz auf seine letzte Freiheit/)).toBeVisible();
		expect(container.querySelectorAll('circle.glow')).toHaveLength(1);
	});

	it('leaving while it plays: nothing follows', async () => {
		open('1-3');
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		const view = await render(Page);
		await button('Zeig es mir').click();
		await view.unmount();
		await new Promise((done) => setTimeout(done, 1500));
		expect(error).not.toHaveBeenCalled();
		error.mockRestore();
	});

	it('liberties: click them all, on three boards', async () => {
		open('1-2');
		const { container } = await render(Page);
		click(container, 4, 4);
		await expect.element(page.getByText(/^Schräg zählt nicht/)).toBeVisible();
		for (const [x, y] of [
			[3, 2],
			[4, 3],
			[3, 4]
		])
			click(container, x, y);
		await expect.element(page.getByText('Noch eine fehlt.')).toBeVisible();
		click(container, 2, 3);
		await expect.element(page.getByText('Alle gefunden: 4 Freiheiten.')).toBeVisible();
		await button('Weiter').click();
		for (const [x, y] of [
			[0, 2],
			[1, 3],
			[0, 4]
		])
			click(container, x, y);
		await button('Weiter').click();
		click(container, 0, 5);
		click(container, 1, 6);
		await expect.element(page.getByText(/in der Ecke nur 2 Freiheiten/)).toBeVisible();
		expect(localStorage.getItem('gotv.learn')).toBe('{"done":["1-2"]}');
	});

	it('2-2: cut, white saves one, take the other', async () => {
		open('2-2');
		const { container } = await render(Page);
		click(container, 3, 3);
		await expect
			.element(page.getByText(/^Getrennt! Weiß konnte nur einen Stein retten/))
			.toBeVisible();
		const glow = container.querySelector('circle.glow')!;
		const [x, y] = [Number(glow.getAttribute('cx')), Number(glow.getAttribute('cy'))];
		// The stone that glows has one liberty left, beside it.
		for (const [dx, dy] of [
			[1, 0],
			[0, 1],
			[-1, 0],
			[0, -1]
		]) {
			if (page.getByRole('button', { name: 'Weiter', exact: true }).query()) break;
			click(container, x + dx, y + dy);
			await new Promise((done) => setTimeout(done, 50));
		}
		await expect.element(button('Weiter')).toBeVisible();
		expect(localStorage.getItem('gotv.learn')).toBe('{"done":["2-2"]}');
	});

	it('2-6: the ko story - not at once, threaten, take back', async () => {
		open('2-6');
		const { container } = await render(Page);
		click(container, 2, 2);
		await expect
			.element(page.getByText(/Hier darfst du nicht sofort zurückschlagen/))
			.toBeVisible();
		click(container, 4, 4);
		await expect
			.element(page.getByRole('heading', { name: 'Jetzt schlag beim Ko zurück.' }))
			.toBeVisible();
		click(container, 2, 2);
		await expect.element(page.getByText(/^Zurückgeschlagen!/)).toBeVisible();
		await expect.element(button('Weiter')).toBeVisible();
	});

	it('2-3: the forbidden move is refused, and that solves it', async () => {
		open('2-3');
		const { container } = await render(Page);
		click(container, 0, 0);
		await expect.element(page.getByText(/^Dort dürftest du setzen/)).toBeVisible();
		expect(stones(container, 'black')).toBe(0);
		click(container, 3, 3);
		await expect
			.element(page.getByText(/^Geht nicht! Dein Stein hätte dort keine Freiheit/))
			.toBeVisible();
		expect(stones(container, 'black')).toBe(0);
		await expect.element(button('Weiter')).toBeVisible();
	});

	it('3-1a: the liberties glow, the eye too early is counted, then the group comes off', async () => {
		open('3-1a');
		const { container } = await render(Page);
		await expect.poll(() => container.querySelectorAll('circle.glow').length).toBe(3);
		click(container, 2, 0);
		await expect.element(page.getByText(/^Zu früh: .* haben außen noch 2\./)).toBeVisible();
		click(container, 0, 0);
		await expect.poll(() => container.querySelectorAll('circle.glow').length).toBe(2);
		click(container, 4, 0);
		click(container, 2, 0);
		await expect.element(page.getByText(/^Gefangen! Ein Auge ist am Schluss/)).toBeVisible();
		expect(stones(container, 'white')).toBe(0);
	});

	it('3-1b: "Zeig es mir" plays one step per tap', async () => {
		open('3-1b');
		await render(Page);
		await button('Zeig es mir').click();
		await expect.element(page.getByText(/^Verboten: Dein Stein/)).toBeVisible();
		await expect.element(button('Weiter')).not.toBeInTheDocument();
		await button('Zeig es mir').click();
		await expect.element(page.getByText(/^Auch verboten/)).toBeVisible();
		await expect.element(button('Weiter')).toBeVisible();
	});

	it('3-3a: a dead group before the last question, shown one move per tap', async () => {
		open('3-3a');
		const { container } = await render(Page);
		await button('Lebt').click();
		await expect.element(page.getByText(/^Richtig, sie lebt/)).toBeVisible();
		await button('Weiter').click();
		await button('Ist tot').click();
		await expect
			.element(page.getByText(/^Richtig, sie ist tot: Sie hat nur ein Auge/))
			.toBeVisible();
		const white = stones(container, 'white');
		const black = stones(container, 'black');
		await button('Zeig es mir').click();
		await expect.poll(() => stones(container, 'white')).toBe(white + 1);
		expect(stones(container, 'black')).toBe(black);
		await button('Nächster Zug ›').click();
		await expect.poll(() => stones(container, 'black')).toBe(black - 5);
		await expect.element(button('Nächster Zug ›')).not.toBeInTheDocument();
	});

	it('3-7: a wrong answer says why and shows it, the right one counts', async () => {
		open('3-7');
		const { container } = await render(Page);
		const before = stones(container, 'white');
		await button('Ja').click();
		await expect.element(page.getByText(/^Leider nicht/)).toBeVisible();
		await expect.poll(() => stones(container, 'white'), { timeout: 4000 }).toBe(before + 1);
		expect(localStorage.getItem('gotv.learn')).toBeNull();
		await button('Nochmal').click();
		expect(stones(container, 'white')).toBe(before);
		await button('Nein').click();
		await expect.element(page.getByText(/^Richtig, sie ist tot/)).toBeVisible();
		expect(localStorage.getItem('gotv.learn')).toBe('{"done":["3-7"]}');
	});

	it('4-1: one click shows a whole territory', async () => {
		open('4-1');
		const { container } = await render(Page);
		const at = (x: number, y: number) =>
			container
				.querySelectorAll('rect.hit')
				[y * 9 + x].dispatchEvent(new MouseEvent('click', { bubbles: true }));
		at(8, 0);
		await expect.element(page.getByText(/^Dieser Punkt gehört nicht Schwarz/)).toBeVisible();
		at(1, 1);
		await expect.poll(() => container.querySelectorAll('circle.glow').length).toBe(9);
		at(1, 7);
		await expect.element(page.getByText(/^Genau. Schwarz hat hier 9 und 15 Punkte/)).toBeVisible();
	});

	it('4-3a: each prisoner into white territory, the count shrinks, the lead stays', async () => {
		open('4-3a');
		const { container } = await render(Page);
		const at = (x: number, y: number) =>
			container
				.querySelectorAll('rect.hit')
				[y * 9 + x].dispatchEvent(new MouseEvent('click', { bubbles: true }));
		await expect.element(page.getByText(/Weiß: 32 Punkte/)).toBeVisible();
		at(0, 0);
		await expect.element(page.getByText(/^Hier nicht/)).toBeVisible();
		at(5, 0);
		await expect.element(page.getByText(/Weiß: 31 Punkte/)).toBeVisible();
		at(6, 0);
		at(7, 0);
		await expect
			.element(page.getByText(/^Fertig. Weiß hat jetzt 29 Punkte statt 32/))
			.toBeVisible();
		// both ways of counting, with their numbers (MiniMax: "the gap stays" read as before/after)
		await expect.element(page.getByText(/27 gegen 32 .* derselbe: 5 Punkte/)).toBeVisible();
		await expect.element(button('Weiter')).toBeVisible();
	});

	it('4-5a: "Zeig es mir" takes one dead stone per tap, then lays one prisoner', async () => {
		open('4-5a');
		const { container } = await render(Page);
		const white = stones(container, 'white');
		const black = stones(container, 'black');
		await button('Zeig es mir').click();
		await expect.poll(() => stones(container, 'white')).toBe(white - 1);
		expect(stones(container, 'black')).toBe(black);
		await button('Zeig es mir').click();
		await expect.poll(() => stones(container, 'black')).toBe(black - 1);
		await button('Zeig es mir').click();
		await expect.poll(() => stones(container, 'white')).toBe(white);
	});

	it('4-5a: the count of free points is hidden while the question asks for it (Codex)', async () => {
		open('4-5a');
		await render(Page);
		for (let i = 0; i < 7; i++) await button('Zeig es mir').click();
		await expect.element(page.getByText(/Wie viele freie Punkte hat Schwarz/)).toBeVisible();
		expect(page.getByText(/^Freie Punkte im Gebiet/).query()).toBeNull();
		await button('22 Punkte').click();
		await expect.element(page.getByText(/^Freie Punkte im Gebiet/)).toBeVisible();
	});

	it('4-5a: the hint fits the step - dead stones first, then where prisoners go (MiniMax)', async () => {
		open('4-5a');
		await render(Page);
		await button('Tipp').click();
		await expect.element(page.getByText(/^Tote Steine liegen allein/)).toBeVisible();
		await button('Zeig es mir').click();
		await button('Zeig es mir').click();
		await button('Tipp').click();
		await expect.element(page.getByText(/^Gefangene kommen ins Gebiet des anderen/)).toBeVisible();
	});

	it('4-5: count, then komi decides', async () => {
		open('4-5');
		await render(Page);
		await expect.element(page.getByText(/Komi für Weiß: 6,5/)).toBeVisible();
		await button('27 Punkte').click();
		await button('Weiter').click();
		await expect.element(page.getByRole('heading', { name: /Wer gewinnt mit Komi/ })).toBeVisible();
		await button('Weiß').click();
		await expect.element(page.getByText(/gewinnt mit einem halben Punkt/)).toBeVisible();
	});

	it('4-4: while the own game runs white answers by counting, without KataGo', async () => {
		const asked = vi.spyOn(getKataGoEngine(), 'analyze');
		vi.spyOn(ownGame, 'hasOwnRunningGame').mockReturnValue(true);
		open('4-4');
		const { container } = await render(Page);
		const at = (x: number, y: number) =>
			container
				.querySelectorAll('rect.hit')
				[y * 9 + x].dispatchEvent(new MouseEvent('click', { bubbles: true }));
		const white = stones(container, 'white');
		at(4, 0);
		await expect.poll(() => stones(container, 'white')).toBe(white + 1);
		expect(asked).not.toHaveBeenCalled();
		// Passing with the border still open: white goes on.
		await button('Passen').click();
		await expect.poll(() => stones(container, 'white')).toBe(white + 2);
	});

	it('5-1: fence in, a stone can be taken back', async () => {
		open('5-1');
		const { container } = await render(Page);
		const at = (x: number, y: number) =>
			container
				.querySelectorAll('rect.hit')
				[y * 13 + x].dispatchEvent(new MouseEvent('click', { bubbles: true }));
		at(8, 8);
		at(8, 8);
		expect(stones(container, 'black')).toBe(0);
		for (const i of [0, 1, 2]) {
			at(i, 9);
			at(3, 10 + i);
		}
		await expect
			.element(page.getByText('Umzäunt mit 6 Steinen – weniger geht nicht.'))
			.toBeVisible();
		await button('Weiter').click();
		expect(stones(container, 'black')).toBe(0);
		expect(localStorage.getItem('gotv.learn')).toBeNull();
	});

	it('5-3: both moves looked at, KataGo says how far apart they are', async () => {
		const analysis = (lead: number) => ({
			winRate: 0.5,
			scoreLead: lead,
			visits: 200,
			toPlay: 'white' as const,
			backend: 'wasm',
			moves: [],
			ownership: Array.from({ length: 169 }, () => 0.9)
		});
		vi.spyOn(getKataGoEngine(), 'analyze')
			.mockResolvedValueOnce(analysis(1))
			.mockResolvedValueOnce(analysis(3.2));
		open('5-3');
		const { container } = await render(Page);
		await button('A').click();
		await expect.poll(() => container.querySelectorAll('.owner').length).toBeGreaterThan(100);
		expect(localStorage.getItem('gotv.learn')).toBeNull();
		expect(page.getByText(/KataGo findet/).query()).toBeNull();
		await button('B').click();
		await expect.element(page.getByText('KataGo findet B etwa 2 Punkte besser.')).toBeVisible();
		await button('Weiter').click();
		expect(mocked.goto).toHaveBeenCalledWith('/lernen?a=6-1');
	});

	it('5-3: not solved before the maps are there, also with two quick clicks (Codex)', async () => {
		const answers: Array<(reason: Error) => void> = [];
		const analyze = vi
			.spyOn(getKataGoEngine(), 'analyze')
			.mockImplementation(() => new Promise((_done, fail) => answers.push(fail)));
		open('5-3');
		const { unmount } = await render(Page);
		await button('A').click();
		await button('B').click();
		expect(button('Weiter').query()).toBeNull();
		expect(localStorage.getItem('gotv.learn')).toBeNull();
		expect(analyze).toHaveBeenCalledTimes(1);
		// KataGo fails: on it goes, but uncounted.
		answers[0](new Error('failed'));
		await expect.element(button('Weiter')).toBeVisible();
		expect(localStorage.getItem('gotv.learn')).toBeNull();
		await unmount();
	});

	it('leaving a task ends what KataGo computes for it', async () => {
		const engine = getKataGoEngine();
		vi.spyOn(engine, 'analyze').mockReturnValue(new Promise(() => {}));
		const cancel = vi.spyOn(engine, 'cancelGroup');
		open('5-2');
		const { unmount } = await render(Page);
		await button('Rechts, zur Mitte hin').click();
		await expect.element(page.getByText('KataGo überlegt …')).toBeVisible();
		cancel.mockClear();
		await unmount();
		expect(cancel).toHaveBeenCalledWith('learn-');
	});

	it('5-2: no map while the own KGS game runs', async () => {
		const analyze = vi.spyOn(getKataGoEngine(), 'analyze');
		vi.mocked(ownGame.hasOwnRunningGame).mockReturnValue(true);
		open('5-2');
		const { container } = await render(Page);
		await button('Rechts, zur Mitte hin').click();
		await expect.element(page.getByText(/^KataGo rechnet gerade nicht/)).toBeVisible();
		expect(analyze).not.toHaveBeenCalled();
		expect(container.querySelectorAll('.owner')).toHaveLength(0);
		await expect.element(button('Weiter')).toBeVisible();
	});

	it('1-3 by keyboard only: move, hear, play (Codex)', async () => {
		open('1-3');
		const { container } = await render(Page);
		const board = page.getByRole('application');
		(board.element() as HTMLElement).focus({ focusVisible: true });
		const press = (key: string) =>
			board.element().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
		press('ArrowRight');
		await expect
			.poll(() => container.querySelector('[aria-live="assertive"]')?.textContent)
			.toBe('Spalte 5, Reihe 4: frei');
		press('ArrowLeft');
		await expect
			.poll(() => container.querySelector('[aria-live="assertive"]')?.textContent)
			.toBe('Spalte 4, Reihe 4: weißer Stein');
		press('ArrowRight');
		press('Enter');
		await expect.element(page.getByText(/^Gefangen! Der weiße Stein/)).toBeVisible();
	});

	it('13x13 on a phone: the first tap shows, the second one plays', async () => {
		media.coarse = true;
		open('5-1');
		const { container } = await render(Page);
		const at = (x: number, y: number) =>
			container
				.querySelectorAll('rect.hit')
				[y * 13 + x].dispatchEvent(new MouseEvent('click', { bubbles: true }));
		at(0, 9);
		await expect.element(page.getByText(/^Nochmal auf denselben Punkt tippen/)).toBeVisible();
		expect(stones(container, 'black')).toBe(0);
		at(0, 9);
		await expect.poll(() => stones(container, 'black')).toBe(1);
		// Taking it back needs one tap.
		at(0, 9);
		await expect.poll(() => stones(container, 'black')).toBe(0);
	});

	it('the mascot: calm, not yet, thinking along, happy', async () => {
		open('1-3');
		const { container } = await render(Page);
		const mood = () => container.querySelector('[data-mood]')?.getAttribute('data-mood');
		await expect.element(button('Tipp')).toBeVisible();
		expect(mood()).toBe('calm');
		const at = (x: number, y: number) =>
			container
				.querySelectorAll('rect.hit')
				[y * 7 + x].dispatchEvent(new MouseEvent('click', { bubbles: true }));
		at(0, 0);
		await expect.poll(mood).toBe('oops');
		await button('Nochmal').click();
		await button('Tipp').click();
		expect(mood()).toBe('thinks');
		at(4, 3);
		await expect.poll(mood).toBe('happy');
		// Only a picture: what it means is said in words.
		expect(container.querySelector('[data-mood]')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('who starts in the middle gets the words explained, and only then', async () => {
		open('3-4');
		const first = await render(Page);
		await expect.element(page.getByText(/Auge: ein freier Punkt, ganz von Steinen/)).toBeVisible();
		await first.unmount();
		localStorage.setItem('gotv.learn', '{"done":["1-1","1-2","1-3","1-5","3-1","3-2"]}');
		await render(Page);
		await expect.element(page.getByRole('heading', { name: /^Rette deine Gruppe/ })).toBeVisible();
		expect(page.getByText(/Auge: ein freier Punkt/).query()).toBeNull();
	});

	it('finished is who solved all of them, wherever the last one was', async () => {
		open(null);
		localStorage.setItem('gotv.learn', JSON.stringify({ done: ['5-3'] }));
		const first = await render(Page);
		await expect.element(page.getByText(`1 von ${TASKS.length} geschafft`)).toBeVisible();
		expect(page.getByText(/^Geschafft! Du kennst die Regeln/).query()).toBeNull();
		await first.unmount();
		localStorage.setItem('gotv.learn', JSON.stringify({ done: TASKS.map((task) => task.id) }));
		await render(Page);
		await expect.element(page.getByText(/^Geschafft! Du kennst die Regeln/)).toBeVisible();
	});

	it('1-6 leads on to the next chapter', async () => {
		open('1-6');
		const { container } = await render(Page);
		click(container, 2, 3);
		await expect.element(page.getByText(/Mit Fangen schaffst du beides/)).toBeVisible();
		await button('Nochmal').click();
		click(container, 3, 5);
		await button('Weiter').click();
		expect(mocked.goto).toHaveBeenCalledWith('/lernen?a=2-1');
	});
});
