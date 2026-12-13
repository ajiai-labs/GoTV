<script lang="ts">
	// The KataGo model on the training page: one line, the choice unfolds.
	// Open by itself where the strong net pays off and is not in use - every
	// game is evaluated once, so better before.
	import { onMount } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { hasGraphicsCard } from '#lib/model/gpu.ts';
	import KataGoModel from '#lib/ui/tv/KataGoModel.svelte';
	import KataGoModelStatus from '#lib/ui/tv/KataGoModelStatus.svelte';
	import { kataGoNet, restoreKataGoNet } from '#lib/ui/tv/kataGoNet.svelte.ts';
	import { strongNet } from '#lib/ui/tv/strongNet.svelte.ts';
	import { trainingRun } from './trainingRun.svelte.ts';

	const uid = $props.id();
	let graphicsCard: boolean | null = $state(null);
	let restored = $state(false);
	onMount(() => {
		void restoreKataGoNet().then(() => (restored = true));
		void hasGraphicsCard().then((found) => (graphicsCard = found));
	});

	// the strong net is worth it here and not on this device yet
	let advised = $derived(
		restored && graphicsCard === true && kataGoNet.choice === 'small' && !kataGoNet.strong
	);
	let chosen: boolean | null = $state(null);
	let open = $derived(chosen ?? (advised || strongNet.running));
</script>

<section class="model panel" aria-labelledby="{uid}-title">
	<h2 id="{uid}-title" class="panel-title">{t('replay.model.title')}</h2>
	<div class="body">
		{#if advised}
			<p class="muted">{t('replay.training.netHint')}</p>
		{:else if graphicsCard === false}
			<p class="muted">{t('replay.training.cpuHint')}</p>
		{/if}
		{#if open}
			<KataGoModel disabled={trainingRun.running} />
		{:else}
			<KataGoModelStatus />
		{/if}
		<button type="button" class="link" aria-expanded={open} onclick={() => (chosen = !open)}>
			{t(open ? 'replay.model.fold' : 'replay.model.change')}
		</button>
	</div>
</section>

<style>
	.body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 10px;
		padding: 10px 16px 14px;
	}

	p {
		margin: 0;
	}

	.link {
		padding: 0;
		border: 0;
		background: none;
		color: var(--accent);
		font: inherit;
		text-decoration: underline;
		cursor: pointer;
	}

	:global([data-design='oldschool']) .body {
		padding: 8px 10px 10px;
	}
</style>
