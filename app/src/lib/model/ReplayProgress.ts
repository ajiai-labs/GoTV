// "Nachspielen fortsetzen": where the viewer stopped in each replayed game,
// personal bookmarks ("Hier verstehe ich den Kampf nicht") and the own and
// KataGo variations. Kept in this browser only (localStorage), for the most
// recent games.
import type { VariationEntry } from './ReplayVariation';
export type ReplayBookmark = {
	move: number;
	note: string;
};
export type ReplayProgress = {
	// Move number on the game's main line.
	move: number;
	title: string;
	// Set when the game can be reopened from its address.
	url?: string;
	updatedAt: number;
	bookmarks: Array<ReplayBookmark>;
	variations?: Array<VariationEntry>;
};
const STORAGE_KEY = 'gotv.replays';
export const MAX_REMEMBERED_GAMES = 30;
export const MAX_NOTE_LENGTH = 200;
// Variation moves kept per game (localStorage holds only a few MB).
export const MAX_VARIATION_MOVES = 400;
type Store = Record<string, ReplayProgress>;
// A stable key for SGF text without an address (file or paste).
export function getSgfTextKey(text: string): string {
	let hash = 5381;

	for (let i = 0; i < text.length; i++) {
		hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
	}

	return 'sgf:' + (hash >>> 0).toString(36) + ':' + text.length;
}

function readBookmarks(value: unknown): Array<ReplayBookmark> {
	const bookmarks: Array<ReplayBookmark> = [];

	if (Array.isArray(value)) {
		for (const raw of value) {
			if (
				raw &&
				typeof raw === 'object' &&
				typeof raw.move === 'number' &&
				typeof raw.note === 'string'
			) {
				bookmarks.push({
					move: raw.move,
					note: raw.note
				});
			}
		}
	}

	// One per move (a file can hold anything).
	return bookmarks.filter(
		(bookmark, index) => bookmarks.findIndex((other) => other.move === bookmark.move) === index
	);
}

// value is parsed JSON, checked field by field.
function readVariations(value: any): Array<VariationEntry> {
	const entries = [];

	if (Array.isArray(value)) {
		for (const raw of value) {
			if (
				raw &&
				typeof raw === 'object' &&
				Array.isArray(raw.path) &&
				raw.path.every(
					(index: unknown) => typeof index === 'number' && Number.isInteger(index) && index >= 0
				) &&
				Number.isInteger(raw.x) &&
				Number.isInteger(raw.y)
			) {
				const entry: VariationEntry = {
					path: raw.path.map(Number),
					x: raw.x,
					y: raw.y
				};

				if (typeof raw.comment === 'string') {
					entry.comment = raw.comment;
				}

				entries.push(entry);
			}
		}
	}

	return entries;
}

function readStore(): Store {
	try {
		return readStoreValue(JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}'));
	} catch {
		return {};
	}
}

// Parsed JSON, checked entry by entry.
function readStoreValue(value: unknown): Store {
	try {
		const data = value as Record<string, any>;

		if (!data || typeof data !== 'object' || Array.isArray(data)) {
			return {};
		}

		const store: Store = {};

		for (const key of Object.keys(data)) {
			const raw = data[key];

			if (raw && typeof raw === 'object' && typeof raw.move === 'number') {
				const progress: ReplayProgress = {
					move: raw.move,
					title: typeof raw.title === 'string' ? raw.title : '',
					updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0,
					bookmarks: readBookmarks(raw.bookmarks)
				};

				if (typeof raw.url === 'string') {
					progress.url = raw.url;
				}

				if (Array.isArray(raw.variations)) {
					progress.variations = readVariations(raw.variations);
				}

				store[key] = progress;
			}
		}

		return store;
	} catch {
		return {};
	}
}

// Only the most recent games are kept.
function writeStore(store: Store) {
	const keys = Object.keys(store)
		.sort((a, b) => store[b].updatedAt - store[a].updatedAt)
		.slice(0, MAX_REMEMBERED_GAMES);
	const kept: Store = {};

	for (const key of keys) {
		kept[key] = store[key];
	}

	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(kept));
	} catch {
		// storage disabled: nothing is remembered
	}
}

export function loadReplayProgress(key: string): ReplayProgress | null | undefined {
	return readStore()[key] || null;
}
// Both notes of the same move; merging again changes nothing.
function joinNotes(own: string, other: string): string {
	if (own.includes(other)) return own;
	return other.includes(own) ? other : `${own} · ${other}`;
}

// Two states of the same game: the move of the later one, the bookmarks and
// notes of both, the own variations - the other's only where there are none:
// mixing them needs the game itself (renameReplay).
export function mergeProgress(own: ReplayProgress, other: ReplayProgress): ReplayProgress {
	const later = other.updatedAt > own.updatedAt ? other : own;
	const notes = new Map(own.bookmarks.map(({ move, note }) => [move, note]));
	for (const { move, note } of other.bookmarks) {
		const mine = notes.get(move);
		notes.set(move, mine === undefined ? note : joinNotes(mine, note));
	}
	const merged: ReplayProgress = {
		...own,
		move: later.move,
		title: own.title || other.title,
		updatedAt: later.updatedAt,
		bookmarks: [...notes].map(([move, note]) => ({ move, note })).sort((a, b) => a.move - b.move)
	};
	const url = own.url ?? other.url;
	if (url) merged.url = url;
	if (!own.variations?.length && other.variations) merged.variations = other.variations;
	return merged;
}

// A backup into what is here: games only in the file fill the free places.
export function mergeReplayStores(own: unknown, incoming: unknown): Store {
	const mine = readStoreValue(own);
	const theirs = readStoreValue(incoming);
	const merged: Store = {};
	for (const key of Object.keys(mine)) {
		merged[key] = theirs[key] ? mergeProgress(mine[key], theirs[key]) : mine[key];
	}
	Object.keys(theirs)
		.filter((key) => !mine[key])
		.sort((a, b) => theirs[b].updatedAt - theirs[a].updatedAt)
		.slice(0, Math.max(0, MAX_REMEMBERED_GAMES - Object.keys(mine).length))
		.forEach((key) => (merged[key] = theirs[key]));
	return merged;
}

// The same game under another key (moveGameData.ts): both states together. The
// old entry goes only when all of it arrived; where variations do not fit or
// are too many for one game, it stays with them (Codex review, 12.12.2026).
export function renameReplay(
	from: string,
	to: string,
	url: string,
	// null: not all of them fit
	mergeVariations: (
		own: Array<VariationEntry>,
		other: Array<VariationEntry>
	) => Array<VariationEntry> | null
) {
	const store = readStore();
	const old = store[from];
	if (!old) return;
	const own = store[to];
	const merged: ReplayProgress = { ...(own ? mergeProgress(own, old) : old), url };
	let complete = true;
	if (old.variations?.length) {
		const variations = mergeVariations(own?.variations ?? [], old.variations);
		complete = !!variations && variations.length <= MAX_VARIATION_MOVES;
		if (complete && variations) merged.variations = variations;
		else if (own?.variations?.length) merged.variations = own.variations;
	}
	store[to] = merged;
	if (complete) delete store[from];
	writeStore(store);
}
export function saveReplayMove(
	key: string,
	move: number,
	title: string,
	url: string | null | undefined,
	now: number = Date.now()
) {
	const store = readStore();
	const old = store[key];
	store[key] = {
		...(old || {
			bookmarks: []
		}),
		move,
		title,
		updatedAt: now,
		...(url
			? {
					url
				}
			: {})
	};
	writeStore(store);
}
export function addReplayBookmark(
	key: string,
	move: number,
	note: string,
	now: number = Date.now()
): Array<ReplayBookmark> {
	const store = readStore();
	const old = store[key] || {
		move,
		title: '',
		updatedAt: now,
		bookmarks: []
	};
	const bookmarks = [
		...old.bookmarks.filter((bookmark) => bookmark.move !== move),
		{
			move,
			note: note.trim().slice(0, MAX_NOTE_LENGTH)
		}
	].sort((a, b) => a.move - b.move);
	store[key] = { ...old, bookmarks, updatedAt: now };
	writeStore(store);
	return bookmarks;
}
export function saveReplayVariations(
	key: string,
	variations: Array<VariationEntry>,
	now: number = Date.now()
) {
	const store = readStore();
	const old = store[key] || {
		move: 0,
		title: '',
		updatedAt: now,
		bookmarks: []
	};
	store[key] = { ...old, variations: variations.slice(0, MAX_VARIATION_MOVES), updatedAt: now };
	writeStore(store);
}
export function removeReplayBookmark(key: string, move: number): Array<ReplayBookmark> {
	const store = readStore();
	const old = store[key];

	if (!old) {
		return [];
	}

	const bookmarks = old.bookmarks.filter((bookmark) => bookmark.move !== move);
	store[key] = { ...old, bookmarks };
	writeStore(store);
	return bookmarks;
}
// Games that can be reopened, most recent first.
export function getRecentReplays(limit: number): Array<
	ReplayProgress & {
		key: string;
	}
> {
	const store = readStore();
	return Object.keys(store)
		.filter((key) => !!store[key].url)
		.map((key) => ({ ...store[key], key }))
		.sort((a, b) => b.updatedAt - a.updatedAt)
		.slice(0, limit);
}
