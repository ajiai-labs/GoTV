<script lang="ts">
	// "Heute üben": the exercises due, mixed or from one part of the game,
	// three at a time (repeatSession.svelte.ts).
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { dueMoments, phaseOfMoment } from '#lib/model/learningMoments.ts';
	import type { GamePhase } from '#lib/model/myGames.ts';
	import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
	import { REPEAT_COUNT, repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';

	let { onPractise }: { onPractise: () => unknown } = $props();

	const PHASES: Array<[GamePhase | null, MessageKey]> = [
		[null, 'replay.training.mixed'],
		['opening', 'chat.myGames.opening'],
		['middle', 'chat.myGames.middle'],
		['endgame', 'chat.myGames.endgame']
	];
	const uid = $props.id();

	let due = $derived(dueMoments(keptMoments.list, Date.now()));
	let dueIn = $derived((phase: GamePhase | null) =>
		phase ? due.filter((moment) => phaseOfMoment(moment) === phase).length : due.length
	);
	let chosen = $derived(dueIn(repeatSession.phase));
</script>

<section class="today panel panel-katago" aria-labelledby="{uid}-title">
	<h2 id="{uid}-title" class="panel-title">{t('replay.repeat.title')}</h2>
	<div class="body">
		{#if !keptMoments.list.length}
			<p>{t('replay.training.noTasks')}</p>
		{:else}
			<div class="phases" role="group" aria-label={t('replay.training.phase')}>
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
				<button type="button" class="button button-katago start" onclick={() => onPractise()}>
					{t('replay.repeat.start', { count: Math.min(chosen, REPEAT_COUNT) })}
				</button>
			{:else}
				<p role="status">
					{t(due.length ? 'replay.training.noneInPhase' : 'replay.repeat.noneDue')}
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
