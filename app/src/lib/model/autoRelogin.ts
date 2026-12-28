// Logging in again by itself when KGS ends the session with an internal error
// (29.11.2026: "Internal error ... Unknown channel 109765726" right as someone
// entered the user's running game - GoTV had sent nothing for 22 s; he logged
// in again by hand and played on in the same game channel).
//
// Only for that case: a LOGOUT without a reason means "logged in elsewhere"
// (another device with the same account) - logging in again would throw that
// one out. And only with the password the user chose to save in this browser.
import { get } from 'idb-keyval';
import { isOwnRunningGame } from './game/ownGame';
import type { AppState } from './types';

// Long enough for KGS to finish with the old session, short enough that the
// opponent waits only briefly.
export const AUTO_RELOGIN_DELAY_MS = 3000;
// At most this many attempts in AUTO_RELOGIN_WINDOW_MS - never a loop.
export const AUTO_RELOGIN_MAX = 3;
export const AUTO_RELOGIN_WINDOW_MS = 10 * 60_000;
// Without an answer to the login this long, GoTV stops waiting.
export const AUTO_RELOGIN_GIVE_UP_MS = 30_000;
// Logged in by hand instead (no password saved): the running games are opened
// again this long after the error (28.12.2026).
export const RESUME_AFTER_LOGIN_MS = 5 * 60_000;

// What the login form keeps in IndexedDB (LoginForm.svelte).
export type SavedLogin = {
	username: string | null;
	savePassword: boolean | null;
	password: string | null;
};

export function isKgsInternalError(text: unknown): boolean {
	return typeof text === 'string' && /internal error/i.test(text);
}

export function usableSavedLogin(
	saved: Partial<SavedLogin> | null | undefined,
	userName: string | null | undefined
): { username: string; password: string } | null {
	if (!saved || !saved.savePassword || !saved.password || !saved.username || !userName) {
		return null;
	}
	if (saved.username.toLowerCase() !== userName.toLowerCase()) return null;
	return { username: saved.username, password: saved.password };
}

export function loadSavedLogin(): Promise<SavedLogin | undefined> {
	return get<SavedLogin>('savedLogin');
}

// My running games (joined, I play, not over), by the timestamp KGS knows
// them by - JOIN_GAME_BY_ID brings them back after logging in again.
export function ownRunningGameTimestamps(state: AppState): Array<string> {
	return Object.values(state.gamesById)
		.filter(
			(game) =>
				!!game &&
				!!state.channelMembership[game.id] &&
				isOwnRunningGame(state, game.id) &&
				!!game.summary?.timestamp
		)
		.map((game) => game.summary!.timestamp);
}

export class ReloginBudget {
	private attempts: Array<number> = [];

	take(now: number): boolean {
		this.attempts = this.attempts.filter((at) => now - at < AUTO_RELOGIN_WINDOW_MS);
		if (this.attempts.length >= AUTO_RELOGIN_MAX) return false;
		this.attempts.push(now);
		return true;
	}
}
