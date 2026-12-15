<script lang="ts">
	// The last moves of a game: close the borders, pass, see the count. KataGo
	// answers (while your own KGS game runs: plain counting, endgame.ts).
	import { onDestroy, untrack } from 'svelte';
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { isOver, simpleAnswer } from '#lib/model/learn/endgame.ts';
	import { kataGoAnswer } from '#lib/model/learn/kataGo.ts';
	import { fromRows, play, type Position } from '#lib/model/learn/position.ts';
	import { LEARNER, type EndTask } from '#lib/model/learn/tasks.ts';
	import { score, territory } from '#lib/model/learn/territory.ts';
	import type { PlayerColor, Point } from '#lib/model/types.ts';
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
	}: LessonProps<EndTask> & { blocked: boolean } = $props();

	let position = $state.raw<Position>(untrack(() => fromRows(task.rows)));
	let prisoners = $state.raw(untrack(() => ({ ...task.prisoners })));
	let last = $state.raw<Point | null>(null);
	let phase = $state<'ask' | 'wait' | 'done' | 'open'>('ask');
	let note = $state<MessageKey | null>(null);
	let hint = $state(false);
	// counts the starts: an answer for an earlier one is not used
	let run = 0;
	onDestroy(() => run++);

	let points = $derived(score(position, prisoners));

	function reset() {
		run++;
		position = fromRows(task.rows);
		prisoners = { ...task.prisoners };
		last = null;
		phase = 'ask';
		note = null;
		hint = false;
	}

	function put(point: Point, color: PlayerColor): boolean {
		const played = play(position, point, color);
		if (!played.ok) {
			note = `learn.illegal.${played.error}`;
			return false;
		}
		position = played.position;
		last = point;
		prisoners = { ...prisoners, [color]: prisoners[color] + played.captured.length };
		playStoneClick();
		return true;
	}

	async function answer(passed: boolean) {
		const mine = ++run;
		phase = 'wait';
		const simple = () => simpleAnswer(position, 'white');
		const point = blocked ? simple() : await kataGoAnswer(position, 'white').catch(simple);
		if (mine !== run) return;
		if (point && put(point, 'white')) {
			note = isOver(position) ? 'learn.4-4.shut' : 'learn.4-4.more';
			phase = 'ask';
			return;
		}
		last = null;
		if (!passed) {
			note = 'learn.whitePassed';
			phase = 'ask';
			return;
		}
		note = null;
		phase = isOver(position) ? 'done' : 'open';
		if (phase === 'done') onDone();
	}

	function onpoint(point: Point) {
		if (phase !== 'ask') return;
		note = null;
		hint = false;
		if (put(point, LEARNER)) void answer(false);
	}

	// The last word: whose points these are, in small stones' place a glow.
	let own = $derived(phase === 'done' ? territory(position.board, LEARNER) : []);
</script>

<LessonFrame
	id={task.id}
	{number}
	{total}
	board={{
		board: position.board,
		lastMove: last,
		glow: own,
		ghost: phase === 'ask' ? LEARNER : null,
		onpoint
	}}
	mood={phase === 'done'
		? 'happy'
		: phase === 'open'
			? 'oops'
			: phase === 'wait'
				? 'thinks'
				: 'calm'}
	hint={phase === 'ask' ? { on: hint, toggle: () => (hint = !hint) } : null}
>
	{#snippet says()}
		{#if phase === 'wait'}<p class="muted">{t('learn.thinking')}</p>{/if}
		{#if note}<p>{t(note)}</p>{/if}
		{#if phase === 'done'}
			<p class="good">{t('learn.4-4.done', points)}</p>
			<p>{t('learn.4-4.end')}</p>
		{:else if phase === 'open'}
			<p>{t('learn.4-4.open')}</p>
		{/if}
	{/snippet}
	{#snippet buttons()}
		{#if phase === 'done'}
			<button type="button" class="button button-primary" onclick={onNext}>
				{t('learn.next')}
			</button>
		{/if}
		{#if phase === 'done' || phase === 'open'}
			<button type="button" class="button" class:button-primary={phase === 'open'} onclick={reset}>
				{t('learn.retry')}
			</button>
		{:else}
			<button
				type="button"
				class="button"
				disabled={phase !== 'ask'}
				onclick={() => {
					hint = false;
					void answer(true);
				}}
			>
				{t('learn.pass')}
			</button>
		{/if}
	{/snippet}
</LessonFrame>
