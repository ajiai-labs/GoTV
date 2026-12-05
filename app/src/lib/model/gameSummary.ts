// Who played better (user, 05.12.2026): after "Ganze Partie auswerten", per
// colour the average points a move lost and how many moves lost a lot. From
// the network's view of every position (no search) - the small net swings
// in ko fights, so this is an estimate, as the curve itself.
import type { PositionEval } from './KataGoEngine.ts';
import type { GameTree, PlayerColor } from './types.ts';

// A move that loses this many points or more counts as a big mistake.
export const BIG_LOSS_POINTS = 3;

export type PlayerSummary = {
	color: PlayerColor;
	moves: number;
	averageLoss: number;
	bigLosses: number;
};

function moveColor(tree: GameTree, nodeId: number): PlayerColor | null {
	const move = tree.nodes[nodeId]?.props.find((prop) => prop.name === 'MOVE') as
		{ color?: string } | undefined;
	return move?.color === 'black' || move?.color === 'white' ? move.color : null;
}

export function playerSummaries(
	evals: Array<PositionEval>,
	tree: GameTree
): Record<PlayerColor, PlayerSummary> {
	const sums = {
		black: { color: 'black' as const, moves: 0, loss: 0, bigLosses: 0 },
		white: { color: 'white' as const, moves: 0, loss: 0, bigLosses: 0 }
	};
	for (let i = 1; i < evals.length; i++) {
		const before = evals[i - 1].scoreLead;
		const after = evals[i].scoreLead;
		const color = moveColor(tree, evals[i].nodeId);
		if (!color || !isFinite(before) || !isFinite(after)) continue;
		// The lead is black's: black loses when it falls, white when it rises.
		const lost = Math.max(0, color === 'black' ? before - after : after - before);
		const sum = sums[color];
		sum.moves++;
		sum.loss += lost;
		if (lost >= BIG_LOSS_POINTS) sum.bigLosses++;
	}
	const summary = (sum: (typeof sums)['black'] | (typeof sums)['white']): PlayerSummary => ({
		color: sum.color,
		moves: sum.moves,
		averageLoss: sum.moves ? sum.loss / sum.moves : 0,
		bigLosses: sum.bigLosses
	});
	return { black: summary(sums.black), white: summary(sums.white) };
}

// The mistake shown before / after the current move, for "voriger/nächster
// Fehler": a mistake is shown at the position before it (move - 1).
export function neighbourMistakes<T extends { move: number }>(
	mistakes: Array<T>,
	currentMove: number
): { previous: T | null; next: T | null } {
	const sorted = [...mistakes].sort((a, b) => a.move - b.move);
	return {
		previous: sorted.findLast((mistake) => mistake.move - 1 < currentMove) ?? null,
		next: sorted.find((mistake) => mistake.move - 1 > currentMove) ?? null
	};
}
