// Spieltag in der Brettübersicht: the team's score and the finished games
// as a ZIP.
import { describe, expect, it } from 'vitest';
import { matchDayArchive, teamColor, teamScore } from './matchDay';
import { parseSgf } from './sgf';
import type { GameChannel } from './types';

function game(id: number, black: string, white: string, extra: Partial<GameChannel> = {}) {
	return {
		id,
		type: 'ranked',
		players: { black: { name: black }, white: { name: white } },
		...extra
	} as GameChannel;
}

const TEAM = ['andy1975', 'anna', 'bert', 'carl'];

describe('match day', () => {
	it('knows the colour a team member plays', () => {
		expect(teamColor(game(1, 'Anna', 'x'), TEAM)).toBe('black');
		expect(teamColor(game(1, 'x', 'bert'), TEAM)).toBe('white');
		expect(teamColor(game(1, 'x', 'y'), TEAM)).toBeNull();
		expect(teamColor(game(1, 'anna', 'bert'), TEAM)).toBeNull(); // two mates
	});

	it('counts wins, losses, open and running games of the team', () => {
		const games = [
			game(1, 'anna', 'x', { over: true, score: 'B+Resign' }), // won
			game(2, 'y', 'bert', { over: true, score: 'B+12.5' }), // lost
			game(3, 'carl', 'z', { over: true, score: 'Jigo' }), // open
			game(4, 'andy1975', 'w'), // running
			game(5, 'q', 'r', { over: true, score: 'W+Time' }) // no team game
		];
		expect(teamScore(games, TEAM)).toEqual({ wins: 1, losses: 1, open: 1, running: 1 });
		expect(teamScore([game(5, 'q', 'r')], TEAM)).toBeNull();
	});

	it('packs only finished games with moves, and a list of the results', async () => {
		const tree = parseSgf('(;GM[1]SZ[9];B[ee];W[cc])');
		const zip = matchDayArchive(
			[
				{
					label: 'Brett 1',
					game: game(1, 'anna', 'x', { over: true, score: 'B+Resign', tree }),
					result: 'S+Aufgabe'
				},
				{ label: 'Brett 2', game: game(2, 'bert', 'y', { tree }), result: '' }, // running
				{ label: 'Brett 3', game: game(3, 'carl', 'z', { over: true }), result: '' } // no moves
			],
			'Spieltag 2026-12-05',
			'Ergebnisse'
		);
		expect(zip).not.toBeNull();
		const text = new TextDecoder().decode(zip as Uint8Array);
		expect(text).toContain('Spieltag 2026-12-05/Brett 1 x - anna.sgf');
		expect(text).toContain('Spieltag 2026-12-05/Ergebnisse.txt');
		expect(text).toContain('Brett 1: x - anna  S+Aufgabe');
		expect(text).not.toContain('Brett 2');
		expect(text).toContain(';B[ee]');
		expect(
			matchDayArchive([{ label: 'Brett 2', game: game(2, 'a', 'b'), result: '' }], 'x', 'y')
		).toBeNull();
	});
});
