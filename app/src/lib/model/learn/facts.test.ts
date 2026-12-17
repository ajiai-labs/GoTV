import { describe, expect, it } from 'vitest';
import { moveFacts } from './facts.ts';
import { fromRows } from './position.ts';

const facts = (rows: Array<string>, x: number, y: number) => {
	const found = moveFacts(fromRows(rows), { x, y }, 'black');
	if (!found) throw new Error('not playable');
	return found;
};

describe('learn: what a move did', () => {
	it('captures and atari', () => {
		expect(facts(['OX.', '...', '...'], 0, 1).captured).toHaveLength(1);
		const atari = facts(['.....', '.XO..', '..X..', '.....', '.....'], 2, 0);
		expect(atari.captured).toEqual([]);
		expect(atari.atari.map((group) => group.liberties)).toEqual([[{ x: 3, y: 1 }]]);
		expect(facts(['.....', '..O..', '.....', '.....', '.....'], 2, 0).atari).toEqual([]);
	});

	it('an own group out of atari, or left in it', () => {
		const rows = ['.....', '.OXO.', '..O..', '.....', '.....'];
		expect(facts(rows, 2, 0).rescued).toMatchObject({ from: 1, to: 2 });
		expect(facts(rows, 2, 0).missedAtari).toEqual([]);
		const away = facts(rows, 4, 4);
		expect(away.rescued).toBeNull();
		expect(away.missedAtari.map((group) => group.stones)).toEqual([[{ x: 2, y: 1 }]]);
		// Taking the attacker rescues as well.
		expect(facts(['.OX..', 'OXOX.', '.O...', '.....', '.....'], 2, 2).rescued).not.toBeNull();
	});

	it('self-atari, connecting, filling an own eye', () => {
		expect(facts(['.O...', '.....', '.....', '.....', '.....'], 0, 0).selfAtari).toBe(true);
		expect(facts(['.....', '.....', '.....', '.....', '.....'], 0, 0).selfAtari).toBe(false);
		expect(facts(['.....', '.X.X.', '.....', '.....', '.....'], 2, 1).connected).toBe(2);
		expect(facts(['.....', '.X...', '.....', '.....', '.....'], 2, 1).connected).toBe(0);
		expect(facts(['.X...', 'XX...', '.....', '.....', '.....'], 0, 0).filledEye).toBe(true);
		expect(facts(['.X...', 'X....', '.....', '.....', '.....'], 1, 1).filledEye).toBe(false);
	});

	it('null for a move that is not allowed', () => {
		expect(moveFacts(fromRows(['X..', '...', '...']), { x: 0, y: 0 }, 'black')).toBeNull();
	});
});
