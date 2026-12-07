<script lang="ts">
	// What a click on the board does (05.12.2026): play a move (variation),
	// rate that move, or pick a region to search in.
	import { t } from '#lib/i18n/index.svelte.ts';

	type KataGoTool = 'play' | 'rate' | 'region';

	let {
		tool,
		onTool,
		regionText,
		onClearRegion
	}: {
		tool: KataGoTool;
		onTool: (tool: KataGoTool) => unknown;
		// The picked region ("Bereich A1–C3"), null: the whole board.
		regionText: string | null;
		onClearRegion?: () => unknown;
	} = $props();
</script>

<span class="tools" role="group" aria-label={t('replay.katago.tool')}>
	<span class="muted">{t('replay.katago.tool')}</span>
	{#each [['play', 'replay.katago.toolPlay'], ['rate', 'replay.katago.toolRate'], ['region', 'replay.katago.toolRegion']] as const as [id, label] (id)}
		<button
			type="button"
			class="small-button"
			class:active={tool === id}
			aria-pressed={tool === id}
			onclick={() => onTool(id)}
		>
			{t(label)}
		</button>
	{/each}
	{#if regionText}
		<span class="region">{regionText}</span>
		<button type="button" class="small-button region-clear" onclick={() => onClearRegion?.()}>
			{t('replay.katago.regionClear')}
		</button>
	{/if}
</span>
{#if tool !== 'play'}
	<span class="muted hint tool-hint">
		{tool === 'rate' ? t('replay.katago.toolRateHint') : t('replay.katago.toolRegionHint')}
	</span>
{/if}

<style>
	.tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
		flex-basis: 100%;
	}

	.tools .active {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	/* A region is on: orange, so nobody misses the way back to the whole
	   board (user 07.12.2026, "für einen, der die App noch nicht kennt"). */
	.tools .region {
		color: var(--region-ink, #9a3412);
		font-weight: 650;
	}

	.small-button.region-clear,
	:global([data-design='oldschool']) .small-button.region-clear {
		border: 1.5px solid var(--region-line, #ea580c);
		border-color: var(--region-line, #ea580c);
		background: var(--region-bg, #ffedd5);
		color: var(--region-ink, #9a3412);
		font-weight: 650;
	}

	.small-button.region-clear:hover,
	.small-button.region-clear:focus-visible {
		background: var(--region-line, #ea580c);
		color: #ffffff;
	}

	.tool-hint {
		flex-basis: 100%;
	}

	.hint {
		font-size: 0.9em;
	}

	.small-button {
		display: inline-flex;
		align-items: center;
		padding: 4px 12px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.9em;
		cursor: pointer;
		white-space: nowrap;
	}

	:global([data-design='oldschool']) .small-button {
		padding: 2px 8px;
	}
</style>
