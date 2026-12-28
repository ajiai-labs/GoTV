// The livestream that goes on while you look at other pages (user,
// 12.12.2026): its player lives in the layout (LiveStreamPlayer), never in a
// page. An iframe loads again as soon as it changes its place in the document
// - the stream would stop and begin with an advertisement. So the page only
// keeps a place free ("slot") and the player lies over it; leaving the page
// makes it a small window, coming back puts it over the slot again.

import type { TvEvent } from '#lib/model/tv.ts';

import { config } from '#lib/config.ts';
import { openStreamWindow, streamWindowUrl } from './streamWindow.ts';

export type LiveStream = {
	// Which card it belongs to ("event:…", "channel:…", "url:…").
	key: string;
	embedUrl: string;
	externalUrl: string;
	title: string;
	// The page it was opened on: there it goes back into its card.
	home: string;
	// Counts the players: a new number is a new iframe.
	serial: number;
	// A broadcast of the calendar: its board goes along into the small window.
	event?: TvEvent;
	// The board chosen in the card (BroadcastCard getGameKey), else the first.
	board?: string | null;
	// The card's board delay in seconds (also when the storage is full).
	delay?: number;
};

// Leaving the page with a livestream (user, 13.12.2026): a window of its own
// that the desktop can arrange (starts the player once more), or the small
// window inside GoTV (goes on without a break).
export type StreamOnLeave = 'window' | 'mini';
const ON_LEAVE_KEY = 'gotv.streamOnLeave';

export function loadStreamOnLeave(): StreamOnLeave {
	try {
		return localStorage.getItem(ON_LEAVE_KEY) === 'mini' ? 'mini' : 'window';
	} catch {
		return 'window';
	}
}

export function saveStreamOnLeave(choice: StreamOnLeave) {
	try {
		localStorage.setItem(ON_LEAVE_KEY, choice);
	} catch {
		// not remembered without storage
	}
}

class LiveStreamState {
	// The layout shows the player. Without it (a card alone, as in tests) a
	// card keeps its own.
	hosted = $state(false);
	current: LiveStream | null = $state.raw(null);
	slot: HTMLElement | null = $state.raw(null);
	// The same once more without reactivity: while a card is taken down, Svelte
	// still shows it the state from before - another card's stream was closed.
	#key: string | null = null;
	#element: HTMLElement | null = null;
	#leavingPage = false;
	#small = false;

	// Opened with a click. The same stream from another card goes on playing
	// there; another one takes its place - one stream at a time.
	start(stream: Omit<LiveStream, 'home' | 'serial' | 'board' | 'delay'>) {
		this.#key = stream.key;
		const serial = this.current?.serial ?? 0;
		const same = this.current?.embedUrl === stream.embedUrl;
		this.current = {
			...stream,
			home: window.location.pathname,
			serial: same ? serial : serial + 1,
			board: same ? this.current?.board : null,
			delay: same ? this.current?.delay : undefined
		};
	}

	// The card's chosen board, for the small window.
	pickBoard(key: string, board: string | null) {
		if (this.#key === key && this.current && this.current.board !== board) {
			this.current = { ...this.current, board };
		}
	}

	// The card's board delay, for the small window and the stream window.
	pickDelay(key: string, delay: number) {
		if (this.#key === key && this.current && this.current.delay !== delay) {
			this.current = { ...this.current, delay };
		}
	}

	// Another card stands for the same stream now (Kanäle: the broadcast's card
	// instead of the channel's, and back): it goes on there, without a new
	// start. Called before the old card is taken down.
	handOver(card: Pick<LiveStream, 'key' | 'title' | 'externalUrl' | 'event'>) {
		if (!this.current || this.#key === card.key) return;
		this.#key = card.key;
		this.current = { ...this.current, ...card };
	}

	// This card's stream plays in the small window, and the card is back.
	returnsTo(key: string): boolean {
		return this.current?.key === key && this.current.home === window.location.pathname;
	}

	dock(key: string, element: HTMLElement) {
		if (this.#key !== key) return;
		this.slot = this.#element = element;
		if (!this.#small) return;
		this.#small = false;
		// Back in its card, which may be further down the page.
		setTimeout(() => {
			const { top, bottom } = element.getBoundingClientRect();
			if (top < 0 || bottom > window.innerHeight) element.scrollIntoView({ block: 'center' });
		}, 100);
	}

	// The card is gone: by leaving the page - the stream goes on - or because
	// it was closed there.
	undock(key: string, element: HTMLElement) {
		if (this.#element !== element) return;
		this.slot = this.#element = null;
		if (this.#key !== key) return;
		if (!this.#leavingPage) this.close();
		// The page change came from a click: the browser lets the window open.
		// Kept shut anyway: the small window, as before.
		else if (loadStreamOnLeave() === 'mini' || !this.popOut()) this.#small = true;
	}

	// "In eigenem Fenster": the stream goes into a window of its own (it
	// starts there once more - a browser cannot move a running player into
	// another window); here it ends. False: the browser kept the window shut.
	popOut(): boolean {
		const stream = this.current;
		if (!stream) return false;
		const opened = openStreamWindow(streamWindowUrl(stream, config.basePath));
		if (!opened) return false;
		this.close();
		return true;
	}

	close() {
		this.current = null;
		this.slot = null;
		this.#key = null;
		this.#element = null;
		this.#small = false;
	}

	// Around every change of the page (layout).
	set leavingPage(leaving: boolean) {
		this.#leavingPage = leaving;
	}
}

export const liveStream = new LiveStreamState();
