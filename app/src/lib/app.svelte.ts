// The running GoTV app: the store, the KGS connection and the actions of
// the old app (taken over unchanged in src/lib/model), wired to Svelte.
// Components read `app.state` (reactive) and call `app.actions.onX(...)`,
// exactly as the old React screens did with props.appState / props.actions.
//
// Navigation: the old app kept a "nav" (watch, tv, play, chat, search, more)
// in its state and pushed "/<nav>" to a history object. Here every nav has its
// own page; `history` below translates between the two, so AppActions stays
// as it was.
import { isRunningMatch } from '#lib/model/game/fairPlay.ts';
import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';
import { AppActions } from './model/AppActions';
import { AppStore } from './model/AppStore';
import { KgsClient } from './model/KgsClient';
import { getInitialState, handleMessage } from './model/index';
import type { AppState, GameChannel, GameTree, KgsClientState, NavOption } from './model/types';
import { getMainLine } from './model/ReplayVariation';
import { isReviewGame } from './model/game/review';
import {
	FORWARDED_ACTIONS,
	FollowerFeed,
	LINK_CHANNEL,
	claimConnection,
	setOnConnectionLost,
	stealConnection,
	VIEW_ID,
	waitForConnection
} from './windowLink';
import { unloadWithoutAsking } from './windowFamily';
import type { LinkMessage } from './windowLink';
import { playByName, setSoundRelay } from './sound/gameSounds';
import { bringToBoards, loadBoardsMode, loadGameWindows, openGameWindow } from './gameWindows';

// The page of each nav. "tv" is GoTV itself (Live); Kalender, Kanäle and
// Nachspielen belong to it as well.
export const NAV_PATHS: Record<NavOption, string> = {
	tv: '/',
	watch: '/beobachten',
	play: '/spielen',
	chat: '/chat',
	search: '/suche',
	more: '/konto'
};

const TV_PATHS = [
	'/',
	'/kalender',
	'/kanaele',
	'/nachspielen',
	'/training',
	'/lernen',
	'/einstellungen'
];

// The route path of the current page without the base path ("/kalender").
export function currentPath(): string {
	const root = resolve('/');
	const path = page.url.pathname;
	const inside = path.startsWith(root) ? '/' + path.slice(root.length) : path;
	return inside.replace(/\.html$/, '').replace(/(.)\/+$/, '$1') || '/';
}

// The nav a page belongs to, or null (a page outside the old app's navs).
export function navForPath(path: string): NavOption | null {
	if (TV_PATHS.includes(path)) return 'tv';
	for (const [nav, navPath] of Object.entries(NAV_PATHS)) {
		if (navPath !== '/' && (path === navPath || path.startsWith(navPath + '/'))) {
			return nav as NavOption;
		}
	}
	return null;
}

function go(target: string, replaceState: boolean) {
	const nav = target.replace(/^\/+/, '') as NavOption;
	// Already on a page of that nav (e.g. Kalender for "tv"): stay there.
	if (navForPath(currentPath()) === (nav || 'tv')) return;
	const path = NAV_PATHS[nav] ?? '/';
	goto(resolve(path as '/'), { replaceState }).catch(() => {
		// navigation before the router is ready: the page syncs itself later
	});
}

// What AppActions expects from the "history" package.
const history = {
	get location() {
		return { pathname: '/' + (navForPath(currentPath()) ?? '') };
	},
	push: (path: string) => go(path, false),
	replace: (path: string) => go(path, true)
};

const LOGGED_OUT: KgsClientState = { status: 'loggedOut', network: 'online', retryTimes: 0 };

// A game window waits that long for the main window to take the connection.
const HANDOVER_MS = 3000;

class GoTvApp {
	// The whole app state, replaced (never mutated) on every message.
	state: AppState = $state.raw(getInitialState(LOGGED_OUT));
	// "Lokal betrachten": a copy of a watched game for Nachspielen, taken at
	// one moment - later moves on KGS do not change it. `running`: the game
	// was still going on KGS, so KataGo stays off for this copy.
	localCopy: {
		tree: GameTree;
		gameId: number;
		running: boolean;
		move: number;
		serial: number;
	} | null = $state.raw(null);
	private localCopySerial = 0;
	// An imported game opened from its kept copy (importedGames.ts): on
	// Nachspielen like pasted SGF text, under the same key as its evaluation.
	// `blocked`: a copy without a final result - no KataGo (Codex review).
	sgfText: { text: string; move: number | null; serial: number; blocked: boolean } | null =
		$state.raw(null);
	store: AppStore | null = null;
	client: KgsClient | null = null;
	// Reactive, so pages waiting for the start (KgsGate) update once it ran.
	_actions: AppActions | null = $state.raw(null);
	// 'follower': another GoTV window holds the KGS connection; this one
	// mirrors its state (windowLink.ts).
	role: 'owner' | 'follower' | null = $state(null);
	// A player's profile opens in the window where the name was clicked:
	// `detailsHere` - asked for in this (follower) window; `detailsElsewhere` -
	// asked for by a follower, so this (owner) window does not show it.
	detailsHere: string | null = $state(null);
	detailsElsewhere: string | null = $state(null);
	// Views that want the whole window width though their page has a limit
	// (the analysis in the example card under Live, Codex 06.12.2026).
	wideViews = $state(0);
	// A page that needs more than the usual width (KataGo-Training with a big
	// board): how much, in pixels; 0 = the usual width.
	pageWidth = $state(0);
	private starting = false;

	get actions(): AppActions {
		if (!this._actions) throw new Error('GoTV app not started');
		return this._actions;
	}

	get started(): boolean {
		return this._actions !== null;
	}

	get loggedIn(): boolean {
		return !!this.state.currentUser;
	}

	// Called once from the layout, in the browser. Tests start without the
	// window link: every test page is its own owner.
	start() {
		if (this._actions || this.starting) return;
		this.starting = true;
		if (import.meta.env.MODE === 'test') {
			this.startOwner(null);
			return;
		}
		claimConnection()
			.then((role) => {
				if (role === 'owner') this.startOwner(new BroadcastChannel(LINK_CHANNEL));
				else this.startFollower();
			})
			.catch(() => this.startOwner(null));
	}

	// A game window (/partie), the board overview (/bretter) or the stream
	// window (/stream, Codex review 13.12.2026: it held on to the connection
	// a main window opened again asked for); everything else is a main window.
	private isChildWindow(): boolean {
		const path = window.location.pathname;
		return /\/(partie|bretter|stream)\/?$/.test(path);
	}

	// This window talks to KGS; other windows get every change. `mirrored`:
	// the state of a follower taking over from a closed owner window - newer
	// than the saved one, so it goes on from there.
	private startOwner(link: BroadcastChannel | null, mirrored?: AppState) {
		const client = new KgsClient(mirrored?.clientState);
		const store = new AppStore(handleMessage, mirrored ?? getInitialState(client.state));
		const actions = new AppActions(store, client, history);
		this.client = client;
		this.store = store;
		this._actions = actions;
		this.state = store.getState();

		store.subscribe(() => {
			// Restoring the saved state (a reload) is no new game.
			const ready = this.state.initialized;
			const before = this.state.playGameId ?? null;
			this.state = store.getState();
			if (!this.state.userDetailsRequest) this.detailsElsewhere = null;
			if (ready) this.moveNewOwnGameOut(before, this.state.playGameId);
		});
		client.setOnChange((clientState) => actions.onClientStateChange(clientState));
		client.setOnMessages(actions.onReceiveServerMessages);
		if (!mirrored) {
			actions.onRestoreAppState();
		} else if (mirrored.clientState.status === 'loggedIn') {
			void client.poll(); // the same KGS session (shared cookie) goes on here
		}
		this.role = 'owner';
		// Another window took the connection (the main window, after our
		// handover): stop at once and come back as a follower.
		setOnConnectionLost(() => {
			client.handOver();
			unloadWithoutAsking();
			window.location.reload();
		});
		// Taken over from a closed owner: what this window shows (the other
		// windows tell theirs when they see the new owner's snapshot).
		this.registerViews();
		if (link) this.serveFollowers(link, store, actions);

		const save = () => actions.onSaveAppState();
		window.addEventListener('beforeunload', save);
		document.addEventListener('visibilitychange', () => {
			if (document.visibilityState === 'hidden') save();
		});
	}

	private serveFollowers(link: BroadcastChannel, store: AppStore, actions: AppActions) {
		let seq = 0;
		const post = (message: LinkMessage) => {
			try {
				link.postMessage(message);
			} catch (err) {
				// Not cloneable: the followers fetch a snapshot instead.
				console.warn('[GoTV] window link:', err);
				seq++;
			}
		};
		const snapshot = () => post({ t: 'snapshot', owner: VIEW_ID, seq, state: store.getState() });
		// A main window wants the connection while this game window holds it
		// (the main window was closed and opened again, 06.12.2026): hand it
		// over, so Beobachten and Chat work there. Nobody took it within 3 s:
		// go on here.
		let handing = false;
		const handOver = (to: string) => {
			if (handing || !this.isChildWindow() || !this.client) return;
			const client = this.client;
			handing = true;
			client.handOver();
			actions.onSaveAppState();
			post({ t: 'handover', to, state: store.getState() });
			setTimeout(() => {
				handing = false;
				client.resume();
			}, HANDOVER_MS);
		};
		store.setOnDispatch((msgs) => post({ t: 'msgs', owner: VIEW_ID, seq: ++seq, msgs }));
		link.onmessage = (event: MessageEvent<LinkMessage>) => {
			const message = event.data;
			if (message.t === 'hello') {
				snapshot();
			} else if (message.t === 'want') {
				handOver(message.from);
			} else if (message.t === 'sound') {
				playByName(message.name, message.arg);
			} else if (message.t === 'call' && FORWARDED_ACTIONS.has(message.method)) {
				if (message.method === 'onUserDetail') this.detailsElsewhere = String(message.args[0]);
				const action = (actions as unknown as Record<string, unknown>)[message.method];
				if (typeof action === 'function') {
					(action as (...args: Array<unknown>) => unknown)(...message.args);
				}
			}
		};
		snapshot(); // followers waiting for a new owner
	}

	// Another window holds the connection: mirror its state, send our moves
	// and chat to it, and take over once it closes.
	private startFollower() {
		const link = new BroadcastChannel(LINK_CHANNEL);
		const store = new AppStore(handleMessage, getInitialState(LOGGED_OUT));
		this.store = store;
		this.client = null;
		store.subscribe(() => {
			this.state = store.getState();
			if (!this.state.userDetailsRequest) this.detailsHere = null;
		});
		const feed = new FollowerFeed(
			(msgs) => store.dispatch(msgs),
			(state) => store.replaceState(state),
			() => link.postMessage({ t: 'hello' } satisfies LinkMessage),
			// A new window holds the connection: tell it what this one shows.
			() => this.registerViews()
		);
		// A main window asks a game window holding the connection for it
		// (once per owner), and takes it on its handover.
		const main = !this.isChildWindow();
		let askedOwner: string | null = null;
		let took = false;
		let stopWaiting = () => {};
		const takeOver = (mirrored: AppState | undefined) => {
			if (took) return;
			took = true;
			stopWaiting();
			setSoundRelay(null); // this window holds the connection now
			link.close();
			store.unsubscribe();
			this._actions = null;
			this.startOwner(new BroadcastChannel(LINK_CHANNEL), mirrored);
		};
		link.onmessage = (event: MessageEvent<LinkMessage>) => {
			const message = event.data;
			feed.receive(message);
			if (!main || took) return;
			if (message.t === 'snapshot' && message.owner !== askedOwner) {
				askedOwner = message.owner;
				link.postMessage({ t: 'want', from: VIEW_ID } satisfies LinkMessage);
			} else if (message.t === 'handover' && message.to === VIEW_ID) {
				const state = message.state;
				stealConnection(() => takeOver(state));
			}
		};
		const forward = new Proxy(
			{},
			{
				get: (_target, method) => {
					if (typeof method !== 'string' || !FORWARDED_ACTIONS.has(method)) {
						return () => {}; // not from a follower window
					}
					return (...args: Array<unknown>) => {
						if (method === 'onUserDetail') this.detailsHere = String(args[0]);
						link.postMessage({ t: 'call', method, args } satisfies LinkMessage);
					};
				}
			}
		);
		this.role = 'follower';
		this._actions = forward as AppActions;
		// Sounds of this window play in the main window (allowed to play).
		setSoundRelay((name, arg) => {
			link.postMessage({ t: 'sound', name, arg } satisfies LinkMessage);
			return true;
		});
		link.postMessage({ t: 'hello' } satisfies LinkMessage);
		stopWaiting = waitForConnection(() => takeOver(feed.ready ? store.getState() : undefined));
	}

	// The games this window shows (a game window, the Brettübersicht),
	// registered with the window holding the KGS connection
	// (AppActions.onViewGame) - again after that window changed.
	private views = new Set<number>();

	viewGame(gameId: number) {
		this.views.add(gameId);
		this.actions.onViewGame(gameId, VIEW_ID);
	}

	// `leaveOwn`: the window of your own running game was closed (asked
	// first): leave it at KGS like "Partie verlassen" - unless the window comes
	// back at once (a reload).
	unviewGame(gameId: number, options: { leaveOwn?: boolean } = {}) {
		if (!this.views.delete(gameId)) return;
		if (options.leaveOwn) this.actions.onUnviewGame(gameId, VIEW_ID, options);
		else this.actions.onUnviewGame(gameId, VIEW_ID);
	}

	private registerViews() {
		if (!this._actions) return;
		for (const gameId of this.views) this._actions.onViewGame(gameId, VIEW_ID);
	}

	// A click on a KGS game (lists, followed players, room chat): in its own
	// window when that is switched on and the browser allows it, otherwise
	// here as before. `toBoards` (Beobachten with "Partien in die
	// Brettübersicht holen" on): to the Brettübersicht. All its boards taken:
	// the game opens as usual all the same, and 'full' tells the page to say
	// why (a click must never do nothing).
	watchGame(
		gameId: number | string,
		options: { toBoards?: boolean } = {}
	): 'full' | 'added' | undefined {
		// A game that has ended: KGS logs out on a join (AppActions
		// _joinsFinishedGame). Its board known (a tile, a window) - replay it
		// here, KataGo allowed; otherwise a player's profile with the archive,
		// where it can be replayed (the game list has no time stamp to load it).
		const ended = typeof gameId === 'number' ? this.state.gamesById[gameId] : undefined;
		if (ended?.over && !isReviewGame(ended)) {
			if (ended.tree) {
				this.suggestGameReplay(ended, { kataGo: true });
			} else {
				const player = ended.players?.black?.name ?? ended.players?.white?.name;
				if (player) this.actions.onUserDetail(player);
			}
			return undefined;
		}
		let full = false;
		// The overview needs game windows: with them switched off in the
		// settings (the tick is hidden then) a click shows the game here.
		if (typeof gameId === 'number' && options.toBoards && loadBoardsMode() && loadGameWindows()) {
			const result = bringToBoards(gameId, this.isLiveGame);
			if (result === 'shown') return;
			if (result === 'added') return 'added';
			full = result === 'full';
		}
		if (typeof gameId === 'number' && loadGameWindows()) {
			if (openGameWindow(gameId)) return full ? 'full' : undefined;
		}
		this.actions.onJoinGame(gameId);
		return full ? 'full' : undefined;
	}

	// An own game that starts here (found opponent, accepted challenge,
	// resumed game) moves to its own window, like a clicked one. Browsers may
	// refuse a window that opens without a click - then it stays here, with
	// "Eigenes Fenster" in its header. Not from a game window itself.
	private moveNewOwnGameOut(before: number | null, now: number | null | undefined) {
		// A game joined by its time stamp (archive) gets its channel id with
		// KGS's answer; only that opens a window (/partie?id= needs a number).
		if (typeof now !== 'number' || now === before || !loadGameWindows()) return;
		if (['/partie', '/bretter'].includes(currentPath())) return;
		queueMicrotask(() => {
			if (this.state.playGameId === now) this.moveGameToWindow(now);
		});
	}

	// Whether a game id means a game of this KGS session: listed by KGS or
	// joined. Games from the saved state of an earlier session (restored on
	// start) do not count - their boards in the Brettübersicht are free.
	isLiveGame = (gameId: number): boolean =>
		!!this.state.channelMembership[gameId] ||
		this.state.activeGames.some((game) => game.id === gameId);

	// "Eigenes Fenster" on a game shown here: the game moves to its window,
	// this window goes back to its list. False if the browser refused.
	moveGameToWindow(gameId: number): boolean {
		if (!openGameWindow(gameId)) return false;
		this.actions.onShowGameElsewhere(gameId);
		return true;
	}

	// Opens an SGF (tournament game, calendar entry, recent replay) on the
	// Nachspielen page - in the old app this switched the TV tab.
	// `kataGo`: "Mit KataGo analysieren" - the position is analysed right away,
	// even when the switch was left off (ChatGPT review, 12.12.2026).
	openReplay(url: string, move?: number, options: { training?: 'zuege'; kataGo?: boolean } = {}) {
		const target = new URL(resolve('/nachspielen'), window.location.href);
		target.searchParams.set('sgf', url);
		// "Züge finden" starts with the key moves right away (05.12.2026).
		if (options.training) target.searchParams.set('training', options.training);
		if (options.kataGo) target.searchParams.set('katago', '1');
		// At a move of the game (a position kept to repeat, 05.12.2026).
		// Also move 0 (a moment before the first move), or the replay would
		// open where it was left last time (Codex review, 05.12.2026).
		if (move !== undefined && move >= 0) target.searchParams.set('zug', String(move));
		// The path comes from resolve(); only the query is added.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(target.pathname + target.search).catch(() => {});
	}

	// "Nachspielen" after a KGS game ended (old onSuggestGameReplay): the
	// game's tree goes to the Nachspielen page. `kataGo`: "Mit KataGo
	// auswerten" (an own game) - KataGo starts switched on there, but only for
	// a game that is over: no help during a running game.
	suggestGameReplay(game: GameChannel, options: { kataGo?: boolean } = {}) {
		this.store?.dispatch({ type: 'TV_REPLAY_GAME', gameId: game.id });
		const target = new URL(resolve('/nachspielen'), window.location.href);
		if (options.kataGo && game.over) target.searchParams.set('katago', '1');
		// The path comes from resolve(); only the query is added.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(target.pathname + target.search).catch(() => {});
	}

	// "Lokal betrachten" (CGoban): the watched game as it stands now, on
	// Nachspielen at the current move - variations and bookmarks as usual,
	// KataGo only if the game is already over.
	openLocalCopy(game: GameChannel) {
		const tree = game.tree;
		if (!tree) return;
		const mainLine = getMainLine(tree);
		const index = tree.currentLine.indexOf(tree.currentNode);
		const move = index >= 0 ? index : mainLine.length - 1;
		this.sgfText = null;
		this.localCopy = {
			tree,
			gameId: game.id,
			running: isRunningMatch(game, this.state.archiveResults?.[game.id]),
			move,
			serial: ++this.localCopySerial
		};
		goto(resolve('/nachspielen')).catch(() => {});
	}

	openSgfText(text: string, move: number | null = null, options: { blocked?: boolean } = {}) {
		this.localCopy = null;
		this.sgfText = { text, move, serial: ++this.localCopySerial, blocked: !!options.blocked };
		goto(resolve('/nachspielen')).catch(() => {});
	}

	// "Zurück" on the Nachspielen board: forget the handed-over KGS game, so
	// Nachspielen opens with its lists again.
	closeReplay() {
		this.localCopy = null;
		this.sgfText = null;
		const id = this.state.tvReplayGameId;
		this.store?.dispatch({ type: 'TV_REPLAY_GAME', gameId: null });
		// A game loaded from the archive only for Nachspielen: leave KGS's
		// review of it too.
		if (id != null && id === this.archiveReplayId) {
			this.archiveReplayId = null;
			this.actions.onLeaveGame(id);
		}
	}

	// A finished game from a KGS archive, loaded by KGS as a review
	// (UserGameSummary): opens on Nachspielen (KataGo, variations, bookmarks).
	archiveReplayId: number | null = null;
	openArchiveReplay(gameId: number) {
		const game = this.state.gamesById[gameId];
		if (!game) return;
		this.archiveReplayId = gameId;
		this.suggestGameReplay(game);
	}

	// Keep state.nav in line with the page shown (back/forward, links).
	syncNav(path: string) {
		const nav = navForPath(path);
		if (nav && this._actions && this.state.nav !== nav) {
			this._actions.onChangeNav(nav, { push: false });
		}
	}
}

export const app = new GoTvApp();
