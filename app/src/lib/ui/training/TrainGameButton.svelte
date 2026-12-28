<script lang="ts">
	// "Meine Fehler üben" (user, 28.12.2026): one click after your own finished
	// game, or while replaying it - KataGo looks for your three costliest
	// mistakes and the first one is there as an exercise. Before, "Ins Training
	// aufnehmen" only made them, for later. Also for a game older than the
	// latest 20. Shows nothing for a game that is not yours or not finished.
	import { onDestroy, onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { app } from '#lib/app.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import { canRepeat } from '#lib/model/learningMoments.ts';
	import { restoreKataGoNet } from '#lib/ui/tv/kataGoNet.svelte.ts';
	import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
	import { ownAccount, ownEntryOf } from './ownGames.svelte.ts';
	import { practise } from './practise.ts';
	import { trainingRun } from './trainingRun.svelte.ts';

	let { url }: { url: string } = $props();

	let gone = false;
	onMount(() => void restoreKataGoNet());
	onDestroy(() => (gone = true));

	let entry = $derived(ownEntryOf(url));
	let evaluated = $derived(!!entry && entry.state !== 'new');
	// Your mistakes in this game, in its order.
	let exercises = $derived(
		keptMoments.list
			.filter((moment) => moment.game === 'url:' + url && moment.color === entry?.color)
			.filter(canRepeat)
			.sort((a, b) => a.move - b.move)
	);
	let flawless = $derived(
		trainingRun.games.some(
			(game) => game.url === url && game.me === ownAccount()?.toLowerCase() && !game.mistakes.length
		)
	);
	let here = $derived(trainingRun.running && trainingRun.url === url);
	let failed = $derived(
		trainingRun.failed.includes(url) || !!trainingRun.error || trainingRun.full
	);
	let disabled = $derived(trainingRun.running || hasOwnRunningGame(app.state));

	async function find() {
		const me = ownAccount();
		if (!entry || !me) return;
		const asked = url;
		await trainingRun.start([entry], me, () => hasOwnRunningGame(app.state));
		// Only where you still wait for it: not on another page, not over the
		// next game. The exercises stay for "Heute üben" in any case.
		if (gone || url !== asked || !evaluated || hasOwnRunningGame(app.state)) return;
		if (exercises.length) practise(exercises);
	}
</script>

{#if entry}
	<span class="train">
		{#if here}
			<span role="status">
				<span class="katago-stones" aria-hidden="true"></span>
				{t('replay.training.thisRunning')}
			</span>
		{:else if !evaluated}
			<button type="button" class="button button-katago" {disabled} onclick={find}>
				{t('replay.training.thisPractise')}
			</button>
			{#if failed && !trainingRun.running}
				<span class="muted" role="status">{t('replay.training.thisFailed')}</span>
			{/if}
		{:else if exercises.length}
			<button
				type="button"
				class="button button-katago"
				{disabled}
				onclick={() => practise(exercises)}
			>
				{t('replay.training.thisPractiseCount', { count: exercises.length })}
			</button>
		{:else if flawless}
			<span role="status"><span aria-hidden="true">✓</span> {t('replay.training.thisNone')}</span>
		{:else}
			<!-- Its exercises were removed. -->
			<a href={resolve('/training')}>
				<span aria-hidden="true">✓</span>
				{t('replay.training.thisDone')}
			</a>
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
