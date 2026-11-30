// Beobachten as tiles with a small board each (user, 29.11.2026). KGS sends
// no positions in its game lists: a board shows only after joining the game.
// All games stand one below the other (scroll with the mouse - first pages of
// 12, then 24, then the user chose scrolling), and GoTV joins only the games
// whose tile is on screen - never all running games at once (KGS load,
// "Unknown channel").

// Scrolling past changes what is on screen many times a second: join only
// what stays in view this long.
export const WATCH_TILES_JOIN_DELAY_MS = 800;
// Even a huge or zoomed-out window joins no more than this many at once.
export const WATCH_TILES_MAX_JOINED = 24;

export type WatchView = 'tiles' | 'list';
const VIEW_KEY = 'gotv.watchView';

export function loadWatchView(): WatchView {
	try {
		return window.localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'tiles';
	} catch {
		return 'tiles'; // storage disabled
	}
}

export function saveWatchView(view: WatchView) {
	try {
		window.localStorage.setItem(VIEW_KEY, view);
	} catch {
		// storage disabled: the choice lasts until the page closes
	}
}

// The games to join: those on screen, in list order, never private ones,
// at most WATCH_TILES_MAX_JOINED.
export function gamesToJoin(
	games: Array<{ id: number; private?: boolean }>,
	onScreen: ReadonlySet<number>
): Array<number> {
	return games
		.filter((game) => onScreen.has(game.id) && !game.private)
		.slice(0, WATCH_TILES_MAX_JOINED)
		.map((game) => game.id);
}
