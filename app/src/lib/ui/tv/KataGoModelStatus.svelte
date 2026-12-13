<script lang="ts">
	// "Aktiv: Stark (b18) · Grafikkarte · auf diesem Gerät gespeichert"
	import { onMount } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { hasGraphicsCard } from '#lib/model/gpu.ts';
	import { netLabel } from './kataGoNetLabel.ts';
	import { kataGoNet } from './kataGoNet.svelte.ts';

	let graphicsCard: boolean | null = $state(null);
	onMount(() => void hasGraphicsCard().then((found) => (graphicsCard = found)));

	let parts = $derived([
		netLabel(kataGoNet.name),
		...(graphicsCard === null
			? []
			: [t(graphicsCard ? 'replay.katago.onGpu' : 'replay.katago.onCpu')]),
		...(kataGoNet.choice === 'small'
			? []
			: [
					t(
						kataGoNet.saving
							? 'replay.model.saving'
							: kataGoNet.notSaved
								? 'replay.model.notKept'
								: 'replay.model.kept'
					)
				])
	]);
</script>

<p class="status" role="status">
	{kataGoNet.loading
		? t('replay.model.opening')
		: t('replay.model.active', { what: parts.join(' · ') })}
</p>

<style>
	.status {
		margin: 0;
	}
</style>
