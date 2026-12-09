import { describe, expect, it } from 'vitest';
import { hasFinalScore, isAdjournedGame, isRunningMatch } from './fairPlay.ts';
import { parseSgf } from '../sgf.ts';
import { getMainLine } from '../ReplayVariation.ts';
import type { GameChannel } from '../types.ts';

describe('fair play: is the game still being played?', () => {
	it('a running game is, a finished one is not', () => {
		expect(isRunningMatch({ type: 'ranked', over: false })).toBe(true);
		expect(isRunningMatch({ type: 'ranked', over: true, score: 'B+RESIGN' })).toBe(false);
	});

	it('a review or demonstration without a final result may be a clone of a running game', () => {
		expect(isRunningMatch({ type: 'demonstration', over: false })).toBe(true);
		expect(isRunningMatch({ type: 'review', over: false, score: 'UNFINISHED' })).toBe(true);
		expect(isRunningMatch({ type: 'review', over: false, score: 3.5 })).toBe(false);
		expect(isRunningMatch({ type: 'rengo_review', over: false, score: 'W+TIME' })).toBe(false);
	});

	it('knows which scores end a game', () => {
		expect(hasFinalScore(0.5)).toBe(true);
		expect(hasFinalScore('NO_RESULT')).toBe(true);
		expect(hasFinalScore('UNKNOWN')).toBe(false);
		expect(hasFinalScore(undefined)).toBe(false);
	});

	it('a loaded archive game carries its result in the game summary (Codex, 05.12.2026)', () => {
		const summary = { timestamp: 't', type: 'ranked' as const, rules: { size: 19 }, players: {} };
		expect(
			isRunningMatch({ type: 'review', over: false, summary: { ...summary, score: 'B+RESIGN' } })
		).toBe(false);
		expect(isRunningMatch({ type: 'review', over: false, summary })).toBe(true);
	});

	it("takes the archive's result of a loaded game when the review lacks it (06.12.2026)", () => {
		const review = { type: 'review' as const, over: false };
		expect(isRunningMatch(review)).toBe(true);
		expect(isRunningMatch(review, 'W+RESIGN')).toBe(false);
		// An unfinished archive game stays closed to KataGo: it can be resumed.
		expect(isRunningMatch(review, 'UNFINISHED')).toBe(true);
		// A played game is never freed by an archive result.
		expect(isRunningMatch({ type: 'ranked', over: false }, 'W+RESIGN')).toBe(true);
	});

	it('never frees an unfinished or adjourned game (Codex, 06.12.2026)', () => {
		const summary = {
			timestamp: 't',
			type: 'ranked' as const,
			rules: { size: 19 },
			players: {},
			score: 'UNFINISHED' as const
		};
		expect(isRunningMatch({ type: 'review', over: false, summary })).toBe(true);
		expect(isRunningMatch({ type: 'review', over: false, summary }, 'UNFINISHED')).toBe(true);
		expect(isRunningMatch({ type: 'review', over: false, score: 'UNFINISHED' }, 'W+RESIGN')).toBe(
			true
		);
		expect(isRunningMatch({ type: 'ranked', over: true, adjourned: true })).toBe(true);
		expect(
			isRunningMatch({ type: 'review', over: false, adjourned: true, summary }, 'W+RESIGN')
		).toBe(true);
	});

	it("frees a finished archive game loaded as a review, though KGS's summary says UNFINISHED (09.12.2026)", () => {
		// kgs-protocol.log 09.12.2026 21:58:30: archive "S+Aufgabe", the loaded
		// review came with summary.score=UNFINISHED - "Lokal betrachten" said
		// "läuft noch".
		const summary = {
			timestamp: 't',
			type: 'ranked' as const,
			rules: { size: 19 },
			players: {},
			score: 'UNFINISHED' as const
		};
		expect(isRunningMatch({ type: 'review', over: false, summary }, 'B+RESIGN')).toBe(false);
		// Only for a review: a played game is never freed by an archive result.
		expect(isRunningMatch({ type: 'ranked', over: false, summary }, 'B+RESIGN')).toBe(true);
	});

	it('frees my own game once it is over, though its header still says UNFINISHED (06.12.2026)', () => {
		const summary = {
			timestamp: 't',
			type: 'ranked' as const,
			rules: { size: 19 },
			players: {},
			score: 'UNFINISHED' as const
		};
		expect(isRunningMatch({ type: 'ranked', over: true, score: 16.5, summary })).toBe(false);
		expect(isRunningMatch({ type: 'ranked', over: false, summary })).toBe(true);
	});

	it('knows an adjourned game by KGS flag, or by moves with no action and no clock running (08.12.2026)', () => {
		const move = [{ action: 'MOVE', user: { name: 'anna' } }] as GameChannel['actions'];
		const tree = parseSgf('(;SZ[9];B[ee];W[cc])');
		const played = { ...tree, activeNode: getMainLine(tree)[2] };
		const stopped = { white: { time: 300 }, black: { time: 280 } };
		expect(isAdjournedGame({ over: false, actions: move })).toBe(false); // running
		expect(isAdjournedGame({ over: false })).toBe(false); // nothing known yet
		expect(isAdjournedGame({ over: false, adjourned: true })).toBe(true);
		expect(isAdjournedGame({ over: true, adjourned: true })).toBe(false);
		// Moves played, nobody may act, no clock runs: adjourned.
		expect(isAdjournedGame({ over: false, actions: [], clocks: stopped, tree: played })).toBe(true);
		// The opponent to move: no action for us, but the opponent's clock runs.
		const running = { ...stopped, black: { time: 280, running: true } };
		expect(isAdjournedGame({ over: false, actions: [], clocks: running, tree: played })).toBe(
			false
		);
		// A new game before its first move (user, 08.12.2026): never.
		const fresh = parseSgf('(;SZ[9])');
		expect(isAdjournedGame({ over: false, actions: [], clocks: stopped, tree: fresh })).toBe(false);
		// A paused game is no adjourned one; clocks not known yet: wait.
		const paused = { ...stopped, white: { time: 300, paused: true } };
		expect(isAdjournedGame({ over: false, actions: [], clocks: paused, tree: played })).toBe(false);
		expect(isAdjournedGame({ over: false, actions: [], tree: played })).toBe(false);
	});
});
