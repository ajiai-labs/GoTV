// "Meine letzten 10 Partien mit KataGo": which games, where the record comes
// from, and the report by phase.
import { describe, expect, it } from 'vitest';
import type { GameMistake } from './KataGoEngine';
import {
	gamePhase,
	localSgfUrl,
	ownMistakeCandidates,
	recentOwnGames,
	summarizeMyGames
} from './myGames';
import type { GameSummary } from './types';

function summary(
	timestamp: string,
	black: string,
	white: string,
	extra: Partial<GameSummary> = {}
) {
	return {
		timestamp,
		type: 'ranked',
		rules: { size: 19, komi: 6.5 },
		players: { black: { name: black }, white: { name: white } },
		score: 'B+RESIGN',
		...extra
	} as GameSummary;
}

function mistake(move: number, pointsLost: number): GameMistake {
	return {
		move,
		nodeId: move,
		beforeNodeId: move - 1,
		color: 'black',
		pointsLost,
		winRateLost: 0.1
	};
}

describe('my games with KataGo', () => {
	it('takes my last finished own games, never reviews, private or running ones', () => {
		const games = [
			summary('2026-11-28T10:00:00Z', 'andy1975', 'kim'),
			summary('2026-11-30T10:00:00Z', 'bert', 'Andy1975'),
			summary('2026-11-29T10:00:00Z', 'andy1975', 'x', { type: 'review' }),
			summary('2026-11-29T11:00:00Z', 'andy1975', 'y', { private: true }),
			summary('2026-11-29T12:00:00Z', 'andy1975', 'z', { inPlay: true }),
			summary('2026-11-29T13:00:00Z', 'andy1975', 'q', { score: 'UNFINISHED' }),
			summary('2026-11-29T14:00:00Z', 'carl', 'dora')
		];
		expect(recentOwnGames(games, 'andy1975').map((g) => [g.summary.timestamp, g.color])).toEqual([
			['2026-11-30T10:00:00Z', 'white'],
			['2026-11-28T10:00:00Z', 'black']
		]);
		expect(recentOwnGames(games, 'andy1975', 1)).toHaveLength(1);
	});

	it('loads the record through the local server', () => {
		expect(localSgfUrl(summary('2026-11-30T10:00:00Z', 'andy1975', 'kim'))).toBe(
			'/kgs-sgf/games/2026/11/30/kim-andy1975.sgf'
		);
	});

	it('sorts the mistakes into opening, middle game and endgame', () => {
		expect(gamePhase(30)).toBe('opening');
		expect(gamePhase(120)).toBe('middle');
		expect(gamePhase(200)).toBe('endgame');
		expect(gamePhase(40, 9)).toBe('endgame'); // a 9×9 game is short
		const report = summarizeMyGames([
			{
				summary: summary('2026-11-30T10:00:00Z', 'andy1975', 'kim'),
				mistakes: [mistake(20, 3), mistake(90, 12)]
			},
			{ summary: summary('2026-11-29T10:00:00Z', 'andy1975', 'bert'), mistakes: [mistake(180, 5)] }
		]);
		expect(report.games).toBe(2);
		expect(report.byPhase).toEqual({
			opening: { mistakes: 1, points: 3 },
			middle: { mistakes: 1, points: 12 },
			endgame: { mistakes: 1, points: 5 }
		});
		expect(report.worst.map((m) => m.pointsLost)).toEqual([12, 5, 3]);
		expect(report.worst[0].sgfUrl).toBe('/kgs-sgf/games/2026/11/30/kim-andy1975.sgf');
	});

	it('picks the own mistakes before cutting the list (review 01.12.2026)', () => {
		const mistake = (move: number, color: 'black' | 'white', pointsLost: number) =>
			({ move, color, pointsLost, nodeId: move, beforeNodeId: move - 1 }) as GameMistake;
		// Sorted as findMistakes does: ten big ones of the opponent first.
		const all = [
			...Array.from({ length: 10 }, (_, i) => mistake(2 * i + 2, 'white', 30 - i)),
			mistake(41, 'black', 15)
		];
		expect(ownMistakeCandidates(all, 'black', 10).map((m) => m.move)).toEqual([41]);
	});
});
