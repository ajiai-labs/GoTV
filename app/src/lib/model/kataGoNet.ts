// A stronger KataGo net chosen from disk stays in this browser (IndexedDB),
// so it is there again after a restart (user, 05.12.2026). Nothing leaves the
// computer: the file goes from the file picker into the browser's own store.
import { del, get, set } from 'idb-keyval';

const NET_KEY = 'gotv.katagoNet';

export type SavedNet = { name: string; data: Blob };

// Stored as plain bytes: WebKit (Safari, iPad) refuses a File/Blob in
// IndexedDB in some setups (found in CI, 05.12.2026); an ArrayBuffer works
// everywhere. A Blob saved by an earlier version is read as well.
type StoredNet = { name: string; data: ArrayBuffer | Blob };

function isStoredNet(value: unknown): value is StoredNet {
	const net = value as StoredNet | null;
	return (
		!!net &&
		typeof net.name === 'string' &&
		(net.data instanceof ArrayBuffer || net.data instanceof Blob)
	);
}

export async function loadSavedNet(): Promise<SavedNet | null> {
	try {
		const value: unknown = await get(NET_KEY);
		if (!isStoredNet(value)) return null;
		const data = value.data instanceof Blob ? value.data : new Blob([value.data]);
		return { name: value.name, data };
	} catch {
		return null;
	}
}

// false: the browser refused (no space, private window) - the net then
// counts only until the page closes.
export async function saveNet(file: File): Promise<boolean> {
	try {
		const stored: StoredNet = { name: file.name, data: await file.arrayBuffer() };
		await set(NET_KEY, stored);
		return true;
	} catch {
		return false;
	}
}

export async function forgetSavedNet(): Promise<void> {
	try {
		await del(NET_KEY);
	} catch {
		// nothing stored: nothing to forget
	}
}
