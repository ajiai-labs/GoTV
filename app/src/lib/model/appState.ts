import type { AppState, KgsClientState } from './types';
import { getEmptyCommunityState } from './community';
// Resets on each login
// Everything a fresh login starts from (getInitialState adds the rest).
type ServerState = Omit<
	AppState,
	| 'initialized'
	| 'preferences'
	| 'watchFilter'
	| 'playFilter'
	| 'savedAt'
	| 'loginError'
	| 'logoutError'
	| 'autoRelogin'
	| 'clientState'
>;

export function getEmptyServerState(): ServerState {
	return {
		currentUser: null,
		serverInfo: null,
		roomsById: {},
		gamesById: {},
		gameSummariesByUser: {},
		rankGraphsByChannelId: {},
		activeGames: [],
		challenges: [],
		unfinishedGames: [],
		watchGameId: null,
		playGameId: null,
		playChallengeId: null,
		nav: 'chat',
		usersByName: {},
		conversationsById: {},
		channelMembership: {},
		automatchPrefs: null,
		automatchEnabled: false,
		playbacks: [],
		activeConversationId: null,
		userDetailsRequest: null,
		showUnderConstruction: false,
		showFeedbackModal: false,
		reviewGameId: null,
		tvStreamUrl: null,
		tvReplayGameId: null,
		loadFailed: null,
		loadFailedReason: null,
		archiveResults: {},
		loadedGames: {},
		...getEmptyCommunityState()
	};
}
export function getInitialState(clientState: KgsClientState): AppState {
	return {
		initialized: false,
		preferences: {},
		watchFilter: {},
		playFilter: {},
		savedAt: null,
		loginError: null,
		logoutError: null,
		autoRelogin: false,
		clientState,
		...getEmptyServerState()
	};
}
export function prepareSavedAppState(appState: AppState): AppState {
	// Always pretend we're online when saving state, so after restoration
	// we can try a network request before finding out what the true
	// state of the network is.
	return {
		...appState,
		clientState: { ...appState.clientState, network: 'online', heard: false }
	};
}
