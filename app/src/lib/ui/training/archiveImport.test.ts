import { describe, expect, it, vi } from 'vitest';
import type { GameSummary } from '#lib/model/types.ts';
import {
	ARCHIVE_PICK_LIMIT,
	archiveFileName,
	canPick,
	fetchArchiveGames
} from './archiveImport.ts';

const summary = (fields: Partial<GameSummary> = {}): GameSummary => ({
	timestamp: '2026-12-01T18:30:00.000Z',
	type: 'ranked',
	rules: { rules: 'japanese', size: 19, komi: 6.5 },
	players: {
		black: { name: 'alpha', rank: '1d' },
		white: { name: 'beta', rank: '1k' }
	},
	score: 'B+RESIGN',
	...fields
});
const sgf = (black: string, white: string, result = 'B+Resign') =>
	`(;GM[1]FF[4]SZ[19]PB[${black}]PW[${white}]RE[${result}]DT[2026-12-01];B[pd];W[dp];B[pp])`;

describe('archive games into the training (Nutzer 19.12.2026: favourite, tick, train)', () => {
	it('only finished public games with a final result can be ticked', () => {
		expect(canPick(summary())).toBe(true);
		expect(canPick(summary({ type: 'free', score: 4.5 }))).toBe(true);
		expect(canPick(summary({ inPlay: true }))).toBe(false);
		expect(canPick(summary({ private: true }))).toBe(false);
		expect(canPick(summary({ score: 'UNFINISHED' }))).toBe(false);
		expect(canPick(summary({ score: 'NO_RESULT' }))).toBe(false);
		expect(canPick(summary({ type: 'review' }))).toBe(false);
		expect(ARCHIVE_PICK_LIMIT).toBe(20);
	});

	it('a file name with day and players', () => {
		expect(archiveFileName(summary())).toBe('2026-12-01 alpha-beta.sgf');
	});

	it('fetches one after the other with a pause, always study material - also a game you played', async () => {
		const fetchText = vi.fn((url: string) =>
			Promise.resolve(
				url.includes('beta-alpha') ? sgf('alpha', 'beta') : sgf('me', 'gamma', 'W+3.5')
			)
		);
		const pause = vi.fn(async () => {});
		const progress: Array<number> = [];
		const result = await fetchArchiveGames(
			[
				summary(),
				summary({
					timestamp: '2026-12-02T18:30:00.000Z',
					players: {
						black: { name: 'me', rank: '2k' },
						white: { name: 'gamma', rank: '2k' }
					}
				})
			],
			{
				fetchText,
				pause,
				evaluated: new Set(),
				onProgress: (done) => progress.push(done)
			}
		);
		expect(fetchText.mock.calls.map(([url]) => url)).toEqual([
			'/kgs-sgf/games/2026/12/1/beta-alpha.sgf',
			'/kgs-sgf/games/2026/12/2/gamma-me.sgf'
		]);
		expect(pause).toHaveBeenCalledTimes(1);
		expect(progress).toEqual([1, 2]);
		expect(result.files.map((file) => [file.name, file.choice])).toEqual([
			['2026-12-01 alpha-beta.sgf', { mine: false, side: 'both' }],
			['2026-12-02 me-gamma.sgf', { mine: false, side: 'both' }]
		]);
		expect(result.failed).toEqual([]);
	});

	it('a game KGS does not give, or one done before, is named, not evaluated', async () => {
		const done = sgf('alpha', 'beta');
		const { getSgfTextKey } = await import('#lib/model/ReplayProgress.ts');
		const result = await fetchArchiveGames(
			[summary(), summary({ timestamp: '2026-12-03T10:00:00.000Z' })],
			{
				fetchText: (url) => Promise.resolve(url.includes('/3/') ? null : done),
				pause: async () => {},
				evaluated: new Set([getSgfTextKey(done)])
			}
		);
		expect(result.files).toEqual([]);
		expect(result.skipped.map((file) => file.status)).toEqual(['done']);
		expect(result.failed).toHaveLength(1);
	});

	it('stops between two games when asked', async () => {
		let stop = false;
		const result = await fetchArchiveGames(
			[summary(), summary({ timestamp: '2026-12-04T10:00:00.000Z' })],
			{
				fetchText: () => {
					stop = true;
					return Promise.resolve(sgf('alpha', 'beta'));
				},
				pause: async () => {},
				evaluated: new Set(),
				shouldStop: () => stop
			}
		);
		expect(result.files).toHaveLength(1);
		expect(result.stopped).toBe(true);
	});

	it('an own game evaluated over "Meine Partien auf KGS" is not fetched again', async () => {
		const fetchText = vi.fn(() => Promise.resolve(sgf('alpha', 'beta')));
		const result = await fetchArchiveGames([summary()], {
			fetchText,
			pause: async () => {},
			evaluated: new Set(['/kgs-sgf/games/2026/12/1/beta-alpha.sgf'])
		});
		expect(fetchText).not.toHaveBeenCalled();
		expect(result.known).toHaveLength(1);
	});

	it('your own games and entries without a white player cannot be ticked (Codex review)', () => {
		// own games: "Meine Partien auf KGS" - else the same game twice
		expect(canPick(summary(), 'Alpha')).toBe(false);
		expect(canPick(summary(), 'gamma')).toBe(true);
		const noWhite = summary({
			players: { black: { name: 'alpha', rank: '1d' } }
		});
		expect(canPick(noWhite)).toBe(false);
	});

	it('a record address that cannot be made counts as failed, nothing hangs', async () => {
		const noWhite = summary({
			players: { black: { name: 'alpha', rank: '1d' } }
		});
		const fetchText = vi.fn(() => Promise.resolve(sgf('alpha', 'beta')));
		const result = await fetchArchiveGames([noWhite], {
			fetchText,
			pause: () => Promise.resolve(),
			evaluated: new Set()
		});
		expect(result.failed).toHaveLength(1);
		expect(fetchText).not.toHaveBeenCalled();
	});

	it('"Anhalten" during the pause fetches nothing more (Codex review)', async () => {
		let stop = false;
		const fetchText = vi.fn(() => Promise.resolve(sgf('alpha', 'beta')));
		const result = await fetchArchiveGames(
			[summary(), summary({ timestamp: '2026-12-05T10:00:00.000Z' })],
			{
				fetchText,
				pause: () => {
					stop = true;
					return Promise.resolve();
				},
				evaluated: new Set(),
				shouldStop: () => stop
			}
		);
		expect(fetchText).toHaveBeenCalledTimes(1);
		expect(result.stopped).toBe(true);
	});

	it('two fetches at once run one after the other (Codex review: list and dialog)', async () => {
		let release: () => void = () => {};
		const order: Array<string> = [];
		const first = fetchArchiveGames([summary()], {
			fetchText: (url) => {
				order.push('first ' + url);
				return new Promise((done) => (release = () => done(sgf('alpha', 'beta'))));
			},
			pause: () => Promise.resolve(),
			evaluated: new Set()
		});
		const second = fetchArchiveGames([summary({ timestamp: '2026-12-06T10:00:00.000Z' })], {
			fetchText: (url) => {
				order.push('second ' + url);
				return Promise.resolve(sgf('alpha', 'beta'));
			},
			pause: () => Promise.resolve(),
			evaluated: new Set()
		});
		await new Promise((done) => setTimeout(done, 20));
		expect(order).toHaveLength(1);
		release();
		await Promise.all([first, second]);
		expect(order.map((line) => line.split(' ')[0])).toEqual(['first', 'second']);
	});
});
