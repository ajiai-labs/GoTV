// Log in again by itself after KGS ended the session with an internal error
// (user, 29.11.2026: "Unknown channel" right as someone entered his running
// game - GoTV had sent nothing; he logged in again and played on).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Node has no IndexedDB: the saved login comes from the test, saving the app
// state goes nowhere.
vi.mock('idb-keyval', () => ({ get: vi.fn(), set: vi.fn(() => Promise.resolve()) }));
import { AppActions } from './AppActions';
import { AppStore } from './AppStore';
import {
	AUTO_RELOGIN_DELAY_MS,
	isKgsInternalError,
	ownRunningGameTimestamps,
	ReloginBudget,
	usableSavedLogin
} from './autoRelogin';
import { getInitialState, handleMessage } from './index';
import type { KgsClient } from './KgsClient';
import type { AppState, GameChannel } from './types';

const ME = { name: 'andy1975', rank: '1d', flags: {} };
const LOGIN_SUCCESS = { type: 'LOGIN_SUCCESS', you: ME, rooms: [], friends: [] };
const INTERNAL =
	'Internal error (check webapp logs for stack trace): java.lang.RuntimeException: Unknown channel 726';

function myGame(id: number, timestamp: string, over = false): GameChannel {
	return {
		id,
		type: 'ranked',
		players: { white: { name: 'andy1975' }, black: { name: 'bert' } },
		summary: { timestamp, type: 'ranked', rules: { size: 19 }, players: {} },
		...(over ? { over: true, score: 'W+Res' } : {})
	} as unknown as GameChannel;
}

describe('auto relogin rules', () => {
	it('reacts only to KGS internal errors', () => {
		expect(isKgsInternalError(INTERNAL)).toBe(true);
		expect(isKgsInternalError(undefined)).toBe(false); // logged in elsewhere
		expect(isKgsInternalError('')).toBe(false);
		expect(isKgsInternalError('You have been logged out by an administrator')).toBe(false);
	});

	it('allows three attempts in ten minutes', () => {
		const budget = new ReloginBudget();
		expect([0, 1000, 2000, 3000].map((t) => budget.take(t))).toEqual([true, true, true, false]);
		expect(budget.take(10 * 60_000 + 1)).toBe(true);
	});

	it('uses only a saved password of the same user', () => {
		const saved = { username: 'Andy1975', savePassword: true, password: 'x' };
		expect(usableSavedLogin(saved, 'andy1975')).toEqual({ username: 'Andy1975', password: 'x' });
		expect(usableSavedLogin({ ...saved, password: null }, 'andy1975')).toBeNull();
		expect(usableSavedLogin({ ...saved, savePassword: false }, 'andy1975')).toBeNull();
		expect(usableSavedLogin(saved, 'someoneelse')).toBeNull();
		expect(usableSavedLogin(undefined, 'andy1975')).toBeNull();
	});

	it('remembers my running games by their timestamp', () => {
		const state = {
			...getInitialState({ status: 'loggedIn', network: 'online', retryTimes: 0 }),
			currentUser: ME,
			gamesById: { 726: myGame(726, '2026-11-29T12:32:46.000Z') },
			channelMembership: { 726: { type: 'game', complete: true, stale: false } }
		} as unknown as AppState;
		expect(ownRunningGameTimestamps(state)).toEqual(['2026-11-29T12:32:46.000Z']);
	});
});

function setup(saved: unknown = { username: 'andy1975', savePassword: true, password: 'pw' }) {
	const state = {
		...getInitialState({ status: 'loggedIn', network: 'online', retryTimes: 0 }),
		initialized: true,
		currentUser: ME,
		gamesById: { 726: myGame(726, '2026-11-29T12:32:46.000Z') },
		channelMembership: { 726: { type: 'game', complete: true, stale: false } }
	} as unknown as AppState;
	const store = new AppStore(handleMessage, state);
	const sendMessage = vi.fn();
	const login = vi.fn();
	const client = { sendMessage, login } as unknown as KgsClient;
	const history = { location: { pathname: '/spielen' }, push: vi.fn(), replace: vi.fn() };
	const actions = new AppActions(store, client, history);
	actions._loadSavedLogin = () => Promise.resolve(saved as never);
	const sent = (type: string) =>
		sendMessage.mock.calls.filter(([msg]) => msg.type === type).map(([msg]) => msg);
	// KGS ends the session: the client says "logged out", then the message.
	const kgsLogout = (text?: string) => {
		store.dispatch({
			type: 'CLIENT_STATE_CHANGE',
			clientState: { status: 'loggedOut', network: 'online', retryTimes: 0 }
		});
		actions.onReceiveServerMessages([{ type: 'LOGOUT', ...(text ? { text } : {}) }]);
	};
	return { store, actions, login, sent, kgsLogout };
}

describe('auto relogin', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		localStorage.clear();
	});
	afterEach(() => vi.useRealTimers());

	it('logs in again and goes back into my running game', async () => {
		const { store, actions, login, sent, kgsLogout } = setup();
		kgsLogout(INTERNAL);
		expect(store.getState().autoRelogin).toBe(true); // windows stay open
		expect(login).not.toHaveBeenCalled();
		await vi.advanceTimersByTimeAsync(AUTO_RELOGIN_DELAY_MS);
		expect(login).toHaveBeenCalledWith('andy1975', 'pw');
		actions.onReceiveServerMessages([LOGIN_SUCCESS]);
		expect(sent('JOIN_GAME_BY_ID')).toEqual([
			{ type: 'JOIN_GAME_BY_ID', timestamp: '2026-11-29T12:32:46.000Z' }
		]);
		expect(store.getState().autoRelogin).toBe(false);
	});

	it('does nothing when KGS logs out without a reason (logged in elsewhere)', async () => {
		const { store, login, kgsLogout } = setup();
		kgsLogout();
		await vi.advanceTimersByTimeAsync(AUTO_RELOGIN_DELAY_MS * 2);
		expect(login).not.toHaveBeenCalled();
		expect(store.getState().autoRelogin).toBe(false);
	});

	it('gives up without a saved password', async () => {
		const { store, login, kgsLogout } = setup({ username: 'andy1975', savePassword: false });
		kgsLogout(INTERNAL);
		await vi.advanceTimersByTimeAsync(AUTO_RELOGIN_DELAY_MS);
		expect(login).not.toHaveBeenCalled();
		expect(store.getState().autoRelogin).toBe(false); // windows may close now
	});

	it('stops after three attempts in ten minutes', async () => {
		const { actions, login, kgsLogout } = setup();
		for (let i = 0; i < 4; i++) {
			kgsLogout(INTERNAL);
			await vi.advanceTimersByTimeAsync(AUTO_RELOGIN_DELAY_MS);
			actions.onReceiveServerMessages([LOGIN_SUCCESS]);
		}
		expect(login).toHaveBeenCalledTimes(3);
	});

	it('is not undone by the user logging out meanwhile', async () => {
		const { actions, login, kgsLogout } = setup();
		kgsLogout(INTERNAL);
		actions.onLogout();
		await vi.advanceTimersByTimeAsync(AUTO_RELOGIN_DELAY_MS);
		expect(login).not.toHaveBeenCalled();
	});
});
