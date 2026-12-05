<script lang="ts">
	// The game tree (user, 05.12.2026, after CGoban and Fox): main line on
	// top, variations below, move numbers in the stones. A click shows that
	// position; the shown line is solid, everything else faded; the shown
	// position has a red frame and stays in view.
	import { layoutTree, type TreeCell } from '#lib/model/treeLayout.ts';
	import type { GameTree } from '#lib/model/types.ts';
	import { t } from '#lib/i18n/index.svelte.ts';

	let {
		tree,
		currentNode,
		onJump
	}: {
		tree: GameTree;
		currentNode: number;
		onJump: (nodeId: number) => unknown;
	} = $props();

	const CELL = 26;
	const RADIUS = 10;

	// Only a new tree (a variation, another game) lays it out again - moving
	// through the game keeps the same nodes.
	let nodes = $derived(tree.nodes);
	let rootNode = $derived(tree.rootNode);
	let layout = $derived(layoutTree({ nodes, rootNode }));
	let byId = $derived(new Map(layout.cells.map((cell) => [cell.id, cell])));
	let onLine = $derived(new Set(tree.currentLine));
	let current = $derived(byId.get(currentNode));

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
	// Keep the shown position in view (only this box scrolls, not the page).
	$effect(() => {
		const box = scroller;
		const cell = current;
		if (!box || !cell) return;
		const x = cx(cell);
		const y = cy(cell);
		if (x < box.scrollLeft + CELL || x > box.scrollLeft + box.clientWidth - CELL) {
			box.scrollLeft = Math.max(0, x - box.clientWidth / 2);
		}
		if (y < box.scrollTop + CELL || y > box.scrollTop + box.clientHeight - CELL) {
			box.scrollTop = Math.max(0, y - box.clientHeight / 2);
		}
	});

	function label(cell: TreeCell): string {
		return cell.col === 0
			? t('replay.tree.start')
			: t('replay.tree.move', {
					move: cell.col,
					color: t(cell.color === 'white' ? 'replay.white' : 'replay.black')
				});
	}
</script>

<div class="tree" bind:this={scroller}>
	<svg
		width={layout.cols * CELL}
		height={layout.rows * CELL}
		role="group"
		aria-label={t('replay.tree.label')}
	>
		{#each layout.cells as cell (cell.id)}
			{@const path = linePath(cell)}
			{#if path}
				<path d={path} class="edge" class:faded={!onLine.has(cell.id)} />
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
					<circle cx={cx(cell)} cy={cy(cell)} r={RADIUS} class={cell.color} />
					<text x={cx(cell)} y={cy(cell)} class={cell.color} class:small={cell.col >= 100}>
						{cell.col}
					</text>
				{:else}
					<circle cx={cx(cell)} cy={cy(cell)} r={RADIUS / 2} class="empty" />
				{/if}
			</g>
		{/each}
	</svg>
</div>

<style>
	.tree {
		max-height: 150px;
		overflow: auto;
		padding: 4px;
		border: var(--panel-border);
		border-radius: var(--radius);
		background: var(--board-wood, #dcb35c);
	}

	svg {
		display: block;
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

	:global([data-design='oldschool']) .tree {
		border-radius: 0;
	}
</style>
