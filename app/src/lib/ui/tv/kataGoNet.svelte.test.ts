import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getKataGoEngine } from '#lib/model/KataGoEngine.ts';
import {
	isStrongNet,
	loadSavedNet,
	netFingerprint,
	saveNet,
	STRONG_NET,
	storedNets
} from '#lib/model/kataGoNet.ts';
import {
	chooseKataGoNet,
	kataGoNet,
	removeKataGoNet,
	resetKataGoNetForTests,
	restoreKataGoNet,
	useKeptKataGoNet,
	useSmallKataGoNet
} from './kataGoNet.svelte.ts';
import { strongNet } from './strongNet.svelte.ts';

const net = (name: string) => new File([new Uint8Array(200_000)], name);

// A small file in the place of the 98 MB.
const REAL = { ...STRONG_NET };
const STRONG = new Uint8Array(150_000).map((_, at) => (at * 7) % 251);
async function pretendStrong() {
	const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', STRONG));
	Object.assign(STRONG_NET, {
		size: STRONG.length,
		sha256: [...hash].map((byte) => byte.toString(16).padStart(2, '0')).join(''),
		id: await netFingerprint(new Blob([STRONG]), 'x')
	});
}

// The page opened again.
async function restart() {
	resetKataGoNetForTests();
	await restoreKataGoNet();
}

beforeEach(async () => {
	await pretendStrong();
	resetKataGoNetForTests();
});

afterEach(async () => {
	vi.restoreAllMocks();
	strongNet.cancel();
	strongNet.failed = false;
	await removeKataGoNet('own');
	await removeKataGoNet('strong');
	localStorage.clear();
	resetKataGoNetForTests();
	Object.assign(STRONG_NET, REAL);
});

describe('the kept KataGo net when choices overtake each other (Codex, 05.12.2026)', () => {
	it('keeps the last of two quick choices', async () => {
		const first = chooseKataGoNet(net('a.bin.gz'));
		const second = chooseKataGoNet(net('b.bin.gz'));
		await Promise.all([first, second]);
		expect((await loadSavedNet())?.name).toBe('b.bin.gz');
		expect(kataGoNet.name).toBe('b.bin.gz');
	});

	it('stays with the small net chosen while a file was saved, also after a restart', async () => {
		const choosing = chooseKataGoNet(net('a.bin.gz'));
		await vi.waitFor(() => expect(kataGoNet.name).toBe('a.bin.gz'));
		useSmallKataGoNet();
		await choosing;
		expect(kataGoNet).toMatchObject({ name: null, choice: 'small', own: 'a.bin.gz' });
		await restart();
		expect(kataGoNet).toMatchObject({ name: null, choice: 'small', own: 'a.bin.gz' });
	});

	it('does not bring a kept net back that was given up while it was read', async () => {
		await saveNet('old.bin.gz', net('old.bin.gz'));
		const reading = restoreKataGoNet();
		useSmallKataGoNet();
		await reading;
		expect(kataGoNet.name).toBeNull();
		// Still known, and the small one stays after a restart.
		await restart();
		expect(kataGoNet).toMatchObject({ choice: 'small', own: 'old.bin.gz' });
	});

	it('counts every change of the net, also back to the same address', () => {
		const engine = getKataGoEngine();
		const before = engine.getModelEpoch();
		const url = engine.getModelUrl();
		engine.setModelUrl('blob:other');
		engine.setModelUrl(url);
		expect(engine.getModelEpoch()).toBe(before + 2);
	});

	it('knows a net by its content, not its name (ChatGPT review, 12.12.2026)', async () => {
		const file = (bytes: Array<number>, name = 'b18.bin.gz') =>
			new File([new Uint8Array(bytes)], name);
		await chooseKataGoNet(file([1, 2, 3]));
		const first = kataGoNet.id;
		expect(first).toMatch(/^3-[0-9a-f]{16}$/);
		await chooseKataGoNet(file([1, 2, 4]));
		expect(kataGoNet.id).not.toBe(first);
		await chooseKataGoNet(file([1, 2, 3], 'renamed.bin.gz'));
		expect(kataGoNet.id).toBe(first);
		useSmallKataGoNet();
		expect(kataGoNet.id).toBeNull();
	});
});

describe('the strong net and a file of your own side by side (13.12.2026)', () => {
	it('keeps both, whatever is in use, and changes between them', async () => {
		// Recognised by its content, whatever it is called.
		await chooseKataGoNet(new File([STRONG], 'download (1).gz'));
		expect(kataGoNet).toMatchObject({ choice: 'strong', name: STRONG_NET.file, strong: true });
		await chooseKataGoNet(net('mine.bin.gz'));
		expect(kataGoNet).toMatchObject({ choice: 'own', strong: true, own: 'mine.bin.gz' });
		await useKeptKataGoNet('strong');
		expect(kataGoNet).toMatchObject({ choice: 'strong', id: STRONG_NET.id });
		await restart();
		expect(kataGoNet).toMatchObject({ choice: 'strong', strong: true, own: 'mine.bin.gz' });

		// Deleted: the small one takes over, the own file stays.
		await removeKataGoNet('strong');
		expect(kataGoNet).toMatchObject({ choice: 'small', name: null, strong: false });
		expect(await storedNets()).toEqual(['own']);
	});

	it('does not use a net that was deleted while it was read (Codex, 14.12.2026)', async () => {
		await chooseKataGoNet(new File([STRONG], 'b18.gz'));
		useSmallKataGoNet();
		const reading = useKeptKataGoNet('strong');
		const removing = removeKataGoNet('strong');
		await Promise.all([reading, removing]);
		expect(kataGoNet).toMatchObject({
			choice: 'small',
			name: null,
			strong: false,
			loading: false
		});

		// The same while the page starts with it.
		await chooseKataGoNet(new File([STRONG], 'b18.gz'));
		resetKataGoNetForTests();
		// Deleted exactly while the file just read is being recognised.
		const digest = crypto.subtle.digest.bind(crypto.subtle);
		const deleting: Array<Promise<void>> = [];
		vi.spyOn(crypto.subtle, 'digest').mockImplementationOnce((...args) => {
			expect(kataGoNet.loading).toBe(true);
			deleting.push(removeKataGoNet('strong'));
			return digest(...args);
		});
		const starting = restoreKataGoNet();
		await starting;
		expect(deleting).toHaveLength(1);
		await Promise.all(deleting);
		expect(kataGoNet).toMatchObject({ choice: 'small', strong: false, loading: false });
	});

	it('keeps the file chosen just before the other net is deleted (Codex, 14.12.2026)', async () => {
		await chooseKataGoNet(new File([STRONG], 'b18.gz'));
		useSmallKataGoNet();
		await Promise.all([
			useKeptKataGoNet('strong'),
			chooseKataGoNet(net('mine.bin.gz')),
			removeKataGoNet('strong')
		]);
		expect(kataGoNet).toMatchObject({
			choice: 'own',
			name: 'mine.bin.gz',
			strong: false,
			loading: false,
			saving: false
		});
	});

	it('keeps the file chosen just before the net in use is deleted (Codex, 14.12.2026)', async () => {
		await chooseKataGoNet(new File([STRONG], 'b18.gz'));
		await Promise.all([chooseKataGoNet(net('mine.bin.gz')), removeKataGoNet('strong')]);
		expect(kataGoNet).toMatchObject({ choice: 'own', name: 'mine.bin.gz', strong: false });
		await restart();
		expect(kataGoNet).toMatchObject({ choice: 'own', name: 'mine.bin.gz', strong: false });

		// The other kept net, being read while the one in use is deleted.
		await chooseKataGoNet(new File([STRONG], 'b18.gz'));
		const reading = useKeptKataGoNet('own');
		const removing = removeKataGoNet('strong');
		expect(kataGoNet.loading).toBe(true);
		await Promise.all([reading, removing]);
		expect(kataGoNet).toMatchObject({ choice: 'own', strong: false, loading: false });
	});

	it('does not stay at "wird geöffnet" when a file cannot be read (Codex, 14.12.2026)', async () => {
		await chooseKataGoNet(new File([STRONG], 'b18.gz'));
		useSmallKataGoNet();
		const broken = net('broken.bin.gz');
		broken.slice = () => {
			throw new Error('gone');
		};
		const reading = useKeptKataGoNet('strong');
		const choosing = expect(chooseKataGoNet(broken)).rejects.toThrow('gone');
		await Promise.all([reading, choosing, removeKataGoNet('strong')]);
		expect(kataGoNet).toMatchObject({ choice: 'small', loading: false, saving: false });
	});

	it('is done saving although another net was looked at meanwhile (Codex, 14.12.2026)', async () => {
		await chooseKataGoNet(new File([STRONG], 'b18.gz'));
		const file = net('mine.bin.gz');
		const data = await file.arrayBuffer();
		let write: () => void = () => {};
		file.arrayBuffer = () => new Promise((done) => (write = () => done(data)));
		const choosing = chooseKataGoNet(file);
		await vi.waitFor(() => expect(kataGoNet.saving).toBe(true));
		const reading = useKeptKataGoNet('strong');
		const removing = removeKataGoNet('strong');
		write();
		await Promise.all([choosing, reading, removing]);
		expect(kataGoNet).toMatchObject({
			choice: 'own',
			name: 'mine.bin.gz',
			saving: false,
			notSaved: false
		});
		await restart();
		expect(kataGoNet).toMatchObject({ choice: 'own', name: 'mine.bin.gz' });
	});

	it('never starts with an older file in place of one the browser refused (Codex, 14.12.2026)', async () => {
		await chooseKataGoNet(net('old.bin.gz'));
		useSmallKataGoNet();
		const refused = net('new.bin.gz');
		refused.arrayBuffer = () => Promise.reject(new Error('no space'));
		let arrive: (response: Response) => void = () => {};
		vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise((resolve) => (arrive = resolve)));
		const run = strongNet.start();
		await chooseKataGoNet(refused);
		expect(kataGoNet).toMatchObject({ choice: 'own', name: 'new.bin.gz', notSaved: true });
		arrive(new Response(STRONG, { headers: { 'Content-Type': 'application/octet-stream' } }));
		await run;
		expect(kataGoNet.strong).toBe(true);
		await restart();
		expect(kataGoNet).toMatchObject({ choice: 'small', own: 'old.bin.gz', strong: true });

		// The same when the other net is deleted.
		await chooseKataGoNet(refused);
		await removeKataGoNet('strong');
		await restart();
		expect(kataGoNet).toMatchObject({ choice: 'small', own: 'old.bin.gz', strong: false });
	});

	it('takes over the one net kept before: b18 gets its place, another stays your own', async () => {
		await saveNet('kata1-b18.bin.gz', new Blob([STRONG]));
		await restart();
		expect(kataGoNet).toMatchObject({ choice: 'strong', strong: true, own: null });
		expect(await storedNets()).toEqual(['strong']);

		await removeKataGoNet('strong');
		localStorage.clear();
		await saveNet('b28.bin.gz', net('b28.bin.gz'));
		await restart();
		expect(kataGoNet).toMatchObject({ choice: 'own', name: 'b28.bin.gz', strong: false });
	});
});

describe('Herunterladen und verwenden (13.12.2026)', () => {
	const answer = (data: Uint8Array<ArrayBuffer>, type = 'application/octet-stream') =>
		vi
			.spyOn(globalThis, 'fetch')
			.mockResolvedValue(new Response(data, { headers: { 'Content-Type': type } }));

	it('fetches the strong net through the local service, keeps and uses it', async () => {
		const fetch = answer(STRONG);
		await strongNet.start();
		expect(fetch).toHaveBeenCalledWith(
			'/desktop/katago-net',
			expect.objectContaining({ headers: { 'X-GoTV-Net': '1' } })
		);
		expect(strongNet).toMatchObject({ running: false, failed: false, received: STRONG.length });
		expect(kataGoNet).toMatchObject({ choice: 'strong', strong: true, notSaved: false });
		await restart();
		expect(kataGoNet.choice).toBe('strong');
	});

	it('keeps it but leaves the net you chose meanwhile in use (Codex, 14.12.2026)', async () => {
		let arrive: (response: Response) => void = () => {};
		vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise((resolve) => (arrive = resolve)));
		const run = strongNet.start();
		await chooseKataGoNet(net('mine.bin.gz'));
		const revision = kataGoNet.revision;
		arrive(new Response(STRONG, { headers: { 'Content-Type': 'application/octet-stream' } }));
		await run;
		expect(strongNet).toMatchObject({ running: false, failed: false });
		expect(kataGoNet).toMatchObject({ choice: 'own', name: 'mine.bin.gz', strong: true, revision });
		await restart();
		expect(kataGoNet).toMatchObject({ choice: 'own', strong: true });
	});

	it('uses nothing that is not exactly this file', async () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		const changed = STRONG.slice();
		changed[70_000] ^= 1;
		for (const [data, type] of [
			[changed],
			[STRONG.slice(1)],
			[new Uint8Array(STRONG.length + 1)],
			// an older local service answers with the start page
			[STRONG, 'text/html']
		] as Array<[Uint8Array<ArrayBuffer>, string?]>) {
			answer(data, type);
			await strongNet.start();
			expect(strongNet).toMatchObject({ running: false, failed: true });
		}
		expect(kataGoNet).toMatchObject({ choice: 'small', strong: false });
		expect(await isStrongNet(changed.buffer)).toBe(false);
	});

	it('stops on "Abbrechen" without an error', async () => {
		let signal: AbortSignal | null | undefined;
		vi.spyOn(globalThis, 'fetch').mockImplementation(
			(_url, options) =>
				new Promise((_done, fail) => {
					signal = options?.signal;
					signal?.addEventListener('abort', () => fail(new Error('aborted')));
				})
		);
		const run = strongNet.start();
		expect(strongNet.running).toBe(true);
		strongNet.cancel();
		await run;
		expect(signal?.aborted).toBe(true);
		expect(strongNet).toMatchObject({ running: false, failed: false });
		expect(kataGoNet.choice).toBe('small');
	});
});
