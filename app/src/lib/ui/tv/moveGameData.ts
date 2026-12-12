// A KGS game is remembered under its channel until KGS's archive knows the
// result, then under its record (recordKey.ts). What was kept meanwhile moves
// along (Codex review, 12.12.2026) - unless the record already has its own.
import { renameMoments } from '#lib/model/learningMoments.ts';
import { renameReplay } from '#lib/model/ReplayProgress.ts';
import { renameEvaluation } from '#lib/model/savedEvaluations.ts';
import { keptMoments } from './keptMoments.svelte.ts';

export function moveGameData(from: string, to: string, url: string) {
	renameReplay(from, to, url);
	renameEvaluation(from, to);
	if (keptMoments.list.some((moment) => moment.game === from)) {
		renameMoments(from, to, url);
		keptMoments.reload();
	}
}
