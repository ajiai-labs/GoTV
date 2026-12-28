<script lang="ts">
	// Where the points go, by part of the game (chart and table in one - every
	// bar has its number); game by game it stands beside the small board. One hue: the length
	// says how much.
	import { locale, t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import type { GamePhase } from '#lib/model/myGames.ts';
	import {
		lossByPhase,
		lossTrend,
		TRAINING_GAMES,
		TREND_GAMES,
		type TrainedGame
	} from '#lib/model/trainingGames.ts';

	let {
		games,
		phase = null,
		onPhase
	}: {
		// The evaluated own games, newest first.
		games: Array<TrainedGame>;
		// The part of the game chosen under "Heute üben": the list
		// beside the board shows only it. A click on a part chooses it (again: all).
		phase?: GamePhase | null;
		onPhase: (phase: GamePhase | null) => unknown;
	} = $props();

	const PHASE_NAMES: Record<GamePhase, MessageKey> = {
		opening: 'chat.myGames.opening',
		middle: 'chat.myGames.middle',
		endgame: 'chat.myGames.endgame'
	};
	const uid = $props.id();

	let shown = $derived(games.slice(0, TRAINING_GAMES));
	let phases = $derived(lossByPhase(shown));
	let mostInPhase = $derived(Math.max(...phases.map((loss) => loss.points), 0.1));
	let worst = $derived(
		phases.reduce((a, b) => (b.points > a.points ? b : a)) // three phases, never empty
	);
	let trend = $derived(lossTrend(games));

	const number = (value: number) =>
		value.toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
</script>

{#snippet row(name: string, points: number, most: number, mistakes: number)}
	<span class="name">{name}</span>
	<span class="track" aria-hidden="true">
		<span class="bar" style:width="{(points / most) * 100}%"></span>
	</span>
	<span class="value">
		{t('chat.myGames.phaseLine', { mistakes, points: number(points) })}
	</span>
{/snippet}

{#if shown.length}
	<section class="stats panel" aria-labelledby="{uid}-title">
		<h2 id="{uid}-title" class="panel-title">{t('replay.training.statsTitle')}</h2>
		<div class="body">
			<p>
				{t('replay.training.statsOf', { count: shown.length })}
				{#if worst.points > 0}
					<strong>{t('chat.myGames.worst', { phase: t(PHASE_NAMES[worst.phase]) })}</strong>
				{/if}
			</p>
			<ul>
				{#each phases as loss (loss.phase)}
					<li>
						<button
							type="button"
							class="row open"
							aria-pressed={phase === loss.phase}
							onclick={() => onPhase(phase === loss.phase ? null : loss.phase)}
						>
							{@render row(t(PHASE_NAMES[loss.phase]), loss.points, mostInPhase, loss.mistakes)}
						</button>
					</li>
				{/each}
			</ul>
			{#if trend}
				<p>
					{t('replay.training.trend', {
						count: TREND_GAMES,
						recent: number(trend.recent),
						before: number(trend.before)
					})}
				</p>
			{/if}
			<p class="muted">{t('replay.training.statsNote')}</p>
		</div>
	</section>
{/if}

<style>
	.body {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 10px 16px 14px;
	}

	p {
		margin: 0;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.row {
		display: grid;
		grid-template-columns: minmax(8em, 13em) minmax(60px, 1fr) minmax(12.5em, auto);
		align-items: center;
		gap: 10px;
		width: 100%;
		padding: 4px 6px;
	}

	.open {
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
	}

	.open[aria-pressed='true'] {
		background: color-mix(in srgb, var(--katago) 30%, var(--surface));
		font-weight: 600;
	}

	.open:hover,
	.open:focus-visible {
		background: color-mix(in srgb, var(--katago) 22%, var(--surface));
	}

	.name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.track {
		height: 12px;
		border-left: 1px solid var(--rule);
	}

	.bar {
		display: block;
		box-sizing: border-box;
		height: 100%;
		border: 1px solid var(--katago-edge);
		border-left: 0;
		border-radius: 0 4px 4px 0;
		background: var(--katago);
	}

	.value {
		color: var(--ink-soft);
		font-size: 0.94em;
		font-variant-numeric: tabular-nums;
		text-align: right;
		white-space: nowrap;
	}

	@media (max-width: 560px) {
		.row {
			grid-template-columns: 1fr auto;
		}

		.track {
			grid-column: 1 / -1;
			grid-row: 2;
		}
	}

	:global([data-design='oldschool']) .body {
		padding: 8px 10px 10px;
	}

	:global([data-design='oldschool']) .row {
		padding: 2px 4px;
	}
</style>
