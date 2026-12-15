<script lang="ts">
	// One task of "Go lernen": the board, one sentence what to do, after the
	// move one sentence why - and the opponent's answer on the board. The
	// thinking is in model/learn/judge.ts. A new task is a new component, so
	// nothing of the last one (timers, stones) reaches it.
	import { onDestroy, untrack } from 'svelte';
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { judge, judgeShow, solution, type Reason } from '#lib/model/learn/judge.ts';
	import { fromRows, type Position } from '#lib/model/learn/position.ts';
	import { LEARNER, libertiesToShow, startOf, type Task } from '#lib/model/learn/tasks.ts';
	import type { Point } from '#lib/model/types.ts';
	import { playStoneClick } from '#lib/sound/gameSounds.ts';
	import Board from '#lib/ui/Board.svelte';

	let {
		task,
		number,
		total,
		onDone,
		onNext
	}: {
		task: Task;
		number: number;
		total: number;
		// solved (counted once, the first time)
		onDone: () => unknown;
		onNext: () => unknown;
	} = $props();

	// The answer of the opponent comes after a moment, so one sees both moves.
	const ANSWER_MS = 900;
	const SHOW_MS = 1100;

	// ask: the learner's turn; answer: the opponent's move is on its way;
	// missed / done: told why; show: "Zeig es mir" plays.
	let phase = $state<'ask' | 'answer' | 'missed' | 'done' | 'show'>('ask');
	let boardIndex = $state(0);
	const start = (): Position =>
		task.kind === 'move' ? startOf(task) : fromRows(task.boards[boardIndex].rows);
	let position = $state.raw<Position>(untrack(start));
	let last = $state.raw<Point | null>(null);
	let reason = $state.raw<Reason | null>(null);
	let glow = $state.raw<ReadonlyArray<Point>>([]);
	let hint = $state(false);
	let note = $state<MessageKey | null>(null);
	// "Zeig alle Freiheiten": what was found on this board
	let picked = $state.raw<Array<Point>>([]);

	let ask = $derived(t(`learn.${task.id}.ask` as MessageKey));
	let wanted = $derived(task.kind === 'show' ? libertiesToShow(task, boardIndex) : []);
	let left = $derived(wanted.length - picked.length);
	let lastBoard = $derived(task.kind !== 'show' || boardIndex === task.boards.length - 1);
	let lit = $derived(task.kind === 'show' ? picked : glow);

	let timers: Array<ReturnType<typeof setTimeout>> = [];
	function later(ms: number, run: () => void) {
		timers.push(setTimeout(run, ms));
	}
	onDestroy(() => timers.forEach(clearTimeout));

	function reset() {
		timers.forEach(clearTimeout);
		timers = [];
		phase = 'ask';
		position = start();
		last = null;
		reason = null;
		glow = [];
		note = null;
		picked = [];
	}

	function onpoint(point: Point) {
		if (phase !== 'ask') return;
		note = null;
		if (task.kind === 'show') return pick(point);
		const verdict = judge(task, position, point);
		hint = false;
		if (!verdict.after) {
			reason = verdict.reason;
			glow = [];
			return;
		}
		position = verdict.after;
		last = point;
		reason = null;
		glow = [];
		playStoneClick();
		const tell = () => {
			reason = verdict.reason;
			glow = verdict.glow;
		};
		if (verdict.result === 'done') {
			phase = 'done';
			tell();
			onDone();
			return;
		}
		const { reply } = verdict;
		if (!reply) {
			phase = 'missed';
			tell();
			return;
		}
		phase = 'answer';
		later(ANSWER_MS, () => {
			position = reply.after;
			last = reply.point;
			phase = 'missed';
			playStoneClick();
			tell();
		});
	}

	function pick(point: Point) {
		if (task.kind !== 'show') return;
		const verdict = judgeShow(task, boardIndex, picked, point);
		if (verdict.result === 'again') return;
		reason = verdict.reason;
		if (verdict.result === 'wrong') return;
		hint = false;
		picked = [...picked, point];
		if (picked.length < wanted.length) return;
		phase = 'done';
		if (lastBoard) onDone();
	}

	function nextBoard() {
		boardIndex++;
		reset();
	}

	// "Zeig es mir": from the start, then the learner's turn again.
	function showMe() {
		reset();
		hint = false;
		phase = 'show';
		if (task.kind === 'show') {
			wanted.forEach((point, i) => later((i + 1) * 500, () => (picked = [...picked, point])));
			later((wanted.length + 2) * 500, finishShow);
			return;
		}
		const move = solution(task);
		if (!move) return reset();
		later(SHOW_MS / 2, () => {
			glow = [move.point];
		});
		later(SHOW_MS, () => {
			const verdict = judge(task, position, move.point);
			if (!verdict.after) return;
			position = verdict.after;
			last = move.point;
			glow = verdict.glow;
			reason = verdict.reason;
			playStoneClick();
		});
		later(SHOW_MS * 4, finishShow);
	}
	function finishShow() {
		reset();
		note = 'learn.shown';
	}

	function toggleHint() {
		hint = !hint;
		glow = hint && task.kind === 'move' ? task.hint : [];
	}
</script>

<section class="lesson" aria-labelledby="learn-ask">
	<div class="board-box">
		<Board
			board={position.board}
			lastMove={last}
			glow={lit}
			coordinates={false}
			ghost={task.kind === 'move' && phase === 'ask' ? LEARNER : null}
			label={t('learn.boardLabel', { size: position.board.length, ask })}
			{onpoint}
		/>
	</div>

	<div class="side">
		<p class="muted number">{t('learn.taskOf', { number, total })}</p>
		<h1 id="learn-ask">{ask}</h1>
		<p class="intro">{t(`learn.${task.id}.intro` as MessageKey)}</p>

		<div class="answer" role="status">
			{#if note}
				<p>{t(note)}</p>
			{/if}
			{#if phase === 'show' && !reason}
				<p class="muted">{t('learn.showing')}</p>
			{/if}
			{#if reason}
				<p class:good={phase === 'done'}>{t(reason.key, reason.params)}</p>
			{/if}
			{#if task.kind === 'show' && phase === 'ask' && picked.length}
				<p>{t('learn.show.left', { count: left })}</p>
			{:else if task.kind === 'show' && phase === 'done'}
				<p class="good">{t('learn.show.allOf', { count: wanted.length })}</p>
				{#if lastBoard}
					<p>{t(`learn.${task.id}.end` as MessageKey)}</p>
				{/if}
			{/if}
			{#if hint && phase === 'ask'}
				<p class="tip">{t(`learn.${task.id}.tip` as MessageKey)}</p>
			{/if}
		</div>

		<div class="buttons">
			{#if phase === 'done'}
				<button
					type="button"
					class="button button-primary big"
					onclick={() => (lastBoard ? onNext() : nextBoard())}
				>
					{t('learn.next')}
				</button>
			{:else if phase === 'missed'}
				<button type="button" class="button button-primary big" onclick={reset}>
					{t('learn.retry')}
				</button>
				<button type="button" class="button big" onclick={showMe}>{t('learn.showMe')}</button>
			{:else if phase === 'ask'}
				<button type="button" class="button big" aria-pressed={hint} onclick={toggleHint}>
					{t('learn.hint')}
				</button>
				<button type="button" class="button big" onclick={showMe}>{t('learn.showMe')}</button>
			{/if}
		</div>
	</div>
</section>

<style>
	.lesson {
		display: grid;
		grid-template-columns: minmax(0, min(58vw, 100dvh - 120px)) minmax(280px, 460px);
		gap: clamp(16px, 3vw, 40px);
		justify-content: center;
		align-items: center;
	}

	.side {
		display: flex;
		flex-direction: column;
		gap: 12px;
		font-size: 1.15em;
		line-height: 1.5;
	}

	.side p {
		margin: 0;
	}

	h1 {
		margin: 0;
		font-size: 1.5em;
		line-height: 1.25;
	}

	.number {
		font-size: 0.85em;
	}

	/* Keeps its place, so the buttons do not jump when a sentence comes. */
	.answer {
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-height: 6em;
	}

	.good {
		font-weight: 650;
	}

	.tip {
		padding-left: 12px;
		border-left: 3px solid var(--accent);
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		min-height: 48px;
	}

	.big {
		min-height: 46px;
		padding-inline: 22px;
		font-size: 1.05em;
	}

	@media (max-width: 760px) {
		.lesson {
			grid-template-columns: minmax(0, 1fr);
			gap: 12px;
		}

		.board-box {
			width: min(100%, 50dvh);
			margin-inline: auto;
		}

		.side {
			gap: 8px;
			font-size: 1.05em;
			line-height: 1.4;
		}

		.answer {
			min-height: 5.6em;
		}
	}
</style>
