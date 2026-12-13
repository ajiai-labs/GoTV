// Place and size of the small livestream window: counted from the lower right
// corner, where it begins. Remembered in this browser.
export type MiniBox = { right: number; bottom: number; width: number };
export type Viewport = { width: number; height: number };

const KEY = 'gotv.miniStream';
export const BAR_HEIGHT = 44;
export const STEP = 20; // arrow keys
const MARGIN = 8;
// Twitch asks for a player of at least 400 x 300.
const MIN_WIDTH = 400;
const MIN_HEIGHT = 300;
const DEFAULT: MiniBox = { right: 16, bottom: 16, width: 480 };

// The height of the video: 16:9, at least what Twitch asks for; on a phone,
// where the width does not fit either, just 16:9.
export function sizeOf(box: MiniBox, viewport: Viewport): { width: number; height: number } {
	const wide = Math.round((box.width * 9) / 16);
	const room = viewport.height - BAR_HEIGHT - 2 * MARGIN;
	const least = box.width >= MIN_WIDTH ? MIN_HEIGHT : 0;
	return { width: box.width, height: Math.min(Math.max(wide, least), Math.max(room, 120)) };
}

// Room for the board next to the video (as wide as the video is high)?
export function boardFits(viewport: Viewport): boolean {
	return viewport.width - 2 * MARGIN >= MIN_WIDTH + MIN_HEIGHT;
}

// Always whole inside the window; with the board beside the video, both.
export function clampBox(box: MiniBox, viewport: Viewport, board = false): MiniBox {
	const room = viewport.width - 2 * MARGIN;
	const highest = ((viewport.height - BAR_HEIGHT - 2 * MARGIN) * 16) / 9;
	const most = Math.max(Math.min(room, highest), Math.min(room, MIN_WIDTH));
	let width = Math.round(Math.min(Math.max(box.width, MIN_WIDTH), most));
	const side = (w: number) => (board ? sizeOf({ ...box, width: w }, viewport).height : 0);
	while (board && width > MIN_WIDTH && width + side(width) > room)
		width = Math.max(MIN_WIDTH, width - 4);
	const total = width + side(width);
	const height = sizeOf({ ...box, width }, viewport).height + BAR_HEIGHT;
	const within = (value: number, most: number) =>
		Math.round(Math.max(MARGIN, Math.min(value, most - MARGIN)));
	return {
		width,
		right: within(box.right, viewport.width - total),
		bottom: within(box.bottom, viewport.height - height)
	};
}

export function moveBox(box: MiniBox, dx: number, dy: number): MiniBox {
	return { ...box, right: box.right - dx, bottom: box.bottom - dy };
}

// The grip is at the upper left corner: the lower right one stays where it is.
export function sizeBox(box: MiniBox, dx: number, dy: number): MiniBox {
	const along = Math.abs(dx) >= Math.abs(dy) ? dx : (dy * 16) / 9;
	return { ...box, width: box.width - along };
}

export function loadBox(): MiniBox {
	try {
		const box = JSON.parse(window.localStorage.getItem(KEY) || 'null') as MiniBox | null;
		if (box && [box.right, box.bottom, box.width].every(Number.isFinite)) return box;
	} catch {
		// as at first
	}
	return DEFAULT;
}

export function saveBox(box: MiniBox) {
	try {
		window.localStorage.setItem(KEY, JSON.stringify(box));
	} catch {
		// not remembered without storage
	}
}
