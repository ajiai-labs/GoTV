<script lang="ts">
	// Two almost finished boards (6-3): first pick the one that still needs a
	// move, then close its gap there - that part is a move task (MoveLesson).
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { fromRows } from '#lib/model/learn/position.ts';
	import type { MoveTask, PickTask } from '#lib/model/learn/tasks.ts';
	import Board from '#lib/ui/Board.svelte';
	import Mascot from './Mascot.svelte';
	import MoveLesson from './MoveLesson.svelte';
	import type { LessonProps } from './timers.ts';

	let { task, number, total, onDone, onNext }: LessonProps<PickTask> = $props();

	let picked = $state(false);
	let wrong = $state(false);

	let close = $derived<MoveTask>({
		id: task.id,
		kind: 'move',
		rows: task.boards[task.open],
		goal: task.goal,
		hint: [task.goal.gap],
		ask: 'learn.6-3.close',
		stepwise: true
	});

	function pick(i: number) {
		wrong = i !== task.open;
		if (!wrong) picked = true;
	}
</script>

{#if picked}
	<MoveLesson task={close} {number} {total} {onDone} {onNext} />
{:else}
	<div class="pick">
		<p class="muted">{t('learn.taskOf', { number, total })}</p>
		<h1>{t('learn.6-3.pick')}</h1>
		<p class="intro">{t(`learn.${task.id}.intro` as MessageKey)}</p>
		<div class="boards">
			{#each task.boards as rows, i (i)}
				<figure>
					<Board
						board={fromRows(rows).board}
						coordinates={false}
						label={t('learn.6-3.board', { n: i + 1 })}
					/>
					<button type="button" class="button" onclick={() => pick(i)}>
						{t('learn.6-3.board', { n: i + 1 })}
					</button>
				</figure>
			{/each}
		</div>
		<div class="says">
			<div class="mascot"><Mascot mood={wrong ? 'oops' : 'calm'} /></div>
			{#if wrong}<p>{t('learn.6-3.closed')}</p>{/if}
		</div>
	</div>
{/if}

<style>
	.boards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
		gap: var(--gap, 16px);
		max-width: 760px;
	}

	figure {
		display: grid;
		gap: 8px;
		justify-items: center;
		margin: 0;
	}

	figure :global(svg) {
		width: 100%;
		max-width: 340px;
	}

	.says {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-top: 12px;
	}

	.mascot {
		width: 56px;
		flex: none;
	}
</style>
