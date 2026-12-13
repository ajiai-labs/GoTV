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
	import { trainingRun } from '#lib/ui/training/trainingRun.svelte.ts';
	import KataGoModel from './KataGoModel.svelte';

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
	</span>
	<div class="model">
		<h3>{t('replay.model.title')}</h3>
		<KataGoModel disabled={trainingRun.running} />
	</div>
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
		flex-basis: 100%;
	}

	.model h3 {
		margin: 4px 0 6px;
		font-size: 1em;
	}
</style>
