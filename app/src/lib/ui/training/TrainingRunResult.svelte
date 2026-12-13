<script lang="ts">
	// What the last run of KataGo-Training ended with - shown where it was
	// started: the own KGS games or the imported files (13.12.2026).
	import { t } from '#lib/i18n/index.svelte.ts';
	import { trainingRun } from './trainingRun.svelte.ts';

	let { kind }: { kind: 'kgs' | 'import' } = $props();
</script>

{#if !trainingRun.running && trainingRun.kind === kind}
	{#if trainingRun.elsewhere}
		<p role="status">{t('replay.training.elsewhere')}</p>
	{:else if trainingRun.full}
		<p class="error" role="alert">{t('replay.training.full')}</p>
	{:else if trainingRun.error}
		<p class="error" role="alert">
			{t('replay.katago.failed', { error: trainingRun.error })}
		</p>
	{:else if trainingRun.finished || trainingRun.stopped}
		<p role="status">
			{#if trainingRun.stopped}
				{t(
					trainingRun.stopped === 'ownGame'
						? 'replay.training.stoppedOwnGame'
						: 'replay.training.stopped'
				)}
			{/if}
			{t('replay.training.added', { count: trainingRun.added })}
		</p>
	{/if}
	{#if trainingRun.failed.length}
		<p class="muted">{t('chat.myGames.failed', { count: trainingRun.failed.length })}</p>
	{/if}
{/if}

<style>
	p {
		margin: 0;
	}

	.error {
		color: var(--tone-poor, #c0462f);
	}
</style>
