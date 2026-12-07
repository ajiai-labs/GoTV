<script lang="ts">
	// "Wo gehen die Punkte verloren?" (07.12.2026): the switch under KataGo's
	// comparison with the game's move, and what the map on the board shows.
	import { t } from '#lib/i18n/index.svelte.ts';

	let {
		on,
		state,
		same = false,
		options = [],
		compared = null,
		onCompare,
		onToggle
	}: {
		on: boolean;
		// the game played KataGo's first choice: nothing to compare
		same?: boolean;
		state: {
			status: 'running' | 'ready' | 'failed';
			best: string;
			game: string;
			count: number;
			updating?: boolean;
		} | null;
		// the game's move and the moves you rated, to compare with KataGo's best
		options?: Array<{ x: number; y: number; label: string }>;
		compared?: { x: number; y: number } | null;
		onCompare?: (option: { x: number; y: number }) => unknown;
		onToggle: (on: boolean) => unknown;
	} = $props();
</script>

<div class="swing">
	<label>
		<input
			type="checkbox"
			checked={on}
			onchange={(event) => onToggle(event.currentTarget.checked)}
		/>
		{t('replay.swing.toggle')}
	</label>
	{#if on && options.length > 1}
		<p class="options" role="group" aria-label={t('replay.swing.compareWith')}>
			<span class="muted">{t('replay.swing.compareWith')}</span>
			{#each options as option (option.x + '-' + option.y)}
				{@const pressed = !!compared && compared.x === option.x && compared.y === option.y}
				<button
					type="button"
					class="chip"
					class:pressed
					aria-pressed={pressed}
					onclick={() => onCompare?.(option)}
				>
					{option.label}
				</button>
			{/each}
		</p>
	{/if}
	{#if on && same}
		<p class="muted">{t('replay.swing.same')}</p>
	{:else if on && state}
		{#if state.status === 'running'}
			<p class="muted" role="status">{t('replay.swing.running')}</p>
		{:else if state.status === 'failed'}
			<p class="muted" role="status">{t('replay.swing.failed')}</p>
		{:else if state.count}
			<!-- The coloured fields are the answer; no second number of points
			     beside the comparison above (Codex, 07.12.2026: 4,9 there and 6,3
			     here, from two searches, needed explaining). -->
			<p role="status">
				<span class="key lost" aria-hidden="true"></span>
				<span class="key won" aria-hidden="true"></span>
				{t('replay.swing.result', { game: state.game, best: state.best })}
				{#if state.updating}
					<span class="muted">{t('replay.swing.updating')}</span>
				{/if}
			</p>
		{:else}
			<p class="muted" role="status">
				{t('replay.swing.none', { game: state.game, best: state.best })}
			</p>
		{/if}
	{/if}
</div>

<style>
	.swing {
		margin-top: 8px;
	}

	label {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		cursor: pointer;
	}

	p {
		margin: 4px 0 0;
	}

	.options {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 6px;
	}

	.chip {
		padding: 1px 9px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.9em;
		cursor: pointer;
	}

	.chip.pressed {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	.key {
		display: inline-block;
		width: 0.8em;
		height: 0.8em;
		margin-right: 4px;
		border-radius: 2px;
	}

	.lost {
		background: rgba(214, 48, 49, 0.75);
	}

	.won {
		background: rgba(46, 160, 67, 0.7);
	}
</style>
