<script lang="ts">
	// The Go board of GoTV, drawn as SVG so it is sharp at any size (phone,
	// iPad, desktop). Its look follows the chosen design: flat and calm in
	// "modern", wood grain and shaded stones in "oldschool".
	//
	// Stones: white like clam shell, black like slate (board/stoneLook.ts).
	//
	// Everything the old board showed is here: the last move ("active"), a
	// move waiting for the server (pendingBlack/White), territory, dead
	// stones, triangle/square/circle/cross, letters. With `ghost` set, a
	// see-through stone follows the pointer (playing).
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { BoardMarkup, BoardPointMark, BoardState, Point } from '#lib/model/types.ts';
	import { design, isClassic } from './design.svelte.ts';
	import { fullView, panView, pinchView, viewBoxOf, type ZoomView } from '#lib/model/boardZoom.ts';
	import {
		SHELL_VARIANTS,
		STONE_RADIUS,
		WHITE_RADIUS,
		shellLines,
		shellVariant
	} from './board/stoneLook.ts';

	// A label on an empty point: a number (KataGo's rank), or a value with a
	// second line (win rate and score lead) coloured by how good the move is.
	type Label = {
		x: number;
		y: number;
		text: string;
		sub?: string;
		tone?: 'best' | 'good' | 'fair' | 'poor';
		// The game's move (ring) / a move rated on request (dashed).
		ring?: boolean;
		rated?: boolean;
		// Your answer in "Züge finden": a see-through stone of this colour
		// with the values on it, ringed in the tone's colour.
		own?: 'black' | 'white';
	};

	let {
		board,
		markup = null,
		lastMove = null,
		labels = [],
		ownership = [],
		swing = [],
		preview = [],
		region = null,
		glow = [],
		onhover,
		coordinates = true,
		label,
		ghost = null,
		ghostPoint = null,
		zoomable = false,
		territoryStones = false,
		onpoint
	}: {
		board: BoardState;
		markup?: BoardMarkup | null;
		lastMove?: Point | null;
		labels?: Array<Label>;
		// KataGo's Gebietskarte: squares by owner, bigger when surer; a dead
		// stone gets the owner's square on top (model/ownership.ts).
		ownership?: Array<{
			x: number;
			y: number;
			owner: 'black' | 'white';
			strength: number;
			dead: boolean;
		}>;
		// "Wo gehen die Punkte verloren?" (07.12.2026, model/swing.ts): points
		// the game's move loses against KataGo's best (red) or wins (green),
		// for the side to move; -1 .. 1.
		swing?: Array<{ x: number; y: number; value: number }>;
		// KataGo's expected line, shown while pointing at a suggestion:
		// see-through stones numbered in order (05.12.2026).
		preview?: Array<{ x: number; y: number; color: 'black' | 'white'; n: number }>;
		// KataGo searches only here (a dashed frame, 05.12.2026).
		region?: { xMin: number; xMax: number; yMin: number; yMax: number } | null;
		// Points to look at (Go lernen): a soft ring that pulses.
		glow?: ReadonlyArray<Point>;
		// The point under the pointer (or null when it leaves the board).
		onhover?: (point: Point | null) => unknown;
		coordinates?: boolean;
		label?: string;
		ghost?: 'black' | 'white' | null;
		// A see-through stone of `ghost`'s colour fixed on this point: the
		// first tap of a move on a touch screen, the second one plays it.
		ghostPoint?: Point | null;
		// Two fingers zoom the board (phones, tablets; 08.12.2026).
		zoomable?: boolean;
		// Territory as small stones, dead stones with the owner's small stone
		// on them (as CGoban's "Geschätztes Ergebnis").
		territoryStones?: boolean;
		onpoint?: (point: Point, color: 'black' | 'white' | null, mark: BoardPointMark | null) => void;
	} = $props();

	const uid = $props.id();
	const COLUMNS = 'ABCDEFGHJKLMNOPQRSTUVWXYZ';
	const STAR_POINTS: Record<number, Array<number>> = {
		19: [3, 9, 15],
		13: [3, 6, 9],
		9: [2, 4, 6]
	};
	const SHELLS = Array.from({ length: SHELL_VARIANTS }, (_, v) => shellLines(v));
	const radius = (color: 'black' | 'white') => (color === 'white' ? WHITE_RADIUS : STONE_RADIUS);
	const TERRITORY_STONE_RADIUS = 0.24;
	// How a blurred disc fades out: [blur widths from its edge, opacity].
	const SHADOW_STOPS = [
		[-2, 1],
		[-1, 0.84],
		[0, 0.5],
		[1, 0.16],
		[2, 0]
	];
	const SHAPES = new Set<BoardPointMark>(['triangle', 'square', 'circle', 'cross']);

	type Mark = { x: number; y: number; mark: BoardPointMark };

	let size = $derived(board.length);
	let margin = $derived(coordinates ? 1.15 : 0.62);
	let span = $derived(size - 1 + 2 * margin);

	// Board zoom (model/boardZoom.ts): only the viewBox changes, so stones,
	// KataGo's circles and the maps zoom together. Kept while stepping through
	// the moves; another board size shows the whole board again.
	let zoom = $state<ZoomView | null>(null);
	let zoomed = $derived(!!zoom && zoom.scale > 1);
	let view = $derived(
		zoom ? viewBoxOf(zoom, -margin, span) : `${-margin} ${-margin} ${span} ${span}`
	);
	let zoomBox = $derived(view.split(' ').map(Number));
	$effect(() => {
		void size;
		void margin;
		zoom = null;
	});
	function resetZoom(event: Event) {
		event.stopPropagation();
		zoom = null;
	}

	// Gestures (touch only): two fingers zoom around the point between them,
	// one finger moves an enlarged board. A gesture never plays: the click
	// that follows it is swallowed (Codex, 08.12.2026).
	let svgElement: SVGSVGElement | undefined = $state();
	let swallowClickUntil = 0;
	const MOVE_SLOP_PX = 8;
	type Gesture =
		| { kind: 'pinch'; base: ZoomView; distance: number; focus: { x: number; y: number } }
		| { kind: 'pan'; base: ZoomView; x: number; y: number; moved: boolean };
	let gesture: Gesture | null = null;

	function boardPointAt(clientX: number, clientY: number): { x: number; y: number } | null {
		const matrix = svgElement?.getScreenCTM();
		if (!matrix) return null;
		const p = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
		return { x: p.x, y: p.y };
	}
	const middle = (a: Touch, b: Touch) => ({
		x: (a.clientX + b.clientX) / 2,
		y: (a.clientY + b.clientY) / 2
	});
	const distance = (a: Touch, b: Touch) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
	const current = (): ZoomView => zoom ?? fullView(-margin, span);

	function onTouchStart(event: TouchEvent) {
		if (event.touches.length === 2) {
			const [a, b] = [event.touches[0], event.touches[1]];
			const mid = middle(a, b);
			const focus = boardPointAt(mid.x, mid.y);
			if (!focus) return;
			event.preventDefault();
			gesture = { kind: 'pinch', base: current(), distance: distance(a, b) || 1, focus };
		} else if (event.touches.length === 1 && zoomed) {
			const touch = event.touches[0];
			gesture = { kind: 'pan', base: current(), x: touch.clientX, y: touch.clientY, moved: false };
		}
	}

	function onTouchMove(event: TouchEvent) {
		const rect = svgElement?.getBoundingClientRect();
		if (!gesture || !rect || rect.width === 0) return;
		if (gesture.kind === 'pinch' && event.touches.length >= 2) {
			event.preventDefault();
			const [a, b] = [event.touches[0], event.touches[1]];
			const mid = middle(a, b);
			zoom = pinchView(
				gesture.base,
				-margin,
				span,
				gesture.focus,
				{ fx: (mid.x - rect.left) / rect.width, fy: (mid.y - rect.top) / rect.height },
				distance(a, b) / gesture.distance
			);
		} else if (gesture.kind === 'pan' && event.touches.length === 1) {
			const touch = event.touches[0];
			const dx = touch.clientX - gesture.x;
			const dy = touch.clientY - gesture.y;
			if (!gesture.moved && Math.hypot(dx, dy) < MOVE_SLOP_PX) return;
			event.preventDefault();
			gesture.moved = true;
			zoom = panView(gesture.base, -margin, span, dx / rect.width, dy / rect.height);
		}
	}

	function onTouchEnd(event: TouchEvent) {
		if (!gesture) return;
		if (gesture.kind === 'pinch' || gesture.moved) swallowClickUntil = Date.now() + 500;
		if (event.touches.length === 0) {
			gesture = null;
			// Back near the whole board: exactly the whole board.
			if (zoom && zoom.scale < 1.05) zoom = null;
		} else if (gesture.kind === 'pinch' && event.touches.length === 1 && zoomed) {
			// One finger left after zooming: it goes on moving the board.
			const touch = event.touches[0];
			gesture = { kind: 'pan', base: current(), x: touch.clientX, y: touch.clientY, moved: true };
		}
	}

	// Touch listeners that may hold back the page's own scrolling (Svelte's
	// touch handlers are passive).
	$effect(() => {
		const element = svgElement;
		if (!element || !zoomable) return;
		const options = { passive: false };
		element.addEventListener('touchstart', onTouchStart, options);
		element.addEventListener('touchmove', onTouchMove, options);
		element.addEventListener('touchend', onTouchEnd);
		element.addEventListener('touchcancel', onTouchEnd);
		return () => {
			element.removeEventListener('touchstart', onTouchStart);
			element.removeEventListener('touchmove', onTouchMove);
			element.removeEventListener('touchend', onTouchEnd);
			element.removeEventListener('touchcancel', onTouchEnd);
		};
	});

	function swallowGestureClick(event: MouseEvent) {
		// "1×" always works, also right after moving the board.
		if ((event.target as Element | null)?.closest?.('.zoom-reset')) return;
		if (Date.now() < swallowClickUntil) {
			event.stopPropagation();
			event.preventDefault();
		}
	}
	// Star points: every crossing of the star lines; on 9x9 only the four
	// corners and the centre.
	let stars = $derived.by(() => {
		let lines = STAR_POINTS[size] ?? [];
		let points = lines.flatMap((y) => lines.map((x) => ({ x, y })));
		return size === 9 ? points.filter((p) => (p.x === 4) === (p.y === 4)) : points;
	});
	let marks = $derived.by(() => {
		let list: Array<Mark> = [];
		for (const [y, row] of Object.entries(markup?.marks ?? {})) {
			for (const [x, mark] of Object.entries(row)) {
				if (mark) list.push({ x: Number(x), y: Number(y), mark });
			}
		}
		return list;
	});
	let markAt = (x: number, y: number) => markup?.marks[y]?.[x] ?? null;
	let stones = $derived.by(() => {
		let list: Array<{ x: number; y: number; color: 'black' | 'white'; dead: boolean }> = [];
		board.forEach((row, y) =>
			row.forEach((color, x) => {
				if (color) list.push({ x, y, color, dead: markAt(x, y) === 'dead' });
			})
		);
		return list;
	});
	let texts = $derived.by(() => {
		let list: Array<Label> = [];
		for (const [y, row] of Object.entries(markup?.labels ?? {})) {
			for (const [x, text] of Object.entries(row)) {
				if (text) list.push({ x: Number(x), y: Number(y), text });
			}
		}
		return list;
	});
	// The last move: given directly, or the "active" mark of the markup.
	let last = $derived(lastMove ?? marks.find((m) => m.mark === 'active') ?? null);
	let oldschool = $derived(isClassic(design.current));
	let shadow = $derived(
		oldschool
			? { dx: 0.07, dy: 0.09, blur: 0.05, opacity: 0.55 }
			: { dx: 0.03, dy: 0.05, blur: 0.06, opacity: 0.28 }
	);
	let colorAt = (x: number, y: number) => board[y]?.[x] ?? null;
	// Marks on a black stone are drawn light, everywhere else dark.
	let ink = (x: number, y: number) => (colorAt(x, y) === 'black' ? '#ffffff' : '#1d2421');

	let hover = $state<Point | null>(null);
	function trackHover(event: PointerEvent) {
		const point = pointFrom(event);
		if (point?.x === hover?.x && point?.y === hover?.y) return;
		hover = point;
		onhover?.(point);
	}
	function leaveBoard() {
		hover = null;
		onhover?.(null);
	}
	let showGhost = $derived(
		!!ghost && !!hover && !colorAt(hover.x, hover.y) && !markAt(hover.x, hover.y)
	);

	function pointFrom(event: PointerEvent): Point | null {
		const svg = event.currentTarget as SVGSVGElement;
		const matrix = svg.getScreenCTM();
		if (!matrix) return null;
		const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
		const x = Math.round(p.x);
		const y = Math.round(p.y);
		return x >= 0 && y >= 0 && x < size && y < size ? { x, y } : null;
	}
</script>

<svg
	bind:this={svgElement}
	class="board"
	class:oldschool
	class:clickable={!!onpoint}
	class:zoomable
	class:zoomed
	viewBox={view}
	onclickcapture={zoomable ? swallowGestureClick : undefined}
	role="img"
	aria-label={label ?? t('app.board.label')}
	onpointermove={ghost || onhover ? trackHover : undefined}
	onpointerleave={ghost || onhover ? leaveBoard : undefined}
>
	<defs>
		<!-- Black: matte slate with a soft sheen. -->
		<radialGradient id="{uid}-black" cx="0.38" cy="0.34" r="0.78">
			<stop offset="0" stop-color="#4a4d4b" />
			<stop offset="0.35" stop-color="#262827" />
			<stop offset="1" stop-color="#101111" />
		</radialGradient>
		<!-- White: muted ivory instead of glaring white. -->
		<radialGradient id="{uid}-white" cx="0.38" cy="0.34" r="0.82">
			<stop offset="0" stop-color="#fbf9f3" />
			<stop offset="0.6" stop-color="#efeadf" />
			<stop offset="1" stop-color="#cdc5b4" />
		</radialGradient>
		<radialGradient id="{uid}-sheen" cx="0.36" cy="0.3" r="0.35">
			<stop offset="0" stop-color="#ffffff" stop-opacity="0.55" />
			<stop offset="1" stop-color="#ffffff" stop-opacity="0" />
		</radialGradient>
		<!-- The fine grain of slate, as a tile drawn once. -->
		<filter id="{uid}-grain" x="0" y="0" width="100%" height="100%">
			<feTurbulence type="fractalNoise" baseFrequency="6" numOctaves="2" seed="3" />
			<feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.07 0" />
		</filter>
		<pattern id="{uid}-slate" patternUnits="userSpaceOnUse" width="4" height="4">
			<rect width="4" height="4" filter="url(#{uid}-grain)" />
		</pattern>
		<clipPath id="{uid}-shell-clip">
			<circle r={WHITE_RADIUS} />
		</clipPath>
		<!-- Growth lines of clam shell stones, a few variants around (0, 0). -->
		{#each SHELLS as lines, v (v)}
			<g id="{uid}-shell-{v}" clip-path="url(#{uid}-shell-clip)">
				{#each lines as line, i (i)}
					<path
						d={line.d}
						fill="none"
						stroke="#9c8f74"
						stroke-opacity={line.opacity}
						stroke-width={line.width}
					/>
				{/each}
				<circle r={WHITE_RADIUS} fill="url(#{uid}-sheen)" />
			</g>
		{/each}
		<!-- The soft shadow of a stone: a disc that fades out at its edge. Not a
		     filter around all stones: WebKit (Linux app, Safari, iPad) left out
		     stones there, above all in the lower half (user, 14.12.2026). -->
		<radialGradient id="{uid}-shadow">
			{#each SHADOW_STOPS as [at, opacity] (at)}
				<stop
					offset={(STONE_RADIUS + at * shadow.blur) / (STONE_RADIUS + 2 * shadow.blur)}
					stop-opacity={opacity * shadow.opacity}
				/>
			{/each}
		</radialGradient>
		<filter id="{uid}-wood" x="0" y="0" width="100%" height="100%">
			<feTurbulence type="fractalNoise" baseFrequency="0.035 0.6" numOctaves="3" seed="7" />
			<feColorMatrix
				type="matrix"
				values="0 0 0 0 0.42  0 0 0 0 0.25  0 0 0 0 0.06  0 0 0 1.5 -0.62"
			/>
		</filter>
	</defs>

	<rect
		class="wood"
		x={-margin}
		y={-margin}
		width={size - 1 + 2 * margin}
		height={size - 1 + 2 * margin}
		rx={oldschool ? 0 : 0.18}
	/>
	{#if oldschool}
		<rect
			x={-margin}
			y={-margin}
			width={size - 1 + 2 * margin}
			height={size - 1 + 2 * margin}
			filter="url(#{uid}-wood)"
		/>
	{/if}

	<g class="grid">
		{#each { length: size }, i (i)}
			<line x1="0" y1={i} x2={size - 1} y2={i} />
			<line x1={i} y1="0" x2={i} y2={size - 1} />
		{/each}
		<rect class="edge" x="0" y="0" width={size - 1} height={size - 1} />
	</g>

	{#each stars as star (star.x + '-' + star.y)}
		<circle class="star" cx={star.x} cy={star.y} r={oldschool ? 0.1 : 0.085} />
	{/each}

	{#if coordinates}
		<g class="coords">
			{#each { length: size }, i (i)}
				<text x={i} y={-margin + 0.5}>{COLUMNS[i]}</text>
				<text x={i} y={size - 1 + margin - 0.38}>{COLUMNS[i]}</text>
				<text x={-margin + 0.45} y={i + 0.13}>{size - i}</text>
				<text x={size - 1 + margin - 0.45} y={i + 0.13}>{size - i}</text>
			{/each}
		</g>
	{/if}

	<!-- All shadows first: none falls on a neighbouring stone. -->
	<g class="shadows">
		{#each stones as stone (stone.x + '-' + stone.y)}
			<circle
				class:dead={stone.dead}
				cx={stone.x + shadow.dx}
				cy={stone.y + shadow.dy}
				r={radius(stone.color) + 2 * shadow.blur}
				fill="url(#{uid}-shadow)"
			/>
		{/each}
	</g>

	<g>
		{#each stones as stone (stone.x + '-' + stone.y)}
			<g class:dead={stone.dead}>
				<circle
					class="stone {stone.color}"
					cx={stone.x}
					cy={stone.y}
					r={radius(stone.color)}
					fill="url(#{uid}-{stone.color})"
				/>
				{#if stone.color === 'white'}
					<use
						class="grain"
						href="#{uid}-shell-{shellVariant(stone.x, stone.y)}"
						x={stone.x}
						y={stone.y}
					/>
				{:else}
					<circle
						class="grain"
						cx={stone.x}
						cy={stone.y}
						r={STONE_RADIUS}
						fill="url(#{uid}-slate)"
					/>
				{/if}
			</g>
		{/each}
	</g>

	{#each ownership as sq (sq.x + '-' + sq.y)}
		{@const side = sq.dead ? 0.5 : 0.25 + 0.5 * sq.strength}
		<rect
			class="owner owner-{sq.owner}"
			class:owner-dead={sq.dead}
			x={sq.x - side / 2}
			y={sq.y - side / 2}
			width={side}
			height={side}
		/>
	{/each}

	{#each swing as sq (sq.x + '-' + sq.y)}
		{@const side = 0.35 + 0.5 * Math.abs(sq.value)}
		<rect
			class="swing"
			class:swing-lost={sq.value > 0}
			class:swing-won={sq.value < 0}
			x={sq.x - side / 2}
			y={sq.y - side / 2}
			width={side}
			height={side}
			rx="0.08"
		/>
	{/each}

	{#each marks as m (m.x + '-' + m.y)}
		{#if m.mark === 'pendingBlack' || m.mark === 'pendingWhite'}
			<circle
				class="pending"
				cx={m.x}
				cy={m.y}
				r={radius(m.mark === 'pendingBlack' ? 'black' : 'white')}
				fill="url(#{uid}-{m.mark === 'pendingBlack' ? 'black' : 'white'})"
			/>
		{:else if territoryStones && (m.mark === 'blackTerritory' || m.mark === 'whiteTerritory')}
			<circle
				class="territory-stone"
				cx={m.x}
				cy={m.y}
				r={TERRITORY_STONE_RADIUS}
				fill="url(#{uid}-{m.mark === 'blackTerritory' ? 'black' : 'white'})"
			/>
		{:else if territoryStones && m.mark === 'dead' && board[m.y]?.[m.x]}
			<circle
				class="territory-stone"
				cx={m.x}
				cy={m.y}
				r={TERRITORY_STONE_RADIUS}
				fill="url(#{uid}-{board[m.y]?.[m.x] === 'black' ? 'white' : 'black'})"
			/>
		{:else if m.mark === 'blackTerritory' || m.mark === 'whiteTerritory'}
			<rect
				class="territory {m.mark === 'blackTerritory' ? 'black' : 'white'}"
				x={m.x - 0.16}
				y={m.y - 0.16}
				width="0.32"
				height="0.32"
			/>
		{:else if m.mark === 'dead'}
			<g class="shape" stroke={ink(m.x, m.y)}>
				<line x1={m.x - 0.18} y1={m.y - 0.18} x2={m.x + 0.18} y2={m.y + 0.18} />
				<line x1={m.x - 0.18} y1={m.y + 0.18} x2={m.x + 0.18} y2={m.y - 0.18} />
			</g>
		{:else if SHAPES.has(m.mark)}
			<g class="shape" stroke={ink(m.x, m.y)}>
				{#if m.mark === 'triangle'}
					<polygon
						points="{m.x},{m.y - 0.26} {m.x + 0.23},{m.y + 0.15} {m.x - 0.23},{m.y + 0.15}"
					/>
				{:else if m.mark === 'square'}
					<rect x={m.x - 0.18} y={m.y - 0.18} width="0.36" height="0.36" />
				{:else if m.mark === 'circle'}
					<circle cx={m.x} cy={m.y} r="0.2" />
				{:else}
					<line x1={m.x - 0.18} y1={m.y - 0.18} x2={m.x + 0.18} y2={m.y + 0.18} />
					<line x1={m.x - 0.18} y1={m.y + 0.18} x2={m.x + 0.18} y2={m.y - 0.18} />
				{/if}
			</g>
		{/if}
	{/each}

	{#if last && colorAt(last.x, last.y)}
		<circle
			class="last {colorAt(last.x, last.y)}"
			cx={last.x}
			cy={last.y}
			r={oldschool ? 0.2 : 0.24}
		/>
	{/if}

	{#each texts as t (t.x + '-' + t.y)}
		<g class="text">
			{#if !colorAt(t.x, t.y)}
				<circle class="text-bg" cx={t.x} cy={t.y} r="0.34" />
			{/if}
			<text x={t.x} y={t.y + 0.16} fill={ink(t.x, t.y)}>{t.text}</text>
		</g>
	{/each}

	{#each labels as item (item.x + '-' + item.y)}
		{#if item.ring}
			<circle class="label-ring" cx={item.x} cy={item.y} r="0.58" />
		{/if}
		{#if item.own}
			<g class="label-own tone-{item.tone ?? 'fair'}">
				<circle
					class="own-stone"
					cx={item.x}
					cy={item.y}
					r={radius(item.own)}
					fill="url(#{uid}-{item.own})"
				/>
				{#if item.tone}
					<circle class="own-ring" cx={item.x} cy={item.y} r="0.5" />
				{/if}
				<text
					class="value"
					class:dark={item.own === 'white'}
					x={item.x}
					y={item.y + (item.sub !== undefined ? 0.02 : 0.15)}
				>
					{item.text}
				</text>
				{#if item.sub !== undefined}
					<text class="sub" class:dark={item.own === 'white'} x={item.x} y={item.y + 0.3}>
						{item.sub}
					</text>
				{/if}
			</g>
		{:else if item.sub !== undefined}
			<g class="label label-value tone-{item.tone ?? 'fair'}" class:label-rated={item.rated}>
				<circle cx={item.x} cy={item.y} r="0.47" />
				<text class="value" x={item.x} y={item.y + 0.02}>{item.text}</text>
				<text class="sub" x={item.x} y={item.y + 0.3}>{item.sub}</text>
			</g>
		{:else}
			<g class="label">
				<circle cx={item.x} cy={item.y} r="0.36" />
				<text x={item.x} y={item.y + 0.17}>{item.text}</text>
			</g>
		{/if}
	{/each}

	{#if region}
		<rect
			class="region"
			x={region.xMin - 0.5}
			y={region.yMin - 0.5}
			width={region.xMax - region.xMin + 1}
			height={region.yMax - region.yMin + 1}
		/>
	{/if}

	{#each glow as point (point.x + '-' + point.y)}
		<circle class="glow" cx={point.x} cy={point.y} r="0.4" />
	{/each}

	{#each preview as stone (stone.x + '-' + stone.y + '-' + stone.n)}
		<g class="preview">
			<circle cx={stone.x} cy={stone.y} r={radius(stone.color)} fill="url(#{uid}-{stone.color})" />
			<text x={stone.x} y={stone.y + 0.15} fill={stone.color === 'black' ? '#ffffff' : '#1d2421'}>
				{stone.n}
			</text>
		</g>
	{/each}

	{#if ghostPoint && ghost && !colorAt(ghostPoint.x, ghostPoint.y)}
		<circle
			class="ghost ghost-fixed"
			cx={ghostPoint.x}
			cy={ghostPoint.y}
			r={radius(ghost)}
			fill="url(#{uid}-{ghost})"
		/>
		<circle class="ghost-ring" cx={ghostPoint.x} cy={ghostPoint.y} r={STONE_RADIUS + 0.08} />
	{/if}

	{#if showGhost && hover && ghost}
		<circle class="ghost" cx={hover.x} cy={hover.y} r={radius(ghost)} fill="url(#{uid}-{ghost})" />
	{/if}

	{#if onpoint}
		{#each { length: size * size }, i (i)}
			{@const x = i % size}
			{@const y = Math.floor(i / size)}
			<rect
				class="hit"
				x={x - 0.5}
				y={y - 0.5}
				width="1"
				height="1"
				role="presentation"
				onclick={() => onpoint({ x, y }, colorAt(x, y), markAt(x, y))}
			/>
		{/each}
	{/if}

	{#if zoomed}
		<!-- "1×": the whole board again, at the upper right of the shown part,
		     always the same size on screen. -->
		{@const unit = zoomBox[2] / 12}
		<g
			class="zoom-reset"
			role="button"
			tabindex="0"
			aria-label={t('app.board.zoomReset')}
			onclick={resetZoom}
			onkeydown={(event) => {
				if (event.key === 'Enter' || event.key === ' ') resetZoom(event);
			}}
		>
			<rect
				x={zoomBox[0] + zoomBox[2] - unit * 1.9}
				y={zoomBox[1] + unit * 0.25}
				width={unit * 1.6}
				height={unit * 0.95}
				rx={unit * 0.3}
			/>
			<text
				x={zoomBox[0] + zoomBox[2] - unit * 1.1}
				y={zoomBox[1] + unit * 0.92}
				font-size={unit * 0.55}
			>
				1×
			</text>
		</g>
	{/if}
</svg>

<style>
	.board {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 1;
		user-select: none;
		-webkit-user-select: none;
		touch-action: manipulation;
	}

	/* Zoomable: two fingers zoom the board, not the page; one finger still
	   scrolls the page - until the board is enlarged, then it moves the board. */
	.board.zoomable {
		touch-action: pan-x pan-y;
	}

	.board.zoomed {
		touch-action: none;
	}

	.zoom-reset {
		cursor: pointer;
	}

	.zoom-reset rect {
		fill: rgba(255, 255, 255, 0.9);
		stroke: rgba(0, 0, 0, 0.45);
		stroke-width: 0.03;
	}

	.zoom-reset text {
		fill: #1d2421;
		font-family: var(--font-ui);
		font-weight: 700;
		text-anchor: middle;
	}

	.zoom-reset:focus-visible rect {
		stroke: var(--focus, #2563eb);
		stroke-width: 0.08;
	}

	.ghost-fixed {
		opacity: 0.6;
		pointer-events: none;
	}

	.ghost-ring {
		fill: none;
		stroke: var(--accent, #1f7a5c);
		stroke-width: 0.09;
		pointer-events: none;
	}

	.wood {
		fill: var(--board);
		stroke: var(--board-edge);
		stroke-width: 0.06;
	}

	.grid line,
	.grid .edge {
		stroke: var(--board-line);
		fill: none;
		vector-effect: non-scaling-stroke;
	}

	.grid line {
		stroke-width: 1px;
		opacity: 0.85;
	}

	.grid .edge {
		stroke-width: 1.6px;
	}

	.star {
		fill: var(--board-line);
	}

	.coords text {
		fill: var(--board-coord);
		font-family: var(--font-ui);
		font-size: 0.42px;
		text-anchor: middle;
	}

	.oldschool .coords text {
		font-family: Georgia, 'Times New Roman', serif;
		font-size: 0.45px;
	}

	.stone.white {
		stroke: rgba(80, 60, 30, 0.22);
		stroke-width: 0.02;
	}

	.dead {
		opacity: 0.45;
	}

	.grain,
	.shadows {
		pointer-events: none;
	}

	.pending,
	.ghost {
		opacity: 0.55;
		pointer-events: none;
	}

	.territory-stone {
		stroke: rgba(40, 30, 15, 0.35);
		stroke-width: 0.02;
		pointer-events: none;
	}

	.territory.black {
		fill: #111;
	}

	.territory.white {
		fill: #fff;
		stroke: rgba(0, 0, 0, 0.45);
		stroke-width: 0.03;
	}

	.shape {
		fill: none;
		stroke-width: 0.07;
	}

	.last {
		fill: none;
		stroke: var(--accent);
		stroke-width: 0.07;
	}

	.last.black {
		stroke: #7fd3b2;
	}

	.oldschool .last.black {
		stroke: #ffffff;
		stroke-width: 0.06;
	}

	.oldschool .last.white {
		stroke: #000000;
		stroke-width: 0.06;
	}

	.text text,
	.label text {
		font-family: var(--font-ui);
		font-size: 0.42px;
		font-weight: 700;
		text-anchor: middle;
	}

	.text-bg {
		fill: var(--board);
	}

	.label circle {
		fill: var(--accent);
	}

	.label text {
		fill: var(--accent-ink);
	}

	.oldschool .label circle {
		fill: var(--board);
		stroke: var(--accent);
		stroke-width: 0.05;
	}

	.oldschool .label text {
		fill: var(--accent);
	}

	/* KataGo's values on the board (05.12.2026): win rate above, score lead
	   below, the colour from how many points the move loses (as KaTrain). */
	.label-value text.value {
		font-size: 0.34px;
	}

	.label-value text.sub {
		font-size: 0.22px;
		font-weight: 600;
	}

	.label.label-value circle {
		stroke: none;
	}

	.label.label-value.tone-best circle {
		fill: var(--tone-best, #1f6fd1);
	}

	.label.label-value.tone-good circle {
		fill: var(--tone-good, #2e8b57);
	}

	.label.label-value.tone-fair circle {
		fill: var(--tone-fair, #c99a12);
	}

	.label.label-value.tone-poor circle {
		fill: var(--tone-poor, #c0462f);
	}

	.label.label-value text {
		fill: #ffffff;
	}

	/* Your answer (Züge finden): a see-through stone, ringed in its tone. */
	.label-own {
		pointer-events: none;
	}

	.label-own .own-stone {
		opacity: 0.55;
	}

	.label-own .own-ring {
		fill: none;
		stroke-width: 0.09;
		stroke-dasharray: 0.16 0.08;
	}

	.label-own.tone-best .own-ring {
		stroke: var(--tone-best, #1f6fd1);
	}

	.label-own.tone-good .own-ring {
		stroke: var(--tone-good, #2e8b57);
	}

	.label-own.tone-fair .own-ring {
		stroke: var(--tone-fair, #c99a12);
	}

	.label-own.tone-poor .own-ring {
		stroke: var(--tone-poor, #c0462f);
	}

	.label-own text {
		font-family: var(--font-ui);
		font-weight: 700;
		text-anchor: middle;
		fill: #ffffff;
	}

	.label-own text.dark {
		fill: #1d2421;
	}

	.label-own text.value {
		font-size: 0.34px;
	}

	.label-own text.sub {
		font-size: 0.22px;
		font-weight: 600;
	}

	/* The game's move: a violet ring (none of the tone colours). */
	.label-ring {
		fill: none;
		stroke: #7b2cbf;
		stroke-width: 0.09;
	}

	/* Rated on request, not a KataGo suggestion. */
	.label.label-value.label-rated circle {
		stroke: #ffffff;
		stroke-width: 0.06;
		stroke-dasharray: 0.12 0.08;
	}

	/* Gebietskarte (05.12.2026) */
	.swing {
		stroke-width: 0.04;
		pointer-events: none;
	}

	.swing-lost {
		fill: rgba(214, 48, 49, 0.55);
		stroke: rgba(150, 20, 20, 0.8);
	}

	.swing-won {
		fill: rgba(46, 160, 67, 0.45);
		stroke: rgba(20, 110, 40, 0.75);
	}

	.owner {
		opacity: 0.55;
		pointer-events: none;
	}

	.owner-black {
		fill: #111111;
	}

	.owner-white {
		fill: #ffffff;
	}

	.owner-dead {
		opacity: 0.85;
		stroke: #c0462f;
		stroke-width: 0.05;
	}

	/* The region KataGo searches in. */
	.region {
		fill: rgba(31, 111, 209, 0.08);
		stroke: #1f6fd1;
		stroke-width: 0.08;
		stroke-dasharray: 0.3 0.15;
		pointer-events: none;
	}

	.glow {
		fill: color-mix(in srgb, var(--accent) 28%, transparent);
		stroke: var(--accent);
		stroke-width: 0.07;
		pointer-events: none;
		animation: glow 1.4s ease-in-out infinite;
	}

	@keyframes glow {
		50% {
			opacity: 0.45;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.glow {
			animation: none;
		}
	}

	/* KataGo's expected line (05.12.2026). */
	.preview {
		opacity: 0.72;
		pointer-events: none;
	}

	.preview text {
		font-family: var(--font-ui);
		font-size: 0.42px;
		font-weight: 700;
		text-anchor: middle;
	}

	.hit {
		fill: transparent;
	}

	.clickable .hit {
		cursor: pointer;
	}
</style>
