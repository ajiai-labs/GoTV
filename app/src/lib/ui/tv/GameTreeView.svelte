<script lang="ts">
	// The game tree (user, 05.12.2026, after CGoban and Fox): main line on
	// top, variations below, move numbers in the stones. A click shows that
	// position; the shown line is solid, everything else faded; the shown
	// position has a red frame and stays in view.
	import { layoutTree, type TreeCell } from '#lib/model/treeLayout.ts';
	import type { GameTree } from '#lib/model/types.ts';
	import type { KataGoMove } from '#lib/model/KataGoEngine.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { isKataGoLineStart } from './kataGoLine.ts';
	// KataGo's suggestions at the shown position, as on the board.
	import type { TreeSuggestion } from './replayView.ts';

	let {
		tree,
		currentNode,
		onJump,
		suggestions = [],
		onLaySuggestion,
		onPreview,
		mistakes = [],
		bookmarkMoves = [],
		fitHeight = null,
		snug = false,
		hideKataGoLines = false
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
		// Height of the box that ends level with the board's lower edge (the
		// parent measures it), null when there is no such edge (one column).
		fitHeight?: number | null;
		// Beside an open exercise: by itself as high as its rows (user's video,
		// 15.12.2026: an almost empty box over the edge); the grip still pulls it
		// to any height.
		snug?: boolean;
		// KataGo is blocked (a game still being played): laid KataGo lines
		// are not shown either (Codex, 06.12.2026, Fair Play).
		hideKataGoLines?: boolean;
	} = $props();

	const CELL = 26;
	const RADIUS = 10;

	// Height and stone size are two controls (user and Codex, 06.12.2026):
	// the grip below the box sets its height - by default the box ends level
	// with the board's lower edge and follows it ("auto"); dragged near that
	// edge it snaps back to it. The stones have their own slider (no steps),
	// − / + and Ctrl + mouse wheel. Both remembered in this browser.
	const BOX_KEY = 'gotv.treeBox'; // 'auto' or a height in px
	const SNUG_KEY = 'gotv.treeBoxExercise'; // the same beside an open exercise
	const HEIGHT_MIN = 60;
	const HEIGHT_MAX = 1200;
	const HEIGHT_DEFAULT = 180; // no board edge to follow (one column)
	const HEIGHT_KEY_STEP = 26;
	const SNAP_PX = 12;
	const ZOOM_KEY = 'gotv.treeZoom';
	const ZOOMS = [0.8, 1, 1.25, 1.5, 1.75, 2, 2.5, 3];
	const ZOOM_MIN = ZOOMS[0];
	const ZOOM_MAX = ZOOMS[ZOOMS.length - 1];
	const ZOOM_DEFAULT = 1.25;

	function clampZoom(value: number): number {
		return Math.round(Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, value)) * 100) / 100;
	}

	function clampHeight(value: number): number {
		return Math.round(Math.max(HEIGHT_MIN, Math.min(HEIGHT_MAX, value)));
	}

	function load(key: string): string | null {
		try {
			return localStorage.getItem(key);
		} catch {
			return null;
		}
	}

	function remember(key: string, value: string) {
		try {
			localStorage.setItem(key, value);
		} catch {
			// not remembered without storage
		}
	}

	function loadZoom(): number {
		const saved = Number(load(ZOOM_KEY));
		return saved >= ZOOM_MIN && saved <= ZOOM_MAX ? saved : ZOOM_DEFAULT;
	}

	// A height the user chose, or null: level with the board.
	function loadBox(key: string): number | null {
		const saved = Number(load(key));
		return saved ? clampHeight(saved) : null;
	}

	let zoom = $state(loadZoom());
	// The exercise has its own height: a tall one chosen for the analysis would
	// stand nearly empty below its question.
	let chosenHeights = $state<Record<string, number | null>>({
		[BOX_KEY]: loadBox(BOX_KEY),
		[SNUG_KEY]: loadBox(SNUG_KEY)
	});
	let boxKey = $derived(snug ? SNUG_KEY : BOX_KEY);
	let chosenHeight = $derived(chosenHeights[boxKey]);
	let fits = $derived(fitHeight !== null && fitHeight >= HEIGHT_MIN);
	const SNUG_ROOM = 22; // border and a scrollbar below the rows
	let boxHeight = $derived.by(() => {
		if (chosenHeight !== null) return chosenHeight;
		const level = fits ? clampHeight(fitHeight as number) : HEIGHT_DEFAULT;
		return snug ? Math.min(level, clampHeight(height * CELL * zoom + SNUG_ROOM)) : level;
	});
	let level = $derived(chosenHeight === null && fits && !snug);

	function setZoom(next: number) {
		const value = clampZoom(next);
		if (value === zoom) return;
		zoom = value;
		remember(ZOOM_KEY, String(zoom));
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

	// null: level with the board again.
	function setHeight(value: number | null) {
		if (!snug && value !== null && fits && Math.abs(value - (fitHeight as number)) <= SNAP_PX)
			value = null;
		const next = value === null ? null : clampHeight(value);
		chosenHeights[boxKey] = next;
		remember(boxKey, next === null ? 'auto' : String(next));
	}

	let dragStart: { y: number; height: number } | null = null;
	let dragging = $state(false);
	function onGripDown(event: PointerEvent) {
		dragStart = { y: event.clientY, height: boxHeight };
		dragging = true;
		(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
		event.preventDefault();
	}
	function onGripMove(event: PointerEvent) {
		if (dragStart) setHeight(dragStart.height + event.clientY - dragStart.y);
	}
	function onGripUp() {
		dragStart = null;
		dragging = false;
	}
	function onGripKey(event: KeyboardEvent) {
		const keys: Record<string, () => void> = {
			ArrowDown: () => setHeight(boxHeight + HEIGHT_KEY_STEP),
			ArrowUp: () => setHeight(boxHeight - HEIGHT_KEY_STEP),
			Home: () => setHeight(HEIGHT_MIN),
			End: () => setHeight(null) // level with the board
		};
		const run = keys[event.key];
		if (!run) return;
		event.preventDefault();
		event.stopPropagation(); // the board's move keys
		run();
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
		// Only the cells shown: no jump into a hidden KataGo line (Codex review).
		const target = shownCells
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

	let shownCells = $derived(
		hideKataGoLines ? layout.cells.filter((cell) => !kataGoNodes[cell.id]) : layout.cells
	);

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
		Math.max(
			layout.cols,
			...ghosts.map(
				(ghost) =>
					(current?.col ?? 0) + 1 + ghost.stones.length + 1 + labelCols(ghost.suggestion.label)
			)
		)
	);
	let height = $derived(layout.rows + ghosts.length);

	// Room for a branch's sign behind its last stone: number + values.
	const LABEL_CHAR_PX = 5.6;
	function labelCols(label: string): number {
		return Math.ceil((label.length * LABEL_CHAR_PX + 8) / CELL);
	}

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
	// The box's size: a layout change (Kinomodus, the line beside it dragged)
	// centres the shown position again (Codex, 06.12.2026).
	let boxWidth = $state(0);
	// Keep the shown position in view (only this box scrolls, not the page).
	$effect(() => {
		const box = scroller;
		const cell = current;
		void boxWidth;
		void boxHeight;
		// With KataGo's branches the shown move goes to the left quarter: they
		// and their signs need the room to its right (user, 06.12.2026).
		const branches = ghosts.length > 0;
		if (!box || !cell) return;
		const x = cx(cell) * zoom;
		const y = cy(cell) * zoom;
		const margin = CELL * zoom;
		const right = branches ? box.clientWidth * 0.45 : box.clientWidth - margin;
		if (x < box.scrollLeft + margin || x > box.scrollLeft + right) {
			box.scrollLeft = Math.max(0, x - box.clientWidth * (branches ? 0.25 : 0.5));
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
		bind:clientWidth={boxWidth}
		style:height="{boxHeight}px"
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
			{#each shownCells as cell (cell.id)}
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
			{#each shownCells as cell (cell.id)}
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
						aria-label={t('replay.tree.suggestion', {
							rank: ghost.suggestion.rank,
							move: stone.col
						})}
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
				<!-- Its sign behind the last stone: the number of KataGo's list in
				     the colour of its circle, and its values (user, 06.12.2026). -->
				{@const last = ghost.stones[ghost.stones.length - 1]}
				{#if last}
					{@const bx = (last.col + 1) * CELL + CELL / 2}
					{@const by = ghost.row * CELL + CELL / 2}
					<g class="ghost-sign tone-{ghost.suggestion.tone}" aria-hidden="true">
						<rect x={bx - 8} y={by - 8} width="16" height="16" rx="3" class="sign-badge" />
						<text x={bx} y={by} class="sign-rank">{ghost.suggestion.rank}</text>
						<text x={bx + 12} y={by} class="sign-label">{ghost.suggestion.label}</text>
					</g>
				{/if}
			{/each}
		</svg>
	</div>
	<div class="tree-bar">
		<!-- The grip (user, 06.12.2026: visibly something to drag): the box's
		     height, level with the board by default. -->
		<div
			class="tree-grip"
			class:dragging
			class:level
			role="slider"
			tabindex="0"
			aria-label={t('replay.tree.resize')}
			aria-orientation="vertical"
			aria-valuemin={HEIGHT_MIN}
			aria-valuemax={HEIGHT_MAX}
			aria-valuenow={boxHeight}
			aria-valuetext={level
				? t('replay.tree.heightLevel', { height: boxHeight })
				: t('replay.tree.heightPx', { height: boxHeight })}
			title={t('replay.tree.resizeHint')}
			onpointerdown={onGripDown}
			onpointermove={onGripMove}
			onpointerup={onGripUp}
			onpointercancel={onGripUp}
			onkeydown={onGripKey}
		>
			<span class="grip-mark" aria-hidden="true">↕</span>
		</div>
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
			<input
				type="range"
				class="zoom-slider"
				min={Math.round(ZOOM_MIN * 100)}
				max={Math.round(ZOOM_MAX * 100)}
				step="1"
				value={Math.round(zoom * 100)}
				aria-label={t('replay.tree.zoomSlider')}
				aria-valuetext="{Math.round(zoom * 100)} %"
				title={t('replay.tree.zoomSlider')}
				oninput={(event) => setZoom(Number(event.currentTarget.value) / 100)}
				onkeydown={(event) => event.stopPropagation()}
			/>
			<button
				type="button"
				disabled={zoom >= ZOOM_MAX}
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
		box-sizing: border-box; /* the height is the whole box: level with the board */
		overflow: auto;
		padding: 4px;
		border: var(--panel-border);
		border-radius: var(--radius) var(--radius) 0 0;
		background: var(--board-wood, #dcb35c);
	}

	svg {
		display: block;
	}

	/* Under the box: the grip (a darker strip of the same wood with a
	   capsule ↕, drag it down) and the stone size. */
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
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 24px;
		cursor: ns-resize;
		touch-action: none;
		outline: none;
	}

	.grip-mark {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 56px;
		height: 16px;
		border-radius: 999px;
		background: #5a4524;
		color: #f3e3bd;
		font-size: 12px;
		line-height: 1;
	}

	.tree-grip:hover,
	.tree-grip.dragging {
		background-color: #b88d3f;
	}

	.tree-grip:hover .grip-mark,
	.tree-grip:focus-visible .grip-mark,
	.tree-grip.dragging .grip-mark {
		background: var(--accent);
		color: var(--accent-ink, #fff);
	}

	.tree-grip:focus-visible {
		box-shadow: inset 0 0 0 2px var(--focus, var(--accent));
	}

	.zoom-slider {
		width: 90px;
		margin: 0 4px;
		accent-color: #5a4524;
		cursor: pointer;
	}

	.tree-zoom {
		margin-left: auto;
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

	/* The sign behind a branch: number in the circle's colour, values. */
	.sign-badge {
		fill: var(--tone-fair, #c99a12);
	}

	.tone-best .sign-badge {
		fill: var(--tone-best, #1f6fd1);
	}

	.tone-good .sign-badge {
		fill: var(--tone-good, #2e8b57);
	}

	.tone-poor .sign-badge {
		fill: var(--tone-poor, #c0462f);
	}

	text.sign-rank {
		fill: #fff;
		font-size: 10px;
		font-weight: 700;
	}

	text.sign-label {
		fill: #2b2112;
		font-size: 9.5px;
		font-weight: 600;
		text-anchor: start;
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

	/* Classic: a raised grip with grooves, pressed while dragging. */
	:global([data-design='oldschool']) .grip-mark {
		border-radius: 0;
		border: 1px solid;
		border-color: var(--bevel-light, #fff) var(--bevel-dark, #808080) var(--bevel-dark, #808080)
			var(--bevel-light, #fff);
		background: var(--bevel-face, #ece9e2);
		color: #000;
	}

	:global([data-design='oldschool']) .tree-grip.dragging .grip-mark {
		border-color: var(--bevel-dark, #808080) var(--bevel-light, #fff) var(--bevel-light, #fff)
			var(--bevel-dark, #808080);
	}
</style>
