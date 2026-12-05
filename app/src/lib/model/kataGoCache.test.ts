import { describe, expect, it } from 'vitest';
import { AnalysisCache, analysisKey } from './kataGoCache.ts';
import type { KataGoAnalysis } from './KataGoEngine.ts';

const RESULT: KataGoAnalysis = {
	winRate: 0.5,
	scoreLead: 0,
	visits: 100,
	moves: [],
	toPlay: 'black',
	backend: 'wasm'
};

describe('analysis cache', () => {
	it('keys by net, visits, region and position', () => {
		const base = analysisKey('pos', 'small.bin.gz', 100, null);
		expect(analysisKey('pos', 'blob:b18', 100, null)).not.toBe(base);
		expect(analysisKey('pos', 'small.bin.gz', 400, null)).not.toBe(base);
		expect(
			analysisKey('pos', 'small.bin.gz', 100, { xMin: 0, xMax: 3, yMin: 0, yMax: 3 })
		).not.toBe(base);
		expect(analysisKey('other', 'small.bin.gz', 100, null)).not.toBe(base);
		expect(analysisKey('pos', 'small.bin.gz', 100, null)).toBe(base);
	});

	it('forgets the least recently used answer first', () => {
		const cache = new AnalysisCache();
		for (let i = 0; i < 300; i++) cache.set('k' + i, RESULT);
		cache.get('k0'); // used again: stays
		cache.set('new', RESULT);
		expect(cache.get('k0')).toBe(RESULT);
		expect(cache.get('k1')).toBeUndefined();
		expect(cache.get('new')).toBe(RESULT);
	});
});
