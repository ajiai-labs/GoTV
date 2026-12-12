<script lang="ts">
	// KataGo's settings, folded under its answer (Codex, 06.12.2026): visits,
	// "Weiterrechnen", what the board shows, the net.
	import { DEFAULT_VISITS } from '#lib/model/KataGoEngine.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import {
		kataGoBoardValues,
		kataGoContinue,
		kataGoOwnershipMap
	} from './kataGoBoardValues.svelte.ts';
	import { kataGoNet, useSmallKataGoNet } from './kataGoNet.svelte.ts';
	import NetFileButton from './NetFileButton.svelte';

	let {
		visits,
		onVisits,
		open,
		onToggle
	}: {
		visits: number;
		onVisits: (visits: number) => unknown;
		open: boolean;
		onToggle: (open: boolean) => unknown;
	} = $props();

	const VISIT_OPTIONS = [50, 100, 400, 1000];

	function onChangeVisits(event: Event) {
		onVisits(Number((event.currentTarget as HTMLSelectElement).value) || DEFAULT_VISITS);
	}
</script>

<details class="options-fold" {open} ontoggle={(event) => onToggle(event.currentTarget.open)}>
	<summary>{t('replay.katago.settings')}</summary>
	<span class="options">
		<label>
			{t('replay.katago.visits')}
			<select value={visits} onchange={onChangeVisits} disabled={kataGoContinue.on}>
				{#each VISIT_OPTIONS as option (option)}
					<option value={option}>{option}</option>
				{/each}
			</select>
			<span class="muted explain">({t('replay.katago.visitsExplain')})</span>
		</label>
		<label title={t('replay.katago.continueHint')}>
			<input
				type="checkbox"
				checked={kataGoContinue.on}
				onchange={(event) => kataGoContinue.set(event.currentTarget.checked)}
			/>
			{t('replay.katago.continue')}
		</label>
		<label title={t('replay.katago.boardValuesHint')}>
			<input
				type="checkbox"
				checked={kataGoBoardValues.on}
				onchange={(event) => kataGoBoardValues.set(event.currentTarget.checked)}
			/>
			{t('replay.katago.boardValues')}
		</label>
		<label title={t('replay.katago.ownershipHint')}>
			<input
				type="checkbox"
				checked={kataGoOwnershipMap.on}
				onchange={(event) => kataGoOwnershipMap.set(event.currentTarget.checked)}
			/>
			{t('replay.katago.ownership')}
		</label>
		<span class="model">
			{t('replay.katago.network', {
				name: kataGoNet.name || t('replay.katago.smallNetwork')
			})}
			{#if kataGoNet.saved}
				<span class="muted">{t('replay.katago.networkKept')}</span>
			{:else if kataGoNet.notSaved}
				<span class="muted">{t('replay.katago.networkNotKept')}</span>
			{/if}
			<NetFileButton label={t('replay.katago.loadNetwork')} />
			{#if kataGoNet.name}
				<button type="button" class="small-button" onclick={() => void useSmallKataGoNet()}>
					{t('replay.katago.useSmallNetwork')}
				</button>
			{/if}
		</span>
	</span>
</details>

<style>
	.explain {
		font-size: 0.9em;
	}

	.options-fold {
		flex-basis: 100%;
	}

	.options-fold > summary {
		padding: 4px 0;
		cursor: pointer;
	}

	.options-fold[open] {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 12px;
	}

	.options-fold[open] > summary {
		flex-basis: 100%;
	}

	.options {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 14px;
	}

	.model {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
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
