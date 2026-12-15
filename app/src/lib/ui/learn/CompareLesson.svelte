<script lang="ts">
	// Two moves to look at: KataGo's map after each, and about how far apart
	// they are. No wrong answer - done once both were seen.
	import { onDestroy } from 'svelte';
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
	let alive = true;
	onDestroy(() => (alive = false));

	let start = $derived(fromRows(task.rows));
	let position = $derived.by(() => {
		if (shown === null) return start;
		const played = play(start, task.moves[shown], LEARNER);
		return played.ok ? played.position : start;
	});
	let both = $derived(seen.length === task.moves.length);
	let map = $derived(shown !== null && found && typeof found === 'object' ? found.maps[shown] : []);

	function show(index: number) {
		if (shown === index) return;
		shown = index;
		hint = false;
		playStoneClick();
		if (!seen.includes(index)) seen = [...seen, index];
		if (both) onDone();
		if (!found) void ask();
	}

	async function ask() {
		found = blocked ? 'none' : 'wait';
		if (blocked) return;
		const result = await compareMoves(start, task.moves, LEARNER).catch(() => 'none' as const);
		if (alive) found = result;
	}

	function onpoint(point: Point) {
		const index = task.moves.findIndex((move) => samePoint(move, point));
		if (index >= 0) show(index);
	}

	let verdict = $derived.by(() => {
		if (!both || !found || typeof found !== 'object') return null;
		if (Math.abs(found.ahead) < EVEN) return t('learn.5-3.even');
		const count = Math.round(Math.abs(found.ahead));
		return t(found.ahead > 0 ? 'learn.5-3.aBetter' : 'learn.5-3.bBetter', { count });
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
		ownership: ownershipSquares(map, position.board),
		onpoint
	}}
	hint={both ? null : { on: hint, toggle: () => (hint = !hint) }}
>
	{#snippet says()}
		{#if shown !== null}
			<p>{t(shown === 0 ? 'learn.5-3.a' : 'learn.5-3.b')}</p>
		{/if}
		{#if found === 'wait'}<p class="muted">{t('learn.thinking')}</p>{/if}
		{#if found === 'none'}<p class="muted">{t('learn.noKataGo')}</p>{/if}
		{#if verdict}<p class="good">{verdict}</p>{/if}
	{/snippet}
	{#snippet buttons()}
		{#if both}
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
