// 01.12.2026: the web version fell over ("Cannot read properties of undefined
// (reading 'some')") when a stream's board chat opened - the restored state of
// an older GoTV had no friends list.
import { describe, expect, it, vi } from 'vitest';

// What an older GoTV left in the browser: no friends list (added 25.11.),
// no mailbox, one value saved as undefined.
vi.mock('idb-keyval', () => ({
	get: vi.fn(() => Promise.resolve({ nav: 'tv', autoRelogin: undefined })),
	set: vi.fn(() => Promise.resolve())
}));

import { AppStore } from './AppStore';
import { isOnList } from './community';
import { getInitialState, handleMessage } from './index';

describe('a state saved by an older GoTV', () => {
	it('gets the lists it lacks, also ones saved as undefined', () => {
		const state = handleMessage(getInitialState(), {
			type: 'RESTORE_APP_STATE',
			appState: { nav: 'tv', friends: undefined, mailbox: undefined }
		});
		expect(state.friends).toEqual([]);
		expect(state.mailbox).toEqual([]);
		expect(state.nav).toBe('tv');
	});

	it('has nobody on a list that is not there', () => {
		expect(isOnList(undefined, 'censored', 'troll')).toBe(false);
		expect(isOnList([{ type: 'censored', name: 'troll' }], 'censored', 'Troll')).toBe(true);
	});

	it('restores the saved state over the full state of this GoTV', async () => {
		const store = new AppStore(handleMessage, getInitialState());
		const restored = await new Promise<ReturnType<typeof store.getState>>((done) =>
			store.restoreSavedState('savedAppState', done)
		);
		expect(restored.nav).toBe('tv');
		expect(restored.friends).toEqual([]);
		expect(restored.mailbox).toEqual([]);
		expect(restored.autoRelogin).toBe(false);
	});
});
