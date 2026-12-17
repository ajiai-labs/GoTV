<script lang="ts">
	// Two moves to look at: KataGo's map after each, and about how far apart
	// they are. No wrong answer - done once both were seen.
	import { onDestroy, untrack } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { compareMoves } from '#lib/model/learn/kataGo.ts';
	import { fromRows, play, samePoint } from '#lib/model/learn/position.ts';
	import { LEARNER, type CompareTask } from '#lib/model/learn/tasks.ts';
	import { ownershipSquares } from '#lib/model/ownership.ts';
	import type { Point } from '#lib/model/types.ts';
	import { playStoneClick } from '#lib/sound/gameSounds.ts';
	import LessonFrame from './LessonFrame.svelte';
	import type { LessonProps } from './timers.ts';

	let {
		task,
		number,
		total,
		onDone,
		onNext,
		blocked
	}: LessonProps<CompareTask> & { blocked: boolean } = $props();

	// Below this two quick searches do not tell the moves apart.
	const EVEN = 0.75;
	const NAMES = ['A', 'B'];
	let shown = $state<number | null>(null);
	let seen = $state.raw<ReadonlyArray<number>>([]);
	let found = $state.raw<Awaited<ReturnType<typeof compareMoves>> | 'wait' | 'none' | null>(null);
	let hint = $state(false);
	let left = false;
	onDestroy(() => (left = true));

	let start = $derived(fromRows(task.rows));
	let position = $derived.by(() => {
		if (shown === null) return start;
		const played = play(start, task.moves[shown], LEARNER);
		return played.ok ? played.position : start;
	});
	let both = $derived(seen.length === task.moves.length);
	// The maps, unless your own KGS game runs meanwhile.
	let result = $derived(!blocked && found && typeof found === 'object' ? found : null);

	function show(index: number) {
		hint = false;
		if (shown !== index) playStoneClick();
		shown = index;
		if (!seen.includes(index)) seen = [...seen, index];
		void ask();
	}

	// Once; again after a failure or when your own game is over.
	async function ask() {
		if (blocked || found === 'wait' || result) return;
		found = 'wait';
		const maps = await compareMoves(start, task.moves, LEARNER).catch(() => 'none' as const);
		if (!left) found = maps;
	}

	// Solved is it when both maps were there to compare.
	$effect(() => {
		if (both && result) untrack(onDone);
	});

	function onpoint(point: Point) {
		const index = task.moves.findIndex((move) => samePoint(move, point));
		if (index >= 0) show(index);
	}

	let verdict = $derived.by(() => {
		if (!both || !result) return null;
		if (Math.abs(result.ahead) < EVEN) return t('learn.5-3.even');
		const count = Math.round(Math.abs(result.ahead));
		return t(result.ahead > 0 ? 'learn.5-3.aBetter' : 'learn.5-3.bBetter', { count });
	});
</script>

<LessonFrame
	id={task.id}
	{number}
	{total}
	board={{
		board: position.board,
		lastMove: shown === null ? null : task.moves[shown],
		labels: task.moves
			.map((move, i) => ({ ...move, text: NAMES[i] }))
			.filter((_, i) => i !== shown),
		ownership: result && shown !== null ? ownershipSquares(result.maps[shown], position.board) : [],
		onpoint
	}}
	mood={verdict ? 'happy' : found === 'wait' && !blocked ? 'thinks' : 'calm'}
	hint={both ? null : { on: hint, toggle: () => (hint = !hint) }}
>
	{#snippet says()}
		{#if shown !== null}
			{#if result}
				<p>{t(shown === 0 ? 'learn.5-3.a' : 'learn.5-3.b')}</p>
			{:else}
				<p class="muted">
					{t(found === 'wait' && !blocked ? 'learn.thinking' : 'learn.noKataGo')}
				</p>
			{/if}
		{/if}
		{#if verdict}<p class="good">{verdict}</p>{/if}
	{/snippet}
	{#snippet buttons()}
		{#if both && (result || found !== 'wait' || blocked)}
			<button type="button" class="button button-primary" onclick={onNext}>
				{t('learn.next')}
			</button>
		{/if}
		{#each NAMES as name, i (name)}
			<button type="button" class="button" aria-pressed={shown === i} onclick={() => show(i)}>
				{name}
			</button>
		{/each}
	{/snippet}
</LessonFrame>
