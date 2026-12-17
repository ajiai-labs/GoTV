<script lang="ts">
	// A fixed little story: try what is forbidden, threaten, take back.
	import { onDestroy, untrack } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { judgeStep, type Reason } from '#lib/model/learn/judge.ts';
	import type { Position } from '#lib/model/learn/position.ts';
	import { LEARNER, startOf, type StepsTask } from '#lib/model/learn/tasks.ts';
	import type { Point } from '#lib/model/types.ts';
	import { playStoneClick } from '#lib/sound/gameSounds.ts';
	import LessonFrame from './LessonFrame.svelte';
	import { ANSWER_MS, createTimers, type LessonProps } from './timers.ts';

	let { task, number, total, onDone, onNext }: LessonProps<StepsTask> = $props();

	let index = $state(0);
	let phase = $state<'ask' | 'answer' | 'done'>('ask');
	let position = $state.raw<Position>(untrack(() => startOf(task)));
	let last = $state.raw<Point | null>(null);
	let reason = $state.raw<Reason | null>(null);
	let hint = $state(false);

	let step = $derived(task.steps[index]);

	const timers = createTimers();
	onDestroy(() => timers.clear());

	let missed = $state(false);

	function onpoint(point: Point) {
		if (phase !== 'ask') return;
		const verdict = judgeStep(task, index, position, point);
		reason = verdict.reason;
		missed = verdict.result !== 'done';
		if (missed) return;
		hint = false;
		if (verdict.after !== position) {
			position = verdict.after;
			last = point;
			playStoneClick();
		}
		const { reply } = verdict;
		const go = () => {
			if (index + 1 < task.steps.length) {
				index++;
				phase = 'ask';
			} else {
				phase = 'done';
				onDone();
			}
		};
		if (!reply) return go();
		phase = 'answer';
		reason = null;
		timers.later(ANSWER_MS, () => {
			position = reply.after;
			last = reply.point;
			reason = verdict.reason;
			playStoneClick();
			go();
		});
	}
</script>

<LessonFrame
	id={task.id}
	{number}
	{total}
	ask={t(step.key)}
	board={{
		board: position.board,
		lastMove: last,
		glow: hint ? step.points : [],
		ghost: phase === 'ask' ? LEARNER : null,
		onpoint
	}}
	mood={phase === 'done' ? 'happy' : missed ? 'oops' : 'calm'}
	hint={phase === 'ask' ? { on: hint, toggle: () => (hint = !hint) } : null}
	tip={index ? task.tips?.[index - 1] : undefined}
>
	{#snippet says()}
		{#if reason}<p class:good={phase === 'done'}>{t(reason.key, reason.params)}</p>{/if}
	{/snippet}
	{#snippet buttons()}
		{#if phase === 'done'}
			<button type="button" class="button button-primary" onclick={onNext}>
				{t('learn.next')}
			</button>
		{/if}
	{/snippet}
</LessonFrame>
