<script lang="ts">
	// "Meine Partien" (user, 28.12.2026: the most important part of
	// KataGo-Training, always on top): one line for KataGo's evaluation of new
	// games, below it practising - choose a game on the left, solve on the right.
	import { isDesktop } from '#lib/config.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import TrainingMake from './TrainingMake.svelte';
	import TrainingToday from './TrainingToday.svelte';

	const uid = $props.id();
	const desktop = isDesktop();
</script>

<section class="panel panel-katago" aria-labelledby="{uid}-title">
	<h2 id="{uid}-title" class="panel-title">{t('replay.training.gamesTitle')}</h2>
	<div class="step">
		{#if desktop}
			<TrainingMake />
		{:else}
			<p class="muted">{t('replay.training.desktopOnly')}</p>
		{/if}
	</div>
	<div class="step">
		<TrainingToday />
	</div>
</section>

<style>
	.step {
		min-width: 0;
		padding: 12px 16px;
	}

	.step + .step {
		border-top: 1px solid var(--rule);
	}

	/* Long labels wrap on a phone instead of running over the edge. */
	.step :global(.button) {
		max-width: 100%;
		white-space: normal;
	}

	p {
		margin: 0;
	}

	:global([data-design='oldschool']) .step {
		padding: 10px;
	}
</style>
