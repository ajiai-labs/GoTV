<script lang="ts">
	// Practising under "Meine Partien" (TrainingGames.svelte): on top the part of
	// the game or counting, on the left your games and exercises
	// (ExercisePicker.svelte), on the right the small board for what is chosen -
	// at first what is due (user, 28.12.2026: choose left, solve right). The
	// choices are always there, also without exercises.
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { onMount } from 'svelte';
	import { innerWidth } from 'svelte/reactivity/window';
	import { app } from '#lib/app.svelte.ts';
	import { dueAt, dueMoments, phaseOfMoment, weakestPhase } from '#lib/model/learningMoments.ts';
	import type { GamePhase } from '#lib/model/myGames.ts';
	import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
	import { repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';
	import { media } from '#lib/ui/media.svelte.ts';
	import Splitter from '#lib/ui/Splitter.svelte';

	import CountAverage from './CountAverage.svelte';
	import CountPractice from './CountPractice.svelte';
	import ExercisePicker from './ExercisePicker.svelte';
	import { evaluatedGames } from './ownGames.svelte.ts';
	import { exerciseKataGo } from './exerciseKataGo.svelte.ts';
	import { desk } from './desk.svelte.ts';
	import PracticeBoard from './PracticeBoard.svelte';

	const PHASES: Array<[GamePhase | null, MessageKey]> = [
		[null, 'replay.training.mixed'],
		['opening', 'chat.myGames.opening'],
		['middle', 'chat.myGames.middle'],
		['endgame', 'chat.myGames.endgame']
	];
	const uid = $props.id();
	let countRounds = $state(0);

	// "Heute üben" stays current on an open page (13.12.2026): the next due
	// time moves the clock on, so does coming back to the window.
	let now = $state(Date.now());
	let nextDue = $derived(
		Math.min(...keptMoments.list.map(dueAt).filter((at) => at > now), Infinity)
	);
	$effect(() => {
		void now; // planned again whenever the clock moved
		if (!Number.isFinite(nextDue)) return;
		// setTimeout holds at most about 24 days
		const wait = Math.min(Math.max(0, nextDue - Date.now()) + 1000, 2 ** 31 - 1);
		// A capped wait ends before the due time: the clock moves on anyway,
		// so the timer is planned again (Codex review).
		const timer = setTimeout(() => (now = Date.now()), wait);
		return () => clearTimeout(timer);
	});
	onMount(() => {
		const refresh = () => {
			if (document.visibilityState === 'visible') now = Date.now();
		};
		document.addEventListener('visibilitychange', refresh);
		window.addEventListener('focus', refresh);
		return () => {
			document.removeEventListener('visibilitychange', refresh);
			window.removeEventListener('focus', refresh);
		};
	});
	let due = $derived(dueMoments(keptMoments.list, now));
	let dueIn = $derived((phase: GamePhase | null) =>
		phase ? due.filter((moment) => phaseOfMoment(moment) === phase).length : due.length
	);
	let chosen = $derived(dueIn(repeatSession.phase));
	// The teacher: where the first moves miss most (13.12.2026).
	let weakest = $derived(weakestPhase(keptMoments.list));
	const PHASE_NAME: Record<GamePhase, MessageKey> = {
		opening: 'chat.myGames.opening',
		middle: 'chat.myGames.middle',
		endgame: 'chat.myGames.endgame'
	};

	let counting = $derived(repeatSession.counting);
	let hasGames = $derived(keptMoments.list.length > 0 || evaluatedGames().length > 0);

	// How wide list and board can be, on this page and on one as wide as the
	// window (desk.svelte.ts); the page follows a board that needs more.
	const PAGE = 1440;
	let box: HTMLElement | undefined = $state();
	let boxWidth = $state(0);
	// What the page takes left and right of the box.
	let around = $state(0);
	$effect(() => {
		// Measured anew when either changes.
		void [boxWidth, innerWidth.current];
		if (!box) return;
		const width = box.clientWidth;
		const page = box.closest<HTMLElement>('.app');
		const windowWidth = document.documentElement.clientWidth;
		const sides = page ? page.offsetWidth - width : 0;
		around = sides;
		desk.beside = hasGames && !media.narrow;
		desk.room = page ? windowWidth - sides : width;
		desk.base = page ? Math.min(windowWidth, PAGE) - sides : width;
	});
	$effect(() => {
		app.pageWidth = desk.width > desk.base ? Math.ceil(desk.width + around) : 0;
		return () => (app.pageWidth = 0);
	});

	$effect(() => {
		desk.exercise = !!exerciseKataGo.training;
		return () => (desk.exercise = false);
	});

	const LIST_STEP = 24;
	let start = { size: 0, x: 0 };
	function onListKey(step: -1 | 1 | 'min' | 'max') {
		if (step === 'min') desk.setList(desk.listMin);
		else if (step === 'max') desk.setList(desk.listMax);
		else desk.setList(desk.list + step * LIST_STEP);
	}
</script>

<div class="choices" role="group" aria-label={t('replay.training.stepPractise')}>
	{#each PHASES as [phase, label] (label)}
		<button
			type="button"
			class="choice"
			aria-pressed={!counting && repeatSession.phase === phase}
			onclick={() => repeatSession.choosePhase(phase)}
		>
			{t(label)}
			{#if keptMoments.list.length}<span class="count">{dueIn(phase)}</span>{/if}
		</button>
	{/each}
	<button
		type="button"
		class="choice"
		aria-pressed={counting}
		onclick={() => repeatSession.count()}
	>
		{t('replay.count.choice')}
	</button>
	{#if keptMoments.list.length && !counting}
		<span class="muted small">{t('replay.training.dueCounts')}</span>
	{/if}
</div>
<div
	bind:this={box}
	bind:clientWidth={boxWidth}
	class="desk"
	class:two={hasGames}
	style:--list="{desk.list}px"
>
	{#if hasGames}
		<ExercisePicker />
		<div class="split">
			<Splitter
				label={t('replay.training.split')}
				valuenow={desk.list}
				valuemin={desk.listMin}
				valuemax={desk.listMax}
				valuetext={t('replay.training.listValue', { width: desk.list })}
				onstart={(x: number) => (start = { size: desk.list, x })}
				onpointer={(x: number) => desk.setList(start.size + x - start.x)}
				onkey={onListKey}
			/>
		</div>
	{/if}
	<section class="body" aria-labelledby="{uid}-title">
		<h3 id="{uid}-title">{t('replay.training.boardTitle')}</h3>
		{#if counting}
			<CountPractice
				small
				chosen={repeatSession.countRequest}
				onround={() => countRounds++}
				ongame={(key: string | null) => (repeatSession.countShown = key)}
			/>
			{#key countRounds}
				<CountAverage />
			{/key}
		{:else if !keptMoments.list.length}
			<p>{t('replay.training.noTasks')}</p>
		{:else}
			<PracticeBoard due={chosen} dueAnywhere={due.length > 0} />
			{#if weakest}
				<p class="teacher">
					{t('replay.training.teacher', {
						phase: t(PHASE_NAME[weakest.phase]),
						hits: weakest.hits,
						practised: weakest.practised
					})}
					{#if repeatSession.phase !== weakest.phase && dueIn(weakest.phase)}
						<button
							type="button"
							class="link"
							onclick={() => repeatSession.choosePhase(weakest?.phase ?? null)}
						>
							{t('replay.training.teacherPick', { phase: t(PHASE_NAME[weakest.phase]) })}
						</button>
					{/if}
				</p>
			{/if}
			<p class="muted">{t('replay.training.how')}</p>
		{/if}
	</section>
</div>

<style>
	.desk {
		display: grid;
		gap: 16px;
		margin-top: 12px;
	}

	.two {
		grid-template-columns: var(--list) 18px minmax(0, 1fr);
		gap: 0 4px;
	}

	.split {
		display: flex;
		justify-content: center;
	}

	.split > :global(.splitter) {
		height: 100%;
	}

	@media (max-width: 900px) {
		.two {
			grid-template-columns: minmax(0, 1fr);
			gap: 16px;
		}

		.split {
			display: none;
		}
	}

	/* The small board stands beside its text where this box has room. */
	.body {
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-width: 0;
	}

	h3 {
		margin: 0;
		font-size: 1.05em;
	}

	p {
		margin: 0;
	}

	.teacher {
		padding: 6px 10px;
		border-left: 3px solid var(--katago, var(--accent));
		background: var(--surface-sunk, rgba(0, 0, 0, 0.04));
	}

	.link {
		margin-left: 4px;
		padding: 0;
		border: none;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
	}

	.small {
		font-size: 0.9em;
	}

	.choices {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}

	.choice {
		padding: 5px 12px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		cursor: pointer;
	}

	.choice[aria-pressed='true'] {
		border-color: var(--katago-edge);
		background: color-mix(in srgb, var(--katago) 30%, var(--surface));
		font-weight: 600;
	}

	.count {
		color: var(--ink-soft);
		font-variant-numeric: tabular-nums;
	}

	:global([data-design='oldschool']) .choice {
		padding: 2px 8px;
	}

	:global([data-design='oldschool']) .choice[aria-pressed='true'] {
		border-style: inset;
	}
</style>
