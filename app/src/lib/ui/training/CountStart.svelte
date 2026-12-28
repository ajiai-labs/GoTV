<script lang="ts">
	// "Zählen" chosen in the training under "Meine Partien": what it is, the way
	// in, and how far off your answers were lately.
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { app } from '#lib/app.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { averageOff, loadCountRounds } from '#lib/model/countPractice.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import { formatPoints } from './countText.ts';

	const LATEST = 5;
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

<p>{t('replay.count.intro')}</p>
<button type="button" class="button button-katago start" disabled={playing} onclick={start}>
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

<style>
	p {
		margin: 0;
	}

	.start {
		font-size: 1.1em;
	}
</style>
