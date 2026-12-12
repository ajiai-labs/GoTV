// A KGS game is remembered under its channel until KGS's archive knows the
// result, then under its record (recordKey.ts). What was kept meanwhile moves
// along (Codex review, 12.12.2026), together with what the record already has.
import { renameMoments } from '#lib/model/learningMoments.ts';
import { renameReplay } from '#lib/model/ReplayProgress.ts';
import { mergeVariationEntries, type VariationEntry } from '#lib/model/ReplayVariation.ts';
import { renameEvaluation } from '#lib/model/savedEvaluations.ts';
import type { GameTree } from '#lib/model/types.ts';
import { keptMoments } from './keptMoments.svelte.ts';

// False: not everything fits, the game stays as it was under its old key.
export function moveGameData(from: string, to: string, url: string, tree: GameTree): boolean {
	const merge = (own: Array<VariationEntry>, other: Array<VariationEntry>) =>
		mergeVariationEntries(tree, own, other);
	if (!renameReplay(from, to, url, merge)) return false;
	renameEvaluation(from, to);
	if (keptMoments.list.some((moment) => moment.game === from)) {
		renameMoments(from, to, url);
		keptMoments.reload();
	}
	return true;
}
