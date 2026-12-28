import { describe, expect, it, vi } from 'vitest';

const sounds = vi.hoisted(() => ({ playGameStart: vi.fn() }));
vi.mock('../sound/gameSounds', () => ({ playGameStart: sounds.playGameStart }));
import { AppActions } from './AppActions';
import { AppStore } from './AppStore';
import { getInitialState, handleMessage } from './index';
import type { KgsClient } from './KgsClient';
import type { AppState } from './types';
import { isRunningMatch } from './game/fairPlay';

const ME = { name: 'andy1975', rank: '1d', flags: {} };
const ANNA = { name: 'anna', rank: '2d', flags: {} };

function setup() {
	const state = {
		...getInitialState({ status: 'loggedIn', network: 'online', retryTimes: 0 }),
		initialized: true,
		currentUser: ME
	} as AppState;
	const store = new AppStore(handleMessage, state);
	const sendMessage = vi.fn();
	const client = { sendMessage } as unknown as KgsClient;
	const history = { location: { pathname: '/spielen' }, push: vi.fn(), replace: vi.fn() };
	const actions = new AppActions(store, client, history);
	return { store, sendMessage, history, actions };
}

function gameJoin(channelId: number, gameType: string, players: object) {
	return { type: 'GAME_JOIN', channelId, gameType, players, sgfEvents: [], users: [] };
}

describe('loading a game from the archive', () => {
	it('asks KGS to load it into the room', () => {
		const { sendMessage, actions } = setup();
		actions.onLoadGame('2026-11-20T18:00:00.000Z', 5, false);
		expect(sendMessage).toHaveBeenCalledWith({
			type: 'ROOM_LOAD_GAME',
			channelId: 5,
			private: false,
			timestamp: '2026-11-20T18:00:00.000Z'
		});
	});

	it('opens our own unfinished game on Spielen when KGS brings it', () => {
		const { store, history, actions } = setup();
		actions.onLoadGame('2026-11-20T18:00:00.000Z', 5, false);
		actions.onReceiveServerMessages([gameJoin(910, 'ranked', { white: ME, black: ANNA })]);
		expect(store.getState().playGameId).toBe(910);
		expect(history.push).toHaveBeenCalledWith('/play');
		// The chime, so you hear it away from the screen.
		expect(sounds.playGameStart).toHaveBeenCalled();
	});

	it('knows the loaded game while the automatic search runs - the next load is free (user video, 12.12.2026)', () => {
		const { store, sendMessage, actions } = setup();
		actions.onReceiveServerMessages([{ type: 'AUTOMATCH_STATUS', enabled: true }]);
		expect(store.getState().automatchEnabled).toBe(true);
		const load = (channel: number, stamp: string) => {
			actions.onLoadGame(stamp, 5, false);
			actions.onReceiveServerMessages([
				{
					...gameJoin(channel, 'ranked', { white: ME, black: ANNA }),
					gameSummary: {
						gameType: 'ranked',
						timestamp: stamp,
						players: { white: ME, black: ANNA },
						score: 'UNFINISHED'
					}
				}
			]);
		};
		load(920, '2026-12-06T08:42:00.000Z');
		expect(store.getState().playGameId).toBe(920);
		expect(store.getState().loadedGames).toEqual({ 920: true });
		actions.onReceiveServerMessages([{ type: 'UNJOIN', channelId: 920 }]);
		expect(store.getState().loadedGames).toEqual({});
		// At once, not "busy" for 30 seconds.
		load(921, '2026-09-16T19:30:00.000Z');
		expect(store.getState().loadFailed).toBeNull();
		expect(
			sendMessage.mock.calls.filter(([msg]) => (msg as { type: string }).type === 'ROOM_LOAD_GAME')
		).toHaveLength(2);
	});

	it('leaves a loaded review to whoever asked for it', () => {
		const { store, actions } = setup();
		actions.onLoadGame('2026-11-20T18:00:00.000Z', 5, true);
		actions.onReceiveServerMessages([
			{
				...gameJoin(911, 'review', { owner: ME }),
				gameSummary: { gameType: 'review', timestamp: '2026-11-25T08:00:00.000Z', players: {} }
			}
		]);
		expect(store.getState().playGameId).toBeNull();
		expect(store.getState().reviewGameId).toBe(911);
	});

	it('shows the review of an own game, not Spielen (we are white in it)', () => {
		const { store, history, actions } = setup();
		actions.onLoadGame('2026-11-20T18:00:00.000Z', 5, true);
		const players = { owner: ME, white: ME, black: ANNA };
		actions.onReceiveServerMessages([
			{
				...gameJoin(912, 'review', players),
				gameSummary: { gameType: 'review', timestamp: '2026-11-25T08:00:00.000Z', players }
			}
		]);
		actions.onJoinGame(912); // what UserGameSummary does with reviewGameId
		expect(store.getState().playGameId).toBeNull();
		expect(store.getState().watchGameId).toBe(912);
		expect(history.push).not.toHaveBeenCalledWith('/play');
	});

	it('does not take the own running game, joined meanwhile, for the loaded one', () => {
		const { store, history, actions } = setup();
		actions.onLoadGame('2026-11-20T18:00:00.000Z', 5, true);
		// The own running game, opened in its window right after.
		actions.onReceiveServerMessages([
			{
				...gameJoin(913, 'ranked', { white: ME, black: ANNA }),
				gameSummary: { gameType: 'ranked', timestamp: '2026-11-27T20:00:00.000Z', players: {} }
			}
		]);
		expect(store.getState().playGameId).toBeNull();
		expect(history.push).not.toHaveBeenCalledWith('/play');
		// The loaded game itself still counts.
		actions.onReceiveServerMessages([
			{
				...gameJoin(914, 'ranked', { white: ME, black: ANNA }),
				gameSummary: { gameType: 'ranked', timestamp: '2026-11-20T18:00:00.000Z', players: {} }
			}
		]);
		expect(store.getState().playGameId).toBe(914);
	});

	it('without a game summary, not a game KGS listed as running before', () => {
		const { store, actions } = setup();
		actions.onReceiveServerMessages([
			{
				type: 'GLOBAL_GAMES_JOIN',
				channelId: 1,
				games: [{ channelId: 915, gameType: 'ranked', players: { white: ME, black: ANNA } }]
			}
		]);
		actions.onLoadGame('2026-11-20T18:00:00.000Z', 5, true);
		actions.onReceiveServerMessages([gameJoin(915, 'ranked', { white: ME, black: ANNA })]);
		expect(store.getState().playGameId).toBeNull();
	});

	it('does not take over games joined without a load request', () => {
		const { store, actions } = setup();
		actions.onReceiveServerMessages([gameJoin(912, 'ranked', { white: ME, black: ANNA })]);
		expect(store.getState().playGameId).toBeNull();
	});

	it('remembers when KGS cannot load the game, until the next try', () => {
		const { store, actions } = setup();
		actions.onLoadGame('2026-11-20T18:00:00.000Z', 5, false);
		actions.onReceiveServerMessages([
			{ type: 'LOAD_FAILED', channelId: 5, gameSummary: { timestamp: '2026-11-20T18:00:00.000Z' } }
		]);
		expect(store.getState().loadFailed).toBe('2026-11-20T18:00:00.000Z');
		actions.onLoadGame('2026-11-20T18:00:00.000Z', 5, false);
		expect(store.getState().loadFailed).toBeNull();
	});
});

// 28.12.2026, 14:59: the opponent's connection broke, KGS adjourned the game
// but kept it open; "Fortsetzen" could only fail (CANT_PLAY_TWICE).
describe('an own game whose opponent is gone', () => {
	const stamp = '2026-12-28T13:20:00.000Z';
	const players = { white: ME, black: ANNA };
	const joined = {
		...gameJoin(930, 'ranked', players),
		users: [ME, ANNA],
		gameSummary: { gameType: 'ranked', timestamp: stamp, players, score: 'UNFINISHED' }
	};

	it('is still open at KGS: only the opponent is missing', () => {
		const { store, actions } = setup();
		actions.onReceiveServerMessages([joined]);
		expect(store.getState().loadedGames).toEqual({});
		actions.onReceiveServerMessages([
			{ type: 'USER_REMOVED', channelId: 930, user: ANNA },
			{ type: 'GAME_STATE', channelId: 930, adjourned: true, actions: [] }
		]);
		expect(store.getState().loadedGames).toEqual({ 930: true });
	});

	it('a leaving spectator or another game changes nothing', () => {
		const { store, actions } = setup();
		const kibitz = { name: 'kibitz', rank: '1k', flags: {} };
		actions.onReceiveServerMessages([
			joined,
			gameJoin(931, 'ranked', { white: kibitz, black: ANNA }),
			{ type: 'USER_REMOVED', channelId: 930, user: kibitz },
			{ type: 'USER_REMOVED', channelId: 931, user: ANNA }
		]);
		expect(store.getState().loadedGames).toEqual({});
	});

	it('KGS refusing to load a game I am in says the same', () => {
		const { store, actions } = setup();
		actions.onReceiveServerMessages([joined]);
		actions.onLoadGame(stamp, 5, false);
		actions.onReceiveServerMessages([{ type: 'CANT_PLAY_TWICE' }]);
		expect(store.getState().loadedGames).toEqual({ 930: true });
		expect(store.getState().loadFailed).toBeNull();
	});
});

describe('copying a watched game into a room', () => {
	it('asks KGS to clone it and opens the copy on Beobachten', () => {
		const { store, sendMessage, history, actions } = setup();
		actions.onCloneGame(5, 700);
		expect(sendMessage).toHaveBeenCalledWith({
			type: 'ROOM_CLONE_GAME',
			channelId: 5,
			gameChannelId: 700
		});
		actions.onReceiveServerMessages([gameJoin(912, 'review', { owner: ME })]);
		expect(store.getState().watchGameId).toBe(912);
		expect(history.push).toHaveBeenCalledWith('/watch');
	});

	it('ignores a game join that is no copy', () => {
		const { store, actions } = setup();
		actions.onCloneGame(5, 700);
		actions.onReceiveServerMessages([gameJoin(913, 'free', { white: ANNA, black: ME })]);
		expect(store.getState().watchGameId).not.toBe(913);
	});

	it("hands the archive's result to the review the dialog opened (user's video, 06.12.2026)", () => {
		const { store, actions } = setup();
		const stamp = '2026-12-06T08:54:00.000Z';
		actions.onLoadGame(stamp, 5, false, 'W+RESIGN');
		// KGS opens the review - without repeating the result.
		const players = { owner: ME, white: ME, black: ANNA };
		actions.onReceiveServerMessages([
			{
				...gameJoin(913, 'review', players),
				gameSummary: { gameType: 'review', timestamp: stamp, players }
			}
		]);
		expect(store.getState().reviewGameId).toBe(913);
		expect(store.getState().archiveResults?.[913]).toBeUndefined();
		// The dialog opens exactly this review: now it carries the result.
		actions.onArchiveReviewOpened(913, stamp, { white: 'andy1975', black: 'anna' });
		expect(store.getState().archiveResults?.[913]).toBe('W+RESIGN');
		// The request is done: nothing more gets the result.
		actions.onArchiveReviewOpened(913, stamp, { white: 'andy1975', black: 'anna' });
		actions.onReceiveServerMessages([{ type: 'CLOSE', channelId: 913 }]);
		expect(store.getState().archiveResults?.[913]).toBeUndefined();
	});

	it("frees a finished archive game for KataGo, though KGS's review says UNFINISHED (09.12.2026)", () => {
		// kgs-protocol.log 09.12.2026 21:58:30: archive "S+Aufgabe", the review
		// came with summary.score=UNFINISHED; "Lokal betrachten" said "läuft noch".
		const { store, actions } = setup();
		const stamp = '2026-12-09T20:25:00.000Z';
		actions.onLoadGame(stamp, 5, true, 'B+RESIGN');
		const players = { owner: ME, white: ANNA, black: ME };
		actions.onReceiveServerMessages([
			{
				...gameJoin(917, 'review', players),
				gameSummary: { gameType: 'ranked', timestamp: stamp, players, score: 'UNFINISHED' }
			}
		]);
		const game = () => store.getState().gamesById[917];
		expect(isRunningMatch(game(), store.getState().archiveResults?.[917])).toBe(true);
		actions.onArchiveReviewOpened(917, stamp, { white: 'anna', black: 'andy1975' });
		expect(isRunningMatch(game(), store.getState().archiveResults?.[917])).toBe(false);
	});

	it('gives no result to another review joined meanwhile, e.g. a clone of a running game', () => {
		const { store, actions } = setup();
		const stamp = '2026-12-06T08:54:00.000Z';
		actions.onLoadGame(stamp, 5, false, 'W+RESIGN');
		const others = { owner: ME, white: ANNA, black: { name: 'kibitz', rank: '1k', flags: {} } };
		actions.onReceiveServerMessages([
			{
				...gameJoin(915, 'review', others),
				gameSummary: { gameType: 'review', timestamp: stamp, players: others }
			}
		]);
		actions.onArchiveReviewOpened(915, stamp, { white: 'andy1975', black: 'anna' });
		expect(store.getState().archiveResults?.[915]).toBeUndefined();
	});

	it('forgets archive results with a new session', () => {
		const { store } = setup();
		store.dispatch({ type: 'ARCHIVE_RESULT', gameId: 916, score: 'B+RESIGN' });
		expect(store.getState().archiveResults?.[916]).toBe('B+RESIGN');
		store.dispatch({ type: 'LOGIN_SUCCESS', you: ME, rooms: [], friends: [] });
		expect(store.getState().archiveResults?.[916]).toBeUndefined();
	});

	it('loads one game at a time - a second request says so', () => {
		const { store, sendMessage, actions } = setup();
		actions.onLoadGame('2026-12-06T08:54:00.000Z', 5, false, 'W+RESIGN');
		actions.onLoadGame('2026-12-06T08:42:00.000Z', 5, false, 'UNFINISHED');
		expect(sendMessage.mock.calls.filter(([msg]) => msg.type === 'ROOM_LOAD_GAME')).toHaveLength(1);
		expect(store.getState().loadFailed).toBe('2026-12-06T08:42:00.000Z');
		expect(store.getState().loadFailedReason).toBe('busy');
	});

	it('keeps no result for an unfinished game (it can be resumed)', () => {
		const { store, actions } = setup();
		const stamp = '2026-12-06T08:42:00.000Z';
		actions.onLoadGame(stamp, 5, false, 'UNFINISHED');
		actions.onReceiveServerMessages([
			{
				...gameJoin(914, 'ranked', { white: ME, black: ANNA }),
				gameSummary: { gameType: 'ranked', timestamp: stamp, players: {} }
			}
		]);
		expect(store.getState().archiveResults?.[914]).toBeUndefined();
	});

	it('ends the loading when KGS refuses with CANT_PLAY_TWICE', () => {
		const { store, actions } = setup();
		actions.onLoadGame('2026-12-06T08:54:00.000Z', 5, false, 'W+RESIGN');
		actions.onReceiveServerMessages([{ type: 'CANT_PLAY_TWICE' }]);
		expect(store.getState().loadFailed).toBe('2026-12-06T08:54:00.000Z');
		expect(store.getState().loadFailedReason).toBe('cantPlayTwice');
	});
});
