// Beobachten as tiles with a small board each (user, 29.11.2026). KGS sends
// no positions in its game lists: a board shows only after joining the game.
// So the tiles come in pages, and GoTV joins only the games of the page on
// screen - never all running games at once (KGS load, "Unknown channel").
// History: pages of 12, then 24, then scrolling (30.11.: only "Brett lädt …"
// while scrolling, many boards at once took a while), then back to pages of
// 12 - four by three, one screen (user: "die Hälfte wäre gut pro Seite").

export const WATCH_TILES_PER_PAGE = 12;
// Typing in the search or paging quickly changes the page a few times a
// second: join only what stays on screen this long.
export const WATCH_TILES_JOIN_DELAY_MS = 400;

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

export function watchTilePages(count: number): number {
	return Math.max(1, Math.ceil(count / WATCH_TILES_PER_PAGE));
}

export function watchTilePage<T>(games: Array<T>, page: number): Array<T> {
	const last = watchTilePages(games.length) - 1;
	const start = Math.min(Math.max(0, page), last) * WATCH_TILES_PER_PAGE;
	return games.slice(start, start + WATCH_TILES_PER_PAGE);
}
