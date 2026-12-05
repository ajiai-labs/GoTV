// Gebietskarte (user, 05.12.2026): KataGo's ownership of every point - who
// will own it at the end, from -1 (white) to +1 (black). Shown as squares:
// the surer, the bigger; a stone KataGo gives to the other side is dead and
// gets the owner's square on top. Replaying finished games only, like all
// KataGo help.
import type { BoardState } from './types';

export type OwnershipSquare = {
	x: number;
	y: number;
	owner: 'black' | 'white';
	// 0..1: how sure KataGo is.
	strength: number;
	// A stone that belongs to the other side at the end.
	dead: boolean;
};

// Below this, a point counts as open (no square).
const MIN_SHOWN = 0.2;
// A stone this surely owned by the other side counts as dead.
const DEAD_FROM = 0.5;

export function ownershipSquares(
	ownership: ArrayLike<number> | null | undefined,
	board: BoardState
): Array<OwnershipSquare> {
	const size = board.length;
	if (!ownership || ownership.length !== size * size) return [];
	const squares: Array<OwnershipSquare> = [];
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			const value = ownership[y * size + x];
			if (!Number.isFinite(value) || Math.abs(value) < MIN_SHOWN) continue;
			const owner = value > 0 ? 'black' : 'white';
			const stone = board[y][x];
			// An own stone needs no square; another's stone only when dead.
			if (stone === owner) continue;
			const dead = !!stone && Math.abs(value) >= DEAD_FROM;
			if (stone && !dead) continue;
			squares.push({ x, y, owner, strength: Math.min(1, Math.abs(value)), dead });
		}
	}
	return squares;
}

// Points per side by ownership, as KataGo sees the end (rounded).
export function ownershipTotals(
	ownership: ArrayLike<number> | null | undefined
): { black: number; white: number } | null {
	if (!ownership || !ownership.length) return null;
	let black = 0;
	let white = 0;
	for (let i = 0; i < ownership.length; i++) {
		const value = ownership[i];
		if (value > 0) black += value;
		else white -= value;
	}
	return { black: Math.round(black), white: Math.round(white) };
}
