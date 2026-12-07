<script lang="ts">
	// "Zum Wiederholen" (Lernmomente, 05.12.2026): positions kept in a review,
	// across games. A click opens the position as a question (07.12.2026,
	// with its own SGF or the game's address). "Heute üben":
	// the due ones, three at a time (repeatSession.svelte.ts).
	import { canRepeat, dueMoments, type KeptMoment } from '#lib/model/learningMoments.ts';
	import { keptMoments } from './keptMoments.svelte.ts';
	import { locale, t } from '#lib/i18n/index.svelte.ts';

	let {
		onPractise
	}: {
		// "Heute üben" (null) or one position as a question
		onPractise: (only: KeptMoment | null) => unknown;
	} = $props();

	const MAX_SHOWN = 8;
	const uid = $props.id();

	let shown = $derived(keptMoments.list.slice(0, MAX_SHOWN));
	let due = $derived(dueMoments(keptMoments.list, Date.now()).length);

	function points(value: number): string {
		return value.toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
	}
</script>

{#if shown.length}
	<section class="kept panel" aria-labelledby="{uid}-title">
		<h2 id="{uid}-title" class="panel-title">{t('replay.moments.listTitle')}</h2>
		<div class="practise">
			{#if due}
				<button type="button" class="button button-primary" onclick={() => onPractise(null)}>
					{t('replay.repeat.start', { count: Math.min(due, 3) })}
				</button>
				<span class="muted">{t('replay.repeat.due', { count: due })}</span>
			{:else}
				<span class="muted">{t('replay.repeat.noneDue')}</span>
			{/if}
		</div>
		<ul>
			{#each shown as moment (moment.game + ':' + moment.move)}
				<li>
					<button
						type="button"
						class="item"
						disabled={!canRepeat(moment)}
						title={canRepeat(moment) ? undefined : t('replay.moments.noAddress')}
						onclick={() => {
							// Always straight to the question (Codex, 07.12.2026: the same
							// button once opened the game, once the exercise).
							if (canRepeat(moment)) onPractise(moment);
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
	.practise {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 12px;
		padding: 10px 16px 4px;
	}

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
