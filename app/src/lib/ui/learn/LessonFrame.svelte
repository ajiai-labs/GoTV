<script lang="ts">
	// The frame of every task: board beside (phone: above) what to do, what
	// GoTV says and the buttons - always at the same places.
	import { getContext, type Snippet } from 'svelte';
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { hasPoint, samePoint } from '#lib/model/learn/position.ts';
	import type { Word } from '#lib/model/learn/tasks.ts';
	import type { Point } from '#lib/model/types.ts';
	import Board from '#lib/ui/Board.svelte';
	import { media } from '#lib/ui/media.svelte.ts';
	import Mascot from './Mascot.svelte';
	import { WORDS_CONTEXT, type LessonBoard, type Mood } from './timers.ts';

	let {
		id,
		number,
		total,
		ask = t(`learn.${id}.ask` as MessageKey),
		board,
		hint = null,
		tip = `learn.${id}.tip` as MessageKey,
		mood = 'calm',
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
		// the hint's sentence, where a later step has its own
		tip?: MessageKey;
		// of the mascot; with a hint open it thinks along
		mood?: Mood;
		says: Snippet;
		buttons: Snippet;
	} = $props();

	// Words of earlier tasks, for who starts in the middle (LessonTask).
	const words = getContext<(() => ReadonlyArray<Word>) | undefined>(WORDS_CONTEXT);

	let size = $derived(board.board.length);

	// A finger is wide, the points of 13x13 on a phone are not: the first tap
	// shows the stone, the second one on the same point plays it.
	let tapped = $state.raw<Point | null>(null);
	let twoTaps = $derived(media.coarse && size > 9 && !!board.ghost);
	$effect(() => {
		void board.board;
		tapped = null;
	});
	function onpoint(point: Point) {
		const free = !board.board[point.y][point.x];
		if (twoTaps && free && !(tapped && samePoint(tapped, point))) {
			tapped = point;
			return;
		}
		tapped = null;
		board.onpoint?.(point);
	}

	// Without a mouse: the arrow keys move a frame over the board, Enter plays
	// there; what stands on the point is read out.
	let cursor = $state.raw<Point | null>(null);
	let focused = $state(false);
	const STEPS: Record<string, [number, number]> = {
		ArrowLeft: [-1, 0],
		ArrowRight: [1, 0],
		ArrowUp: [0, -1],
		ArrowDown: [0, 1]
	};
	function onkeydown(event: KeyboardEvent) {
		const step = STEPS[event.key];
		const now = cursor ?? { x: Math.floor(size / 2), y: Math.floor(size / 2) };
		const keep = (value: number) => Math.max(0, Math.min(size - 1, value));
		if (step) cursor = { x: keep(now.x + step[0]), y: keep(now.y + step[1]) };
		else if (event.key === 'Enter' || event.key === ' ') {
			cursor = now;
			board.onpoint?.(now);
		} else return;
		event.preventDefault();
	}
	let spoken = $derived.by(() => {
		if (!cursor || !focused) return '';
		const color = board.board[cursor.y][cursor.x];
		const what = color
			? t(`learn.cursor.${color}`)
			: t(hasPoint(board.glow ?? [], cursor) ? 'learn.cursor.lit' : 'learn.cursor.empty');
		return t('learn.cursor', { x: cursor.x + 1, y: cursor.y + 1, what });
	});
</script>

<section class="lesson" aria-labelledby="learn-ask">
	<!-- The points are no elements of their own: the board is one stop for Tab. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div
		class="board-box"
		role="application"
		tabindex="0"
		aria-label={t('learn.keys')}
		{onkeydown}
		onfocus={(event) => (focused = event.currentTarget.matches(':focus-visible'))}
		onblur={() => (focused = false)}
	>
		<Board
			coordinates={false}
			zoomable={size > 9}
			label={t('learn.boardLabel', { size, ask })}
			{...board}
			ghostPoint={tapped}
			region={focused && cursor
				? { xMin: cursor.x, xMax: cursor.x, yMin: cursor.y, yMax: cursor.y }
				: null}
			{onpoint}
		/>
		<p class="visually-hidden" aria-live="assertive">{spoken}</p>
	</div>

	<div class="side">
		<p class="muted number">{t('learn.taskOf', { number, total })}</p>
		<h1 id="learn-ask">{ask}</h1>
		<p class="intro">{t(`learn.${id}.intro` as MessageKey)}</p>
		{#if words?.().length}
			<p class="words muted">
				{#each words() as word (word)}<span>{t(`learn.word.${word}`)}</span>{/each}
			</p>
		{/if}

		<div class="talk">
			<div class="mascot"><Mascot mood={hint?.on ? 'thinks' : mood} /></div>
			<div class="says" role="status">
				{@render says()}
				{#if tapped}<p>{t('app.board.tapAgain')}</p>{/if}
				{#if hint?.on}
					<p class="tip">{t(tip)}</p>
				{/if}
			</div>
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

	.number,
	.words {
		font-size: 0.85em;
	}

	.words {
		display: flex;
		flex-wrap: wrap;
		gap: 0 0.8em;
	}

	.board-box:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 4px;
		border-radius: var(--radius-s);
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	/* Keeps its place, so the buttons do not jump when a sentence comes. */
	.talk {
		display: grid;
		grid-template-columns: 84px minmax(0, 1fr);
		gap: 12px;
		align-items: start;
		min-height: 6.4em;
	}

	.says {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	/* What it says: a speech bubble, none while it says nothing. */
	.says:has(:global(p)) {
		padding: 10px 14px;
		border-radius: 4px 16px 16px 16px;
		background: var(--accent-soft);
	}

	:global([data-design='oldschool']) .says {
		border-radius: 0;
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

		.talk {
			grid-template-columns: 58px minmax(0, 1fr);
			gap: 8px;
			min-height: 5.6em;
		}

		.says:has(:global(p)) {
			padding: 6px 10px;
		}
	}
</style>
