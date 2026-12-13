<script lang="ts">
	// "In importierte Partien übernehmen" (user, 13.12.2026): an SGF file
	// opened on Nachspielen (from Downloads, say) is shown first; taken over,
	// GoTV keeps a copy (the import folder on the desktop) with what it is -
	// your game with your colour, or study material. Evaluating is separate,
	// under KataGo-Training. A game that is there already says so.
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n/index.svelte.ts';
	import {
		CHOICES,
		choiceOf,
		choiceValue,
		loadMyNames,
		readImport
	} from '#lib/model/trainingImport.ts';
	import type { ChoiceValue } from '#lib/model/trainingImport.ts';
	import { importLibrary } from './importLibrary.svelte.ts';
	import { ownAccount } from './ownGames.svelte.ts';

	let { text, name = '' }: { text: string; name?: string } = $props();

	const uid = $props.id();
	let game = $derived(
		readImport(name || 'Partie.sgf', text, new Set(), new Set(), [
			...loadMyNames(),
			...(ownAccount() ? [ownAccount() as string] : [])
		])
	);
	let existing = $derived(importLibrary.loaded ? importLibrary.find(game.fingerprint) : null);
	let open = $state(false);
	let choice = $state<ChoiceValue | null>(null);
	let busy = $state(false);
	let stored = $state<string | null>(null);
	let failed = $state(false);

	onMount(() => void importLibrary.ready());

	const label = (value: ChoiceValue) =>
		t(`replay.import.choice.${value}`, { black: game.black, white: game.white });

	async function takeOver() {
		busy = true;
		const fileName = name || `${game.black} - ${game.white}.sgf`;
		const picked = choiceOf(choice ?? choiceValue(game.choice));
		stored = await importLibrary.add(fileName, text, game.fingerprint, picked);
		failed = !stored;
		busy = false;
		if (stored) open = false;
	}
</script>

{#if game.status !== 'broken' && importLibrary.loaded}
	<div class="adopt" role="group" aria-labelledby="{uid}-title">
		{#if stored}
			<p class="small" role="status">
				{t('replay.import.adopt.done', { name: stored })}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() plus the list's anchor -->
				<a href={resolve('/training') + '#importierte-partien'}>
					{t('replay.import.adopt.toList')}
				</a>
			</p>
		{:else if existing}
			<p class="muted small" id="{uid}-title">
				{t('replay.import.adopt.already', { name: existing.file.name })}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() plus the list's anchor -->
				<a href={resolve('/training') + '#importierte-partien'}>
					{t('replay.import.adopt.toList')}
				</a>
			</p>
		{:else if !open}
			<button type="button" class="button" id="{uid}-title" onclick={() => (open = true)}>
				{t('replay.import.adopt.button')}
			</button>
		{:else}
			<p class="small" id="{uid}-title"><strong>{t('replay.import.adopt.button')}</strong></p>
			<p class="muted small">{name || `${game.black} – ${game.white}`}</p>
			<fieldset class="choices">
				<legend class="muted small">{t('replay.import.adopt.what')}</legend>
				{#each CHOICES as value (value)}
					<label class="small">
						<input
							type="radio"
							name="{uid}-choice"
							checked={(choice ?? choiceValue(game.choice)) === value}
							onchange={() => (choice = value)}
						/>
						{label(value)}
					</label>
				{/each}
			</fieldset>
			<div class="actions">
				<button
					type="button"
					class="button button-primary"
					disabled={busy}
					onclick={() => void takeOver()}
				>
					{t('replay.import.adopt.confirm')}
				</button>
				<button type="button" class="link" onclick={() => (open = false)}>
					{t('replay.import.cancel')}
				</button>
			</div>
			{#if failed}<p class="small" role="alert">{t('replay.import.adopt.failed')}</p>{/if}
		{/if}
	</div>
{/if}

<style>
	.adopt {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin-top: 8px;
	}

	.adopt p {
		margin: 0;
	}

	.choices {
		display: flex;
		flex-direction: column;
		gap: 2px;
		margin: 0;
		padding: 0;
		border: none;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}
</style>
