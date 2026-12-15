<script lang="ts">
	// A question about a position, answered with a button; then the board shows
	// why - a line played out, or KataGo's map.
	import { onDestroy, untrack } from 'svelte';
	import { locale, t } from '#lib/i18n/index.svelte.ts';
	import { kataGoMap } from '#lib/model/learn/kataGo.ts';
	import { fromRows, play, type Position } from '#lib/model/learn/position.ts';
	import type { ChooseTask } from '#lib/model/learn/tasks.ts';
	import { ownershipSquares } from '#lib/model/ownership.ts';
	import type { Point } from '#lib/model/types.ts';
	import { playStoneClick } from '#lib/sound/gameSounds.ts';
	import LessonFrame from './LessonFrame.svelte';
	import { ANSWER_MS, createTimers, type LessonProps } from './timers.ts';

	let {
		task,
		number,
		total,
		onDone,
		onNext,
		blocked
	}: LessonProps<ChooseTask> & { blocked: boolean } = $props();

	let index = $state(0);
	let chosen = $state<number | null>(null);
	let position = $state.raw<Position>(untrack(() => fromRows(task.rows)));
	let last = $state.raw<Point | null>(null);
	let hint = $state(false);
	let map = $state.raw<ReadonlyArray<number> | 'wait' | 'none' | null>(null);

	let question = $derived(task.questions[index]);
	let right = $derived(chosen === question.right);
	let isLast = $derived(index === task.questions.length - 1);

	const timers = createTimers();
	let alive = true;
	onDestroy(() => {
		alive = false;
		timers.clear();
	});

	function choose(option: number) {
		if (chosen !== null) return;
		chosen = option;
		hint = false;
		if (!isLast) return;
		if (right) onDone();
		playLine();
		if (task.map) void showMap();
	}

	function playLine() {
		(task.line ?? []).forEach((move, i) =>
			timers.later(ANSWER_MS * (i + 1), () => {
				const played = play(position, move.point, move.color);
				if (!played.ok) return;
				position = played.position;
				last = move.point;
				playStoneClick();
			})
		);
	}

	async function showMap() {
		if (Array.isArray(map)) return;
		if (blocked) {
			map = 'none';
			return;
		}
		map = 'wait';
		const found = await kataGoMap(position, 'black').catch(() => 'none' as const);
		if (alive) map = found;
	}

	function again() {
		timers.clear();
		chosen = null;
		position = fromRows(task.rows);
		last = null;
	}
	function next() {
		if (isLast) return onNext();
		index++;
		again();
	}
</script>

<LessonFrame
	id={task.id}
	{number}
	{total}
	ask={t(question.key)}
	board={{
		board: position.board,
		lastMove: last,
		glow: Array.isArray(map) && chosen !== null ? [] : (task.glow ?? []),
		ownership:
			chosen !== null && map && typeof map === 'object'
				? ownershipSquares([...map], position.board)
				: []
	}}
	hint={chosen === null ? { on: hint, toggle: () => (hint = !hint) } : null}
>
	{#snippet says()}
		{#if task.count}
			<p>
				{t('learn.4-5.count', {
					black: task.count.black,
					white: task.count.white,
					komi: task.count.komi.toLocaleString(locale())
				})}
			</p>
		{/if}
		{#if chosen !== null}
			<p class:good={right}>{t(right ? question.yes : question.no)}</p>
			{#if map === 'wait'}<p class="muted">{t('learn.thinking')}</p>{/if}
			{#if map === 'none'}<p class="muted">{t('learn.noKataGo')}</p>{/if}
		{/if}
	{/snippet}
	{#snippet buttons()}
		{#if chosen === null}
			{#each question.options as option, i (i)}
				<button type="button" class="button" onclick={() => choose(i)}>
					{t(option.key, option.n === undefined ? undefined : { n: option.n })}
				</button>
			{/each}
		{:else if right}
			<button type="button" class="button button-primary" onclick={next}>
				{t('learn.next')}
			</button>
		{:else}
			<button type="button" class="button button-primary" onclick={again}>
				{t('learn.retry')}
			</button>
		{/if}
	{/snippet}
</LessonFrame>
