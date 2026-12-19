// "Partien auswählen" in a KGS profile (Nutzer 19.12.2026: a favourite's or a
// team mate's games, ticked, into the training - "Keep it simple"): the
// ticked finished games come from KGS's public archive through the local
// server (as "Mit KataGo analysieren"), one after the other, and go the way
// of an imported file - a copy in the import folder, always study material of
// both colours, never in your own statistics (own games have "Meine Partien auf
// KGS"). Desktop apps only: the archive sends no CORS for the web version.
import { hasFinalScore } from '#lib/model/game/fairPlay.ts';
import { localSgfUrl } from '#lib/model/myGames.ts';
import {
	IMPORT_RUN_LIMIT,
	readImport,
	type ImportChoice,
	type ImportFile
} from '#lib/model/trainingImport.ts';
import type { GameSummary } from '#lib/model/types.ts';

// as many as one run of imported files takes (the graphics card works a while)
export const ARCHIVE_PICK_LIMIT = IMPORT_RUN_LIMIT;
// between two games: KGS's archive gets one quiet request after the other
export const ARCHIVE_PAUSE_MS = 1000;
const PLAYED = ['ranked', 'free', 'tournament', 'teaching'];
// what an archive game becomes: study material, the mistakes of both colours
export const STUDY: ImportChoice = { mine: false, side: 'both' };

// finished, public, with a final result - never a running game (Fair Play)
export function canPick(summary: GameSummary): boolean {
	if (summary.inPlay || summary.private || !PLAYED.includes(summary.type)) return false;
	return hasFinalScore(summary.score) && summary.score !== 'NO_RESULT';
}

export function archiveFileName(summary: GameSummary): string {
	const name = (role: 'black' | 'white') => summary.players[role]?.name ?? '?';
	return `${summary.timestamp.slice(0, 10)} ${name('black')}-${name('white')}.sgf`;
}

export type ArchiveFetch = {
	files: Array<ImportFile>;
	// fetched, but nothing to evaluate (done before, no moves …)
	skipped: Array<ImportFile>;
	// KGS gave no record
	failed: Array<GameSummary>;
	// evaluated before as an own KGS game: not fetched again
	known: Array<GameSummary>;
	stopped: boolean;
};

export async function fetchArchiveGames(
	summaries: ReadonlyArray<GameSummary>,
	deps: {
		fetchText: (url: string) => Promise<string | null>;
		pause: (ms: number) => Promise<unknown>;
		// keys of games already evaluated (trainingRun.games)
		evaluated: Set<string>;
		onProgress?: (done: number, total: number) => unknown;
		shouldStop?: () => boolean;
	}
): Promise<ArchiveFetch> {
	const result: ArchiveFetch = { files: [], skipped: [], failed: [], known: [], stopped: false };
	const seen = new Set<string>();
	for (const [index, summary] of summaries.entries()) {
		if (deps.shouldStop?.()) {
			result.stopped = true;
			break;
		}
		const url = localSgfUrl(summary);
		if (deps.evaluated.has(url)) {
			result.known.push(summary);
			deps.onProgress?.(index + 1, summaries.length);
			continue;
		}
		if (index > 0) await deps.pause(ARCHIVE_PAUSE_MS);
		const text = await deps.fetchText(url);
		if (text === null) result.failed.push(summary);
		else {
			const read = readImport(archiveFileName(summary), text, deps.evaluated, seen, []);
			const file = { ...read, choice: STUDY };
			(file.status === 'ready' ? result.files : result.skipped).push(file);
		}
		deps.onProgress?.(index + 1, summaries.length);
	}
	return result;
}
