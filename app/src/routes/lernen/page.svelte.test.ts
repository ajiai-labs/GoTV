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

describe('Go lernen', () => {
	beforeEach(() => {
		localStorage.clear();
		mocked.goto.mockClear();
	});
	afterEach(() => localStorage.clear());

	it('the overview: chapter 1 to open, the others named', async () => {
		localStorage.setItem('gotv.learn', '{"done":["1-1","1-2"]}');
		open(null);
		await render(Page);
		await expect.element(page.getByText('2 von 6 geschafft')).toBeVisible();
		await expect
			.element(page.getByRole('link', { name: 'Weiter lernen' }))
			.toHaveAttribute('href', '/lernen?a=1-3');
		await expect.element(page.getByRole('link', { name: /^Fang den weißen Stein/ })).toBeVisible();
		expect(page.getByText('kommt noch').elements()).toHaveLength(4);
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
		await expect.element(page.getByText(/Weiß hat sich herausgebaut/)).toBeVisible();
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

	it('the last task leads back to the overview', async () => {
		open('1-6');
		const { container } = await render(Page);
		click(container, 2, 3);
		await expect.element(page.getByText(/Mit Fangen schaffst du beides/)).toBeVisible();
		await button('Nochmal').click();
		click(container, 3, 5);
		await button('Weiter').click();
		expect(mocked.goto).toHaveBeenCalledWith('/lernen');
	});
});
