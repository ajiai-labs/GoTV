<script lang="ts">
	// "Umzäune 9 Punkte": corner, side, middle - how many stones it takes.
	import { onDestroy } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { bestFence, fieldPoints, isFenced } from '#lib/model/learn/fence.ts';
	import { hasPoint, samePoint } from '#lib/model/learn/position.ts';
	import { LEARNER, type FenceTask } from '#lib/model/learn/tasks.ts';
	import type { Point } from '#lib/model/types.ts';
	import { playStoneClick } from '#lib/sound/gameSounds.ts';
	import LessonFrame from './LessonFrame.svelte';
	import { createTimers, type LessonProps } from './timers.ts';

	let { task, number, total, onDone, onNext }: LessonProps<FenceTask> = $props();

	const STEP_MS = 220;
	let index = $state(0);
	let stones = $state.raw<ReadonlyArray<Point>>([]);
	let phase = $state<'ask' | 'done' | 'show'>('ask');
	let hint = $state(false);
	let shown = $state(false);

	let field = $derived(task.boards[index]);
	let isLast = $derived(index === task.boards.length - 1);
	let board = $derived(
		Array.from({ length: task.size }, (_, y) =>
			Array.from({ length: task.size }, (__, x) =>
				hasPoint(stones, { x, y }) ? LEARNER : undefined
			)
		)
	);

	const timers = createTimers();
	onDestroy(() => timers.clear());

	function reset() {
		timers.clear();
		stones = [];
		phase = 'ask';
		hint = false;
		shown = false;
	}

	function onpoint(point: Point) {
		if (phase !== 'ask') return;
		shown = false;
		stones = hasPoint(stones, point)
			? stones.filter((stone) => !samePoint(stone, point))
			: [...stones, point];
		playStoneClick();
		if (!isFenced(board, field)) return;
		phase = 'done';
		if (isLast) onDone();
	}

	function showMe() {
		reset();
		phase = 'show';
		const fence = bestFence(field, task.size);
		fence.forEach((point, i) =>
			timers.later((i + 2) * STEP_MS, () => {
				stones = [...stones, point];
				playStoneClick();
			})
		);
		timers.later((fence.length + 12) * STEP_MS, () => {
			reset();
			shown = true;
		});
	}
</script>

<LessonFrame
	id={task.id}
	{number}
	{total}
	board={{
		board,
		glow: fieldPoints(field),
		ghost: phase === 'ask' ? LEARNER : null,
		onpoint
	}}
	mood={phase === 'done' ? 'happy' : 'calm'}
	hint={phase === 'ask' ? { on: hint, toggle: () => (hint = !hint) } : null}
>
	{#snippet says()}
		{#if shown}<p>{t('learn.shown')}</p>{/if}
		{#if phase === 'show'}<p class="muted">{t('learn.showing')}</p>{/if}
		{#if phase === 'done'}
			<p class="good">
				{stones.length === field.best
					? t('learn.5-1.best', { count: stones.length })
					: t('learn.5-1.more', { count: stones.length, best: field.best })}
			</p>
			{#if isLast}<p>{t('learn.5-1.end')}</p>{/if}
		{:else if stones.length}
			<p>{t('learn.5-1.used', { count: stones.length })}</p>
		{/if}
	{/snippet}
	{#snippet buttons()}
		{#if phase === 'done'}
			<button
				type="button"
				class="button button-primary"
				onclick={() => {
					if (isLast) onNext();
					else {
						index++;
						reset();
					}
				}}
			>
				{t('learn.next')}
			</button>
			{#if stones.length > field.best}
				<button type="button" class="button" onclick={reset}>{t('learn.retry')}</button>
			{/if}
		{:else if phase === 'ask'}
			<button type="button" class="button" onclick={showMe}>{t('learn.showMe')}</button>
		{/if}
	{/snippet}
</LessonFrame>
