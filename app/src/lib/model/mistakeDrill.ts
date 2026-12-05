// Fehler-Drill (user, 01.12.2026): after "Ganze Partie auswerten" the
// decisive mistakes become exercises - GoTV shows the position before the
// mistake without KataGo's suggestions, you place a move, and KataGo says
// how good it was compared with the game move and its own best move. Only
// for finished games (KataGo never helps a running game).
import type { GameMistake, KataGoAnalysis } from './KataGoEngine';
import type { GameTree, PlayerColor } from './types';
import { pointsBehind } from './kataGoLabels';

export type DrillMove = { x: number; y: number; color: PlayerColor };

// The move a node plays, or null (pass, setup, root).
export function nodeMove(tree: GameTree, nodeId: number): DrillMove | null {
	const node = tree.nodes[nodeId];
	const prop = node?.props.find((item) => item.name === 'MOVE') as
		{ loc?: { x: number; y: number } | 'PASS'; color?: PlayerColor } | undefined;
	if (!prop || !prop.loc || prop.loc === 'PASS' || !prop.color) return null;
	return { x: prop.loc.x, y: prop.loc.y, color: prop.color };
}

export type DrillVerdict = 'best' | 'good' | 'better' | 'notBetter' | 'gameMove';

export type DrillResult = {
	verdict: DrillVerdict;
	// Points the move gives away against KataGo's best move.
	pointsLost: number;
};

// How good the move placed in the position before the mistake was. `before`:
// KataGo on that position; `after`: on the position after the move - needed
// only when the move is not among KataGo's candidates.
export function judgeDrillMove(
	mistake: Pick<GameMistake, 'pointsLost' | 'nodeId'>,
	moveNode: number,
	move: DrillMove,
	before: KataGoAnalysis,
	after: KataGoAnalysis | null
): DrillResult | null {
	if (moveNode === mistake.nodeId) return { verdict: 'gameMove', pointsLost: mistake.pointsLost };
	const listed = before.moves.find((item) => item.x === move.x && item.y === move.y);
	let pointsLost: number;
	if (listed) {
		// Against KataGo's best move, as on the board and in the list - not
		// KataGo's pointsLost, which measures against the position's value.
		pointsLost = before.moves.length ? pointsBehind(before.moves[0], listed, move.color) : 0;
	} else {
		if (!after || !before.moves.length) return null;
		// Leads are black's; a move of white gives away what black gains.
		const best = before.moves[0].scoreLead;
		pointsLost = move.color === 'black' ? best - after.scoreLead : after.scoreLead - best;
	}
	pointsLost = Math.max(0, pointsLost);
	const verdict: DrillVerdict =
		pointsLost < 0.5
			? 'best'
			: pointsLost < Math.min(2, mistake.pointsLost / 2)
				? 'good'
				: pointsLost < mistake.pointsLost
					? 'better'
					: 'notBetter';
	return { verdict, pointsLost };
}
