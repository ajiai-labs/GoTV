<script lang="ts">
	// The final test (exam.ts): close the border, white answers from its fixed
	// table, both pass - then the counting of FillLesson on the board the game
	// ended with. No KataGo: works offline and during your own KGS game.
	import { untrack } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import {
		examClosed,
		examFill,
		examMoves,
		examStep,
		startExam,
		type ExamAction,
		type ExamState
	} from '#lib/model/learn/exam.ts';
	import type { Reason } from '#lib/model/learn/judge.ts';
	import { LEARNER, type ExamTask } from '#lib/model/learn/tasks.ts';
	import type { Point } from '#lib/model/types.ts';
	import { playStoneClick } from '#lib/sound/gameSounds.ts';
	import FillLesson from './FillLesson.svelte';
	import LessonFrame from './LessonFrame.svelte';
	import PrisonerStones from './PrisonerStones.svelte';
	import type { LessonProps } from './timers.ts';

	let { task, number, total, onDone, onNext }: LessonProps<ExamTask> = $props();

	let game = $state.raw<ExamState>(untrack(() => startExam(task)));
	let reason = $state.raw<Reason | null>(null);
	let hint = $state(false);

	let moves = $derived(examMoves(task, game));

	function act(action: ExamAction) {
		const step = examStep(task, game, action);
		reason = step.reason;
		if (step.state === game) return;
		if (action.type === 'move') playStoneClick();
		game = step.state;
		hint = false;
	}

	const onpoint = (point: Point) => act({ type: 'move', point });

	// "Zeig es mir": one tap, one move of the table - or the pass when all is closed.
	function showMe() {
		if (moves.length) act({ type: 'move', point: moves[0] });
		else if (examClosed(task, game)) act({ type: 'pass' });
	}
</script>

{#if game.phase === 'over'}
	<FillLesson task={examFill(task, game)} {number} {total} {onDone} {onNext} />
{:else}
	<LessonFrame
		id={task.id}
		{number}
		{total}
		board={{
			board: game.position.board,
			lastMove: game.last,
			glow: hint ? moves : [],
			ghost: game.waste ? null : LEARNER,
			onpoint
		}}
		mood={game.waste || reason?.key.startsWith('learn.illegal.') ? 'oops' : 'calm'}
		hint={moves.length ? { on: hint, toggle: () => (hint = !hint) } : null}
	>
		{#snippet says()}
			<PrisonerStones black={game.prisoners.black} white={game.prisoners.white} />
			{#if reason}<p>{t(reason.key)}</p>{/if}
		{/snippet}
		{#snippet buttons()}
			{#if game.waste}
				<button type="button" class="button button-primary" onclick={() => act({ type: 'undo' })}>
					{t('learn.exam.undo')}
				</button>
			{:else}
				<button type="button" class="button" onclick={() => act({ type: 'pass' })}>
					{t('learn.exam.pass')}
				</button>
				<button type="button" class="button" onclick={showMe}>{t('learn.showMe')}</button>
			{/if}
		{/snippet}
	</LessonFrame>
{/if}
