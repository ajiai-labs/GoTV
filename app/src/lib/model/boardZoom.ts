// Board zoom on phones and tablets (user, 08.12.2026): two fingers enlarge
// the board inside its frame, one finger moves the enlarged part, "1×" shows
// the whole board again. Stones, KataGo's circles and the maps zoom together,
// because only the SVG's viewBox changes. Board coordinates: point (x, y) is
// at x, y; the full view starts at `start` and is `span` wide and high.

export type ZoomView = { scale: number; cx: number; cy: number };

export const MAX_ZOOM = 4;

export function fullView(start: number, span: number): ZoomView {
	return { scale: 1, cx: start + span / 2, cy: start + span / 2 };
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// The view kept inside the board: scale 1..MAX_ZOOM, the window never
// leaves the full view.
export function clampView(view: ZoomView, start: number, span: number): ZoomView {
	const scale = clamp(Number.isFinite(view.scale) ? view.scale : 1, 1, MAX_ZOOM);
	const half = span / scale / 2;
	return {
		scale,
		cx: clamp(view.cx, start + half, start + span - half),
		cy: clamp(view.cy, start + half, start + span - half)
	};
}

// The SVG viewBox of a view.
export function viewBoxOf(view: ZoomView, start: number, span: number): string {
	const { scale, cx, cy } = clampView(view, start, span);
	// Not zoomed: exactly the board's own view.
	if (scale === 1) return `${start} ${start} ${span} ${span}`;
	const size = span / scale;
	return `${cx - size / 2} ${cy - size / 2} ${size} ${size}`;
}

// Two fingers: `focus` is the board point that was between the fingers when
// they touched, `at` where between the fingers is now (0..1 of the element's
// width and height) - that point stays under the fingers.
export function pinchView(
	base: ZoomView,
	start: number,
	span: number,
	focus: { x: number; y: number },
	at: { fx: number; fy: number },
	factor: number
): ZoomView {
	const scale = clamp(base.scale * factor, 1, MAX_ZOOM);
	const size = span / scale;
	return clampView(
		{ scale, cx: focus.x - at.fx * size + size / 2, cy: focus.y - at.fy * size + size / 2 },
		start,
		span
	);
}

// One finger on an enlarged board: moved by (dx, dy) of the element's size.
export function panView(
	base: ZoomView,
	start: number,
	span: number,
	dx: number,
	dy: number
): ZoomView {
	const size = span / base.scale;
	return clampView({ ...base, cx: base.cx - dx * size, cy: base.cy - dy * size }, start, span);
}
