// The KataGo nets kept on this device (IndexedDB), so they are there again
// after a restart (user, 05.12.2026): the strong net b18 and one file of your
// own, side by side - choosing the small one deletes neither (13.12.2026).
import { del, get, keys, set } from 'idb-keyval';

// The strong net GoTV offers: one version of b18, checked with GoTV. Both local
// services fetch exactly this file (/desktop/katago-net).
export const STRONG_NET = {
	file: 'kata1-b18c384nbt-s9996604416-d4316597426.bin.gz',
	url: 'https://media.katagotraining.org/uploaded/networks/models/kata1/kata1-b18c384nbt-s9996604416-d4316597426.bin.gz',
	size: 97898094,
	sha256: '9d7a6afed8ff5b74894727e156f04f0cd36060a24824892008fbb6e0cba51f1d',
	// its netFingerprint
	id: '97898094-56b95c3aa93864e7'
};

export type NetSlot = 'strong' | 'own';
export type NetChoice = 'small' | NetSlot;

// 'gotv.katagoNet' held the only net before 13.12.2026.
const NET_KEYS: Record<NetSlot, string> = {
	own: 'gotv.katagoNet',
	strong: 'gotv.katagoNetStrong'
};
// Which one is used, and the name of the own file.
const CHOICE_KEY = 'gotv.katagoModel';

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

export async function loadSavedNet(slot: NetSlot = 'own'): Promise<SavedNet | null> {
	try {
		const value: unknown = await get(NET_KEYS[slot]);
		if (!isStoredNet(value)) return null;
		const data = value.data instanceof Blob ? value.data : new Blob([value.data]);
		return { name: value.name, data };
	} catch {
		return null;
	}
}

// Which nets are there, without reading 98 MB.
export async function storedNets(): Promise<Array<NetSlot>> {
	try {
		const stored = await keys();
		return (['strong', 'own'] as const).filter((slot) => stored.includes(NET_KEYS[slot]));
	} catch {
		return [];
	}
}

// false: the browser refused (no space, private window) - the net then
// counts only until the page closes.
export async function saveNet(name: string, data: Blob, slot: NetSlot = 'own'): Promise<boolean> {
	try {
		const stored: StoredNet = { name, data: await data.arrayBuffer() };
		await set(NET_KEYS[slot], stored);
		return true;
	} catch {
		return false;
	}
}

// false: it is still there
export async function forgetSavedNet(slot: NetSlot = 'own'): Promise<boolean> {
	try {
		await del(NET_KEYS[slot]);
		return true;
	} catch {
		return false;
	}
}

// null: never chosen here since there are two (then: the one net kept before)
export function loadNetChoice(): { choice: NetChoice; own: string | null } | null {
	try {
		const value = JSON.parse(localStorage.getItem(CHOICE_KEY) || 'null') as {
			choice?: unknown;
			own?: unknown;
		} | null;
		const choice = (['small', 'strong', 'own'] as const).find((item) => item === value?.choice);
		return choice ? { choice, own: typeof value?.own === 'string' ? value.own : null } : null;
	} catch {
		return null;
	}
}

export function saveNetChoice(choice: NetChoice, own: string | null) {
	try {
		localStorage.setItem(CHOICE_KEY, JSON.stringify({ choice, own }));
	} catch {
		// not remembered without storage
	}
}

export async function isStrongNet(data: ArrayBuffer): Promise<boolean> {
	if (data.byteLength !== STRONG_NET.size) return false;
	const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
	return [...hash].map((byte) => byte.toString(16).padStart(2, '0')).join('') === STRONG_NET.sha256;
}

const SAMPLE_BYTES = 65536;

// Which net a file is, by its content: two nets can have the same file name
// (ChatGPT review, 12.12.2026). Size plus a hash of three samples - compressed
// weights differ everywhere, and 98 MB need not be read for it.
export async function netFingerprint(data: Blob, name: string): Promise<string> {
	const subtle = globalThis.crypto?.subtle;
	if (!subtle) return `${data.size}-${name}`; // only on pages without https
	const middle = Math.floor(data.size / 2);
	const samples = new Blob([
		data.slice(0, SAMPLE_BYTES),
		data.slice(middle, middle + SAMPLE_BYTES),
		data.slice(Math.max(0, data.size - SAMPLE_BYTES))
	]);
	const hash = new Uint8Array(await subtle.digest('SHA-256', await samples.arrayBuffer()));
	return (
		`${data.size}-` +
		[...hash.slice(0, 8)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
	);
}
