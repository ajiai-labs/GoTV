<script lang="ts">
	// "Zeig …": click the points asked for, one board after the other.
	import { onDestroy } from 'svelte';
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { judgeShow, type Reason } from '#lib/model/learn/judge.ts';
	import { fromRows, hasPoint } from '#lib/model/learn/position.ts';
	import { wantedPoints, type ShowTask } from '#lib/model/learn/tasks.ts';
	import type { Point } from '#lib/model/types.ts';
	import LessonFrame from './LessonFrame.svelte';
	import { createTimers, type LessonProps } from './timers.ts';

	let { task, number, total, onDone, onNext }: LessonProps<ShowTask> = $props();

	const STEP_MS = 500;
	let index = $state(0);
	let picked = $state.raw<ReadonlyArray<Point>>([]);
	let reason = $state.raw<Reason | null>(null);
	let phase = $state<'ask' | 'done' | 'show'>('ask');
	let hint = $state(false);
	let shown = $state(false);

	let shownBoard = $derived(task.boards[index]);
	let wanted = $derived(wantedPoints(task, index));
	let left = $derived(wanted.length - picked.length);
	let isLast = $derived(index === task.boards.length - 1);

	const timers = createTimers();
	onDestroy(() => timers.clear());

	// the last click was none of the points looked for
	let missed = $state(false);

	function reset() {
		timers.clear();
		missed = false;
		phase = 'ask';
		picked = [];
		reason = null;
		hint = false;
		shown = false;
	}

	function onpoint(point: Point) {
		if (phase !== 'ask') return;
		const { result, reason: why, found } = judgeShow(task, index, picked, point);
		if (result === 'again') return;
		shown = false;
		reason = why;
		missed = result === 'wrong';
		if (result === 'wrong') return;
		hint = false;
		picked = [...picked, ...found];
		if (picked.length < wanted.length) return;
		phase = 'done';
		if (isLast) onDone();
	}

	function showMe() {
		reset();
		phase = 'show';
		// An area comes at once, single points one after the other.
		const steps = shownBoard.areas ? [wanted] : wanted.map((point) => [point]);
		steps.forEach((points, i) =>
			timers.later((i + 1) * STEP_MS, () => {
				picked = [...picked, ...points.filter((p) => !hasPoint(picked, p))];
			})
		);
		timers.later((steps.length + 4) * STEP_MS, () => {
			reset();
			shown = true;
		});
	}
</script>

<LessonFrame
	id={task.id}
	{number}
	{total}
	board={{ board: fromRows(shownBoard.rows).board, glow: picked, onpoint }}
	mood={phase === 'done' ? 'happy' : missed ? 'oops' : 'calm'}
	hint={phase === 'ask' ? { on: hint, toggle: () => (hint = !hint) } : null}
>
	{#snippet says()}
		{#if shown}<p>{t('learn.shown')}</p>{/if}
		{#if phase === 'show'}<p class="muted">{t('learn.showing')}</p>{/if}
		{#if reason}<p>{t(reason.key, reason.params)}</p>{/if}
		{#if phase === 'ask' && picked.length && !shownBoard.areas}
			<p>{t('learn.show.left', { count: left })}</p>
		{:else if phase === 'done'}
			{#if shownBoard.of}
				<p class="good">{t('learn.show.allOf', { count: wanted.length })}</p>
			{/if}
			{#if isLast}
				<p class:good={!shownBoard.of}>{t(`learn.${task.id}.end` as MessageKey)}</p>
			{/if}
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
		{:else if phase === 'ask'}
			<button type="button" class="button" onclick={showMe}>{t('learn.showMe')}</button>
		{/if}
	{/snippet}
</LessonFrame>
