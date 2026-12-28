<script lang="ts">
	// The small board of KataGo-Training with its text beside it, for exercises
	// and counting. The grip between them makes the board bigger or smaller, as
	// next to the normal board (user, 29.12.2026). Where the box is narrow, the
	// text is below and the board takes the whole width.
	import type { Snippet } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import Splitter from '#lib/ui/Splitter.svelte';
	import { boardShare, desk, LIST_LINE, LIST_MIN, listShare } from './deskShares.svelte.ts';

	let { board, side }: { board?: Snippet; side: Snippet } = $props();

	// As in the styles below.
	const BOARD_MIN = 240;
	const SIDE_MIN = 210;
	const AROUND = 60;

	let grid: HTMLElement | undefined = $state();

	function limits(width: number): [number, number] {
		return [
			BOARD_MIN / width,
			// The whole board stays visible in the window.
			Math.min(width - SIDE_MIN, window.innerHeight - AROUND) / width
		];
	}
	// No room left beside the text: pulled further, the list gives way and the
	// board grows to the left. `list`: its width before, so pulling back in the
	// same go gives it back.
	let list: number | null = null;
	const listWidth = () => Math.max(LIST_MIN, listShare.current * desk.width);

	function pushList(from: number, by: number) {
		// In a low window the board stops growing, and so does the push.
		const enough = desk.width - LIST_LINE - (window.innerHeight - AROUND + SIDE_MIN);
		const next = Math.min(from, Math.max(LIST_MIN, from - by, enough));
		listShare.set(next / desk.width);
		boardShare.set(1, ...limits(desk.width - next - LIST_LINE));
	}

	function onpointer(clientX: number) {
		const rect = grid?.getBoundingClientRect();
		if (!rect?.width) return;
		// The grip's middle follows the pointer, as far as the text leaves room.
		const over = clientX - (rect.right - SIDE_MIN + 9);
		if (desk.width && over > 0) {
			list ??= listWidth();
			pushList(list, over);
			return;
		}
		if (list !== null) pushList(list, 0);
		list = null;
		boardShare.set((clientX - rect.left - 9) / rect.width, ...limits(rect.width));
	}
	function onkey(step: -1 | 1 | 'min' | 'max') {
		const width = grid?.getBoundingClientRect().width;
		if (!width) return;
		const [min, max] = limits(width);
		if (step === 1 && desk.width && boardShare.current >= max - 0.002) pushList(listWidth(), 40);
		else boardShare.step(step, min, max);
	}
	let percent = $derived(Math.round(boardShare.current * 100));
</script>

<div bind:this={grid} class="grid" style:--board-share={boardShare.current}>
	<div class="board">{@render board?.()}</div>
	<div class="split">
		<Splitter
			label={t('game.screen.splitter')}
			valuenow={percent}
			valuemin={Math.round(boardShare.min * 100)}
			valuemax={Math.round(boardShare.max * 100)}
			valuetext={t('replay.training.boardValue', { percent })}
			{onpointer}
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

	.split {
		display: none;
	}

	.side {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 10px;
		min-width: 0;
	}

	/* Beside each other where both have room (TrainingToday.svelte). */
	@container practice (min-width: 540px) {
		.grid {
			grid-template-columns:
				clamp(
					240px,
					calc(var(--board-share) * 100cqi),
					min(calc(100cqi - 210px), calc(100dvh - 60px))
				)
				18px minmax(0, 1fr);
			gap: 0;
		}

		.split {
			display: flex;
			align-self: stretch;
			justify-content: center;
		}

		.split > :global(.splitter) {
			height: 100%;
		}

		.side {
			padding-left: 6px;
		}
	}
</style>
