<script lang="ts">
	// The frame of every task: board beside (phone: above) what to do, what
	// GoTV says and the buttons - always at the same places.
	import type { Snippet } from 'svelte';
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import Board from '#lib/ui/Board.svelte';
	import type { LessonBoard } from './timers.ts';

	let {
		id,
		number,
		total,
		ask = t(`learn.${id}.ask` as MessageKey),
		board,
		hint = null,
		says,
		buttons
	}: {
		id: string;
		number: number;
		total: number;
		// the question, where it changes within the task
		ask?: string;
		board: LessonBoard;
		// the hint: shown or not; null: none to give now
		hint?: { on: boolean; toggle: () => unknown } | null;
		says: Snippet;
		buttons: Snippet;
	} = $props();
</script>

<section class="lesson" aria-labelledby="learn-ask">
	<div class="board-box">
		<Board
			coordinates={false}
			zoomable={board.board.length > 9}
			label={t('learn.boardLabel', { size: board.board.length, ask })}
			{...board}
		/>
	</div>

	<div class="side">
		<p class="muted number">{t('learn.taskOf', { number, total })}</p>
		<h1 id="learn-ask">{ask}</h1>
		<p class="intro">{t(`learn.${id}.intro` as MessageKey)}</p>

		<div class="says" role="status">
			{@render says()}
			{#if hint?.on}
				<p class="tip">{t(`learn.${id}.tip` as MessageKey)}</p>
			{/if}
		</div>

		<div class="buttons">
			{@render buttons()}
			{#if hint}
				<button type="button" class="button" aria-pressed={hint.on} onclick={hint.toggle}>
					{t('learn.hint')}
				</button>
			{/if}
		</div>
	</div>
</section>

<style>
	.lesson {
		display: grid;
		grid-template-columns: minmax(0, min(58vw, 100dvh - 150px)) minmax(280px, 460px);
		gap: clamp(16px, 3vw, 40px);
		justify-content: center;
		align-items: center;
	}

	.side {
		display: flex;
		flex-direction: column;
		gap: 12px;
		font-size: 1.15em;
		line-height: 1.5;
	}

	.side :global(p) {
		margin: 0;
	}

	h1 {
		margin: 0;
		font-size: 1.5em;
		line-height: 1.25;
	}

	.number {
		font-size: 0.85em;
	}

	/* Keeps its place, so the buttons do not jump when a sentence comes. */
	.says {
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-height: 6em;
	}

	.says :global(.good) {
		font-weight: 650;
	}

	.tip {
		padding-left: 12px;
		border-left: 3px solid var(--accent);
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		min-height: 48px;
	}

	.buttons :global(.button) {
		min-height: 46px;
		padding-inline: 22px;
		font-size: 1.05em;
	}

	@media (max-width: 760px) {
		.lesson {
			grid-template-columns: minmax(0, 1fr);
			gap: 10px;
		}

		.board-box {
			width: min(100%, 46dvh);
			margin-inline: auto;
		}

		.side {
			gap: 6px;
			font-size: 1em;
			line-height: 1.38;
		}

		h1 {
			font-size: 1.35em;
		}

		.says {
			min-height: 5.6em;
		}
	}
</style>
