// The interface font (user, 30.11.2026, after comparing both on the same
// pages: "Noto Sans finde ich besser, das wird klarer" - and switchable in the
// settings). Noto Sans reads numbers more clearly (clocks, ranks, moves),
// Bricolage Grotesque was the first Modern font, Tahoma the Classic one.
// Without a choice each design keeps its own (Modern: Noto Sans, Classic:
// Tahoma); a choice applies to every design. Put on <html data-font>, where
// app.css sets --font-ui; app.html applies it before the first paint.

import type { MessageKey } from '#lib/i18n/index.svelte.ts';

export type Font = 'noto' | 'bricolage' | 'classic';

export const FONTS: Array<{ id: Font; name: MessageKey; family: string }> = [
	{ id: 'noto', name: 'settings.font.noto', family: "'Noto Sans Variable', sans-serif" },
	{
		id: 'bricolage',
		name: 'settings.font.bricolage',
		family: "'Bricolage Grotesque Variable', sans-serif"
	},
	{ id: 'classic', name: 'settings.font.classic', family: "Tahoma, Verdana, 'DejaVu Sans'" }
];

const STORAGE_KEY = 'gotv.font';

// The font a design has without a choice.
export function designFont(classic: boolean): Font {
	return classic ? 'classic' : 'noto';
}

function loadFont(): Font | null {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		return FONTS.some((font) => font.id === saved) ? (saved as Font) : null;
	} catch {
		return null; // storage disabled
	}
}

class FontState {
	// null: the design's own font.
	chosen: Font | null = $state(typeof localStorage === 'undefined' ? null : loadFont());

	set(font: Font) {
		this.chosen = font;
		document.documentElement.dataset.font = font;
		try {
			localStorage.setItem(STORAGE_KEY, font);
		} catch {
			// not remembered without storage
		}
	}
}

export const font = new FontState();
