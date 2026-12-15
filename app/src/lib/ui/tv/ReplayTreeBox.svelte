<script lang="ts">
	// The game tree of the replay in its fold (folded on narrow screens), with
	// the switch for KataGo's branches in it.
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { KataGoMove } from '#lib/model/KataGoEngine.ts';
	import type { GameTree } from '#lib/model/types.ts';
	import GameTreeView from './GameTreeView.svelte';
	import type { TreeSuggestion } from './replayView.ts';

	let {
		tree,
		currentNode,
		open,
		onToggle,
		kataGo,
		onKataGo,
		onJump,
		suggestions,
		onLaySuggestion,
		onPreview,
		mistakes,
		bookmarkMoves,
		fitHeight,
		snug = false,
		hideKataGoLines
	}: {
		tree: GameTree;
		currentNode: number;
		open: boolean;
		onToggle: (open: boolean) => unknown;
		// "KataGo-Vorschläge im Baum"
		kataGo: boolean;
		onKataGo: (on: boolean) => unknown;
		onJump: (nodeId: number) => unknown;
		suggestions: Array<TreeSuggestion>;
		onLaySuggestion: (move: KataGoMove, moves: number) => unknown;
		onPreview: (move: KataGoMove | null) => unknown;
		mistakes: Array<number>;
		bookmarkMoves: Array<number>;
		fitHeight: number | null;
		snug?: boolean;
		hideKataGoLines: boolean;
	} = $props();
</script>

<details class="fold fold-tree" {open} ontoggle={(event) => onToggle(event.currentTarget.open)}>
	<summary>{t('replay.tablet.tree')}</summary>
	<label class="tree-katago">
		<input
			type="checkbox"
			checked={kataGo}
			onchange={(event) => onKataGo(event.currentTarget.checked)}
		/>
		{t('replay.tree.kataGo')}
	</label>
	<GameTreeView
		{tree}
		{currentNode}
		{onJump}
		{suggestions}
		{onLaySuggestion}
		{onPreview}
		{mistakes}
		{bookmarkMoves}
		{fitHeight}
		{snug}
		{hideKataGoLines}
	/>
</details>

<style>
	.tree-katago {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 4px 8px;
		font-size: 0.85em;
	}

	/* The tree's fold header shows only on narrow screens. */
	.fold > summary {
		display: none;
	}

	@media (max-width: 900px) {
		.fold > summary {
			display: list-item;
			padding: 8px 4px;
			font-weight: 650;
			cursor: pointer;
		}
	}
</style>
