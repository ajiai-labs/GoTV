<script lang="ts">
	// Counting at a real board: tap the dead stones, lay every prisoner into
	// the other territory, then count (fill.ts). The territories' free points
	// are counted live beside the board.
	import { untrack } from 'svelte';
	import { locale, t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import {
		fillCount,
		leadByPrisoners,
		placePrisoner,
		startFill,
		tapDead,
		toPlace,
		type FillState
	} from '#lib/model/learn/fill.ts';
	import type { Reason } from '#lib/model/learn/judge.ts';
	import type { FillTask } from '#lib/model/learn/tasks.ts';
	import type { Point } from '#lib/model/types.ts';
	import { playStoneClick } from '#lib/sound/gameSounds.ts';
	import LessonFrame from './LessonFrame.svelte';
	import PrisonerStones from './PrisonerStones.svelte';
	import type { LessonProps } from './timers.ts';

	let { task, number, total, onDone, onNext, onTip, onShowMe }: LessonProps<FillTask> = $props();

	const start = untrack(() => startFill(task));
	let fill = $state.raw<FillState>(start);
	let reason = $state.raw<Reason | null>(null);
	let hint = $state(false);
	let index = $state(0);
	let chosen = $state<number | null>(null);
	let last = $state.raw<Point | null>(null);

	let side = $derived(toPlace(fill));
	let count = $derived(fillCount(fill));
	let question = $derived(task.questions?.[index]);
	// live while laying the prisoners in; while a question asks for the count,
	// only once it is answered right (Codex, 18.12.2026)
	let showCount = $derived(
		fill.phase === 'fill' ||
			fill.phase === 'done' ||
			(fill.phase === 'count' && (index > 0 || (chosen !== null && chosen === question?.right)))
	);
	let right = $derived(!!question && chosen === question.right);
	let finished = $derived(
		fill.phase === 'done' || (!!question && right && index === (task.questions?.length ?? 0) - 1)
	);
	const num = (n: number) => n.toLocaleString(locale());
	const komi = untrack(() => num(task.komi ?? 0));

	// where the next step goes: the dead stones, or the other territory
	let targets = $derived.by((): Array<Point> => {
		if (fill.phase === 'dead') return fill.dead;
		if (!side) return [];
		const field = fill.fields[side === 'black' ? 'white' : 'black'];
		return field.filter((p) => !fill.board[p.y][p.x]);
	});

	let ask = $derived.by((): string => {
		if (fill.phase === 'dead') return t('learn.fill.tapDead');
		if (side) {
			const left = fill.prisoners[side] - fill.placed[side];
			return t(side === 'black' ? 'learn.fill.placeBlack' : 'learn.fill.placeWhite', {
				count: left
			});
		}
		if (question && !finished) return t(question.key, { komi });
		return t(`learn.${task.text ?? task.id}.ask` as MessageKey);
	});

	// The numbers of the last sentence, all from the board.
	let endParams = $derived.by(() => {
		const lead = leadByPrisoners(task);
		const deadOf = (color: 'black' | 'white') =>
			(task.dead ?? []).filter((p) => start.board[p.y][p.x] === color).length;
		return {
			black: count.black,
			white: count.white,
			before: start.fields.white.length,
			count: task.prisoners.black,
			lead: num(Math.abs(lead)),
			blackSum: num(start.fields.black.length + task.prisoners.black + deadOf('white')),
			whiteSum: num(
				start.fields.white.length + task.prisoners.white + deadOf('black') + (task.komi ?? 0)
			)
		};
	});

	function onpoint(point: Point) {
		if (fill.phase !== 'dead' && fill.phase !== 'fill') return;
		const before = fill;
		const done = fill.phase === 'dead' ? tapDead(fill, point) : placePrisoner(fill, point);
		fill = done.state;
		reason = done.state === before ? done.reason : null;
		if (done.state === before) return;
		hint = false;
		last = point;
		playStoneClick();
		if (fill.phase === 'done') onDone();
	}

	// "Zeig es mir": one tap, one step.
	function showMe() {
		onShowMe?.();
		if (targets.length) onpoint(targets[0]);
	}

	function toggleHint() {
		hint = !hint;
		if (hint) onTip?.();
	}

	function choose(option: number) {
		if (chosen !== null || !question) return;
		chosen = option;
		const isLast = index === (task.questions?.length ?? 0) - 1;
		if (option === question.right && isLast) onDone();
	}

	function next() {
		if (finished) return onNext();
		index++;
		chosen = null;
	}
</script>

<LessonFrame
	id={task.text ?? task.id}
	{number}
	{total}
	{ask}
	board={{
		board: fill.board,
		lastMove: last,
		glow: hint ? targets : [],
		onpoint
	}}
	mood={finished ? 'happy' : reason || (chosen !== null && !right) ? 'oops' : 'calm'}
	hint={targets.length ? { on: hint, toggle: toggleHint } : null}
	tip={fill.phase === 'dead'
		? 'learn.fill.tipDead'
		: fill.phase === 'fill'
			? 'learn.fill.tipPlace'
			: undefined}
>
	{#snippet says()}
		<PrisonerStones
			black={fill.prisoners.black - fill.placed.black}
			white={fill.prisoners.white - fill.placed.white}
		/>
		{#if showCount}
			<p>{t('learn.fill.count', { black: count.black, white: count.white })}</p>
		{/if}
		{#if reason}<p>{t(reason.key)}</p>{/if}
		{#if question && chosen !== null}
			<p class:good={right}>{t(right ? question.yes : question.no, { komi })}</p>
		{/if}
		{#if finished}
			<p class="good">{t(`learn.${task.text ?? task.id}.end` as MessageKey, endParams)}</p>
		{/if}
	{/snippet}
	{#snippet buttons()}
		{#if targets.length}
			<button type="button" class="button" onclick={showMe}>{t('learn.showMe')}</button>
		{:else if question && chosen === null}
			{#each question.options as option, i (i)}
				<button type="button" class="button" onclick={() => choose(i)}>
					{t(option.key, option.n === undefined ? undefined : { n: option.n })}
				</button>
			{/each}
		{:else if question && !right}
			<button type="button" class="button button-primary" onclick={() => (chosen = null)}>
				{t('learn.retry')}
			</button>
		{:else if finished || right}
			<button type="button" class="button button-primary" onclick={next}>
				{t('learn.next')}
			</button>
		{/if}
	{/snippet}
</LessonFrame>
