<script lang="ts">
	// One switch at the board between the analysis and the training "Züge
	// finden" (Codex, 06.12.2026); in a round the analysis opens after the answer.
	import { t } from '#lib/i18n/index.svelte.ts';

	type Mode = 'analysis' | 'training';

	let {
		mode,
		locked,
		onMode
	}: {
		mode: Mode;
		// A question is open: the analysis would give the answer away.
		locked: boolean;
		onMode: (mode: Mode) => unknown;
	} = $props();
</script>

<div class="mode-tabs" role="tablist" aria-label={t('replay.mode.label')}>
	<button
		type="button"
		role="tab"
		aria-selected={mode === 'analysis'}
		disabled={locked}
		title={locked ? t('replay.mode.locked') : undefined}
		onclick={() => onMode('analysis')}
	>
		{t('replay.mode.analysis')}
	</button>
	<button
		type="button"
		role="tab"
		aria-selected={mode === 'training'}
		onclick={() => onMode('training')}
	>
		{t('replay.mode.training')}
	</button>
</div>

<style>
	.mode-tabs {
		display: flex;
		gap: 0;
		border-bottom: 2px solid var(--rule);
	}

	.mode-tabs button {
		padding: 8px 16px;
		border: none;
		border-bottom: 3px solid transparent;
		margin-bottom: -2px;
		background: none;
		color: var(--muted);
		font: inherit;
		font-weight: 650;
		cursor: pointer;
	}

	.mode-tabs button[aria-selected='true'] {
		border-bottom-color: var(--accent);
		color: var(--ink);
	}

	.mode-tabs button:disabled {
		cursor: default;
		opacity: 0.6;
	}

	:global([data-design='oldschool']) .mode-tabs button[aria-selected='true'] {
		background: var(--bevel-face, #ece9e2);
	}
</style>
