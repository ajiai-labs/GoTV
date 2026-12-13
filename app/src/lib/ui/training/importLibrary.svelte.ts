// The imported games GoTV keeps a copy of (model/importedGames.ts), read
// once and shared: the list under KataGo-Training, "Bereits importiert" on
// Nachspielen and "Zur Partie" of an exercise from an imported game.
import {
	addImportFile,
	deleteImportFile,
	listImports,
	readImportFile
} from '#lib/model/importedGames.ts';
import type { ImportedFile } from '#lib/model/importedGames.ts';
import { readImport, saveImportChoice } from '#lib/model/trainingImport.ts';
import type { ImportChoice, ImportFile } from '#lib/model/trainingImport.ts';

// The newest ones; a folder can hold thousands.
const SHOWN = 200;

export type LibraryEntry = { file: ImportedFile; text: string; game: ImportFile };

class ImportLibrary {
	entries = $state.raw<Array<LibraryEntry>>([]);
	loaded = $state(false);
	failed = $state(false);
	#loading: Promise<void> | null = null;

	refresh(): Promise<void> {
		this.#loading = (async () => {
			const listed = await listImports();
			// Not readable now: the list stays as it was, and says so.
			this.failed = listed === null;
			if (listed === null) return;
			const files = listed.slice(0, SHOWN);
			const entries: Array<LibraryEntry> = [];
			for (const file of files) {
				const text = await readImportFile(file.name);
				if (text === null) continue;
				const game = readImport(file.name, text, new Set(), new Set(), []);
				entries.push({ file, text, game: { ...game, stored: file.name } });
			}
			this.entries = entries;
			this.loaded = true;
		})();
		return this.#loading;
	}

	// Loaded once, then as it is.
	ready(): Promise<void> {
		return this.#loading ?? this.refresh();
	}

	// The copy of a game: by the key of its evaluation or its fingerprint.
	find(key: string): LibraryEntry | null {
		return (
			this.entries.find((entry) => entry.game.key === key || entry.game.fingerprint === key) ?? null
		);
	}

	// A copy of a file, with what it is (own game / study material).
	async add(name: string, text: string, fingerprint: string, choice: ImportChoice) {
		const stored = await addImportFile(name, text);
		if (stored) saveImportChoice(fingerprint, choice);
		await this.refresh();
		return stored;
	}

	// Gone already (the list was older than the folder - user video
	// 13.12.2026: "ließ sich nicht löschen"): that is done too.
	async delete(file: ImportedFile) {
		const done = await deleteImportFile(file);
		await this.refresh();
		// Gone already counts as done - but only when the list was read.
		return (
			done ||
			(!this.failed &&
				!this.entries.some(
					(entry) => entry.file.name === file.name && entry.file.modified === file.modified
				))
		);
	}
}

export const importLibrary = new ImportLibrary();
