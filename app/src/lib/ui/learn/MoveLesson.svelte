<script lang="ts">
	// "Setz einen Stein, bis das Ziel erreicht ist": the learner's move, white's
	// answer, one sentence why (model/learn/judge.ts).
	import { onDestroy, untrack } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { judge, solution, type Reason } from '#lib/model/learn/judge.ts';
	import type { Position } from '#lib/model/learn/position.ts';
	import { LEARNER, startOf, type MoveTask } from '#lib/model/learn/tasks.ts';
	import type { Point } from '#lib/model/types.ts';
	import { playStoneClick } from '#lib/sound/gameSounds.ts';
	import LessonFrame from './LessonFrame.svelte';
	import { ANSWER_MS, createTimers, SHOW_MS, type LessonProps } from './timers.ts';

	let { task, number, total, onDone, onNext, onTip, onShowMe }: LessonProps<MoveTask> = $props();

	// ask: the learner's turn; answer: white's move is on its way; missed /
	// done: told why; show: "Zeig es mir" plays.
	let phase = $state<'ask' | 'answer' | 'missed' | 'done' | 'show'>('ask');
	let position = $state.raw<Position>(untrack(() => startOf(task)));
	let last = $state.raw<Point | null>(null);
	let reason = $state.raw<Reason | null>(null);
	let glow = $state.raw<ReadonlyArray<Point>>([]);
	let hint = $state(false);
	let shown = $state(false);
	// the second move of the goal is to be found (2-2)
	let again = $state(false);

	const timers = createTimers();
	onDestroy(() => timers.clear());

	function reset() {
		timers.clear();
		phase = 'ask';
		position = startOf(task);
		last = null;
		reason = null;
		glow = [];
		hint = false;
		shown = false;
		again = false;
	}

	function put(after: Position, point: Point) {
		position = after;
		last = point;
		playStoneClick();
	}

	// One move of the learner (or of "Zeig es mir") with white's answer;
	// `then` hears how it ended.
	function move(point: Point, then: (result: 'done' | 'more' | 'no') => void) {
		const verdict = judge(task, position, point);
		if (!verdict.after || verdict.result === 'illegal') {
			reason = verdict.reason;
			glow = [];
			return;
		}
		const { result, reply } = verdict;
		put(verdict.after, point);
		reason = null;
		glow = [];
		const tell = () => {
			reason = verdict.reason;
			glow = verdict.glow;
			then(result);
		};
		if (!reply) return tell();
		if (phase === 'ask') phase = 'answer';
		timers.later(ANSWER_MS, () => {
			put(reply.after, reply.point);
			tell();
		});
	}

	function onpoint(point: Point) {
		if (phase !== 'ask') return;
		shown = false;
		hint = false;
		move(point, (result) => {
			phase = result === 'done' ? 'done' : result === 'more' ? 'ask' : 'missed';
			again = result === 'more';
			if (result === 'done') onDone();
		});
	}

	// "Zeig es mir" in new tasks: one tap, one move of the solution (with
	// white's answer); after the last one the learner's turn again.
	let showing = $state(0);
	function showStep() {
		onShowMe?.();
		const moves = solution(task);
		if (showing === 0) reset();
		if (showing >= moves.length) return;
		phase = 'show';
		const i = showing;
		move(moves[i], () => {
			showing = i + 1;
			if (showing < moves.length) return;
			timers.later(SHOW_MS * 3, () => {
				reset();
				showing = 0;
				shown = true;
			});
		});
	}

	// "Zeig es mir": from the start, then the learner's turn again.
	function showMe() {
		onShowMe?.();
		reset();
		phase = 'show';
		const moves = solution(task);
		const step = (i: number) => {
			glow = [moves[i]];
			timers.later(SHOW_MS / 2, () =>
				move(moves[i], () => {
					if (i + 1 < moves.length) timers.later(SHOW_MS * 2, () => step(i + 1));
					else
						timers.later(SHOW_MS * 3, () => {
							reset();
							shown = true;
						});
				})
			);
		};
		if (moves.length) timers.later(SHOW_MS / 2, () => step(0));
		else reset();
	}

	function toggleHint() {
		hint = !hint;
		if (hint) onTip?.();
		glow = !hint ? [] : again ? solution(task, position).slice(0, 1) : task.hint;
	}
</script>

<LessonFrame
	id={task.text ?? task.id}
	{number}
	{total}
	{...task.ask ? { ask: t(task.ask) } : {}}
	board={{
		board: position.board,
		lastMove: last,
		glow,
		ghost: phase === 'ask' ? LEARNER : null,
		onpoint
	}}
	mood={phase === 'done'
		? 'happy'
		: phase === 'missed' || reason?.key.startsWith('learn.illegal.')
			? 'oops'
			: 'calm'}
	hint={phase === 'ask' ? { on: hint, toggle: toggleHint } : null}
	tip={again ? task.tips?.[0] : undefined}
>
	{#snippet says()}
		{#if shown}<p>{t('learn.shown')}</p>{/if}
		{#if phase === 'show' && !reason}<p class="muted">{t('learn.showing')}</p>{/if}
		{#if reason}<p class:good={phase === 'done'}>{t(reason.key, reason.params)}</p>{/if}
	{/snippet}
	{#snippet buttons()}
		{#if phase === 'done'}
			<button type="button" class="button button-primary" onclick={onNext}>
				{t('learn.next')}
			</button>
		{:else if phase === 'missed'}
			<button type="button" class="button button-primary" onclick={reset}>
				{t('learn.retry')}
			</button>
		{/if}
		{#if task.stepwise}
			{#if phase === 'ask' || phase === 'missed' || (phase === 'show' && showing > 0)}
				<button type="button" class="button" onclick={showStep}>
					{t(showing ? 'learn.nextMove' : 'learn.showMe')}
				</button>
			{/if}
		{:else if phase === 'ask' || phase === 'missed'}
			<button type="button" class="button" onclick={showMe}>{t('learn.showMe')}</button>
		{/if}
	{/snippet}
</LessonFrame>
