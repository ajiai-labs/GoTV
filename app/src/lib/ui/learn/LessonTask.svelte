<script lang="ts">
	// One task of "Go lernen", by its kind. A new task is a new component, so
	// nothing of the last one (timers, stones) reaches it.
	import { app } from '#lib/app.svelte.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import type { Task } from '#lib/model/learn/tasks.ts';
	import ChooseLesson from './ChooseLesson.svelte';
	import CompareLesson from './CompareLesson.svelte';
	import EndLesson from './EndLesson.svelte';
	import FenceLesson from './FenceLesson.svelte';
	import MoveLesson from './MoveLesson.svelte';
	import ShowLesson from './ShowLesson.svelte';
	import StepsLesson from './StepsLesson.svelte';
	import type { LessonProps } from './timers.ts';

	let { task, ...rest }: LessonProps<Task> = $props();

	// No KataGo while your own KGS game runs, not even for a lesson.
	let blocked = $derived(hasOwnRunningGame(app.state));
</script>

{#if task.kind === 'move'}
	<MoveLesson {task} {...rest} />
{:else if task.kind === 'show'}
	<ShowLesson {task} {...rest} />
{:else if task.kind === 'choose'}
	<ChooseLesson {task} {...rest} {blocked} />
{:else if task.kind === 'steps'}
	<StepsLesson {task} {...rest} />
{:else if task.kind === 'fence'}
	<FenceLesson {task} {...rest} />
{:else if task.kind === 'end'}
	<EndLesson {task} {...rest} {blocked} />
{:else}
	<CompareLesson {task} {...rest} {blocked} />
{/if}
