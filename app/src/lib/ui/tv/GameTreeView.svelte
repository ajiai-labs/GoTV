<script lang="ts">
	// The game tree (user, 05.12.2026, after CGoban and Fox): main line on
	// top, variations below, move numbers in the stones. A click shows that
	// position; the shown line is solid, everything else faded; the shown
	// position has a red frame and stays in view.
	import { layoutTree, type TreeCell } from '#lib/model/treeLayout.ts';
	import type { GameTree, PlayerColor } from '#lib/model/types.ts';
	import type { KataGoMove } from '#lib/model/KataGoEngine.ts';
	import type { MoveTone } from '#lib/model/kataGoLabels.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { isKataGoLineStart } from './kataGoLine.ts';

	// KataGo's suggestions at the shown position, as on the board (05.12.2026).
	export type TreeSuggestion = {
		move: KataGoMove;
		tone: MoveTone;
		// the expected line, its first move by `first`
		points: Array<{ x: number; y: number }>;
		first: PlayerColor;
	};

	let {
		tree,
		currentNode,
		onJump,
		suggestions = [],
		onLaySuggestion,
		onPreview,
		mistakes = [],
		bookmarkMoves = []
	}: {
		tree: GameTree;
		currentNode: number;
		onJump: (nodeId: number) => unknown;
		// Ghost branches at the shown position; a click lays the line up to
		// that move, pointing shows it on the board.
		suggestions?: Array<TreeSuggestion>;
		onLaySuggestion?: (move: KataGoMove, moves: number) => unknown;
		onPreview?: (move: KataGoMove | null) => unknown;
		// Marks (05.12.2026): moves KataGo confirmed as mistakes (node ids),
		// bookmarked move numbers of the game; comments come from the nodes.
		mistakes?: Array<number>;
		bookmarkMoves?: Array<number>;
	} = $props();

	const CELL = 26;
	const RADIUS = 10;

	// The box grows with a grip below it (user, 05.12.2026), remembered in
	// this browser. The height is the most it may take (Codex, 06.12.2026):
	// a short tree is a short box, a big one scrolls inside.
	const HEIGHT_KEY = 'gotv.treeHeight';
	const HEIGHT_MIN = 60;
	const HEIGHT_MAX = 900;
	const HEIGHT_DEFAULT = 180;

	// Zoom of the tree's stones (user, 05.12.2026: too small on a 14-inch
	// screen), − / + and Ctrl + mouse wheel in steps, remembered in this
	// browser. The grip below the box zooms without steps (user, 06.12.2026:
	// "nach unten ziehen, die Steine werden größer" - the splitter beside the
	// board sizes the board, this grip the tree): the box grows with them.
	const ZOOM_KEY = 'gotv.treeZoom';
	const ZOOMS = [0.8, 1, 1.25, 1.5, 1.75, 2, 2.5];
	const ZOOM_MIN = ZOOMS[0];
	const ZOOM_MAX = 3;
	const ZOOM_DEFAULT = 1.25;
	// Dragging the grip that far doubles the size.
	const DRAG_DOUBLE_PX = 200;
	const KEY_FACTOR = 1.1;

	function clampZoom(value: number): number {
		return Math.round(Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, value)) * 100) / 100;
	}

	function loadZoom(): number {
		try {
			const saved = Number(localStorage.getItem(ZOOM_KEY));
			return saved >= ZOOM_MIN && saved <= ZOOM_MAX ? saved : ZOOM_DEFAULT;
		} catch {
			return ZOOM_DEFAULT;
		}
	}

	function clampHeight(value: number): number {
		return Math.round(Math.max(HEIGHT_MIN, Math.min(HEIGHT_MAX, value)));
	}

	function loadHeight(): number {
		try {
			const saved = Number(localStorage.getItem(HEIGHT_KEY));
			return saved ? clampHeight(saved) : HEIGHT_DEFAULT;
		} catch {
			return HEIGHT_DEFAULT;
		}
	}

	let zoom = $state(loadZoom());
	let boxHeight = $state(loadHeight());

	function remember(key: string, value: number) {
		try {
			localStorage.setItem(key, String(value));
		} catch {
			// not remembered without storage
		}
	}

	// New size of the stones; the box (its most) grows and shrinks with them,
	// so it shows as many rows as before.
	function setZoom(next: number, from = { zoom, height: boxHeight }) {
		const value = clampZoom(next);
		if (value === zoom) return;
		zoom = value;
		boxHeight = clampHeight((from.height * value) / from.zoom);
		remember(ZOOM_KEY, zoom);
		remember(HEIGHT_KEY, boxHeight);
	}

	// − / +: the next step of ZOOMS.
	function stepZoom(step: number) {
		const next =
			step > 0
				? ZOOMS.find((value) => value > zoom + 0.001)
				: [...ZOOMS].reverse().find((value) => value < zoom - 0.001);
		if (next !== undefined) setZoom(next);
	}

	function onWheel(event: WheelEvent) {
		if (!event.ctrlKey) return;
		event.preventDefault();
		stepZoom(event.deltaY < 0 ? 1 : -1);
	}

	let dragStart: { y: number; zoom: number; height: number } | null = null;
	function onGripDown(event: PointerEvent) {
		dragStart = { y: event.clientY, zoom, height: boxHeight };
		(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
		event.preventDefault();
	}
	function onGripMove(event: PointerEvent) {
		if (!dragStart) return;
		const factor = 2 ** ((event.clientY - dragStart.y) / DRAG_DOUBLE_PX);
		setZoom(dragStart.zoom * factor, dragStart);
	}
	function onGripUp() {
		dragStart = null;
	}
	function onGripKey(event: KeyboardEvent) {
		const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
		if (!step) return;
		event.preventDefault();
		event.stopPropagation();
		setZoom(step > 0 ? zoom * KEY_FACTOR : zoom / KEY_FACTOR);
	}

	// Only a new tree (a variation, another game) lays it out again - moving
	// through the game keeps the same nodes.
	let nodes = $derived(tree.nodes);
	let rootNode = $derived(tree.rootNode);
	let layout = $derived(layoutTree({ nodes, rootNode }));
	let byId = $derived(new Map(layout.cells.map((cell) => [cell.id, cell])));
	let onLine = $derived(new Set(tree.currentLine));
	let current = $derived(byId.get(currentNode));

	let mistakeSet = $derived(new Set(mistakes));
	let bookmarkSet = $derived(new Set(bookmarkMoves));
	function hasComment(id: number): boolean {
		const prop = nodes[id]?.props.find((item) => item.name === 'COMMENT') as
			{ text?: unknown } | undefined;
		return typeof prop?.text === 'string' && prop.text.trim() !== '';
	}
	// Bookmarks name a move number: the game's move with that number.
	const isBookmarked = (cell: TreeCell) => cell.row === 0 && bookmarkSet.has(cell.col);

	// ↑/↓ with the tree focused: the variation above / below at the same move
	// (← → and Home/End move along the line, as everywhere).
	function onTreeKey(event: KeyboardEvent) {
		const step = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
		if (!step || !current) return;
		event.preventDefault();
		const from = current;
		const target = layout.cells
			.filter((cell) => cell.col === from.col && Math.sign(cell.row - from.row) === step)
			.sort((a, b) => Math.abs(a.row - from.row) - Math.abs(b.row - from.row))[0];
		if (target) onJump(target.id);
	}

	// Laid KataGo lines: from the move with the KataGo comment on along its
	// first children - drawn with a dashed rim.
	let kataGoNodes = $derived.by(() => {
		const found: Record<number, boolean> = {};
		for (const cell of layout.cells) {
			const node = nodes[cell.id];
			const comment = node?.props.find((prop) => prop.name === 'COMMENT') as
				{ text?: unknown } | undefined;
			const parent = cell.parent === null ? undefined : nodes[cell.parent];
			if (
				isKataGoLineStart(comment ? String(comment.text) : null) ||
				(cell.parent !== null && found[cell.parent] && parent?.children[0] === cell.id)
			) {
				found[cell.id] = true;
			}
		}
		return found;
	});

	// The suggestions below all rows, starting one column after the shown move.
	let ghosts = $derived(
		current
			? suggestions.map((suggestion, index) => ({
					suggestion,
					row: layout.rows + index,
					stones: suggestion.points.map((point, step) => ({
						col: current.col + 1 + step,
						color:
							step % 2 === 0
								? suggestion.first
								: suggestion.first === 'black'
									? ('white' as const)
									: ('black' as const)
					}))
				}))
			: []
	);
	let width = $derived(
		Math.max(layout.cols, ...ghosts.map((ghost) => (current?.col ?? 0) + 1 + ghost.stones.length))
	);
	let height = $derived(layout.rows + ghosts.length);

	const cx = (cell: TreeCell) => cell.col * CELL + CELL / 2;
	const cy = (cell: TreeCell) => cell.row * CELL + CELL / 2;

	// From the parent: straight on, or down its column and then diagonally.
	function linePath(cell: TreeCell): string | null {
		const parent = cell.parent === null ? undefined : byId.get(cell.parent);
		if (!parent) return null;
		const [px, py, x, y] = [cx(parent), cy(parent), cx(cell), cy(cell)];
		if (y === py) return `M${px},${py}L${x},${y}`;
		return `M${px},${py}V${y - CELL}L${x},${y}`;
	}

	let scroller = $state<HTMLDivElement | null>(null);
	// Ctrl + wheel zooms the tree, not the page: a listener that may cancel
	// (Svelte attaches wheel handlers as passive).
	$effect(() => {
		const box = scroller;
		if (!box) return;
		box.addEventListener('wheel', onWheel, { passive: false });
		return () => box.removeEventListener('wheel', onWheel);
	});
	// Keep the shown position in view (only this box scrolls, not the page).
	$effect(() => {
		const box = scroller;
		const cell = current;
		if (!box || !cell) return;
		const x = cx(cell) * zoom;
		const y = cy(cell) * zoom;
		const margin = CELL * zoom;
		if (x < box.scrollLeft + margin || x > box.scrollLeft + box.clientWidth - margin) {
			box.scrollLeft = Math.max(0, x - box.clientWidth / 2);
		}
		if (y < box.scrollTop + margin || y > box.scrollTop + box.clientHeight - margin) {
			box.scrollTop = Math.max(0, y - box.clientHeight / 2);
		}
	});

	function label(cell: TreeCell): string {
		const base =
			cell.col === 0
				? t('replay.tree.start')
				: t('replay.tree.move', {
						move: cell.col,
						color: t(cell.color === 'white' ? 'replay.white' : 'replay.black')
					});
		const marks = [
			mistakeSet.has(cell.id) ? t('replay.tree.markMistake') : null,
			hasComment(cell.id) ? t('replay.tree.markComment') : null,
			isBookmarked(cell) ? t('replay.tree.markBookmark') : null
		].filter(Boolean);
		return [base, ...marks].join(' · ');
	}
</script>

<div class="tree-wrap">
	<!-- One stop for Tab; ↑/↓ switch variations, ← → move as on the board. -->
	<div
		class="tree"
		bind:this={scroller}
		style:max-height="{boxHeight}px"
		tabindex="0"
		role="toolbar"
		aria-label={t('replay.tree.keys')}
		onkeydown={onTreeKey}
	>
		<svg
			width={width * CELL * zoom}
			height={height * CELL * zoom}
			viewBox="0 0 {width * CELL} {height * CELL}"
			role="group"
			aria-label={t('replay.tree.label')}
		>
			{#each layout.cells as cell (cell.id)}
				{@const path = linePath(cell)}
				{#if path}
					<path d={path} class="edge" class:faded={!onLine.has(cell.id)} />
				{/if}
			{/each}
			{#each ghosts as ghost, index (index)}
				{@const first = ghost.stones[0]}
				{#if current && first}
					<path
						d={`M${cx(current)},${cy(current)}V${ghost.row * CELL - CELL / 2}L${first.col * CELL + CELL / 2},${ghost.row * CELL + CELL / 2}H${(first.col + ghost.stones.length - 1) * CELL + CELL / 2}`}
						class="edge ghost-edge tone-{ghost.suggestion.tone}"
					/>
				{/if}
			{/each}
			{#if current}
				<rect
					class="current"
					x={cx(current) - CELL / 2}
					y={cy(current) - CELL / 2}
					width={CELL}
					height={CELL}
				/>
			{/if}
			{#each layout.cells as cell (cell.id)}
				<g
					class="node"
					class:faded={!onLine.has(cell.id)}
					role="button"
					tabindex="-1"
					aria-label={label(cell)}
					aria-current={cell.id === currentNode ? 'step' : undefined}
					onclick={() => onJump(cell.id)}
					onkeydown={(event) => event.key === 'Enter' && onJump(cell.id)}
				>
					{#if cell.color}
						<circle
							cx={cx(cell)}
							cy={cy(cell)}
							r={RADIUS}
							class={cell.color}
							class:kataGo={!!kataGoNodes[cell.id]}
							class:mistake={mistakeSet.has(cell.id)}
						/>
						<text x={cx(cell)} y={cy(cell)} class={cell.color} class:small={cell.col >= 100}>
							{cell.col}
						</text>
						{#if hasComment(cell.id)}
							<circle class="mark-comment" cx={cx(cell) + 8} cy={cy(cell) - 8} r="3" />
						{/if}
						{#if isBookmarked(cell)}
							<path class="mark-bookmark" d="M{cx(cell) - 11},{cy(cell) - 12}h6l-3,5z" />
						{/if}
					{:else}
						<circle cx={cx(cell)} cy={cy(cell)} r={RADIUS / 2} class="empty" />
					{/if}
				</g>
			{/each}
			{#each ghosts as ghost, index (index)}
				{#each ghost.stones as stone, step (step)}
					{@const x = stone.col * CELL + CELL / 2}
					{@const y = ghost.row * CELL + CELL / 2}
					<g
						class="node ghost tone-{ghost.suggestion.tone}"
						role="button"
						tabindex="-1"
						aria-label={t('replay.tree.suggestion', { rank: index + 1, move: stone.col })}
						onclick={() => onLaySuggestion?.(ghost.suggestion.move, step + 1)}
						onkeydown={(event) =>
							event.key === 'Enter' && onLaySuggestion?.(ghost.suggestion.move, step + 1)}
						onpointerenter={() => onPreview?.(ghost.suggestion.move)}
						onpointerleave={() => onPreview?.(null)}
					>
						<circle cx={x} cy={y} r={RADIUS} class="{stone.color} ghost-stone" />
						<text {x} {y} class={stone.color} class:small={stone.col >= 100}>{stone.col}</text>
					</g>
				{/each}
			{/each}
		</svg>
	</div>
	<div class="tree-bar">
		<!-- A slider for screen readers: the size of the tree (stones and box). -->
		<div
			class="tree-grip"
			role="slider"
			tabindex="0"
			aria-label={t('replay.tree.resize')}
			aria-orientation="vertical"
			aria-valuemin={Math.round(ZOOM_MIN * 100)}
			aria-valuemax={Math.round(ZOOM_MAX * 100)}
			aria-valuenow={Math.round(zoom * 100)}
			aria-valuetext="{Math.round(zoom * 100)} %"
			title={t('replay.tree.resize')}
			onpointerdown={onGripDown}
			onpointermove={onGripMove}
			onpointerup={onGripUp}
			onpointercancel={onGripUp}
			onkeydown={onGripKey}
		></div>
		<span class="tree-zoom" role="group" aria-label={t('replay.tree.zoom')}>
			<button
				type="button"
				disabled={zoom <= ZOOM_MIN}
				aria-label={t('replay.tree.zoomOut')}
				title={t('replay.tree.zoomOut')}
				onclick={() => stepZoom(-1)}
			>
				−
			</button>
			<button
				type="button"
				disabled={zoom >= ZOOMS[ZOOMS.length - 1]}
				aria-label={t('replay.tree.zoomIn')}
				title={t('replay.tree.zoomIn')}
				onclick={() => stepZoom(1)}
			>
				+
			</button>
		</span>
	</div>
</div>

<style>
	.tree-wrap {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.tree {
		overflow: auto;
		padding: 4px;
		border: var(--panel-border);
		border-radius: var(--radius) var(--radius) 0 0;
		background: var(--board-wood, #dcb35c);
	}

	svg {
		display: block;
	}

	/* Under the box: the grip (a darker strip of the same wood with three
	   lines, drag it down) and the zoom buttons. */
	.tree-bar {
		display: flex;
		align-items: stretch;
		border: var(--panel-border);
		border-top: 0;
		border-radius: 0 0 var(--radius) var(--radius);
		overflow: hidden;
		background: #c49a4c;
	}

	.tree-grip {
		flex: 1;
		height: 20px;
		background:
			linear-gradient(#5a4524, #5a4524) center 6px / 48px 2px no-repeat,
			linear-gradient(#5a4524, #5a4524) center 10px / 48px 2px no-repeat,
			linear-gradient(#5a4524, #5a4524) center 14px / 48px 2px no-repeat;
		cursor: ns-resize;
		touch-action: none;
	}

	.tree-grip:hover {
		background-color: #b88d3f;
	}

	.tree-zoom {
		display: flex;
	}

	.tree-zoom button {
		width: 30px;
		border: 0;
		border-left: 1px solid #a37f3a;
		background: transparent;
		color: #3b2d15;
		font-size: 16px;
		font-weight: 700;
		line-height: 1;
		cursor: pointer;
	}

	.tree-zoom button:hover:not(:disabled) {
		background: #b88d3f;
	}

	.tree-zoom button:disabled {
		opacity: 0.4;
		cursor: default;
	}

	.tree-grip:focus-visible {
		outline: 2px solid var(--accent);
	}

	.edge {
		fill: none;
		stroke: #4a3b22;
		stroke-width: 1.5;
	}

	.current {
		fill: #d3261d;
	}

	.node {
		cursor: pointer;
	}

	.faded {
		opacity: 0.45;
	}

	circle.black {
		fill: #1d1d1d;
	}

	circle.white {
		fill: #f4f1ea;
		stroke: #6d6a63;
		stroke-width: 1;
	}

	circle.empty {
		fill: #4a3b22;
	}

	.tree:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	/* A mistake KataGo confirmed: red ring (05.12.2026). */
	circle.mistake {
		stroke: #d3261d;
		stroke-width: 2.6;
		stroke-dasharray: none;
	}

	.mark-comment {
		fill: #1f6fd1;
		stroke: #ffffff;
		stroke-width: 1;
	}

	.mark-bookmark {
		fill: #f0b400;
		stroke: #5a4524;
		stroke-width: 0.8;
	}

	/* A laid KataGo line: dashed rim. */
	circle.kataGo {
		stroke: #1f6fd1;
		stroke-width: 1.6;
		stroke-dasharray: 2.5 1.5;
	}

	/* KataGo's suggestions: the colours of their circles on the board. */
	.ghost {
		opacity: 0.85;
	}

	.ghost-stone {
		stroke-width: 2.5;
	}

	.ghost-edge {
		stroke-width: 2;
		stroke-dasharray: 3 2;
	}

	.tone-best .ghost-stone,
	.ghost-edge.tone-best {
		stroke: var(--tone-best, #1f6fd1);
	}

	.tone-good .ghost-stone,
	.ghost-edge.tone-good {
		stroke: var(--tone-good, #2e8b57);
	}

	.tone-fair .ghost-stone,
	.ghost-edge.tone-fair {
		stroke: var(--tone-fair, #c99a12);
	}

	.tone-poor .ghost-stone,
	.ghost-edge.tone-poor {
		stroke: var(--tone-poor, #c0462f);
	}

	text {
		font-size: 9px;
		font-weight: 600;
		text-anchor: middle;
		dominant-baseline: central;
		pointer-events: none;
	}

	text.small {
		font-size: 7.5px;
	}

	text.black {
		fill: #ffffff;
	}

	text.white {
		fill: #1d1d1d;
	}

	:global([data-design='oldschool']) .tree,
	:global([data-design='oldschool']) .tree-bar {
		border-radius: 0;
	}
</style>
