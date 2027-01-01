<script lang="ts">
	// "Was war der Fehler?" (user, 01.01.2027): one kind per exercise, kept at
	// once; a second click takes it back.
	import { t } from '#lib/i18n/index.svelte.ts';
	import { MISTAKE_KINDS, type MistakeKind } from '#lib/model/learningMoments.ts';
	import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';

	let { exercise }: { exercise: { game: string; move: number } } = $props();
	const uid = $props.id();

	// As stored now, never the copy from when the exercise was opened.
	let moment = $derived(
		keptMoments.list.find((item) => item.game === exercise.game && item.move === exercise.move)
	);

	function choose(kind: MistakeKind) {
		if (!moment) return;
		const { kind: old, ...rest } = moment;
		keptMoments.update(old === kind ? rest : { ...rest, kind });
	}
</script>

{#if moment}
	<div class="kinds" role="group" aria-labelledby="{uid}-label">
		<span id="{uid}-label">{t('replay.training.kindAsk')}</span>
		{#each MISTAKE_KINDS as kind (kind)}
			<button
				type="button"
				class="button"
				aria-pressed={moment.kind === kind}
				onclick={() => choose(kind)}
			>
				{t(`replay.training.kind.${kind}`)}
			</button>
		{/each}
	</div>
{/if}

<style>
	.kinds {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
		margin-top: 10px;
	}

	button {
		padding: 2px 8px;
		font-size: 0.9em;
	}

	button[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}
</style>
