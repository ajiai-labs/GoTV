<script lang="ts">
	// "Heute üben", after the answer: "Sitzt" or "Später wiederholen" - the one
	// way on to the next exercise. Always at the same place above the tabs, also
	// while KataGo's analysis is open (user, 15.12.2026: answer, look, judge, on).
	import type { Attempt } from '#lib/model/learningMoments.ts';
	import { answerHit } from '#lib/model/training.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { RepeatTask } from './repeatSession.svelte.ts';
	import type { Training } from './training.svelte.ts';

	let { training, repeat }: { training: Training; repeat: RepeatTask } = $props();

	let answer = $derived(training.answer);
	let hit = $derived(answer ? answerHit(answer, 'kataGo') : null);
	let how = $derived(
		t(repeat.number < repeat.total ? 'replay.repeat.how' : 'replay.repeat.howLast')
	);

	// What this answer was, for the exercise's history (13.12.2026).
	function attempt(): Attempt {
		const found = !!training.foundByTrying;
		return {
			at: Date.now(),
			hit: !!hit,
			// Gone on while KataGo still rated it (or could not): neither.
			rated: hit !== null && (answer?.ratingStatus === 'done' || !answer?.guess),
			hints: training.hints,
			found,
			revealed: training.revealed && !hit && !found,
			tries: training.tried
		};
	}
</script>

{#if answer}
	<div class="verdict" role="group" aria-label={how}>
		<strong>{how}</strong>
		<!-- Highlighted: what the answer suggests; the choice is yours. -->
		<button
			type="button"
			class="button"
			class:primary={hit}
			disabled={answer.ratingStatus === 'pending'}
			onclick={() => repeat.onResult('known', attempt())}
		>
			{t('replay.repeat.known')}
		</button>
		<button
			type="button"
			class="button"
			class:primary={!hit}
			disabled={answer.ratingStatus === 'pending'}
			onclick={() => repeat.onResult('again', attempt())}
		>
			{t('replay.repeat.again')}
		</button>
		{#if repeat.onOpenGame}
			<button type="button" class="link" onclick={() => repeat.onOpenGame?.()}>
				{t('replay.training.toGame')}
			</button>
		{/if}
	</div>
{/if}

<style>
	.verdict {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin: 8px 0;
	}

	.button.primary {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	.link {
		margin-left: auto;
		padding: 0;
		border: none;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
	}
</style>
