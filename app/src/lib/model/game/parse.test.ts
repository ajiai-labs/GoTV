import { describe, expect, it } from 'vitest';
import { parseFlatRules, parseGameChannel, parseGameSummary } from './parse';

// A game list entry as KGS sends it: the rules are fields of the channel.
const ENTRY = {
	channelId: 7,
	gameType: 'ranked',
	roomId: 1,
	moveNum: 12,
	size: 13,
	komi: 0,
	handicap: 2,
	players: { white: { name: 'anna', rank: '2d' }, black: { name: 'bert', rank: '1k' } }
};

describe('rules of a game list entry', () => {
	it('keeps size and handicap with komi 0 (they used to be dropped)', () => {
		const game = parseGameChannel(null, ENTRY);
		expect(game.rules).toEqual({ size: 13, komi: 0, handicap: 2 });
	});

	it('takes the time system and the rule set, if KGS sends them', () => {
		const rules = parseFlatRules({
			...ENTRY,
			rules: 'chinese',
			timeSystem: 'byo_yomi',
			mainTime: 1800,
			byoYomiTime: 30,
			byoYomiPeriods: 5
		});
		expect(rules).toEqual({
			size: 13,
			komi: 0,
			handicap: 2,
			rules: 'chinese',
			timeSystem: 'byo_yomi',
			mainTime: 1800,
			byoYomiTime: 30,
			byoYomiPeriods: 5
		});
		// The rule set as text never replaces the rules object.
		const game = parseGameChannel(null, { ...ENTRY, rules: 'chinese', timeSystem: 'absolute' });
		expect(game.rules).toMatchObject({ size: 13, rules: 'chinese', timeSystem: 'absolute' });
	});

	it('keeps the time of a joined game when the list sends the entry again', () => {
		const joined = parseGameChannel(null, ENTRY);
		joined.rules = { ...joined.rules!, timeSystem: 'byo_yomi', mainTime: 600 };
		const again = parseGameChannel(joined, { ...ENTRY, moveNum: 13 });
		expect(again.rules).toMatchObject({ size: 13, timeSystem: 'byo_yomi', mainTime: 600 });
	});

	it('leaves entries without rules alone', () => {
		expect(parseFlatRules({ channelId: 1, gameType: 'challenge' })).toBeNull();
	});

	it('keeps the time rules of an archive summary when KGS sends them (review 01.12.2026)', () => {
		const summary = parseGameSummary({
			gameType: 'ranked',
			timestamp: '2026-11-30T20:00:00.000Z',
			size: 19,
			komi: 6.5,
			timeSystem: 'byo_yomi',
			mainTime: 600,
			byoYomiTime: 30,
			byoYomiPeriods: 5,
			players: {}
		});
		expect(summary.rules).toMatchObject({
			timeSystem: 'byo_yomi',
			mainTime: 600,
			byoYomiPeriods: 5
		});
		expect(parseGameSummary({ gameType: 'free', size: 9, komi: 5.5, players: {} }).rules).toEqual({
			size: 9,
			komi: 5.5
		});
	});
});

describe('parseGameSummary - a draw (Codex, 05.12.2026)', () => {
	it('keeps the score 0 (jigo) - else a finished archive game counts as running', () => {
		const summary = parseGameSummary({
			gameType: 'ranked',
			timestamp: '2026-12-05T10:00:00Z',
			size: 19,
			players: {},
			score: 0
		});
		expect(summary.score).toBe(0);
	});
});

describe('changes KGS sends later (report of 14.12.2026)', () => {
	const RULES = { name: 'RULES', size: 9, komi: 0.5, rules: 'japanese', mainTime: 600 };
	const stone = (x: number, y: number) => ({ name: 'ADDSTONE', color: 'black', loc: { x, y } });
	const move = (color: string, x: number, y: number) => ({ name: 'MOVE', color, loc: { x, y } });
	const join = (sgfEvents: Array<Record<string, unknown>>) =>
		parseGameChannel(null, { type: 'GAME_JOIN', channelId: 7, gameType: 'ranked', sgfEvents });
	const update = (game: ReturnType<typeof join>, sgfEvents: Array<Record<string, unknown>>) =>
		parseGameChannel(game, { type: 'GAME_UPDATE', channelId: 7, sgfEvents });
	const stonesAt = (game: ReturnType<typeof join>, nodeId: number) =>
		game
			.tree!.computedState[nodeId].board.flatMap((row, y) =>
				row.map((color, x) => (color ? `${color} ${x},${y}` : ''))
			)
			.filter(Boolean);
	// Two handicap stones, two moves, and a variation at move 2.
	const game = () =>
		join([
			{ type: 'PROP_GROUP_ADDED', nodeId: 0, props: [RULES, stone(2, 2), stone(6, 6)] },
			{ type: 'CHILD_ADDED', nodeId: 0, childNodeId: 1 },
			{ type: 'PROP_ADDED', nodeId: 1, prop: move('white', 4, 4) },
			{ type: 'CHILD_ADDED', nodeId: 1, childNodeId: 2 },
			{ type: 'PROP_ADDED', nodeId: 2, prop: move('black', 5, 5) },
			{ type: 'CHILD_ADDED', nodeId: 1, childNodeId: 3, position: 1 },
			{ type: 'PROP_ADDED', nodeId: 3, prop: move('black', 3, 3) },
			{ type: 'ACTIVATED', nodeId: 2 }
		]);

	it('shows the board without what KGS took away, in every line after it', () => {
		const changed = update(game(), [{ type: 'PROP_REMOVED', nodeId: 0, prop: stone(6, 6) }]);
		expect(stonesAt(changed, 0)).toEqual(['black 2,2']);
		expect(stonesAt(changed, 2)).toEqual(['black 2,2', 'white 4,4', 'black 5,5']);
		expect(stonesAt(changed, 3)).toEqual(['black 2,2', 'black 3,3', 'white 4,4']);
	});

	it('adds stones that come late to every line', () => {
		const changed = update(game(), [{ type: 'PROP_ADDED', nodeId: 0, prop: stone(0, 0) }]);
		expect(stonesAt(changed, 2)).toContain('black 0,0');
		expect(stonesAt(changed, 3)).toContain('black 0,0');
	});

	it('takes over a changed property and no other one', () => {
		const left = (color: string, float: number) => ({ name: 'TIMELEFT', color, float });
		const before = update(game(), [
			{ type: 'PROP_GROUP_ADDED', nodeId: 2, props: [left('black', 90), left('white', 80)] }
		]);
		const changed = update(before, [{ type: 'PROP_CHANGED', nodeId: 2, prop: left('white', 70) }]);
		expect(changed.tree!.computedState[2]).toMatchObject({ blackTimeLeft: 90, whiteTimeLeft: 70 });
		const recoloured = update(game(), [
			{ type: 'PROP_CHANGED', nodeId: 1, prop: move('black', 4, 4) }
		]);
		expect(stonesAt(recoloured, 2)).toContain('black 4,4');
	});

	it('takes a mark off the board again (review)', () => {
		const mark = { name: 'TRIANGLE', loc: { x: 1, y: 1 } };
		const marked = update(game(), [{ type: 'PROP_ADDED', nodeId: 2, prop: mark }]);
		expect(marked.tree!.computedState[2].markup.marks[1]?.[1]).toBe('triangle');
		const cleared = update(marked, [{ type: 'PROP_REMOVED', nodeId: 2, prop: mark }]);
		expect(cleared.tree!.computedState[2].markup.marks[1]?.[1]).toBeUndefined();
	});
});
