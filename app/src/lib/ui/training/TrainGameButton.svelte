<script lang="ts">
	// "Ins Training aufnehmen" (user, 12.12.2026): only this own finished game,
	// right after it or while replaying - also one older than the latest 20.
	// Shows nothing for a game that is not yours or not finished.
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { app } from '#lib/app.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import { restoreKataGoNet } from '#lib/ui/tv/kataGoNet.svelte.ts';
	import { ownAccount, ownEntryOf } from './ownGames.svelte.ts';
	import { trainingRun } from './trainingRun.svelte.ts';

	let { url }: { url: string } = $props();

	onMount(() => void restoreKataGoNet());

	let entry = $derived(ownEntryOf(url));
	let here = $derived(trainingRun.running && trainingRun.url === url);
	let failed = $derived(
		trainingRun.failed.includes(url) || !!trainingRun.error || trainingRun.full
	);
	let disabled = $derived(trainingRun.running || hasOwnRunningGame(app.state));

	function add() {
		const me = ownAccount();
		if (!entry || !me) return;
		void trainingRun.start([entry], me, () => hasOwnRunningGame(app.state));
	}
</script>

{#if entry}
	<span class="train">
		{#if here}
			<span role="status">
				<span class="katago-stones" aria-hidden="true"></span>
				{t('replay.training.thisRunning')}
			</span>
		{:else if entry.state !== 'new'}
			<!-- With another net: evaluated again from the training page. -->
			<a href={resolve('/training')}>
				<span aria-hidden="true">✓</span>
				{t('replay.training.thisDone')}
			</a>
		{:else}
			<button type="button" class="button" {disabled} onclick={add}>
				{t('replay.training.thisAdd')}
			</button>
			{#if failed && !trainingRun.running}
				<span class="muted" role="status">{t('replay.training.thisFailed')}</span>
			{/if}
		{/if}
	</span>
{/if}

<style>
	.train {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 10px;
	}

	.button:disabled {
		opacity: 0.5;
		cursor: default;
	}
</style>
