<script lang="ts">
	// "Zum Wiederholen" (Lernmomente, 05.12.2026): positions kept in a review,
	// across games. A click opens the position as a question (07.12.2026,
	// with its own SGF or the game's address). On KataGo-Training, under "Heute
	// üben"; also the exercises made from the own games (12.12.2026).
	import { canRepeat, phaseOfMoment, type KeptMoment } from '#lib/model/learningMoments.ts';
	import type { GamePhase } from '#lib/model/myGames.ts';
	import { keptMoments } from './keptMoments.svelte.ts';
	import { locale, t } from '#lib/i18n/index.svelte.ts';

	let {
		onPractise,
		phase = null,
		phaseName = ''
	}: {
		// This position as a question.
		onPractise: (only: KeptMoment) => unknown;
		// Only the exercises of this part of the game (chosen under "Heute
		// üben"), with its name for the title; null: all.
		phase?: GamePhase | null;
		phaseName?: string;
	} = $props();

	const MAX_SHOWN = 8;
	const uid = $props.id();

	let allOpen = $state(false);
	let list = $derived(
		phase ? keptMoments.list.filter((item) => phaseOfMoment(item) === phase) : keptMoments.list
	);
	let shown = $derived(allOpen ? list : list.slice(0, MAX_SHOWN));

	function points(value: number): string {
		return value.toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
	}
</script>

{#if shown.length}
	<section class="kept panel" aria-labelledby="{uid}-title">
		<h2 id="{uid}-title" class="panel-title">
			{phase
				? t('replay.training.phaseTasks', { phase: phaseName, count: list.length })
				: t('replay.moments.listTitle')}
		</h2>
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
