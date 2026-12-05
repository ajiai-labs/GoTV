import { afterEach, describe, expect, it, vi } from 'vitest';

describe('kataGoBoardValues', () => {
	afterEach(() => {
		window.localStorage.clear();
		vi.resetModules();
	});

	it('is on by default, also when the old key saved "off" (05.12.2026)', async () => {
		window.localStorage.setItem('gotv.katagoValues', '0');
		const { kataGoBoardValues } = await import('./kataGoBoardValues.svelte.ts');
		expect(kataGoBoardValues.on).toBe(true);
		kataGoBoardValues.set(false);
		expect(window.localStorage.getItem('gotv.katagoBoardValues')).toBe('0');
	});
});
