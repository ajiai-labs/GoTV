// Verbindungsbericht (user, 01.12.2026): logouts by KGS and broken
// connections with their reason, kept in the browser.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppActions } from './AppActions';
import { AppStore } from './AppStore';
import {
	CONNECTION_LOG_KEY,
	appendEvent,
	classifyLogout,
	loadConnectionLog,
	summarize
} from './connectionLog';
import { getInitialState, handleMessage } from './index';
import type { KgsClient } from './KgsClient';
import type { AppState } from './types';

const DAY = 24 * 60 * 60_000;

describe('connection log', () => {
	beforeEach(() => localStorage.clear());

	it('names the reasons KGS gives', () => {
		expect(classifyLogout('Internal error ...: Unknown channel 109815803')).toBe('unknownChannel');
		expect(classifyLogout('Internal error ...: java.lang.NullPointerException')).toBe(
			'internalError'
		);
		expect(classifyLogout('The connection to the server has been closed unexpectedly.')).toBe(
			'closed'
		);
		expect(classifyLogout(undefined)).toBe('elsewhere');
	});

	it('keeps 30 days and counts today and the week, not logging in elsewhere', () => {
		const now = new Date(2026, 11, 1, 22, 0).getTime();
		let log = appendEvent([], { at: now - 40 * DAY, kind: 'closed' }, now);
		log = appendEvent(log, { at: now - 3 * DAY, kind: 'unknownChannel' }, now);
		log = appendEvent(log, { at: now - 60_000, kind: 'internalError' }, now);
		log = appendEvent(log, { at: now - 30_000, kind: 'elsewhere' }, now);
		expect(log).toHaveLength(3); // the old one went
		const summary = summarize(log, now);
		expect(summary.today).toBe(1);
		expect(summary.week).toBe(2);
		expect(summary.byKind).toEqual({ unknownChannel: 1, internalError: 1, elsewhere: 1 });
		expect(summary.recent[0].kind).toBe('elsewhere');
	});

	it('notes a logout by KGS and the automatic login, never "Abmelden" by hand', async () => {
		vi.useFakeTimers();
		const state = {
			...getInitialState({ status: 'loggedIn', network: 'online', retryTimes: 0 }),
			initialized: true,
			currentUser: { name: 'andy1975', rank: '1d', flags: {} }
		} as AppState;
		const store = new AppStore(handleMessage, state);
		const client = {
			sendMessage: vi.fn(),
			login: vi.fn(),
			logout: vi.fn()
		} as unknown as KgsClient;
		const history = { location: { pathname: '/' }, push: vi.fn(), replace: vi.fn() };
		const actions = new AppActions(store, client, history);
		actions._loadSavedLogin = () =>
			Promise.resolve({ username: 'andy1975', savePassword: true, password: 'pw' });

		// KGS ends the session: the client says "logged out", then the message.
		store.dispatch({
			type: 'CLIENT_STATE_CHANGE',
			clientState: { status: 'loggedOut', network: 'online', retryTimes: 0 }
		});
		actions.onReceiveServerMessages([
			{ type: 'LOGOUT', text: 'Internal error: Unknown channel 7' }
		]);
		expect(loadConnectionLog().map((item) => item.kind)).toEqual(['unknownChannel']);
		await vi.advanceTimersByTimeAsync(3000); // automatic login
		actions.onReceiveServerMessages([
			{ type: 'LOGIN_SUCCESS', you: state.currentUser, rooms: [], friends: [] }
		]);
		expect(loadConnectionLog()[0].relogin).toBe(true);

		actions.onLogout();
		actions.onReceiveServerMessages([{ type: 'LOGOUT' }]);
		expect(JSON.parse(localStorage.getItem(CONNECTION_LOG_KEY) ?? '[]')).toHaveLength(1);
		vi.useRealTimers();
	});
});
