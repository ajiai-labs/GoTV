// Beobachten as tiles with a small board each (user, 29.11.2026). KGS sends
// no positions in its game lists: a board shows only after joining the game.
// All games stand one below the other (scroll with the mouse - first pages of
// 12, then 24, then the user chose scrolling), and GoTV joins only the games
// whose tile is on screen - never all running games at once (KGS load,
// "Unknown channel").

// A tile joins once it has been on screen this long - while scrolling on, so
// boards come as one scrolls slowly; tiles flicked past are left out. (Until
// 30.11.2026 the whole screen had to stand still 0.8 s, and scrolling kept
// restarting that: the user's video showed only "Brett lädt …".)
export const WATCH_TILE_DWELL_MS = 400;
// How often GoTV looks which tiles are ready.
export const WATCH_TILES_TICK_MS = 200;
// At most this many games are followed at once; the longest unseen go first.
// Boards scrolled away stay followed until then, so scrolling back shows
// them at once.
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

// The tiles ready to join: on screen for WATCH_TILE_DWELL_MS, in list order,
// never private games, at most WATCH_TILES_MAX_JOINED.
export function readyTiles(
	games: Array<{ id: number; private?: boolean }>,
	enteredAt: ReadonlyMap<number, number>,
	now: number
): Array<number> {
	return games
		.filter((game) => {
			const since = enteredAt.get(game.id);
			return !game.private && since !== undefined && now - since >= WATCH_TILE_DWELL_MS;
		})
		.slice(0, WATCH_TILES_MAX_JOINED)
		.map((game) => game.id);
}

// The games to follow next, the most recently seen last: the ready tiles,
// before them those followed so far that KGS still lists - at most
// WATCH_TILES_MAX_JOINED, so the longest unseen ones are let go first.
export function nextFollowed(
	followed: Array<number>,
	ready: Array<number>,
	listed: ReadonlySet<number>
): Array<number> {
	const kept = followed.filter((id) => listed.has(id) && !ready.includes(id));
	return [...kept, ...ready].slice(-WATCH_TILES_MAX_JOINED);
}
