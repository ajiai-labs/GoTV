import { getEmptyServerState } from './appState';
import { parseUser } from './user';
import type { AppState, KgsMessage } from './types';
export function handleSessionMessage(prevState: AppState, msg: KgsMessage): AppState {
	let nextState: AppState;

	// A failed login ends an automatic one, too (autoRelogin.ts).
	if (prevState.autoRelogin && /^LOGIN_FAILED/.test(msg.type)) {
		prevState = { ...prevState, autoRelogin: false };
	}

	switch (msg.type) {
		case 'RESTORE_APP_STATE':
			// TODO - mark appropriate data as stale
			// Fields added since the state was saved start empty - also ones
			// saved as undefined (IndexedDB keeps those, a spread would let
			// them replace the empty default).
			nextState = {
				...getEmptyServerState(),
				...(Object.fromEntries(
					Object.entries((msg.appState ?? {}) as Record<string, unknown>).filter(
						([, value]) => value !== undefined
					)
				) as AppState),
				loginError: null,
				logoutError: null,
				autoRelogin: false
			};
			return nextState;

		case 'APP_STATE_INITIALIZED':
			return { ...prevState, initialized: true };

		case 'CLIENT_STATE_CHANGE':
			return { ...prevState, clientState: msg.clientState };

		case 'HELLO':
			return {
				...prevState,
				serverInfo: {
					jsonClientBuild: msg.jsonClientBuild,
					versionMajor: msg.versionMajor,
					versionMinor: msg.versionMinor,
					versionBugfix: msg.versionBugfix
				}
			};

		case 'LOGIN_START':
			return { ...prevState, loginError: null, logoutError: null };

		case 'LOGIN_FAILED_MISSING_INFO':
			return { ...prevState, loginError: 'Enter username and password' };

		case 'LOGIN_FAILED_NO_SUCH_USER':
			return { ...prevState, loginError: 'Login failed - no such user' };

		case 'LOGIN_FAILED_KEEP_OUT':
			return { ...prevState, loginError: msg.text || 'Login failed - you are temporarily banned' };

		case 'LOGIN_FAILED_BAD_PASSWORD':
			return { ...prevState, loginError: msg.text || 'Login failed - bad password' };

		case 'LOGIN_FAILED_USER_ALREADY_EXISTS':
			return { ...prevState, loginError: msg.text || 'Login failed - user already exists' };

		case 'LOGIN_SUCCESS':
			return {
				...prevState,
				// A new session: channel numbers start afresh.
				archiveResults: {},
				loadedGames: {},
				loginError: null,
				autoRelogin: false,
				currentUser: parseUser(null, msg.you),
				preferences: { ...prevState.preferences, username: msg.you.name }
			};

		case 'LOGOUT_START':
			return { ...prevState, ...getEmptyServerState(), autoRelogin: false };

		case 'AUTO_RELOGIN_START':
			return { ...prevState, autoRelogin: true };

		case 'AUTO_RELOGIN_END':
			return { ...prevState, autoRelogin: false };

		case 'LOGOUT':
			if (!msg.text) {
				return {
					archiveResults: {},
					...prevState
				};
			}

			return {
				...prevState,
				logoutError: msg.text,
				// Sometimes KGS will give you a LOGOUT error when you try to log in,
				// even though you're not logged in yet
				...(prevState.clientState.status === 'loggedOut' ? { loginError: msg.text } : {})
			};

		case 'RECONNECT':
			return {
				...prevState,
				logoutError:
					'Automatically logged out because your account has been logged into another system'
			};

		case 'SESSION_EXPIRED':
			return { ...prevState, logoutError: 'Previous session expired or became invalid' };

		case 'NAV_CHANGE':
			return { ...prevState, nav: msg.nav, userDetailsRequest: null };

		case 'SHOW_UNDER_CONSTRUCTION':
			return { ...prevState, showUnderConstruction: true };

		case 'HIDE_UNDER_CONSTRUCTION':
			return { ...prevState, showUnderConstruction: false };

		case 'SHOW_FEEDBACK_MODAL':
			return { ...prevState, showFeedbackModal: true };

		case 'HIDE_FEEDBACK_MODAL':
			return { ...prevState, showFeedbackModal: false };

		case 'TV_OPEN_STREAM':
			return { ...prevState, tvStreamUrl: msg.url };

		case 'TV_CLOSE_STREAM':
			return { ...prevState, tvStreamUrl: null };

		case 'TV_REPLAY_GAME':
			return { ...prevState, tvReplayGameId: msg.gameId };

		case 'LOAD_GAME_START':
			return { ...prevState, loadFailed: null, loadFailedReason: null };

		case 'LOAD_FAILED':
			return {
				...prevState,
				loadFailed: msg.gameSummary?.timestamp ?? '',
				loadFailedReason:
					msg.reason === 'cantPlayTwice' || msg.reason === 'busy' ? msg.reason : null
			};

		// GoTV's own: the archive's result of a game KGS loaded as a review.
		case 'ARCHIVE_RESULT':
			return {
				...prevState,
				archiveResults: { ...(prevState.archiveResults ?? {}), [msg.gameId]: msg.score }
			};

		// GoTV's own: KGS loaded this unfinished game for us. It is open in the
		// room; while KGS calls it adjourned, only the opponent is missing.
		case 'GAME_LOADED':
			return {
				...prevState,
				loadedGames: { ...(prevState.loadedGames ?? {}), [msg.gameId]: true }
			};

		case 'UPDATE_PREFERENCES':
			return { ...prevState, preferences: { ...prevState.preferences, ...msg.preferences } };

		default:
			return prevState;
	}
}
