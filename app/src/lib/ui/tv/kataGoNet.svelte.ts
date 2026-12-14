// The KataGo net in use, shared by every KataGo panel of the page (the
// engine is one per page): the small one that comes with GoTV, the strong b18
// or a file of your own. The latter two stay on this device and are there
// after a restart (lib/model/kataGoNet.ts).
import { DEFAULT_MODEL_URL, getKataGoEngine } from '#lib/model/KataGoEngine.ts';
import {
	forgetSavedNet,
	loadNetChoice,
	loadSavedNet,
	netFingerprint,
	saveNet,
	saveNetChoice,
	storedNets,
	STRONG_NET,
	type NetChoice,
	type NetSlot
} from '#lib/model/kataGoNet.ts';

class KataGoNetState {
	// null: the small net that comes with GoTV
	name: string | null = $state(null);
	// which net it is, by the file's content (netFingerprint); null: the small one
	id: string | null = $state(null);
	choice: NetChoice = $state('small');
	// counts every change of the net - two files can have the same name
	revision: number = $state(0);
	// kept on this device, in use or not; own: the file's name
	strong: boolean = $state(false);
	own: string | null = $state(null);
	// the one in use is being written / the browser refused to keep it
	saving: boolean = $state(false);
	notSaved: boolean = $state(false);
	// a kept one is being read (98 MB take a moment)
	loading: boolean = $state(false);
}

export const kataGoNet = new KataGoNetState();

let objectUrl: string | null = null;
let restoring: Promise<void> | null = null;

function use(slot: NetSlot, name: string, data: Blob, id: string) {
	if (objectUrl) URL.revokeObjectURL(objectUrl);
	objectUrl = URL.createObjectURL(data);
	getKataGoEngine().setModelUrl(objectUrl);
	kataGoNet.name = name;
	kataGoNet.id = id;
	kataGoNet.choice = slot;
	kataGoNet.saving = kataGoNet.notSaved = false;
	kataGoNet.revision++;
}

// Every choice gets a number, and the browser store is written strictly
// one job after the other: a late save, a late forget or a late read never
// brings back a net that was changed meanwhile (Codex follow-up, 05.12.2026).
let choice = 0;
// The kept net being read to be used, and for which choice: a later choice
// has nothing to do with it any more.
let reading: { slot: NetSlot; choice: number } | null = null;
let store: Promise<unknown> = Promise.resolve();
function inOrder<T>(job: () => Promise<T>): Promise<T> {
	const next = store.then(job, job);
	store = next.catch(() => {});
	return next;
}

// Only a net that is kept: one the browser refused would otherwise name an
// older file in the same place for the next start (Codex review, 14.12.2026).
function remember() {
	if (kataGoNet.saving || kataGoNet.notSaved) return;
	saveNetChoice(kataGoNet.choice, kataGoNet.own);
}

function noteStored(slot: NetSlot, name: string | null) {
	if (slot === 'strong') kataGoNet.strong = name !== null;
	else kataGoNet.own = name;
}

// Before 13.12.2026 there was one net, whatever it was: b18 gets its place.
async function takeOverOldNet(): Promise<{ choice: NetChoice; own: string | null }> {
	const net = await loadSavedNet('own');
	if (!net) return { choice: 'small', own: null };
	if ((await netFingerprint(net.data, net.name)) !== STRONG_NET.id) {
		return { choice: 'own', own: net.name };
	}
	// Not enough room for a moment with both: it stays where it is.
	if (!(await saveNet(STRONG_NET.file, net.data, 'strong'))) {
		return { choice: 'own', own: net.name };
	}
	await forgetSavedNet('own');
	return { choice: 'strong', own: null };
}

// Once per page: what is kept, and the net used last - unless another was
// chosen while it was read.
export function restoreKataGoNet(): Promise<void> {
	// A net chosen already: nothing to read, the analysis need not wait for
	// its save (Codex, 05.12.2026).
	if (choice > 0 || kataGoNet.name) return Promise.resolve();
	const at = choice;
	restoring ??= inOrder(async () => {
		const known = loadNetChoice();
		const last = known ?? (await takeOverOldNet());
		const stored = await storedNets();
		kataGoNet.strong = stored.includes('strong');
		kataGoNet.own = stored.includes('own')
			? (last.own ?? (await loadSavedNet('own'))?.name ?? null)
			: null;
		// Another net chosen meanwhile did not know what is kept here.
		if (choice !== at) remember();
		else if (!known && stored.length) saveNetChoice(last.choice, kataGoNet.own);
		if (last.choice === 'small' || !stored.includes(last.choice)) return null;
		if (choice === at) {
			kataGoNet.loading = true;
			reading = { slot: last.choice, choice: at };
		}
		return { slot: last.choice, net: await loadSavedNet(last.choice) };
	})
		.then(async (found) => {
			if (!found?.net) return;
			const { slot, net } = found;
			const id = await netFingerprint(net.data, net.name);
			if (kataGoNet.name || choice !== at) return;
			use(slot, net.name, net.data, id);
		})
		.finally(() => {
			if (choice === at) kataGoNet.loading = false;
		});
	return restoring;
}

// A file from the disk or just downloaded: used at once, kept for later. The
// strong net is recognised by its content, whatever the file is called.
export async function chooseKataGoNet(file: File): Promise<void> {
	const mine = ++choice;
	// A kept one still being read is not waited for any more.
	kataGoNet.loading = false;
	const id = await netFingerprint(file, file.name);
	if (mine !== choice) return; // another choice was quicker
	const slot: NetSlot = id === STRONG_NET.id ? 'strong' : 'own';
	const name = slot === 'strong' ? STRONG_NET.file : file.name;
	use(slot, name, file, id);
	kataGoNet.saving = true;
	const used = kataGoNet.revision;
	const saved = await inOrder(async () => {
		const done = await saveNet(name, file, slot);
		if (done) noteStored(slot, name);
		return done;
	});
	// Still the net in use - another may be read meanwhile, or was given up.
	if (kataGoNet.revision === used) {
		kataGoNet.saving = false;
		kataGoNet.notSaved = !saved;
	}
	if (saved) remember();
}

// Counts the choices made by the user, for a download that takes a while.
export const netChoices = () => choice;

// The strong net arrived, but another one was chosen meanwhile: kept for
// later, the one in use stays. False: the browser refused to keep it.
export async function keepStrongNet(data: Blob): Promise<boolean> {
	const saved = await inOrder(async () => {
		const done = await saveNet(STRONG_NET.file, data, 'strong');
		if (done) noteStored('strong', STRONG_NET.file);
		return done;
	});
	return saved;
}

// One kept before; it stays with the net in use if it cannot be read.
export async function useKeptKataGoNet(slot: NetSlot): Promise<void> {
	if (kataGoNet.choice === slot) return;
	const mine = ++choice;
	kataGoNet.loading = true;
	reading = { slot, choice: mine };
	const net = await inOrder(() => loadSavedNet(slot));
	if (!net) noteStored(slot, null);
	const id = net && (await netFingerprint(net.data, net.name));
	if (mine !== choice) return;
	kataGoNet.loading = false;
	if (!net || !id) return;
	use(slot, net.name, net.data, id);
	remember();
}

function small() {
	if (objectUrl) URL.revokeObjectURL(objectUrl);
	objectUrl = null;
	getKataGoEngine().setModelUrl(DEFAULT_MODEL_URL);
	kataGoNet.name = null;
	kataGoNet.id = null;
	kataGoNet.choice = 'small';
	kataGoNet.saving = kataGoNet.notSaved = kataGoNet.loading = false;
}

// The other nets stay on the device.
export function useSmallKataGoNet() {
	choice++;
	small();
	kataGoNet.revision++;
	remember();
}

// "vom Gerät löschen": 98 MB free again.
export async function removeKataGoNet(slot: NetSlot): Promise<void> {
	// Being read to be used: not any more (Codex review, 14.12.2026).
	if (kataGoNet.loading && reading?.slot === slot && reading.choice === choice) {
		choice++;
		kataGoNet.loading = false;
	}
	if (kataGoNet.choice === slot) {
		// Not a choice of its own: a net chosen just before still gets its turn
		// (Codex review, 14.12.2026).
		const loading = kataGoNet.loading;
		small();
		kataGoNet.loading = loading;
		kataGoNet.revision++;
	}
	if (await inOrder(() => forgetSavedNet(slot))) noteStored(slot, null);
	remember();
}

// Tests: start again as a fresh page.
export function resetKataGoNetForTests() {
	restoring = null;
	choice = 0;
	small();
	kataGoNet.strong = false;
	kataGoNet.own = null;
}
