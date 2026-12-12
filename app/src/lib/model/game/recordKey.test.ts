import { describe, expect, it } from 'vitest';
import { archiveRecordUrl } from './recordKey.ts';
import type { GameChannel, GameSummary } from '../types.ts';

const TIME = '2026-12-09T20:25:00.000Z';
const players = { white: { name: 'littlet' }, black: { name: 'andy1975' } };
const summary = (extra: Partial<GameSummary> = {}) =>
	({ timestamp: TIME, type: 'ranked', players, score: 'B+RESIGN', ...extra }) as GameSummary;
// KGS's header of the game itself says UNFINISHED, also after the end.
const game = { id: 7, type: 'ranked', summary: summary({ score: 'UNFINISHED' }) } as GameChannel;

describe('archiveRecordUrl', () => {
	it('finds the archive record of a finished game, also the second one of the day', () => {
		expect(archiveRecordUrl(game, { andy1975: [summary()] })).toBe(
			'/kgs-sgf/games/2026/12/9/littlet-andy1975.sgf'
		);
		expect(
			archiveRecordUrl(game, { other: [], andy1975: [summary({ revision: '1' } as GameSummary)] })
		).toBe('/kgs-sgf/games/2026/12/9/littlet-andy1975-2.sgf');
	});

	it('gives no address for a game that can go on, is private or unknown', () => {
		for (const extra of [
			{ score: 'UNFINISHED' },
			{ score: undefined },
			{ inPlay: true },
			{ private: true }
		] as Array<Partial<GameSummary>>) {
			expect(archiveRecordUrl(game, { andy1975: [summary(extra)] })).toBeNull();
		}
		expect(archiveRecordUrl(game, {})).toBeNull();
		expect(
			archiveRecordUrl({ id: 7, type: 'ranked' } as GameChannel, { a: [summary()] })
		).toBeNull();
		expect(
			archiveRecordUrl(game, {
				a: [summary({ players: { white: { name: 'x' }, black: { name: 'y' } } } as GameSummary)]
			})
		).toBeNull();
	});
});
