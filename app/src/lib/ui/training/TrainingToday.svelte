<script lang="ts">
	// "Heute üben": the exercises due, mixed or from one part of the game,
	// three at a time (repeatSession.svelte.ts).
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { onMount } from 'svelte';
	import { dueAt, dueMoments, phaseOfMoment, weakestPhase } from '#lib/model/learningMoments.ts';
	import type { GamePhase } from '#lib/model/myGames.ts';
	import type { KeptMoment } from '#lib/model/learningMoments.ts';
	import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
	import { repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';

	// The round shown is the round started (Codex review, 13.12.2026).
	let { onPractise }: { onPractise: (round: Array<KeptMoment>) => unknown } = $props();

	const PHASES: Array<[GamePhase | null, MessageKey]> = [
		[null, 'replay.training.mixed'],
		['opening', 'chat.myGames.opening'],
		['middle', 'chat.myGames.middle'],
		['endgame', 'chat.myGames.endgame']
	];
	const uid = $props.id();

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
	// The round itself, by part of the game: "2× Mittelspiel, 1× Endspiel" -
	// the longest due first, as "Übung starten" takes them.
	let round = $derived((void repeatSession.phase, void due, repeatSession.preview(now)));
	let roundParts = $derived(
		(['opening', 'middle', 'endgame'] as const)
			.map(
				(phase) =>
					[phase, round.filter((moment) => phaseOfMoment(moment) === phase).length] as const
			)
			.filter(([, count]) => count > 0)
			.map(([phase, count]) =>
				t('replay.training.roundPart', { count, phase: t(PHASE_NAME[phase]) })
			)
			.join(', ')
	);
	// The teacher: where the first moves miss most (13.12.2026).
	let weakest = $derived(weakestPhase(keptMoments.list));
	const PHASE_NAME: Record<GamePhase, MessageKey> = {
		opening: 'chat.myGames.opening',
		middle: 'chat.myGames.middle',
		endgame: 'chat.myGames.endgame'
	};
</script>

<section class="today panel panel-katago" aria-labelledby="{uid}-title">
	<h2 id="{uid}-title" class="panel-title">{t('replay.repeat.title')}</h2>
	<div class="body">
		{#if !keptMoments.list.length}
			<p>{t('replay.training.noTasks')}</p>
		{:else}
			<p class="label" id="{uid}-phase">
				{t('replay.training.phase')} <span class="muted">· {t('replay.training.dueCounts')}</span>
			</p>
			<div class="phases" role="group" aria-labelledby="{uid}-phase">
				{#each PHASES as [phase, label] (label)}
					<button
						type="button"
						class="phase"
						aria-pressed={repeatSession.phase === phase}
						onclick={() => (repeatSession.phase = phase)}
					>
						{t(label)} <span class="count">{dueIn(phase)}</span>
					</button>
				{/each}
			</div>
			{#if chosen}
				<p>{t('replay.training.roundMix', { parts: roundParts })}</p>
				<button type="button" class="button button-katago start" onclick={() => onPractise(round)}>
					{t('replay.training.startRound')}
				</button>
			{:else}
				<p role="status">
					{t(due.length ? 'replay.training.noneInPhase' : 'replay.repeat.noneDue')}
				</p>
			{/if}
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
							onclick={() => (repeatSession.phase = weakest?.phase ?? null)}
						>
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
	.body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 12px;
		padding: 12px 16px 14px;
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

	.label {
		font-weight: 600;
	}

	.label .muted {
		font-weight: normal;
		font-size: 0.9em;
	}

	.phases {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.phase {
		padding: 5px 12px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		cursor: pointer;
	}

	.phase[aria-pressed='true'] {
		border-color: var(--katago-edge);
		background: color-mix(in srgb, var(--katago) 30%, var(--surface));
		font-weight: 600;
	}

	.count {
		color: var(--ink-soft);
		font-variant-numeric: tabular-nums;
	}

	.start {
		font-size: 1.1em;
	}

	:global([data-design='oldschool']) .body {
		padding: 8px 10px 10px;
	}

	:global([data-design='oldschool']) .phase {
		padding: 2px 8px;
	}

	:global([data-design='oldschool']) .phase[aria-pressed='true'] {
		border-style: inset;
	}
</style>
