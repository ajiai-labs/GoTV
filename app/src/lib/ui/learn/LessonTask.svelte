<script lang="ts">
	// One task of "Go lernen", by its kind. A new task is a new component, so
	// nothing of the last one (timers, stones) reaches it.
	import { onDestroy, setContext } from 'svelte';
	import { app } from '#lib/app.svelte.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import { cancelKataGo } from '#lib/model/learn/kataGo.ts';
	import { explains, USES, type Task } from '#lib/model/learn/tasks.ts';
	import ChooseLesson from './ChooseLesson.svelte';
	import CompareLesson from './CompareLesson.svelte';
	import EndLesson from './EndLesson.svelte';
	import ExamLesson from './ExamLesson.svelte';
	import FenceLesson from './FenceLesson.svelte';
	import FillLesson from './FillLesson.svelte';
	import MoveLesson from './MoveLesson.svelte';
	import PickLesson from './PickLesson.svelte';
	import ShowLesson from './ShowLesson.svelte';
	import StepsLesson from './StepsLesson.svelte';
	import { WORDS_CONTEXT, type LessonProps } from './timers.ts';

	let { task, learned, ...rest }: LessonProps<Task> & { learned: ReadonlyArray<string> } = $props();

	// Started in the middle: the words whose task was not solved yet.
	setContext(WORDS_CONTEXT, () =>
		(USES[task.id] ?? []).filter((word) => !learned.includes(explains(word)?.id ?? ''))
	);

	// No KataGo while your own KGS game runs, not even for a lesson.
	// Nor what was being computed when it began, or when the task is left.
	let blocked = $derived(hasOwnRunningGame(app.state));
	// a move task with a second board (6-2): which board is on
	let stage = $state(0);
	$effect(() => {
		if (blocked) cancelKataGo();
	});
	onDestroy(cancelKataGo);
</script>

{#if task.kind === 'move' && task.then && stage === 0}
	<!-- The first board: solved, "Weiter" brings the second; done only after it. -->
	<MoveLesson {task} {...rest} onDone={() => {}} onNext={() => (stage = 1)} />
{:else if task.kind === 'move' && task.then}
	{#key stage}
		<MoveLesson task={{ ...task, ...task.then, then: undefined }} {...rest} />
	{/key}
{:else if task.kind === 'move'}
	<MoveLesson {task} {...rest} />
{:else if task.kind === 'pick'}
	<PickLesson {task} {...rest} />
{:else if task.kind === 'exam'}
	<ExamLesson {task} {...rest} />
{:else if task.kind === 'show'}
	<ShowLesson {task} {...rest} />
{:else if task.kind === 'choose'}
	<ChooseLesson {task} {...rest} {blocked} />
{:else if task.kind === 'steps'}
	<StepsLesson {task} {...rest} />
{:else if task.kind === 'fence'}
	<FenceLesson {task} {...rest} />
{:else if task.kind === 'fill'}
	<FillLesson {task} {...rest} />
{:else if task.kind === 'end'}
	<EndLesson {task} {...rest} {blocked} />
{:else}
	<CompareLesson {task} {...rest} {blocked} />
{/if}
