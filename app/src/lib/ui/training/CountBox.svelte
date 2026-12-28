<script lang="ts">
	// The way into "Zählen üben" on the KataGo-Training page, with how far off
	// your answers were lately.
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { app } from '#lib/app.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { averageOff, loadCountRounds } from '#lib/model/countPractice.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import { formatPoints } from './countText.ts';

	const LATEST = 5;
	const uid = $props.id();
	const rounds = loadCountRounds();
	const lately = averageOff(rounds.slice(0, LATEST));
	const before = averageOff(rounds.slice(LATEST, 2 * LATEST));

	let playing = $derived(hasOwnRunningGame(app.state));

	function start() {
		const target = new URL(resolve('/training'), window.location.href);
		target.searchParams.set('zaehlen', '1');
		// The path comes from resolve(); only the query is added.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(target.pathname + target.search).catch(() => {});
	}
</script>

<section class="panel panel-katago" aria-labelledby="{uid}-title">
	<h2 id="{uid}-title" class="panel-title">{t('replay.count.title')}</h2>
	<div class="body">
		<p>{t('replay.count.intro')}</p>
		<button type="button" class="button button-katago" disabled={playing} onclick={start}>
			{t('replay.count.start')}
		</button>
		{#if playing}
			<p class="muted">{t('replay.training.ownGame')}</p>
		{/if}
		{#if lately !== null}
			<p>
				{before === null
					? t('replay.count.average', { points: formatPoints(lately) })
					: t('replay.count.averageBefore', {
							points: formatPoints(lately),
							before: formatPoints(before)
						})}
			</p>
		{/if}
		<p class="muted">{t('replay.count.sources')}</p>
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

	:global([data-design='oldschool']) .body {
		padding: 8px 10px 10px;
	}
</style>
