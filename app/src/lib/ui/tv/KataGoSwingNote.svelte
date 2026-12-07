<script lang="ts">
	// "Wo gehen die Punkte verloren?" (07.12.2026): the switch under KataGo's
	// comparison with the game's move, and what the map on the board shows.
	import { t } from '#lib/i18n/index.svelte.ts';
	import { formatPoints } from './kataGoText.ts';

	let {
		on,
		state,
		same = false,
		onToggle
	}: {
		on: boolean;
		// the game played KataGo's first choice: nothing to compare
		same?: boolean;
		state: {
			status: 'running' | 'ready' | 'failed';
			best: string;
			game: string;
			points: number;
			count: number;
		} | null;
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
	{#if on && same}
		<p class="muted">{t('replay.swing.same')}</p>
	{:else if on && state}
		{#if state.status === 'running'}
			<p class="muted" role="status">{t('replay.swing.running')}</p>
		{:else if state.status === 'failed'}
			<p class="muted" role="status">{t('replay.swing.failed')}</p>
		{:else if state.count}
			<p role="status">
				{t('replay.swing.result', {
					game: state.game,
					best: state.best,
					points: formatPoints(Math.max(0, state.points))
				})}
				<span class="legend">
					<span class="key lost" aria-hidden="true"></span>{t('replay.swing.lost')}
					<span class="key won" aria-hidden="true"></span>{t('replay.swing.won')}
				</span>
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

	.legend {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		margin-left: 8px;
		white-space: nowrap;
	}

	.key {
		display: inline-block;
		width: 0.8em;
		height: 0.8em;
		margin-left: 6px;
		border-radius: 2px;
	}

	.lost {
		background: rgba(214, 48, 49, 0.75);
	}

	.won {
		background: rgba(46, 160, 67, 0.7);
	}
</style>
