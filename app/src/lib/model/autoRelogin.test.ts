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
	RESUME_AFTER_LOGIN_MS,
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

	// 06.12.2026: in the middle of a game KGS answered with 502, then 204 -
	// the session was gone, no LOGOUT; the user had to log in by hand and the
	// game was adjourned meanwhile.
	const lost = (afterNetworkError: boolean) => ({
		status: 'loggedOut' as const,
		network: 'online' as const,
		retryTimes: 0,
		lostAfterNetworkError: afterNetworkError
	});

	it('logs in again after the session went with a broken connection', async () => {
		const { store, actions, login, sent } = setup();
		actions.onClientStateChange(lost(true));
		expect(store.getState().autoRelogin).toBe(true);
		await vi.advanceTimersByTimeAsync(AUTO_RELOGIN_DELAY_MS);
		expect(login).toHaveBeenCalledWith('andy1975', 'pw');
		actions.onReceiveServerMessages([LOGIN_SUCCESS]);
		expect(sent('JOIN_GAME_BY_ID')).toHaveLength(1);
	});

	it('does not log in again when the session ended without a broken connection', async () => {
		// e.g. logged in with CGoban: KGS answers 204 to a quiet GoTV
		const { actions, login } = setup();
		actions.onClientStateChange(lost(false));
		await vi.advanceTimersByTimeAsync(AUTO_RELOGIN_DELAY_MS * 2);
		expect(login).not.toHaveBeenCalled();
	});

	it('loads my game again when KGS adjourned it meanwhile', async () => {
		const { store, actions, sent } = setup();
		actions.onClientStateChange(lost(true));
		await vi.advanceTimersByTimeAsync(AUTO_RELOGIN_DELAY_MS);
		actions.onReceiveServerMessages([LOGIN_SUCCESS]);
		actions.onClientStateChange({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		// back in a room (KGS rejoins them with the login)
		store.replaceState({
			...store.getState(),
			roomsById: { 13: { id: 13, name: 'English Game Room' } },
			conversationsById: { 13: { id: 13, messages: [], status: 'created' } }
		} as unknown as AppState);
		// KGS gives the game back adjourned: nobody may move.
		actions.onReceiveServerMessages([
			{
				type: 'GAME_JOIN',
				channelId: 726,
				gameType: 'ranked',
				adjourned: true,
				actions: [],
				gameSummary: {
					timestamp: '2026-11-29T12:32:46.000Z',
					gameType: 'ranked',
					score: 'UNFINISHED',
					players: { white: ME, black: { name: 'bert' } }
				}
			}
		]);
		expect(sent('ROOM_LOAD_GAME')).toEqual([
			{
				type: 'ROOM_LOAD_GAME',
				channelId: 13,
				private: false,
				timestamp: '2026-11-29T12:32:46.000Z'
			}
		]);
	});

	it('does not load my rejoined game while a clock runs - the opponent is to move (08.12.2026)', async () => {
		const { store, actions, sent } = setup();
		actions.onClientStateChange(lost(true));
		await vi.advanceTimersByTimeAsync(AUTO_RELOGIN_DELAY_MS);
		actions.onReceiveServerMessages([LOGIN_SUCCESS]);
		actions.onClientStateChange({ status: 'loggedIn', network: 'online', retryTimes: 0 });
		store.replaceState({
			...store.getState(),
			roomsById: { 13: { id: 13, name: 'English Game Room' } },
			conversationsById: { 13: { id: 13, messages: [], status: 'created' } }
		} as unknown as AppState);
		actions.onReceiveServerMessages([
			{
				type: 'GAME_JOIN',
				channelId: 726,
				gameType: 'ranked',
				actions: [],
				gameSummary: {
					timestamp: '2026-11-29T12:32:46.000Z',
					gameType: 'ranked',
					score: 'UNFINISHED',
					players: { white: ME, black: { name: 'bert' } }
				}
			},
			{
				type: 'GAME_STATE',
				channelId: 726,
				actions: [],
				clocks: { white: { time: 300 }, black: { time: 280, running: true } }
			}
		]);
		expect(sent('ROOM_LOAD_GAME')).toEqual([]);
	});

	it('only joins my game again when it still runs', async () => {
		const { actions, sent } = setup();
		actions.onClientStateChange(lost(true));
		await vi.advanceTimersByTimeAsync(AUTO_RELOGIN_DELAY_MS);
		actions.onReceiveServerMessages([LOGIN_SUCCESS]);
		actions.onReceiveServerMessages([
			{
				type: 'GAME_JOIN',
				channelId: 726,
				gameType: 'ranked',
				// A running game: the header says UNFINISHED all the same.
				actions: [{ action: 'MOVE', user: { name: 'bert' } }],
				gameSummary: {
					timestamp: '2026-11-29T12:32:46.000Z',
					gameType: 'ranked',
					score: 'UNFINISHED',
					players: { white: ME, black: { name: 'bert' } }
				}
			}
		]);
		expect(sent('ROOM_LOAD_GAME')).toEqual([]);
	});

	// 28.12.2026, 14:58: "Unknown channel" in his running game, no password
	// saved - GoTV gave up silently and forgot the game; he logged in by hand
	// 24 s later and had to look for it.
	const REJOINED = {
		type: 'GAME_JOIN',
		channelId: 726,
		gameType: 'ranked',
		players: { white: ME, black: { name: 'bert' } },
		sgfEvents: [],
		users: [],
		gameSummary: {
			timestamp: '2026-11-29T12:32:46.000Z',
			gameType: 'ranked',
			score: 'UNFINISHED',
			players: { white: ME, black: { name: 'bert' } }
		}
	};

	it('opens my running game again after logging in by hand', async () => {
		const { store, actions, login, sent, kgsLogout } = setup({ username: 'andy1975' });
		kgsLogout(INTERNAL);
		await vi.advanceTimersByTimeAsync(24_000);
		expect(login).not.toHaveBeenCalled();
		actions.onLogin('andy1975', 'typed');
		actions.onReceiveServerMessages([LOGIN_SUCCESS]);
		expect(sent('JOIN_GAME_BY_ID')).toEqual([
			{ type: 'JOIN_GAME_BY_ID', timestamp: '2026-11-29T12:32:46.000Z' }
		]);
		actions.onReceiveServerMessages([REJOINED]);
		expect(store.getState().playGameId).toBe(726);
		expect(store.getState().nav).toBe('play');
	});

	it('joins it once, also when you click it before KGS answered (Sol, 29.12.2026)', async () => {
		const { store, actions, sent, kgsLogout } = setup();
		kgsLogout(INTERNAL);
		await vi.advanceTimersByTimeAsync(AUTO_RELOGIN_DELAY_MS);
		actions.onReceiveServerMessages([LOGIN_SUCCESS]);
		actions.onJoinGame('2026-11-29T12:32:46.000Z');
		expect(sent('JOIN_GAME_BY_ID')).toHaveLength(1);
		expect(sent('JOIN_REQUEST')).toEqual([]);
		// It is shown, as the click asked for.
		actions.onReceiveServerMessages([REJOINED]);
		expect(store.getState().playGameId).toBe(726);
	});

	it('does not go back into a game that ended meanwhile (Sol, 29.12.2026)', () => {
		const { store, actions } = setup();
		const join = { type: 'JOIN_GAME_BY_ID', timestamp: '2026-11-29T12:32:46.000Z' };
		actions._rejoinedGames.set(join.timestamp, Date.now());
		expect(actions._rejoinsFinishedGame(join)).toBe(false);
		store.dispatch({
			type: 'ARCHIVE_JOIN',
			channelId: 9,
			user: ME,
			games: [
				{
					timestamp: join.timestamp,
					gameType: 'ranked',
					size: 19,
					score: 'W+RES',
					players: { white: ME, black: { name: 'bert' } }
				}
			]
		});
		expect(actions._rejoinsFinishedGame(join)).toBe(true);
	});

	it('loads nothing when the opponent left right after the rejoin (Sol, 29.12.2026)', async () => {
		const { store, actions, sent, kgsLogout } = setup();
		kgsLogout(INTERNAL);
		await vi.advanceTimersByTimeAsync(AUTO_RELOGIN_DELAY_MS);
		actions.onReceiveServerMessages([LOGIN_SUCCESS]);
		actions.onReceiveServerMessages([
			{ ...REJOINED, roomId: 13 },
			{ type: 'USER_REMOVED', channelId: 726, user: { name: 'bert' } }
		]);
		expect(store.getState().loadedGames?.[726]).toBe(true);
		actions.onReceiveServerMessages([
			{ type: 'GAME_STATE', channelId: 726, adjourned: true, actions: [], clocks: {} }
		]);
		expect(sent('ROOM_LOAD_GAME')).toEqual([]);
	});

	it('opens it as well when KGS refused the saved password first (MiniMax, 29.12.2026)', async () => {
		const { store, actions, login, kgsLogout } = setup();
		kgsLogout(INTERNAL);
		await vi.advanceTimersByTimeAsync(AUTO_RELOGIN_DELAY_MS);
		expect(login).toHaveBeenCalledWith('andy1975', 'pw');
		actions.onReceiveServerMessages([{ type: 'LOGIN_FAILED_BAD_PASSWORD' }]);
		actions.onLogin('andy1975', 'new');
		actions.onReceiveServerMessages([LOGIN_SUCCESS]);
		actions.onReceiveServerMessages([REJOINED]);
		expect(store.getState().playGameId).toBe(726);
	});

	it('joins no old game for another account, or long after the error', async () => {
		const other = setup({ username: 'andy1975' });
		other.kgsLogout(INTERNAL);
		await vi.advanceTimersByTimeAsync(24_000);
		other.actions.onReceiveServerMessages([
			{ ...LOGIN_SUCCESS, you: { ...ME, name: 'someoneelse' } }
		]);
		expect(other.sent('JOIN_GAME_BY_ID')).toEqual([]);

		const late = setup({ username: 'andy1975' });
		late.kgsLogout(INTERNAL);
		await vi.advanceTimersByTimeAsync(RESUME_AFTER_LOGIN_MS + 1);
		late.actions.onReceiveServerMessages([LOGIN_SUCCESS]);
		expect(late.sent('JOIN_GAME_BY_ID')).toEqual([]);
	});
});
