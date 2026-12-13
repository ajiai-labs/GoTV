// Imported games (13.12.2026, user: "einen zweiten Ordner für importierte
// Partien"): every SGF file brought into GoTV keeps a copy - in the desktop
// apps in a folder of its own (~/.local/share/gotv/importierte-partien, local
// service /desktop/imports), in the web version in this browser (IndexedDB).
// The training's evaluations stay where they are (trainingGames.ts); removing
// a game from the training and deleting its copy are two separate things.
import { del, get, set } from 'idb-keyval';
import { isDesktop } from '#lib/config.ts';
import { forgetGameMoments } from './learningMoments.ts';
import { forgetEvaluation } from './savedEvaluations.ts';
import { forgetTrainedGame } from './trainingGames.ts';

export type ImportedFile = { name: string; size: number; modified: number };

const LIST_KEY = 'gotv.importedFiles';
const FILE_PREFIX = 'gotv.importedSgf.';
const IMPORT_HEADER = { 'X-GoTV-Import': '1' };
const FORBIDDEN = /[/\\:*?"<>|]/g;
const MAX_NAME = 120;

// The name a new copy gets (as the local services do it).
export function cleanName(name: string): string {
	let base = [...(name.replace(/\\/g, '/').split('/').pop() ?? '')]
		.map((char) => (char.charCodeAt(0) < 32 ? ' ' : char))
		.join('')
		.replace(FORBIDDEN, ' ')
		.replace(/^[ .]+|[ .]+$/g, '');
	if (base.toLowerCase().endsWith('.sgf')) base = base.slice(0, -4).replace(/^[ .]+|[ .]+$/g, '');
	base = [...base].slice(0, MAX_NAME - 10).join('');
	return (base || 'Partie') + '.sgf';
}

// "x.sgf", else "x (2).sgf" …
export function freeName(wanted: string, taken: Set<string>): string {
	const stem = wanted.slice(0, -4);
	for (let number = 1; number < 1000; number++) {
		const name = number === 1 ? wanted : `${stem} (${number}).sgf`;
		if (!taken.has(name)) return name;
	}
	return `${stem} (${Date.now()}).sgf`;
}

const query = (name: string) => '?name=' + encodeURIComponent(name);

async function browserList(): Promise<Array<ImportedFile>> {
	try {
		const list: unknown = await get(LIST_KEY);
		return Array.isArray(list) ? (list as Array<ImportedFile>) : [];
	} catch {
		return [];
	}
}

export async function listImports(): Promise<Array<ImportedFile>> {
	if (!isDesktop()) return browserList();
	try {
		const response = await fetch('/desktop/imports', { cache: 'no-store' });
		if (!response.ok) return [];
		const data = (await response.json()) as { files?: Array<ImportedFile> };
		return Array.isArray(data.files) ? data.files : [];
	} catch {
		return [];
	}
}

export async function readImportFile(name: string): Promise<string | null> {
	if (!isDesktop()) {
		try {
			const text: unknown = await get(FILE_PREFIX + name);
			return typeof text === 'string' ? text : null;
		} catch {
			return null;
		}
	}
	try {
		const response = await fetch('/desktop/imports/file' + query(name), { cache: 'no-store' });
		return response.ok ? await response.text() : null;
	} catch {
		return null;
	}
}

// A copy of the file; the name it got, or null (not stored).
export async function addImportFile(name: string, text: string): Promise<string | null> {
	if (!isDesktop()) {
		try {
			const list = await browserList();
			const stored = freeName(cleanName(name), new Set(list.map((file) => file.name)));
			await set(FILE_PREFIX + stored, text);
			const entry = { name: stored, size: text.length, modified: Math.floor(Date.now() / 1000) };
			await set(LIST_KEY, [entry, ...list]);
			return stored;
		} catch {
			return null; // no IndexedDB (private window)
		}
	}
	try {
		const response = await fetch('/desktop/imports' + query(name), {
			method: 'POST',
			headers: { ...IMPORT_HEADER, 'Content-Type': 'application/x-go-sgf' },
			body: text
		});
		if (!response.ok) return null;
		const data = (await response.json()) as { name?: unknown };
		return typeof data.name === 'string' ? data.name : null;
	} catch {
		return null;
	}
}

// "SGF-Kopie löschen": only GoTV's copy; the training keeps its evaluation.
export async function deleteImportFile(name: string): Promise<boolean> {
	if (!isDesktop()) {
		try {
			const list = await browserList();
			await del(FILE_PREFIX + name);
			await set(
				LIST_KEY,
				list.filter((file) => file.name !== name)
			);
			return true;
		} catch {
			return false;
		}
	}
	try {
		const response = await fetch('/desktop/imports/remove' + query(name), {
			method: 'POST',
			headers: IMPORT_HEADER
		});
		return response.ok && ((await response.json()) as { ok?: boolean }).ok === true;
	} catch {
		return false;
	}
}

export async function openImportFolder(): Promise<boolean> {
	try {
		const response = await fetch('/desktop/imports/open', {
			method: 'POST',
			headers: IMPORT_HEADER
		});
		return response.ok;
	} catch {
		return false;
	}
}

// "Aus dem Training entfernen": the game's line in the statistics, the
// exercises made from it (with their learning state) and its evaluation.
// Positions kept by hand stay; the copy and the file elsewhere stay too.
export function removeFromTraining(key: string) {
	forgetTrainedGame(key);
	forgetGameMoments(key);
	forgetEvaluation(key);
}
