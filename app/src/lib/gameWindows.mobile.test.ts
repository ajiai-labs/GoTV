import { afterEach, describe, expect, it, vi } from 'vitest';

// The Android app (VITE_MOBILE_VERSION): one window, games show in it.
vi.mock('./config', () => ({
	config: {
		basePath: '',
		apiUrl: '/json/access',
		dev: false,
		guestOnly: false,
		eventsRemoteFirst: true,
		mobile: true,
		mobileVersion: '0.1.0'
	},
	isDesktop: () => true
}));

describe('game windows on a phone (06.12.2026)', () => {
	afterEach(() => window.localStorage.clear());

	it('never opens game windows or the board overview, even if switched on before', async () => {
		window.localStorage.setItem('gotv.gameWindows', 'on');
		const { loadGameWindows } = await import('./gameWindows');
		expect(loadGameWindows()).toBe(false);
	});
});
