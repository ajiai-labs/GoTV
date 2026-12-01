// Tiles per page, chosen beside "Kacheln | Liste"; 24 unless chosen.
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
