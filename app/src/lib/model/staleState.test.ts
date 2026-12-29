// 29.12.2026: his game had ended and he had left it, the page was reloaded for
// an update - and the state the browser had stored was from the middle of the
// game. GoTV took it for running: no KataGo, "nach deiner Partie" for good.
import { beforeEach, expect, it, vi } from 'vitest';

const stored = vi.hoisted(() => ({ state: undefined as unknown }));
vi.mock('idb-keyval', () => ({
	get: vi.fn(() => Promise.resolve(stored.state)),
	set: vi.fn((_key: string, state: unknown) => {
		stored.state = state;
		return Promise.resolve();
	})
}));

import { AppActions } from './AppActions';
import { AppStore } from './AppStore';
import { getInitialState, handleMessage } from './index';
import { hasOwnRunningGame } from './game/ownGame';
import type { KgsClient } from './KgsClient';
import type { AppState } from './types';

const LOGGED_IN = { status: 'loggedIn', network: 'online', retryTimes: 0 } as const;
const GAME = 110625820;

function start(state: AppState) {
	const store = new AppStore(handleMessage, state);
	const client = { sendMessage: vi.fn(), setState: vi.fn(), poll: vi.fn() };
	const history = { location: { pathname: '/training' }, push: vi.fn(), replace: vi.fn() };
	return { store, client, actions: new AppActions(store, client as unknown as KgsClient, history) };
}

const playing = () =>
	({
		...getInitialState(LOGGED_IN),
		currentUser: { name: 'andy1975', rank: '1d', flags: {} },
		gamesById: {
			[GAME]: {
				id: GAME,
				type: 'ranked',
				players: { white: { name: 'andy1975' }, black: { name: 'bert' } }
			}
		},
		channelMembership: { [GAME]: { type: 'game', complete: true, stale: false } }
	}) as unknown as AppState;

async function reload() {
	const page = start(getInitialState(LOGGED_IN));
	page.actions.onRestoreAppState();
	await vi.waitFor(() => expect(page.client.poll).toHaveBeenCalled());
	return page;
}

beforeEach(() => {
	localStorage.clear();
	stored.state = undefined;
});

it('a game left before the reload is not running after it, whatever was stored', async () => {
	const { store, actions } = start(playing());
	actions.onReceiveServerMessages([{ type: 'GAME_OVER', channelId: GAME }]);
	actions.onReceiveServerMessages([{ type: 'UNJOIN', channelId: GAME }]);
	expect(hasOwnRunningGame(store.getState())).toBe(false);
	await Promise.resolve(); // the gate's channels are stored
	stored.state = playing(); // the browser did not get the last one done
	expect(hasOwnRunningGame((await reload()).store.getState())).toBe(false);
});

it('stores the end of a game at once, before it is left', async () => {
	const { actions } = start(playing());
	actions.onReceiveServerMessages([{ type: 'GAME_OVER', channelId: GAME }]);
	await vi.waitFor(() => expect(stored.state).toBeDefined());
	expect(hasOwnRunningGame((await reload()).store.getState())).toBe(false);
});

it('a game that still runs goes on running after a reload', async () => {
	const { actions } = start(playing());
	actions.onReceiveServerMessages([{ type: 'USER_UPDATE', user: { name: 'bert' } }]);
	await Promise.resolve();
	stored.state = playing();
	expect(hasOwnRunningGame((await reload()).store.getState())).toBe(true);
});
