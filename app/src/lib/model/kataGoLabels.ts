// KataGo's candidates on the board (user, 05.12.2026): in each circle the
// win rate and the score lead - for the player to move, as Lizzie and
// KaTrain show them, so the best move for "me" is the highest number - and
// the colour from how many points the move loses against the best one.
// Off (setting in the KataGo panel): the ranks 1-5 as before.
import type { KataGoMove } from './KataGoEngine';
import type { BoardState, PlayerColor } from './types';

export type MoveTone = 'best' | 'good' | 'fair' | 'poor';

export type MoveLabel = {
	x: number;
	y: number;
	text: string;
	sub?: string;
	tone?: MoveTone;
	// The move the game played here (a ring around it).
	ring?: boolean;
	// Rated on request, not one of KataGo's suggestions (dashed outline).
	rated?: boolean;
	// Your answer in "Züge finden" (a see-through stone).
	own?: PlayerColor;
};

// Points lost against KataGo's best move: up to 1 good, up to 3 fair.
export function moveTone(index: number, pointsLost: number): MoveTone {
	if (index === 0) return 'best';
	if (pointsLost <= 1) return 'good';
	if (pointsLost <= 3) return 'fair';
	return 'poor';
}

// "+1.3" / "−0.4" in the locale's digits, from the mover's side.
export function formatLead(lead: number, locale: string): string {
	const text = Math.abs(lead).toLocaleString(locale, {
		minimumFractionDigits: 1,
		maximumFractionDigits: 1
	});
	return (lead < 0 ? '−' : '+') + text;
}

// How many points a move loses against the best one, for the side to move
// (KataGo's own pointsLost measures against the position's value).
export function pointsBehind(best: KataGoMove, move: KataGoMove, toMove: PlayerColor): number {
	const sign = toMove === 'black' ? 1 : -1;
	return Math.max(0, sign * (best.scoreLead - move.scoreLead));
}

export function kataGoLabels(
	moves: Array<KataGoMove>,
	board: BoardState,
	options: {
		values: boolean;
		toMove: PlayerColor;
		locale: string;
		// Moves rated on request (the game's move, "Zug bewerten").
		rated?: Array<KataGoMove>;
		// The game's move here, ringed.
		gameMove?: { x: number; y: number } | null;
	}
): Array<MoveLabel> {
	const rated = (options.rated ?? []).filter(
		(move) => !moves.some((candidate) => candidate.x === move.x && candidate.y === move.y)
	);
	const ring = (move: { x: number; y: number }) =>
		!!options.gameMove && options.gameMove.x === move.x && options.gameMove.y === move.y;
	const labels = candidateLabels(moves, board, options).map((label) =>
		ring(label) ? { ...label, ring: true } : label
	);
	if (!moves.length) return labels;
	for (const move of rated) {
		if (!board[move.y] || board[move.y][move.x]) continue;
		const black = options.toMove === 'black';
		const behind = pointsBehind(moves[0], move, options.toMove);
		labels.push({
			x: move.x,
			y: move.y,
			...(options.values
				? {
						text: String(Math.round((black ? move.winRate : 1 - move.winRate) * 100)),
						sub: formatLead(black ? move.scoreLead : -move.scoreLead, options.locale),
						tone: moveTone(1, behind)
					}
				: { text: '•' }),
			rated: true,
			...(ring(move) ? { ring: true } : {})
		});
	}
	return labels;
}

function candidateLabels(
	moves: Array<KataGoMove>,
	board: BoardState,
	options: { values: boolean; toMove: PlayerColor; locale: string }
): Array<MoveLabel> {
	const black = options.toMove === 'black';
	const moverLead = (move: KataGoMove) => (black ? move.scoreLead : -move.scoreLead);
	// Points lost against KataGo's first (best) move, from the mover's side
	// (KataGo's own pointsLost did not match the side to move: colours were
	// off with white to move, 05.12.2026).
	const bestLead = moves.length ? moverLead(moves[0]) : 0;
	return moves.flatMap((move, index) => {
		// Only empty points (a candidate on a stone would hide it).
		if (!board[move.y] || board[move.y][move.x]) return [];
		if (!options.values) return [{ x: move.x, y: move.y, text: String(index + 1) }];
		const winRate = black ? move.winRate : 1 - move.winRate;
		const lead = moverLead(move);
		return [
			{
				x: move.x,
				y: move.y,
				text: String(Math.round(winRate * 100)),
				sub: formatLead(lead, options.locale),
				tone: moveTone(index, Math.max(0, bestLead - lead))
			}
		];
	});
}
