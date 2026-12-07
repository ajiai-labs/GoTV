// "Wo gehen die Punkte verloren?" (Codex and DeepSeek ideas, 07.12.2026):
// KataGo's ownership after its best move against the ownership after the
// game's move, from the same position. The difference shows WHERE the move
// cost points - often at a group far from both first moves - not only how
// many. Seen from the side to move: positive = this point is lost with the
// game's move, negative = won there instead.

export type SwingSquare = {
	x: number;
	y: number;
	// -1 .. 1 (half the ownership difference, which runs from -2 to 2)
	value: number;
};

// Below this, the two moves hardly differ at the point (no square).
const MIN_SHOWN = 0.3;

export function swingSquares(
	best: ArrayLike<number> | null | undefined,
	played: ArrayLike<number> | null | undefined,
	size: number,
	color: 'black' | 'white'
): Array<SwingSquare> {
	if (!best || !played || best.length !== size * size || played.length !== size * size) return [];
	const sign = color === 'black' ? 1 : -1;
	const squares: Array<SwingSquare> = [];
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			const i = y * size + x;
			const diff = (best[i] - played[i]) * sign;
			if (!Number.isFinite(diff) || Math.abs(diff) < MIN_SHOWN) continue;
			squares.push({ x, y, value: Math.max(-1, Math.min(1, diff / 2)) });
		}
	}
	return squares;
}
