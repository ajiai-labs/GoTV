import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keptMoments } from './keptMoments.svelte.ts';
import { repeatSession } from './repeatSession.svelte.ts';
import type { KeptMoment } from '#lib/model/learningMoments.ts';
import type { TrainingSnapshot } from './training.svelte.ts';

const DAY = 24 * 60 * 60 * 1000;
const moment = (move: number, due: number): KeptMoment => ({
	game: 'game:kgs-1',
	url: null,
	title: 'A – B',
	move,
	color: 'black',
	pointsLost: 4,
	savedAt: 0,
	sgf: '(;SZ[19];B[pd])',
	box: 0,
	due
});

describe('repeatSession', () => {
	// Nothing another test file left behind (CI, 13.12.2026).
	beforeEach(() => {
		localStorage.clear();
		keptMoments.reload();
	});
	afterEach(() => {
		repeatSession.end();
		localStorage.clear();
		keptMoments.reload();
	});

	it('takes three due positions, the longest waiting first, and stores each answer', () => {
		const now = 100 * DAY;
		for (const [move, due] of [
			[1, now - 5],
			[2, now - 50],
			[3, now + DAY],
			[4, now - 1],
			[5, now - 9]
		])
			keptMoments.keep(moment(move, due));
		repeatSession.start(null, now);
		expect(repeatSession.queue.map((m) => m.move)).toEqual([2, 5, 1]);
		repeatSession.answer('known', now);
		repeatSession.answer('again', now);
		expect(repeatSession.current?.move).toBe(1);
		repeatSession.answer('known', now);
		expect(repeatSession.finished).toBe(true);
		expect(repeatSession.results).toEqual(['known', 'again', 'known']);
		const stored = (move: number) => keptMoments.list.find((m) => m.move === move);
		expect(stored(2)).toMatchObject({ box: 1, due: now });
		expect(stored(5)).toMatchObject({ box: 0, due: now + 10 * 60 * 1000 });
		expect(stored(3)).toMatchObject({ due: now + DAY });
	});

	const answered = (tries: number) =>
		({
			nodeId: 1,
			answer: { guess: { x: 3, y: 3 }, rating: null, ratingStatus: 'failed' },
			tries: [],
			tried: tries
		}) as unknown as TrainingSnapshot;

	it('keeps an answer without a verdict while you look at another game (Sol, 29.12.2026)', () => {
		const a = moment(1, 0);
		const b = { ...moment(2, 0), game: 'game:kgs-2' };
		keptMoments.keep(a);
		keptMoments.keep(b);
		repeatSession.open([a], a);
		repeatSession.report(0, answered(1));
		repeatSession.open([b], b);
		expect(repeatSession.states).toEqual({});
		repeatSession.open([a], a);
		expect(repeatSession.states[0]).toEqual(answered(1));
		// With a verdict it is done: next time from the beginning.
		repeatSession.answer('known');
		repeatSession.open([b], b);
		repeatSession.open([a], a);
		expect(repeatSession.states).toEqual({});
	});

	it('takes a forgotten exercise out of the round, the others keep their place (Sol, 29.12.2026)', () => {
		const list = [moment(1, 0), moment(2, 0), moment(3, 0)];
		list.forEach((item) => keptMoments.keep(item));
		repeatSession.open(list, list[0]);
		repeatSession.answer('known');
		repeatSession.report(1, answered(2));
		const { serial } = repeatSession;
		repeatSession.forget('game:kgs-1', 2);
		expect(keptMoments.list.map((item) => item.move)).not.toContain(2);
		expect(repeatSession.queue.map((item) => item.move)).toEqual([1, 3]);
		expect(repeatSession.current?.move).toBe(3);
		expect(repeatSession.states[1]).toBeUndefined();
		expect(repeatSession.serial).toBe(serial + 1); // a new board for the next one
		repeatSession.forget('game:kgs-1', 1);
		expect(repeatSession.current?.move).toBe(3);
		expect(repeatSession.results).toEqual([]);
		repeatSession.forget('game:kgs-1', 3);
		expect(repeatSession.active).toBe(false);
		expect(repeatSession.finished).toBe(false);
	});

	it('a second click on the game you count in keeps the round (DeepSeek, 29.12.2026)', () => {
		repeatSession.countIn('url:/a.sgf');
		const request = repeatSession.countRequest;
		repeatSession.countIn('url:/a.sgf');
		expect(repeatSession.countRequest).toBe(request);
		repeatSession.countIn('url:/b.sgf');
		expect(repeatSession.countRequest).toEqual({ key: 'url:/b.sgf' });
		repeatSession.countIn('url:/a.sgf');
		expect(repeatSession.countRequest).toEqual({ key: 'url:/a.sgf' });
	});

	it('"Versucht" never overwrites a verdict from another window (Sol, 29.12.2026)', () => {
		const a = moment(1, 0);
		keptMoments.keep(a);
		repeatSession.open([a], a);
		// Another window stored "Sitzt"; its event has not arrived here yet.
		const text = localStorage.getItem('gotv.reviewMoments')!.replace('"box":0', '"box":1');
		expect(text).toContain('"box":1');
		localStorage.setItem('gotv.reviewMoments', text);
		repeatSession.report(0, answered(1));
		expect(keptMoments.list[0]).toMatchObject({ box: 1 });
		expect(keptMoments.list[0].tried).toBeGreaterThan(0);
	});

	it('practises one picked position, also when nothing is due', () => {
		const picked = moment(7, Date.now() + DAY);
		keptMoments.keep(picked);
		repeatSession.start(picked);
		expect(repeatSession.current?.move).toBe(7);
		repeatSession.answer('known');
		expect(repeatSession.finished).toBe(true);
	});

	it('mixes a round from different games (12.12.2026)', () => {
		const of = (game: string, move: number, due: number) => ({ ...moment(move, due), game });
		for (const item of [of('a', 1, 1), of('a', 2, 2), of('a', 3, 3), of('b', 4, 4), of('c', 5, 5)])
			keptMoments.keep(item);
		repeatSession.start(null, DAY);
		expect(repeatSession.queue.map((m) => m.game)).toEqual(['a', 'b', 'c']);
		expect(repeatSession.queue[0].move).toBe(1);
	});

	it('goes on from a position that cannot be asked, which stays due (Codex, 12.12.2026)', () => {
		keptMoments.keep(moment(1, 1));
		repeatSession.start(null, DAY);
		repeatSession.skip();
		expect(repeatSession.finished).toBe(true);
		expect(repeatSession.results).toEqual([]);
		expect(repeatSession.due(DAY)).toHaveLength(1);
	});

	it('goes back to an exercise; a second verdict replaces the first, never counts twice (13.12.2026)', () => {
		const now = 100 * DAY;
		keptMoments.keep(moment(1, now - 9));
		keptMoments.keep(moment(2, now - 5));
		repeatSession.start(null, now);
		const attempt = { at: now, hit: true, hints: 0, found: false, revealed: false, tries: 0 };
		repeatSession.answer('known', now, attempt);
		const after = () => keptMoments.list.find((m) => m.move === 1)!;
		expect(after().box).toBe(1);
		repeatSession.back();
		expect(repeatSession.index).toBe(0);
		// "Sitzt" again: nothing changes, it is not counted a second time.
		repeatSession.answer('known', now, attempt);
		expect(after().box).toBe(1);
		expect(after().history).toHaveLength(1);
		repeatSession.back();
		// Another verdict replaces the first one.
		repeatSession.answer('again', now, { ...attempt, hit: false });
		expect(after().box).toBe(0);
		expect(after().history).toHaveLength(1);
		expect(after().history?.[0].hit).toBe(true); // the first answer counts
		expect(repeatSession.results).toEqual(['again']);
		expect(repeatSession.attempts).toHaveLength(1);
	});

	it('takes a later rating of the first answer, and stores again what did not fit (Codex, 15.12.2026)', () => {
		const now = 100 * DAY;
		keptMoments.keep(moment(1, now - 9));
		repeatSession.start(null, now);
		const attempt = { at: now, hit: false, hints: 0, found: false, revealed: false, tries: 0 };
		const stored = () => keptMoments.list[0];
		// KataGo could not rate it: your own verdict, no hit and no miss.
		repeatSession.answer('known', now, { ...attempt, rated: false });
		expect(repeatSession.attempts).toEqual([]);
		// Back, "Erneut bewerten": the entry has the rating now, once.
		repeatSession.back();
		repeatSession.answer('known', now, { ...attempt, at: now + 1, hit: true, rated: true });
		expect(stored().history).toMatchObject([{ hit: true, rated: true }]);
		expect(repeatSession.attempts).toHaveLength(1);

		// A full storage: said, and the same verdict stores it once there is room.
		repeatSession.start(stored(), now);
		const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new Error('full');
		});
		repeatSession.answer('again', now, attempt);
		expect(repeatSession.notSaved).toBe(1);
		full.mockRestore();
		repeatSession.back();
		repeatSession.answer('again', now, attempt);
		expect(repeatSession.notSaved).toBe(0);
		expect(stored().box).toBe(0);
	});
});
