import { afterEach, describe, expect, it } from 'vitest';
import { getKataGoEngine } from '#lib/model/KataGoEngine.ts';
import { loadSavedNet, saveNet } from '#lib/model/kataGoNet.ts';
import {
	chooseKataGoNet,
	kataGoNet,
	resetKataGoNetForTests,
	restoreKataGoNet,
	useSmallKataGoNet
} from './kataGoNet.svelte.ts';

const net = (name: string) => new File([new Uint8Array(200_000)], name);

describe('the kept KataGo net when choices overtake each other (Codex, 05.12.2026)', () => {
	afterEach(async () => {
		await useSmallKataGoNet();
		resetKataGoNetForTests();
	});

	it('keeps the last of two quick choices', async () => {
		resetKataGoNetForTests();
		const first = chooseKataGoNet(net('a.bin.gz'));
		const second = chooseKataGoNet(net('b.bin.gz'));
		await Promise.all([first, second]);
		expect((await loadSavedNet())?.name).toBe('b.bin.gz');
		expect(kataGoNet.name).toBe('b.bin.gz');
	});

	it('keeps nothing when the small net was chosen while saving', async () => {
		resetKataGoNetForTests();
		const choosing = chooseKataGoNet(net('a.bin.gz'));
		const small = useSmallKataGoNet();
		await Promise.all([choosing, small]);
		expect(await loadSavedNet()).toBeNull();
		expect(kataGoNet.name).toBeNull();
	});

	it('does not bring a kept net back that was given up while it was read', async () => {
		await saveNet(net('old.bin.gz'));
		resetKataGoNetForTests();
		const reading = restoreKataGoNet();
		const small = useSmallKataGoNet();
		await Promise.all([reading, small]);
		expect(kataGoNet.name).toBeNull();
	});

	it('counts every change of the net, also back to the same address', () => {
		const engine = getKataGoEngine();
		const before = engine.getModelEpoch();
		const url = engine.getModelUrl();
		engine.setModelUrl('blob:other');
		engine.setModelUrl(url);
		expect(engine.getModelEpoch()).toBe(before + 2);
	});
});
