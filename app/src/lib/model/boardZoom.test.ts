import { describe, expect, it } from 'vitest';
import { clampView, fullView, MAX_ZOOM, panView, pinchView, viewBoxOf } from './boardZoom.ts';

// A 19x19 board with coordinates: the full view runs from -1.15, 20.3 wide.
const START = -1.15;
const SPAN = 20.3;

describe('board zoom', () => {
	it('shows the whole board at scale 1', () => {
		expect(viewBoxOf(fullView(START, SPAN), START, SPAN)).toBe('-1.15 -1.15 20.3 20.3');
	});

	it('keeps the point between the fingers under the fingers', () => {
		// Fingers at the upper left quarter, on point (3, 3), spread to twice the distance.
		const view = pinchView(
			fullView(START, SPAN),
			START,
			SPAN,
			{ x: 3, y: 3 },
			{ fx: 0.2, fy: 0.2 },
			2
		);
		expect(view.scale).toBe(2);
		const [x, y, size] = viewBoxOf(view, START, SPAN).split(' ').map(Number);
		expect(size).toBeCloseTo(10.15);
		// Point 3 sits at 20 % of the new window.
		expect((3 - x) / size).toBeCloseTo(0.2);
		expect((3 - y) / size).toBeCloseTo(0.2);
	});

	it('never zooms out beyond the board or in beyond the limit', () => {
		const full = fullView(START, SPAN);
		expect(pinchView(full, START, SPAN, { x: 9, y: 9 }, { fx: 0.5, fy: 0.5 }, 0.3).scale).toBe(1);
		expect(pinchView(full, START, SPAN, { x: 9, y: 9 }, { fx: 0.5, fy: 0.5 }, 99).scale).toBe(
			MAX_ZOOM
		);
	});

	it('moves an enlarged board and stops at its edges', () => {
		const zoomed = clampView({ scale: 2, cx: 9, cy: 9 }, START, SPAN);
		// The finger moves right by a quarter of the element: the view goes left.
		const moved = panView(zoomed, START, SPAN, 0.25, 0);
		expect(moved.cx).toBeCloseTo(9 - 0.25 * 10.15);
		expect(moved.cy).toBe(9);
		const far = panView(zoomed, START, SPAN, 5, -5);
		const [x, y, size] = viewBoxOf(far, START, SPAN).split(' ').map(Number);
		expect(x).toBeCloseTo(START);
		expect(y + size).toBeCloseTo(START + SPAN);
	});
});
