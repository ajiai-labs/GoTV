// The KataGo net in use, shared by every KataGo panel of the page (the
// engine is one per page). A stronger net chosen from disk is kept in this
// browser and used again after a restart (lib/model/kataGoNet.ts).
import { DEFAULT_MODEL_URL, getKataGoEngine } from '#lib/model/KataGoEngine.ts';
import { forgetSavedNet, loadSavedNet, netFingerprint, saveNet } from '#lib/model/kataGoNet.ts';

class KataGoNetState {
	// null: the small net that comes with GoTV
	name: string | null = $state(null);
	// which net it is, by the file's content (netFingerprint); null: the small one
	id: string | null = $state(null);
	// counts every change of the net - two files can have the same name
	revision: number = $state(0);
	// kept for the next start / the browser refused to keep it
	saved: boolean = $state(false);
	notSaved: boolean = $state(false);
}

export const kataGoNet = new KataGoNetState();

let objectUrl: string | null = null;
let restoring: Promise<void> | null = null;

function use(name: string, data: Blob, id: string) {
	if (objectUrl) URL.revokeObjectURL(objectUrl);
	objectUrl = URL.createObjectURL(data);
	getKataGoEngine().setModelUrl(objectUrl);
	kataGoNet.name = name;
	kataGoNet.id = id;
	kataGoNet.revision++;
}

// Every choice gets a number, and the browser store is written strictly
// one job after the other: a late save, a late forget or a late read never
// brings back a net that was changed meanwhile (Codex follow-up, 05.12.2026).
let choice = 0;
let store: Promise<unknown> = Promise.resolve();
function inOrder<T>(job: () => Promise<T>): Promise<T> {
	const next = store.then(job, job);
	store = next.catch(() => {});
	return next;
}

// Once per page: the kept net, if there is one - unless a net was chosen
// (or the small one) while it was read.
export function restoreKataGoNet(): Promise<void> {
	// A net chosen already: nothing to read, the analysis need not wait for
	// its save (Codex, 05.12.2026).
	if (choice > 0 || kataGoNet.name) return Promise.resolve();
	const at = choice;
	restoring ??= inOrder(loadSavedNet).then(async (net) => {
		if (!net) return;
		const id = await netFingerprint(net.data, net.name);
		if (kataGoNet.name || choice !== at) return;
		use(net.name, net.data, id);
		kataGoNet.saved = true;
	});
	return restoring;
}

export async function chooseKataGoNet(file: File): Promise<void> {
	const mine = ++choice;
	const id = await netFingerprint(file, file.name);
	if (mine !== choice) return; // another choice was quicker
	use(file.name, file, id);
	kataGoNet.saved = false;
	kataGoNet.notSaved = false;
	const saved = await inOrder(() => saveNet(file));
	if (mine !== choice) return; // a newer choice decides what is kept
	kataGoNet.saved = saved;
	kataGoNet.notSaved = !saved;
}

export async function useSmallKataGoNet(): Promise<void> {
	choice++;
	if (objectUrl) URL.revokeObjectURL(objectUrl);
	objectUrl = null;
	getKataGoEngine().setModelUrl(DEFAULT_MODEL_URL);
	kataGoNet.name = null;
	kataGoNet.id = null;
	kataGoNet.revision++;
	kataGoNet.saved = false;
	kataGoNet.notSaved = false;
	await inOrder(forgetSavedNet);
}

// Tests: start again as a fresh page.
export function resetKataGoNetForTests() {
	restoring = null;
	choice = 0;
	if (objectUrl) URL.revokeObjectURL(objectUrl);
	objectUrl = null;
	getKataGoEngine().setModelUrl(DEFAULT_MODEL_URL);
	kataGoNet.name = null;
	kataGoNet.id = null;
	kataGoNet.saved = false;
	kataGoNet.notSaved = false;
}
