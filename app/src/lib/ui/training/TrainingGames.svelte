<script lang="ts">
	// "Meine Partien" (user, 28.12.2026: the most important part of
	// KataGo-Training, always on top): 1. KataGo evaluates your games, 2. you
	// practise with them - opening, middle game, endgame, counting.
	import { isDesktop } from '#lib/config.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { KeptMoment } from '#lib/model/learningMoments.ts';
	import TrainingMake from './TrainingMake.svelte';
	import TrainingToday from './TrainingToday.svelte';

	let { onPractise }: { onPractise: (round: Array<KeptMoment>) => unknown } = $props();
	const uid = $props.id();
	const desktop = isDesktop();
</script>

<section class="panel panel-katago" aria-labelledby="{uid}-title">
	<h2 id="{uid}-title" class="panel-title">{t('replay.training.gamesTitle')}</h2>
	<div class="steps">
		<div class="step">
			{#if desktop}
				<TrainingMake />
			{:else}
				<h3>{t('replay.training.stepMake')}</h3>
				<p class="muted">{t('replay.training.desktopOnly')}</p>
			{/if}
		</div>
		<div class="step">
			<TrainingToday {onPractise} />
		</div>
	</div>
</section>

<style>
	.steps {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
		/* the line between two steps, beside or below each other */
		gap: 1px;
		background: var(--rule);
	}

	.step {
		min-width: 0;
		padding: 14px 16px 16px;
		background: var(--surface);
	}

	/* Long labels wrap on a phone instead of running over the edge. */
	.step :global(.button) {
		max-width: 100%;
		white-space: normal;
	}

	h3 {
		margin: 0 0 10px;
		font-size: 1.05em;
	}

	p {
		margin: 0;
	}

	:global([data-design='oldschool']) .step {
		padding: 10px;
	}
</style>
