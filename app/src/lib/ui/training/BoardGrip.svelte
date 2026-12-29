<script lang="ts">
	// The grip below the small board: pull it down and the board gets bigger, as
	// the grip ↕ of the big view (user, 29.12.2026). At the window's lower edge
	// the page scrolls along, so the largest size is within one pull.
	import { onDestroy } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { desk } from './desk.svelte.ts';

	const EDGE = 28;
	const SCROLL = 12;
	const STEP = 24;

	let dragging = $state(false);
	let start = { size: 0, y: 0 };
	let clientY = 0;
	let frame = 0;
	// The pointer that took hold: a second finger changes nothing.
	let held: number | null = null;

	function follow() {
		desk.setBoard(start.size + clientY + window.scrollY - start.y);
	}
	function scrollAlong() {
		if (clientY > window.innerHeight - EDGE && desk.board < desk.boardMax) {
			window.scrollBy(0, SCROLL);
			follow();
		} else if (clientY < EDGE && desk.board > desk.boardMin) {
			window.scrollBy(0, -SCROLL);
			follow();
		}
		frame = requestAnimationFrame(scrollAlong);
	}
	function down(event: PointerEvent) {
		event.preventDefault();
		if (dragging) return;
		dragging = true;
		held = event.pointerId;
		clientY = event.clientY;
		start = { size: desk.board, y: clientY + window.scrollY };
		(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(scrollAlong);
	}
	function move(event: PointerEvent) {
		if (!dragging || event.pointerId !== held) return;
		clientY = event.clientY;
		follow();
	}
	function up(event?: PointerEvent) {
		if (event && event.pointerId !== held) return;
		dragging = false;
		held = null;
		cancelAnimationFrame(frame);
	}
	onDestroy(() => up());

	function key(event: KeyboardEvent) {
		const sizes: Record<string, number> = {
			ArrowUp: desk.board - STEP,
			ArrowDown: desk.board + STEP,
			Home: desk.boardMin,
			End: desk.boardMax
		};
		const size = sizes[event.key];
		if (size === undefined) return;
		event.preventDefault();
		event.stopPropagation();
		desk.setBoard(size);
	}
</script>

<div
	class="grip"
	class:dragging
	role="slider"
	tabindex="0"
	aria-label={t('replay.training.boardPull')}
	title={t('replay.training.boardPull')}
	aria-orientation="vertical"
	aria-valuenow={desk.board}
	aria-valuemin={desk.boardMin}
	aria-valuemax={desk.boardMax}
	aria-valuetext={t('game.screen.splitterValue', { width: desk.board })}
	onpointerdown={down}
	onpointermove={move}
	onpointerup={up}
	onpointercancel={up}
	onkeydown={key}
>
	<span class="mark" aria-hidden="true">↕</span>
</div>

<style>
	/* As the grip below the game tree (GameTreeView.svelte). */
	.grip {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 24px;
		background: #c49a4c;
		cursor: ns-resize;
		touch-action: none;
		outline: none;
	}

	.mark {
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

	.grip:hover,
	.grip.dragging {
		background: #b88d3f;
	}

	.grip:hover .mark,
	.grip:focus-visible .mark,
	.grip.dragging .mark {
		background: var(--accent);
		color: var(--accent-ink, #fff);
	}

	.grip:focus-visible {
		box-shadow: inset 0 0 0 2px var(--focus, var(--accent));
	}

	/* Classic: a raised grip, pressed while dragging. */
	:global([data-design='oldschool']) .mark {
		border-radius: 0;
		border: 1px solid;
		border-color: var(--bevel-light, #fff) var(--bevel-dark, #808080) var(--bevel-dark, #808080)
			var(--bevel-light, #fff);
		background: var(--bevel-face, #ece9e2);
		color: #000;
	}

	:global([data-design='oldschool']) .dragging .mark {
		border-color: var(--bevel-dark, #808080) var(--bevel-light, #fff) var(--bevel-light, #fff)
			var(--bevel-dark, #808080);
	}
</style>
