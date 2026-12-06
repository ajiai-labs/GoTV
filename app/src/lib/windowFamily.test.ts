import { afterEach, describe, expect, it, vi } from 'vitest';
import { asksBeforeClose, joinWindowFamily, type WindowFamily } from './windowFamily.ts';

const FAST = { heartbeatMs: 50, staleMs: 400, waitMs: 60, answerMs: 60 };
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

describe('windowFamily', () => {
	const open: Array<WindowFamily> = [];
	const join = (...args: Parameters<typeof joinWindowFamily>) => {
		const family = joinWindowFamily(...args);
		open.push(family);
		return family;
	};
	afterEach(() => {
		for (const family of open.splice(0)) family.leave();
	});

	it('lets the main window know which other windows are open', async () => {
		const main = join('main', vi.fn(), vi.fn(), FAST);
		const child = join('child', vi.fn(), vi.fn(), FAST);
		await wait(120);
		expect(main.count('child')).toBe(1);
		child.leave();
		await wait(50);
		expect(main.count('child')).toBe(0);
	});

	it('tells the other windows when the main window is gone', async () => {
		const main = join('main', vi.fn(), vi.fn(), FAST);
		const gone = vi.fn();
		join('child', gone, vi.fn(), FAST);
		await wait(120);
		main.leave();
		await vi.waitFor(() => expect(gone).toHaveBeenCalledOnce(), { timeout: 1000 });
	});

	it('closes nothing when the main window comes back (reload) or another one is open', async () => {
		const gone = vi.fn();
		const back = vi.fn();
		join('child', gone, back, FAST);
		const first = join('main', vi.fn(), vi.fn(), FAST);
		await wait(120);
		first.leave();
		join('main', vi.fn(), vi.fn(), FAST); // the reloaded main window
		await wait(300);
		expect(gone).not.toHaveBeenCalled();
	});

	it('a new window learns at once which windows are open', async () => {
		const main = join('main', vi.fn(), vi.fn(), { ...FAST, heartbeatMs: 10000 });
		await wait(30);
		const child = join('child', vi.fn(), vi.fn(), { ...FAST, heartbeatMs: 10000 });
		await wait(60);
		expect(child.count('main')).toBe(1);
		expect(main.count('child')).toBe(1);
	});
	it('a game window that starts without a main window knows it is gone (06.12.2026)', async () => {
		const alone = vi.fn();
		join('child', alone, vi.fn(), FAST);
		await wait(200);
		expect(alone).toHaveBeenCalledTimes(1);
	});

	it('a game window started next to the main window stays', async () => {
		join('main', vi.fn(), vi.fn(), FAST);
		await wait(30);
		const gone = vi.fn();
		join('child', gone, vi.fn(), FAST);
		await wait(200);
		expect(gone).not.toHaveBeenCalled();
	});
});

describe('asksBeforeClose (06.12.2026)', () => {
	const ask = (
		kind: 'main' | 'child',
		mainWindows: number,
		childWindows: number,
		loggedIn: boolean
	) => asksBeforeClose({ kind, mainWindows, childWindows, loggedIn });

	it('asks in the main window while game windows are open', () => {
		expect(ask('main', 0, 1, false)).toBe(true);
		expect(ask('main', 0, 1, true)).toBe(true);
	});

	it('asks in the last GoTV window while logged in to KGS', () => {
		expect(ask('main', 0, 0, true)).toBe(true);
		// the window of your own game, the main window closed
		expect(ask('child', 0, 0, true)).toBe(true);
	});

	it('asks in the window of your own running game, whatever else is open', () => {
		expect(
			asksBeforeClose({
				kind: 'child',
				mainWindows: 1,
				childWindows: 1,
				loggedIn: true,
				ownGame: true
			})
		).toBe(true);
		expect(
			asksBeforeClose({
				kind: 'child',
				mainWindows: 1,
				childWindows: 0,
				loggedIn: false,
				ownGame: true
			})
		).toBe(false);
	});

	it('does not ask when other windows stay or nobody is logged in', () => {
		expect(ask('main', 0, 0, false)).toBe(false); // web version, login form
		expect(ask('main', 1, 0, true)).toBe(false); // a second tab keeps KGS
		expect(ask('child', 1, 0, true)).toBe(false); // the main window is open
		expect(ask('child', 0, 1, true)).toBe(false); // e.g. the board overview
	});
});
