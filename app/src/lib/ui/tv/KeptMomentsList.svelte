<script lang="ts">
	// "Zum Wiederholen" (Lernmomente, 05.12.2026): positions kept in a review,
	// across games. A click opens the position as a question (07.12.2026,
	// with its own SGF or the game's address). On KataGo-Training, under "Heute
	// üben"; also the exercises made from the own games (12.12.2026).
	import {
		attemptsOf,
		canRepeat,
		dueLater,
		momentStatus,
		phaseOfMoment,
		type KeptMoment,
		type MomentStatus
	} from '#lib/model/learningMoments.ts';
	import type { GamePhase } from '#lib/model/myGames.ts';
	import { trainingRun } from '#lib/ui/training/trainingRun.svelte.ts';
	import { keptMoments } from './keptMoments.svelte.ts';
	import { locale, t } from '#lib/i18n/index.svelte.ts';

	let {
		onPractise,
		onPractiseSelection,
		phase = null,
		phaseName = ''
	}: {
		// This position as a question.
		onPractise: (only: KeptMoment) => unknown;
		// The positions of the overview's selection, one after the other.
		onPractiseSelection?: (list: Array<KeptMoment>) => unknown;
		// Only the exercises of this part of the game (chosen under "Heute
		// üben"), with its name for the title; null: all.
		phase?: GamePhase | null;
		phaseName?: string;
	} = $props();

	const MAX_SHOWN = 8;
	const uid = $props.id();

	const STATUSES: Array<MomentStatus | null> = [null, 'new', 'repeat', 'known'];
	let allOpen = $state(false);
	// The learning state (13.12.2026): new, to repeat, sits.
	let status: MomentStatus | null = $state(null);
	let inPhase = $derived(
		phase ? keptMoments.list.filter((item) => phaseOfMoment(item) === phase) : keptMoments.list
	);
	let countOf = $derived((wanted: MomentStatus | null) =>
		wanted ? bySource.filter((item) => momentStatus(item) === wanted).length : bySource.length
	);
	// Own games or study material from imported games (13.12.2026).
	let source: 'own' | 'material' | null = $state(null);
	let hasMaterial = $derived(keptMoments.list.some((item) => item.material));
	// From an SGF file (13.12.2026): where it came from, apart from whose
	// moves are trained.
	let importedGames = $derived(
		new Set(trainingRun.games.filter((game) => game.imported).map((game) => game.url))
	);
	let bySource = $derived(
		source ? inPhase.filter((item) => !!item.material === (source === 'material')) : inPhase
	);
	let list = $derived(status ? bySource.filter((item) => momentStatus(item) === status) : bySource);
	let playable = $derived(list.filter(canRepeat));
	let now = Date.now();
	const day = (time: number) =>
		new Date(time).toLocaleDateString(locale(), {
			weekday: 'short',
			day: 'numeric',
			month: 'short'
		});
	let shown = $derived(allOpen ? list : list.slice(0, MAX_SHOWN));

	function points(value: number): string {
		return value.toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
	}
</script>

{#if inPhase.length}
	<section class="kept panel" aria-labelledby="{uid}-title">
		<h2 id="{uid}-title" class="panel-title">
			{phase
				? t('replay.training.phaseTasks', { phase: phaseName, count: inPhase.length })
				: t('replay.moments.listTitle')}
		</h2>
		{#if onPractiseSelection}
			<div class="filter">
				{#if hasMaterial}
					<div class="states" role="group" aria-label={t('replay.import.sourceLabel')}>
						{#each [null, 'own', 'material'] as const as option (option ?? 'all')}
							<button
								type="button"
								class="state"
								aria-pressed={source === option}
								onclick={() => (source = option)}
							>
								{t(option ? `replay.import.source.${option}` : 'replay.training.state.all')}
							</button>
						{/each}
					</div>
				{/if}
				<div class="states" role="group" aria-label={t('replay.training.stateLabel')}>
					{#each STATUSES as option (option ?? 'all')}
						<button
							type="button"
							class="state"
							aria-pressed={status === option}
							onclick={() => (status = option)}
						>
							{t(option ? `replay.training.state.${option}` : 'replay.training.state.all')}
							<span class="count">{countOf(option)}</span>
						</button>
					{/each}
				</div>
				{#if playable.length}
					<button
						type="button"
						class="button button-katago"
						onclick={() => onPractiseSelection(playable)}
					>
						{t('replay.training.practiseSelection', { count: playable.length })}
					</button>
				{/if}
			</div>
		{/if}
		<ul>
			{#each shown as moment (moment.game + ':' + moment.move)}
				<li>
					<button
						type="button"
						class="item"
						disabled={!canRepeat(moment)}
						title={canRepeat(moment) ? undefined : t('replay.moments.noAddress')}
						onclick={() => {
							// Always straight to the question (Codex, 07.12.2026: the same
							// button once opened the game, once the exercise).
							if (canRepeat(moment)) onPractise(moment);
						}}
					>
						<span class="name">{moment.title}</span>
						{#if onPractiseSelection}
							{@const state = momentStatus(moment)}
							{@const later = dueLater(moment, now)}
							{@const record = attemptsOf(moment)}
							<span class="badge badge-{state}">
								{t(`replay.training.state.${state}`)}{later
									? ' · ' + t('replay.training.dueOn', { day: day(later) })
									: ''}
							</span>
							{#if importedGames.has(moment.game)}
								<span class="badge">{t('replay.import.source')}</span>
							{/if}
							{#if record.practised}
								<span class="muted record">
									{t('replay.training.record', {
										practised: record.practised,
										hits: record.hits
									})}{record.unrated
										? ' · ' + t('replay.training.unrated', { count: record.unrated })
										: ''}
								</span>
							{/if}
						{/if}
						<span class="muted">
							{t('replay.moments.keptEntry', {
								move: moment.move + 1,
								color: t(moment.color === 'black' ? 'replay.black' : 'replay.white'),
								points: points(moment.pointsLost)
							})}
						</span>
					</button>
					<button
						type="button"
						class="forget"
						aria-label={t('replay.moments.forget', { move: moment.move + 1 })}
						title={t('replay.moments.forget', { move: moment.move + 1 })}
						onclick={() => keptMoments.forget(moment.game, moment.move)}
					>
						×
					</button>
				</li>
			{/each}
		</ul>
		{#if list.length > MAX_SHOWN}
			<p class="all">
				<button
					type="button"
					class="button"
					aria-expanded={allOpen}
					onclick={() => (allOpen = !allOpen)}
				>
					<span aria-hidden="true">{allOpen ? '▾' : '▸'}</span>
					{t('replay.training.allTasks', { count: list.length })}
				</button>
			</p>
		{/if}
	</section>
{/if}

<style>
	.filter {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
		padding: 10px 16px 4px;
	}

	.states {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.state {
		padding: 3px 10px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.9em;
		cursor: pointer;
	}

	.state[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	.state .count {
		color: var(--ink-soft);
	}

	.record {
		font-size: 0.8em;
	}

	.badge {
		padding: 0 8px;
		border-radius: var(--radius-pill);
		background: var(--surface-sunk, rgba(0, 0, 0, 0.06));
		font-size: 0.8em;
		white-space: nowrap;
	}

	.badge-known {
		color: var(--tone-good, #2e8b57);
	}

	.badge-repeat {
		color: var(--tone-poor, #c0462f);
	}

	:global([data-design='oldschool']) .state,
	:global([data-design='oldschool']) .badge {
		border-radius: 0;
	}

	.all {
		margin: 0;
		padding: 0 16px 12px;
	}

	ul {
		margin: 0;
		padding: 4px 0 6px;
		list-style: none;
	}

	li {
		display: flex;
		align-items: stretch;
	}

	li + li {
		border-top: 1px solid var(--rule);
	}

	.item {
		display: flex;
		flex: 1;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 4px 12px;
		padding: 10px 16px;
		border: none;
		background: none;
		text-align: left;
		cursor: pointer;
	}

	.item:disabled {
		cursor: default;
	}

	.item:hover:not(:disabled),
	.item:focus-visible {
		background: var(--surface-sunk);
	}

	.name {
		font-weight: 600;
	}

	.forget {
		padding: 0 14px;
		border: none;
		background: none;
		color: var(--ink-soft);
		font-size: 1.1em;
		cursor: pointer;
	}

	.forget:hover {
		color: var(--ink);
	}
</style>
