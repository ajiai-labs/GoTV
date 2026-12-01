// A program part of an older published version that is gone: reload once.
import { describe, expect, it, vi } from 'vitest';
import { RELOAD_GUARD_MS, isStaleAppError, reloadOnce } from './staleApp';

function memoryStorage() {
	const data = new Map<string, string>();
	return {
		getItem: (key: string) => data.get(key) ?? null,
		setItem: (key: string, value: string) => void data.set(key, value)
	};
}

describe('stale app', () => {
	it('knows a failed module load in Chrome, Safari and Firefox', () => {
		expect(
			isStaleAppError(new TypeError('Failed to fetch dynamically imported module: x.js'))
		).toBe(true);
		expect(isStaleAppError(new TypeError('Importing a module script failed.'))).toBe(true);
		expect(isStaleAppError(new TypeError('error loading dynamically imported module'))).toBe(true);
		expect(
			isStaleAppError(new TypeError("Cannot read properties of undefined (reading 'some')"))
		).toBe(false);
	});

	it('reloads once, not again right after', () => {
		const storage = memoryStorage();
		const reload = vi.fn();
		expect(reloadOnce(storage, reload, 1000)).toBe(true);
		expect(reloadOnce(storage, reload, 2000)).toBe(false);
		expect(reloadOnce(storage, reload, 1000 + RELOAD_GUARD_MS)).toBe(true);
		expect(reload).toHaveBeenCalledTimes(2);
	});
});
