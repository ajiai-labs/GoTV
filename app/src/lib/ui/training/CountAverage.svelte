<script lang="ts">
	// Below "Zählen" on KataGo-Training: how far off your answers were lately,
	// and what is asked.
	import { t } from '#lib/i18n/index.svelte.ts';
	import { averageOff, loadCountRounds } from '#lib/model/countPractice.ts';
	import { formatPoints } from './countText.ts';

	const LATEST = 5;
	const rounds = loadCountRounds();
	const lately = averageOff(rounds.slice(0, LATEST));
	const before = averageOff(rounds.slice(LATEST, 2 * LATEST));
</script>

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
<p class="muted">{t('replay.count.intro')} {t('replay.count.sources')}</p>

<style>
	p {
		margin: 0;
	}
</style>
