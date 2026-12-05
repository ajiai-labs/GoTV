// The KataGo net in use, shared by every KataGo panel of the page (the
// engine is one per page). A stronger net chosen from disk is kept in this
// browser and used again after a restart (lib/model/kataGoNet.ts).
import { DEFAULT_MODEL_URL, getKataGoEngine } from '#lib/model/KataGoEngine.ts';
import { forgetSavedNet, loadSavedNet, saveNet } from '#lib/model/kataGoNet.ts';

class KataGoNetState {
	// null: the small net that comes with GoTV
	name: string | null = $state(null);
	// counts every change of the net - two files can have the same name
	revision: number = $state(0);
	// kept for the next start / the browser refused to keep it
	saved: boolean = $state(false);
	notSaved: boolean = $state(false);
}

export const kataGoNet = new KataGoNetState();

let objectUrl: string | null = null;
let restoring: Promise<void> | null = null;

function use(name: string, data: Blob) {
	if (objectUrl) URL.revokeObjectURL(objectUrl);
	objectUrl = URL.createObjectURL(data);
	getKataGoEngine().setModelUrl(objectUrl);
	kataGoNet.name = name;
	kataGoNet.revision++;
}

// Once per page: the kept net, if there is one.
export function restoreKataGoNet(): Promise<void> {
	restoring ??= loadSavedNet().then((net) => {
		if (!net || kataGoNet.name) return;
		use(net.name, net.data);
		kataGoNet.saved = true;
	});
	return restoring;
}

// Every choice gets a number: a save that ends after another choice (or
// "Kleines Netz verwenden") must not bring the old net back.
let choice = 0;

export async function chooseKataGoNet(file: File): Promise<void> {
	const mine = ++choice;
	use(file.name, file);
	kataGoNet.saved = false;
	kataGoNet.notSaved = false;
	const saved = await saveNet(file);
	if (mine !== choice) {
		// overtaken: keep only what the newer choice keeps
		if (kataGoNet.name === null) await forgetSavedNet();
		return;
	}
	kataGoNet.saved = saved;
	kataGoNet.notSaved = !saved;
}

export async function useSmallKataGoNet(): Promise<void> {
	choice++;
	if (objectUrl) URL.revokeObjectURL(objectUrl);
	objectUrl = null;
	getKataGoEngine().setModelUrl(DEFAULT_MODEL_URL);
	kataGoNet.name = null;
	kataGoNet.revision++;
	kataGoNet.saved = false;
	kataGoNet.notSaved = false;
	await forgetSavedNet();
}

// Tests: start again as a fresh page.
export function resetKataGoNetForTests() {
	restoring = null;
	if (objectUrl) URL.revokeObjectURL(objectUrl);
	objectUrl = null;
	getKataGoEngine().setModelUrl(DEFAULT_MODEL_URL);
	kataGoNet.name = null;
	kataGoNet.saved = false;
	kataGoNet.notSaved = false;
}
