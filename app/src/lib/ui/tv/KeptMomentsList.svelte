<script lang="ts">
	// "Zum Wiederholen" (Lernmomente, 05.12.2026): positions kept in a review,
	// across games. Games with an address open at the position; others are
	// found again in their own KataGo panel.
	import { keptMoments } from './keptMoments.svelte.ts';
	import { locale, t } from '#lib/i18n/index.svelte.ts';

	let {
		onOpen
	}: {
		onOpen: (url: string, move: number) => unknown;
	} = $props();

	const MAX_SHOWN = 8;
	const uid = $props.id();

	let shown = $derived(keptMoments.list.slice(0, MAX_SHOWN));

	function points(value: number): string {
		return value.toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
	}
</script>

{#if shown.length}
	<section class="kept panel" aria-labelledby="{uid}-title">
		<h2 id="{uid}-title" class="panel-title">{t('replay.moments.listTitle')}</h2>
		<ul>
			{#each shown as moment (moment.game + ':' + moment.move)}
				<li>
					<button
						type="button"
						class="item"
						disabled={!moment.url}
						title={moment.url ? undefined : t('replay.moments.noAddress')}
						onclick={() => {
							if (moment.url) onOpen(moment.url, moment.move);
						}}
					>
						<span class="name">{moment.title}</span>
						<span class="muted">
							{t('replay.moments.keptEntry', {
								move: moment.move + 1,
								color: t(moment.color === 'black' ? 'replay.black' : 'replay.white'),
								points: points(moment.pointsLost)
							})}
						</span>
					</button>
					<button
						type="button"
						class="forget"
						aria-label={t('replay.moments.forget', { move: moment.move + 1 })}
						title={t('replay.moments.forget', { move: moment.move + 1 })}
						onclick={() => keptMoments.forget(moment.game, moment.move)}
					>
						×
					</button>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	ul {
		margin: 0;
		padding: 4px 0 6px;
		list-style: none;
	}

	li {
		display: flex;
		align-items: stretch;
	}

	li + li {
		border-top: 1px solid var(--rule);
	}

	.item {
		display: flex;
		flex: 1;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 4px 12px;
		padding: 10px 16px;
		border: none;
		background: none;
		text-align: left;
		cursor: pointer;
	}

	.item:disabled {
		cursor: default;
	}

	.item:hover:not(:disabled),
	.item:focus-visible {
		background: var(--surface-sunk);
	}

	.name {
		font-weight: 600;
	}

	.forget {
		padding: 0 14px;
		border: none;
		background: none;
		color: var(--ink-soft);
		font-size: 1.1em;
		cursor: pointer;
	}

	.forget:hover {
		color: var(--ink);
	}
</style>
