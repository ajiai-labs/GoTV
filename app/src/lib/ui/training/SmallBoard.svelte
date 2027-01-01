<script lang="ts">
	// The small board of KataGo-Training with its text beside it, for exercises
	// and counting. The grips beside and below it make the board bigger or
	// smaller, as in the big view (user, 29.12.2026; sizes: desk.svelte.ts).
	// Where the box is narrow, the text is below and the board takes the whole
	// width, without grips.
	import type { Snippet } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import Splitter from '#lib/ui/Splitter.svelte';
	import BoardGrip from './BoardGrip.svelte';
	import { desk } from './desk.svelte.ts';

	let { board, side, foot }: { board?: Snippet; side: Snippet; foot?: Snippet } = $props();

	const STEP = 24;
	// By how far the hand moved: the page getting wider moves the grip itself.
	let start = { size: 0, x: 0 };

	function onkey(step: -1 | 1 | 'min' | 'max') {
		if (step === 'min') desk.setBoard(desk.boardMin);
		else if (step === 'max') desk.setBoard(desk.boardMax);
		else desk.setBoard(desk.board + step * STEP);
	}
</script>

<div class="grid" class:split={desk.split} style:--board-size="{desk.board}px">
	<div class="board">
		{@render board?.()}
		<div class="below"><BoardGrip /></div>
		{#if foot}<div class="foot">{@render foot()}</div>{/if}
	</div>
	<div class="grip">
		<Splitter
			label={t('game.screen.splitter')}
			valuenow={desk.board}
			valuemin={desk.boardMin}
			valuemax={desk.boardMax}
			valuetext={t('game.screen.splitterValue', { width: desk.board })}
			onstart={(x: number) => (start = { size: desk.board, x })}
			onpointer={(x: number) => desk.setBoard(start.size + x - start.x)}
			{onkey}
		/>
	</div>
	<div class="side">{@render side()}</div>
</div>

<style>
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 12px;
		align-items: start;
	}

	.board {
		width: 100%;
		max-width: calc(100dvh - 60px);
	}

	.foot {
		margin-top: 12px;
	}

	.grip,
	.below {
		display: none;
	}

	.side {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 10px;
		min-width: 0;
	}

	/* Beside each other where both have room. */
	.grid.split {
		grid-template-columns: var(--board-size) 18px minmax(0, 1fr);
		gap: 0;
	}

	.split .below {
		display: block;
	}

	.split .grip {
		display: flex;
		align-self: stretch;
		justify-content: center;
	}

	.grip > :global(.splitter) {
		height: 100%;
	}

	.split .side {
		padding-left: 6px;
	}
</style>
