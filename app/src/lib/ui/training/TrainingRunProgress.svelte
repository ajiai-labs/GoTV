<script lang="ts">
	// How far the run is: which game, what it waits for (KGS or KataGo), the
	// time left and "Anhalten" - for the own KGS games and the imported files.
	import { t } from '#lib/i18n/index.svelte.ts';
	import { estimateSeconds } from '#lib/model/trainingGames.ts';
	import { kataGoNet } from '#lib/ui/tv/kataGoNet.svelte.ts';
	import { aboutTime } from './duration.ts';
	import { trainingRun } from './trainingRun.svelte.ts';

	// trainingRun.games: a finished game brings a new measurement.
	let left = $derived.by(() => {
		void trainingRun.games;
		return estimateSeconds(kataGoNet, trainingRun.total - trainingRun.done);
	});
	let game = $derived(
		t(trainingRun.kind === 'import' ? 'replay.import.running' : 'replay.training.running', {
			game: trainingRun.current || 1,
			total: trainingRun.total,
			name: trainingRun.opponent || '…'
		})
	);
</script>

<p role="status">
	<span class="katago-stones" aria-hidden="true"></span>
	{#if trainingRun.stopped}
		{t('replay.training.stopping')}
	{:else}
		{game} – {t(
			trainingRun.phase === 'fetch' ? 'replay.training.fetching' : 'replay.training.evaluating'
		)}
	{/if}
</p>
<progress aria-label={game} max={trainingRun.total} value={trainingRun.done}></progress>
<p>
	<button
		type="button"
		class="button"
		disabled={!!trainingRun.stopped}
		onclick={() => trainingRun.stop()}
	>
		{t('replay.training.stop')}
	</button>
	{#if left !== null && !trainingRun.stopped}
		<span class="muted">{aboutTime(left, true)}</span>
	{/if}
</p>
<p class="muted">{t('replay.training.stopHint')}</p>

<style>
	p {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 10px;
		margin: 0;
	}

	progress {
		width: 100%;
		accent-color: var(--katago);
	}

	.button:disabled {
		opacity: 0.5;
		cursor: default;
	}
</style>
