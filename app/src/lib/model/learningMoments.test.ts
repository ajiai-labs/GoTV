import { afterEach, describe, expect, it } from 'vitest';
import {
	AGAIN_MS,
	attemptsOf,
	weakestPhase,
	canRepeat,
	momentStatus,
	dueMoments,
	forgetMoment,
	isMomentKept,
	repeatMoment,
	updateMoment,
	keepMadeMoments,
	keepMoment,
	loadKeptMoments,
	mergeMoments,
	confirmFinished,
	markTried,
	readKeptMoments,
	renameMoments,
	phaseOfMoment,
	pickMoments,
	type KeptMoment
} from './learningMoments.ts';
import type { GameMistake } from './KataGoEngine.ts';

const mistake = (move: number, color: 'black' | 'white', pointsLost: number): GameMistake => ({
	move,
	nodeId: move,
	beforeNodeId: move - 1,
	color,
	pointsLost,
	winRateLost: 0.1
});

const CONFIRMED = [
	mistake(40, 'black', 3),
	mistake(41, 'white', 12),
	mistake(90, 'black', 8),
	mistake(120, 'black', 2.5),
	mistake(150, 'black', 20),
	mistake(151, 'white', 4)
];

// A position of a 19x19 game (sgf names the size for the part of the game).
const moment = (move: number): KeptMoment => ({
	game: 'url:/x.sgf',
	url: '/x.sgf',
	title: 'a – b',
	move,
	color: 'black',
	pointsLost: 3,
	savedAt: 1,
	sgf: '(;SZ[19];B[aa])'
});

describe('learning moments', () => {
	afterEach(() => localStorage.clear());

	it('picks the three costliest mistakes of a side, in the order of the game', () => {
		expect(pickMoments(CONFIRMED, 'black').map((m) => m.move)).toEqual([40, 90, 150]);
		expect(pickMoments(CONFIRMED, 'white').map((m) => m.move)).toEqual([41, 151]);
		expect(pickMoments(CONFIRMED, 'both').map((m) => m.move)).toEqual([41, 90, 150]);
	});

	it('keeps a position once per game, newest first, and forgets it', () => {
		const moment: KeptMoment = {
			game: 'url:/tv/em.sgf',
			url: '/tv/em.sgf',
			title: 'Kravets – Jabarin',
			move: 126,
			color: 'black',
			pointsLost: 27.5,
			savedAt: 1
		};
		keepMoment(moment);
		keepMoment({ ...moment, move: 142, savedAt: 2 });
		keepMoment({ ...moment, savedAt: 3 });
		expect(loadKeptMoments().map((m) => [m.move, m.savedAt])).toEqual([
			[126, 3],
			[142, 2]
		]);
		expect(isMomentKept(loadKeptMoments(), 'url:/tv/em.sgf', 142)).toBe(true);
		forgetMoment('url:/tv/em.sgf', 142);
		expect(isMomentKept(loadKeptMoments(), 'url:/tv/em.sgf', 142)).toBe(false);
	});

	it('ignores broken stored entries', () => {
		localStorage.setItem('gotv.reviewMoments', JSON.stringify([{ game: 1 }, 'x', null]));
		expect(loadKeptMoments()).toEqual([]);
		localStorage.setItem('gotv.reviewMoments', '{kaputt');
		expect(loadKeptMoments()).toEqual([]);
	});

	describe('repeating kept positions', () => {
		const DAY = 24 * 60 * 60 * 1000;
		const kept = (move: number, extra: Partial<KeptMoment> = {}): KeptMoment => ({
			game: 'url:a.sgf',
			url: null,
			title: 'A - B',
			move,
			color: 'black',
			pointsLost: 5,
			savedAt: 1000 + move,
			sgf: '(;SZ[19];B[pd])',
			...extra
		});

		it('opens a position with its own SGF or an address, not without both', () => {
			expect(canRepeat(kept(1))).toBe(true);
			expect(canRepeat(kept(1, { sgf: null, url: 'https://x/a.sgf' }))).toBe(true);
			expect(canRepeat(kept(1, { sgf: undefined }))).toBe(false);
		});

		it('lists the due positions, the longest waiting first, old entries due at once', () => {
			const list = [
				kept(3, { due: 5000 }),
				kept(1),
				kept(2, { due: 9 * DAY }),
				kept(4, { sgf: null })
			];
			expect(dueMoments(list, 6000).map((m) => m.move)).toEqual([1, 3]);
		});

		it('"Sitzt" never comes again by itself, "Später wiederholen" today (user, 15.12.2026)', () => {
			const now = 10 * DAY;
			const known = repeatMoment(kept(1), 'known', now);
			expect(momentStatus(known)).toBe('known');
			expect(dueMoments([known], now + 365 * DAY)).toEqual([]);
			// Answered "Sitzt" before this rule, its old date reached: done too.
			const old = kept(2, { box: 2, due: now - 1 });
			expect(dueMoments([old], now)).toEqual([]);
			expect(momentStatus(kept(3))).toBe('new');
			expect(momentStatus(kept(3, { tried: now }))).toBe('tried');
			// Taken back: it is open again.
			const again = repeatMoment(known, 'again', now);
			expect(again).toMatchObject({ box: 0, due: now + AGAIN_MS });
			expect(dueMoments([again], now + AGAIN_MS)).toHaveLength(1);
		});

		it('stores the new state in its place', () => {
			keepMoment(kept(1));
			keepMoment(kept(2));
			const list = updateMoment({ ...kept(1), box: 2, due: 77 });
			expect(list.map((m) => m.move)).toEqual([2, 1]);
			expect(loadKeptMoments()[1]).toMatchObject({ box: 2, due: 77, sgf: '(;SZ[19];B[pd])' });
		});
	});

	it('exercises made from games never push out or reset a position kept by hand (12.12.2026)', () => {
		localStorage.clear();
		const at = (game: string, move: number, extra: Partial<KeptMoment> = {}): KeptMoment => ({
			game,
			url: null,
			title: game,
			move,
			color: 'black',
			pointsLost: 3,
			savedAt: 1,
			sgf: '(;SZ[19])',
			...extra
		});
		keepMoment(at('own', 5, { box: 3, due: 77 }));
		// The same position again, and far more than fits.
		keepMadeMoments([at('own', 5), ...Array.from({ length: 250 }, (_, i) => at('made', i))]);
		const list = loadKeptMoments();
		expect(list.filter((moment) => moment.made)).toHaveLength(200);
		const own = list.filter((moment) => !moment.made);
		expect(own).toHaveLength(1);
		expect(own[0]).toMatchObject({ game: 'own', box: 3, due: 77 });
		localStorage.clear();
	});

	it('knows the part of the game from the size of the board', () => {
		const at = (move: number, sgf: string | null) => ({ move, sgf }) as KeptMoment;
		expect(phaseOfMoment(at(49, '(;GM[1]SZ[19])'))).toBe('opening');
		expect(phaseOfMoment(at(50, null))).toBe('middle');
		expect(phaseOfMoment(at(40, '(;SZ[9])'))).toBe('endgame');
	});

	it('a backup never pushes out the own positions (Codex review, 12.12.2026)', () => {
		const many = (game: string) =>
			Array.from({ length: 100 }, (_, move) => ({ game, move }) as KeptMoment);
		const merged = mergeMoments(many('own'), many('file'));
		expect(merged).toHaveLength(100);
		expect(merged.every((moment) => moment.game === 'own')).toBe(true);
		expect(mergeMoments(many('own').slice(0, 99), many('file')).at(-1)?.game).toBe('file');
	});

	it('joins the attempts of the same exercise from both devices (Codex, 13.12.2026)', () => {
		const attempt = (at: number) => ({
			at,
			hit: true,
			hints: 0,
			found: false,
			revealed: false,
			tries: 1
		});
		const own = [{ game: 'g', move: 5, history: [attempt(1), attempt(3)] } as KeptMoment];
		const file = [
			{ game: 'g', move: 5, history: [attempt(3), attempt(2)] } as KeptMoment,
			{ game: 'g', move: 9 } as KeptMoment
		];
		const merged = mergeMoments(own, file);
		expect(merged.map((moment) => moment.move)).toEqual([5, 9]);
		expect(merged[0].history?.map((a) => a.at)).toEqual([1, 2, 3]);
		expect(mergeMoments([{ game: 'g', move: 5 } as KeptMoment], file)[0].history).toHaveLength(2);
	});

	it('keeps every attempt and names the weakest part of the game (13.12.2026)', () => {
		const at = (hit: boolean) => ({
			at: 1,
			hit,
			hints: 0,
			found: false,
			revealed: false,
			tries: 0
		});
		const base = moment(5);
		const once = repeatMoment(base, 'known', 10, at(true));
		const twice = repeatMoment(once, 'again', 20, at(false));
		expect(twice.history).toHaveLength(2);
		expect(attemptsOf(twice)).toEqual({ practised: 2, hits: 1, unrated: 0 });
		// Without an attempt (old callers) nothing is added.
		expect(repeatMoment(base, 'known', 10).history).toBeUndefined();
		const withHistory = (move: number, hits: Array<boolean>) => ({
			...moment(move),
			history: hits.map(at)
		});
		// Each position counts once, by its last rated answer (Codex,
		// 13.12.2026): three opening positions solved, of four middle game
		// positions one; repeating one position says nothing about the rest.
		const list = [
			withHistory(5, [true]),
			withHistory(6, [false, true]),
			withHistory(7, [true]),
			withHistory(90, [false]),
			withHistory(91, [true, false]),
			withHistory(92, [false]),
			withHistory(93, [true])
		];
		expect(weakestPhase(list)).toEqual({ phase: 'middle', practised: 4, hits: 1 });
		// Study material is someone else's play (Codex, 13.12.2026).
		expect(weakestPhase(list.map((moment) => ({ ...moment, material: true })))).toBeNull();
		expect(
			weakestPhase([withHistory(5, [true, true, true]), withHistory(90, [false, false, false])])
		).toBeNull();
		// Gone on before KataGo rated: neither a hit nor a miss.
		const unrated = { ...at(false), rated: false };
		expect(attemptsOf({ ...moment(5), history: [at(true), unrated] })).toEqual({
			practised: 2,
			hits: 1,
			unrated: 1
		});
		// Too few attempts, or about the same: no advice.
		expect(weakestPhase([withHistory(5, [true]), withHistory(90, [false])])).toBeNull();
		expect(
			weakestPhase([withHistory(5, [true, false, true]), withHistory(90, [true, false, true])])
		).toBeNull();
	});
});

describe('the kind of mistake (01.01.2027)', () => {
	afterEach(() => localStorage.clear());

	it('is kept by every change of a position; an unknown one is dropped, not the position', () => {
		expect(
			readKeptMoments([
				{ ...moment(2), kind: 'cut' },
				{ ...moment(4), kind: 'luck' }
			])
		).toEqual([{ ...moment(2), kind: 'cut' }, moment(4)]);
		keepMoment({ ...moment(2), kind: 'cut' });
		expect(repeatMoment(loadKeptMoments()[0], 'known', 5).kind).toBe('cut');
		expect(markTried('url:/x.sgf', 2, 3)[0].kind).toBe('cut');
		expect(confirmFinished('url:/x.sgf')[0].kind).toBe('cut');
	});

	it('comes from a backup only where it is missing here', () => {
		const merged = mergeMoments(
			[moment(2), { ...moment(4), kind: 'slow' }],
			[
				{ ...moment(2), kind: 'life' },
				{ ...moment(4), kind: 'life' }
			]
		);
		expect(merged.map((item) => item.kind)).toEqual(['life', 'slow']);
	});

	it('stays when a game gets another key, also from the copy that goes', () => {
		keepMoment({ ...moment(2), game: 'game:kgs-1', kind: 'reading' });
		keepMoment({ ...moment(2), box: 1 });
		renameMoments('game:kgs-1', 'url:/x.sgf', '/x.sgf');
		expect(loadKeptMoments()).toMatchObject([{ box: 1, kind: 'reading' }]);
	});
});
