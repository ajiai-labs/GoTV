// The window as the replay needs to know it (tablet, 05.12.2026): narrow
// (one column, up to 900 px - an iPad upright) and a touch screen (no
// pointer that can point without clicking).
export const NARROW_QUERY = '(max-width: 900px)';
export const COARSE_QUERY = '(pointer: coarse)';

class Media {
	narrow: boolean = $state(false);
	coarse: boolean = $state(false);

	constructor() {
		// Tests set narrow/coarse themselves (the test window is narrow).
		if (typeof window === 'undefined' || !window.matchMedia || import.meta.env?.MODE === 'test') {
			return;
		}
		const narrow = window.matchMedia(NARROW_QUERY);
		const coarse = window.matchMedia(COARSE_QUERY);
		this.narrow = narrow.matches;
		this.coarse = coarse.matches;
		narrow.addEventListener?.('change', (event) => (this.narrow = event.matches));
		coarse.addEventListener?.('change', (event) => (this.coarse = event.matches));
	}
}

export const media = new Media();

// Sections folded on narrow screens, remembered in this browser.
export function loadFold(key: string): boolean {
	try {
		return localStorage.getItem(key) === '1';
	} catch {
		return false;
	}
}

export function saveFold(key: string, open: boolean) {
	try {
		localStorage.setItem(key, open ? '1' : '0');
	} catch {
		// not remembered without storage
	}
}
