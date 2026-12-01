// 01.12.2026: the KGS login of the desktop app hung on the login form. On
// 30.11. a move arrived for a game GoTV had already left; it became a game
// without players, was saved with the state, and every LOGIN_SUCCESS then
// failed ("Cannot convert undefined or null to object") while building the
// list of unfinished games.
import { describe, expect, it } from 'vitest';
import { getInitialState, handleMessage } from '../index';
import { getGamePlayerOtherRole, getGamePlayerRole } from './tree';
import type { AppState, GameChannel } from '../types';

const ME = { name: 'andy1975', flags: '', rank: '3k' };
// As found in the saved state: id, time and a tree, nothing else.
const STRAY = { id: 109816876, time: 1796077458499 } as unknown as GameChannel;

describe('a game GoTV knows only from a stray move', () => {
	it('does not stop the login', () => {
		const saved: AppState = {
			...getInitialState(),
			gamesById: { [STRAY.id]: STRAY },
			activeGames: [STRAY]
		};
		let state = handleMessage(saved, { type: 'LOGIN_SUCCESS', you: ME, rooms: [], friends: [] });
		// The next game message rebuilds the lists (also the unfinished games).
		state = handleMessage(state, { type: 'GAME_UPDATE', channelId: 4711, sgfEvents: [] });
		expect(state.currentUser?.name).toBe('andy1975');
	});

	it('logged in, a stray move breaks nothing', () => {
		let state = handleMessage(getInitialState(), {
			type: 'LOGIN_SUCCESS',
			you: ME,
			rooms: [],
			friends: []
		});
		state = handleMessage(state, { type: 'GAME_UPDATE', channelId: STRAY.id, sgfEvents: [] });
		expect(state.activeGames).toEqual([]);
	});

	it('is no game of the lists', () => {
		const state = handleMessage(getInitialState(), {
			type: 'GAME_UPDATE',
			channelId: STRAY.id,
			sgfEvents: []
		});
		expect(state.activeGames).toEqual([]);
	});

	it('has no player roles', () => {
		expect(getGamePlayerRole('andy1975', undefined as never)).toBeNull();
		expect(getGamePlayerOtherRole('andy1975', undefined as never)).toBeNull();
	});
});
