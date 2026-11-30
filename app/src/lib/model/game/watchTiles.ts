// Beobachten as tiles with a small board each (user, 29.11.2026). KGS sends
// no positions in its game lists: a board shows only after joining the game.
// So the tiles come in pages, and GoTV joins only the games of the page on
// screen - never all running games at once (KGS load, "Unknown channel").
// History: pages of 12, then 24, then scrolling (30.11.: only "Brett lädt …"
// while scrolling, many boards at once took a while), then back to pages of
// 12 - four by three (user: "die Hälfte wäre gut pro Seite"), then 24 (user:
// "24 Bretter wären besser", 30.11.2026).

// Tiles per page, chosen beside "Kacheln | Liste" (user, 30.11.2026:
// "zwischen 12 und 24 auswählen"); 24 unless chosen.
export const WATCH_TILE_PAGE_SIZES = [12, 24] as const;
export type WatchTilePageSize = (typeof WATCH_TILE_PAGE_SIZES)[number];
export const WATCH_TILES_PER_PAGE: WatchTilePageSize = 24;
const PAGE_SIZE_KEY = 'gotv.watchPageSize';

export function loadWatchPageSize(): WatchTilePageSize {
	try {
		return window.localStorage.getItem(PAGE_SIZE_KEY) === '12' ? 12 : WATCH_TILES_PER_PAGE;
	} catch {
		return WATCH_TILES_PER_PAGE; // storage disabled
	}
}

export function saveWatchPageSize(size: WatchTilePageSize) {
	try {
		window.localStorage.setItem(PAGE_SIZE_KEY, String(size));
	} catch {
		// storage disabled: the choice lasts until the page closes
	}
}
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

export function watchTilePages(count: number, size: number = WATCH_TILES_PER_PAGE): number {
	return Math.max(1, Math.ceil(count / size));
}

export function watchTilePage<T>(
	games: Array<T>,
	page: number,
	size: number = WATCH_TILES_PER_PAGE
): Array<T> {
	const last = watchTilePages(games.length, size) - 1;
	const start = Math.min(Math.max(0, page), last) * size;
	return games.slice(start, start + size);
}
