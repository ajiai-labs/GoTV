<script lang="ts">
	// A question about a position, answered with a button; then the board shows
	// why - a line played out, or KataGo's map.
	import { onDestroy, untrack } from 'svelte';
	import { locale, t } from '#lib/i18n/index.svelte.ts';
	import { cancelKataGo, kataGoMap } from '#lib/model/learn/kataGo.ts';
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
	// the moves "Zeig es mir" plays: the question's own, else the task's after the last
	let line = $derived(question.line ?? (isLast ? task.line : undefined));
	// stepwise: how many of them are on the board
	let step = $state(0);

	const timers = createTimers();
	// counts the tries: a map for an earlier one is not used
	let run = 0;
	onDestroy(() => {
		run++;
		timers.clear();
	});
	// KataGo's map, unless your own KGS game runs meanwhile.
	let shownMap = $derived(chosen !== null && !blocked && Array.isArray(map) ? map : null);

	function choose(option: number) {
		if (chosen !== null) return;
		chosen = option;
		hint = false;
		if (!isLast) return;
		if (right) onDone();
		if (!task.stepwise) playLine();
		if (task.map) void showMap();
	}

	function playLine() {
		timers.clear();
		position = fromRows(task.rows);
		last = null;
		(line ?? []).forEach((move, i) =>
			timers.later(ANSWER_MS * (i + 1), () => {
				const played = play(position, move.point, move.color);
				if (!played.ok) return;
				position = played.position;
				last = move.point;
				playStoneClick();
			})
		);
	}

	// One tap, one move (new tasks): the first starts from the question's board.
	function showStep() {
		if (!line || step >= line.length) return;
		if (step === 0) {
			timers.clear();
			position = fromRows(task.rows);
		}
		const move = line[step];
		const played = play(position, move.point, move.color);
		step++;
		if (!played.ok) return;
		position = played.position;
		last = move.point;
		playStoneClick();
	}

	async function showMap() {
		if (Array.isArray(map) || blocked) return;
		const mine = ++run;
		map = 'wait';
		const found = await kataGoMap(position, 'black').catch(() => 'none' as const);
		if (mine === run) map = found;
	}

	function again() {
		timers.clear();
		if (!Array.isArray(map)) {
			run++;
			map = null;
			cancelKataGo();
		}
		chosen = null;
		position = fromRows(task.rows);
		last = null;
		step = 0;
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
		glow: shownMap ? [] : (question.glow ?? task.glow ?? []),
		ownership: shownMap ? ownershipSquares(shownMap, position.board) : []
	}}
	mood={chosen === null ? 'calm' : right ? 'happy' : 'oops'}
	hint={chosen === null ? { on: hint, toggle: () => (hint = !hint) } : null}
	tip={index ? task.tips?.[index - 1] : undefined}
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
			{#if task.map}
				<p class="muted">
					{t(
						shownMap
							? 'learn.map'
							: map === 'wait' && !blocked
								? 'learn.thinking'
								: 'learn.noKataGo'
					)}
				</p>
			{/if}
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
		{#if chosen !== null && line}
			{#if task.stepwise}
				{#if step < line.length}
					<button type="button" class="button" onclick={showStep}>
						{t(step ? 'learn.nextMove' : 'learn.showMe')}
					</button>
				{/if}
			{:else if isLast}
				<button type="button" class="button" onclick={playLine}>{t('learn.showMe')}</button>
			{/if}
		{/if}
	{/snippet}
</LessonFrame>
