<script lang="ts" module>
	// Kept while GoTV is open: back from a round of counting, it is still chosen.
	let counting = $state(false);
</script>

<script lang="ts">
	// Second step of "Meine Partien" (TrainingGames.svelte): what to practise -
	// the exercises due, from all parts of the game or one, on a small board
	// right here (PracticeBoard.svelte), or counting (user, 28.12.2026: it belongs
	// to your games too). The choices are always there, also without exercises.
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { onMount } from 'svelte';
	import { dueAt, dueMoments, phaseOfMoment, weakestPhase } from '#lib/model/learningMoments.ts';
	import type { GamePhase } from '#lib/model/myGames.ts';
	import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
	import { repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';

	import CountAverage from './CountAverage.svelte';
	import CountPractice from './CountPractice.svelte';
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

	function choose(phase: GamePhase | null) {
		counting = false;
		repeatSession.phase = phase;
	}
	// A bar of "Wo deine Punkte bleiben" chooses a part of the game as well.
	let countingShown = $derived(counting && !repeatSession.phase);
</script>

<section aria-labelledby="{uid}-title">
	<h3 id="{uid}-title">{t('replay.training.stepPractise')}</h3>
	<div class="body">
		<div class="choices" role="group" aria-labelledby="{uid}-title">
			{#each PHASES as [phase, label] (label)}
				<button
					type="button"
					class="choice"
					aria-pressed={!countingShown && repeatSession.phase === phase}
					onclick={() => choose(phase)}
				>
					{t(label)}
					{#if keptMoments.list.length}<span class="count">{dueIn(phase)}</span>{/if}
				</button>
			{/each}
			<button
				type="button"
				class="choice"
				aria-pressed={countingShown}
				onclick={() => {
					counting = true;
					repeatSession.phase = null;
				}}
			>
				{t('replay.count.choice')}
			</button>
		</div>
		{#if countingShown}
			<CountPractice small onround={() => countRounds++} />
			{#key countRounds}
				<CountAverage />
			{/key}
		{:else if !keptMoments.list.length}
			<p>{t('replay.training.noTasks')}</p>
		{:else}
			<p class="muted small">{t('replay.training.dueCounts')}</p>
			<PracticeBoard due={chosen} dueAnywhere={due.length > 0} />
			{#if weakest}
				<p class="teacher">
					{t('replay.training.teacher', {
						phase: t(PHASE_NAME[weakest.phase]),
						hits: weakest.hits,
						practised: weakest.practised
					})}
					{#if repeatSession.phase !== weakest.phase && dueIn(weakest.phase)}
						<button type="button" class="link" onclick={() => choose(weakest?.phase ?? null)}>
							{t('replay.training.teacherPick', { phase: t(PHASE_NAME[weakest.phase]) })}
						</button>
					{/if}
				</p>
			{/if}
			<p class="muted">{t('replay.training.how')}</p>
		{/if}
	</div>
</section>

<style>
	/* The small board stands beside its text where this box has room. */
	.body {
		container: practice / inline-size;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	h3 {
		margin: 0 0 10px;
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
		margin-top: -6px;
		font-size: 0.9em;
	}

	.small::first-letter {
		text-transform: uppercase;
	}

	.choices {
		display: flex;
		flex-wrap: wrap;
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
