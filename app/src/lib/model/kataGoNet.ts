// A stronger KataGo net chosen from disk stays in this browser (IndexedDB),
// so it is there again after a restart (user, 05.12.2026). Nothing leaves the
// computer: the file goes from the file picker into the browser's own store.
import { del, get, set } from 'idb-keyval';

const NET_KEY = 'gotv.katagoNet';

export type SavedNet = { name: string; data: Blob };

function isSavedNet(value: unknown): value is SavedNet {
	const net = value as SavedNet | null;
	return !!net && typeof net.name === 'string' && net.data instanceof Blob;
}

export async function loadSavedNet(): Promise<SavedNet | null> {
	try {
		const value: unknown = await get(NET_KEY);
		return isSavedNet(value) ? value : null;
	} catch {
		return null;
	}
}

// false: the browser refused (no space, private window) - the net then
// counts only until the page closes.
export async function saveNet(file: File): Promise<boolean> {
	try {
		await set(NET_KEY, { name: file.name, data: file });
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
