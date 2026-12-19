<script lang="ts">
	// A profile's games into the training (Nutzer 19.12.2026: favourites and
	// team mates on KGS, tick their games, KataGo makes exercises - "Keep it
	// simple"): ticks on the archive, then the ticked games from KGS's archive
	// as study material into the run of imported files (archiveImport.ts).
	// Desktop apps only - the archive sends no CORS for the web version.
	import { resolve } from '$app/paths';
	import { app } from '#lib/app.svelte.ts';
	import { config } from '#lib/config.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import type { ImportFile } from '#lib/model/trainingImport.ts';
	import type { GameSummary } from '#lib/model/types.ts';
	import GameSummaryList from '#lib/ui/game/GameSummaryList.svelte';
	import {
		ARCHIVE_PICK_LIMIT,
		canPick,
		fetchArchiveGames,
		type ArchiveFetch
	} from '#lib/ui/training/archiveImport.ts';
	import { importLibrary } from '#lib/ui/training/importLibrary.svelte.ts';
	import { ownAccount } from '#lib/ui/training/ownGames.svelte.ts';
	import { trainingRun } from '#lib/ui/training/trainingRun.svelte.ts';

	let {
		games,
		player,
		onSelect
	}: {
		games: Array<GameSummary>;
		player?: string;
		onSelect: (game: GameSummary) => unknown;
	} = $props();

	// a record is a few KB; the local server gives up after 20 s
	const FETCH_TIMEOUT_MS = 30000;

	let picking = $state(false);
	let picked = $state.raw<Array<string>>([]);
	let fetching = $state<{ done: number; total: number } | null>(null);
	let result = $state.raw<(ArchiveFetch & { started: number }) | null>(null);
	let stopAsked = false;
	let ownGame = $derived(hasOwnRunningGame(app.state));
	let blocked = $derived(ownGame || trainingRun.running);

	function toggle(game: GameSummary) {
		picked = picked.includes(game.timestamp)
			? picked.filter((stamp) => stamp !== game.timestamp)
			: [...picked, game.timestamp].slice(0, ARCHIVE_PICK_LIMIT);
	}

	function cancel() {
		picking = false;
		picked = [];
	}

	async function fetchText(url: string): Promise<string | null> {
		try {
			const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
			return response.ok ? await response.text() : null;
		} catch {
			return null;
		}
	}

	async function train() {
		const chosen = games.filter((game) => picked.includes(game.timestamp));
		stopAsked = false;
		result = null;
		fetching = { done: 0, total: chosen.length };
		try {
			await run(chosen);
		} finally {
			// whatever happened, the list never stays at "Hole Partie …"
			fetching = null;
			picking = false;
			picked = [];
		}
	}

	async function run(chosen: Array<GameSummary>) {
		await importLibrary.ready();
		// as TrainingImport: what was evaluated before is not done again
		const evaluated = new Set(
			trainingRun.games.flatMap((game) => [
				game.url,
				game.imported?.fingerprint ?? importLibrary.find(game.url)?.game.fingerprint ?? game.url
			])
		);
		const account = ownAccount();
		const fetched = await fetchArchiveGames(chosen, {
			fetchText,
			pause: (ms) => new Promise((done) => setTimeout(done, ms)),
			evaluated,
			onProgress: (done, total) => (fetching = { done, total }),
			shouldStop: () => stopAsked || hasOwnRunningGame(app.state)
		});
		const kept: Array<ImportFile> = [];
		for (const file of fetched.files) {
			const stored = await importLibrary.add(file.name, file.text, file.fingerprint, file.choice);
			kept.push(stored ? { ...file, stored, name: stored } : file);
		}
		result = { ...fetched, started: kept.length };
		if (kept.length)
			void trainingRun.start(
				kept.map((file) => ({ file })),
				account ?? 'local',
				() => hasOwnRunningGame(app.state)
			);
	}

	let skippedCount = $derived(result ? result.skipped.length + result.known.length : 0);
</script>

{#if !config.guestOnly}
	<div class="pick">
		{#if fetching}
			<p role="status">
				{t('chat.profile.pickFetching', fetching)}
				<button type="button" class="button" onclick={() => (stopAsked = true)}>
					{t('chat.profile.pickStop')}
				</button>
			</p>
		{:else if picking}
			<p class="muted">{t('chat.profile.pickHint', { max: ARCHIVE_PICK_LIMIT })}</p>
			<p class="actions">
				<strong>{t('chat.profile.picked', { count: picked.length })}</strong>
				<button
					type="button"
					class="button button-primary"
					disabled={!picked.length || blocked}
					onclick={train}
				>
					{t('chat.profile.pickTrain')}
				</button>
				<button type="button" class="button" onclick={cancel}>
					{t('chat.profile.pickCancel')}
				</button>
			</p>
			{#if ownGame}
				<p class="muted">{t('chat.profile.pickOwnGame')}</p>
			{:else if trainingRun.running}
				<p class="muted">{t('chat.profile.pickBusy')}</p>
			{/if}
		{:else}
			<button
				type="button"
				class="button"
				onclick={() => {
					picking = true;
					result = null;
				}}
			>
				{t('chat.profile.pick')}
			</button>
		{/if}
		{#if result}
			<p role="status" class="result">
				{result.started
					? t('chat.profile.pickStarted', { count: result.started })
					: t('chat.profile.pickNone')}
				{#if skippedCount}· {t('chat.profile.pickSkipped', { count: skippedCount })}{/if}
				{#if result.failed.length}· {t('chat.profile.pickFailed', {
						count: result.failed.length
					})}{/if}
				{#if result.started}
					<a href={resolve('/training')} onclick={() => app.actions.onCloseUserDetail()}>
						{t('chat.profile.pickToTraining')}
					</a>
				{/if}
			</p>
		{/if}
	</div>
{/if}

<GameSummaryList
	{games}
	{player}
	{onSelect}
	pick={picking && !fetching
		? {
				// not your own games: those have "Meine Partien auf KGS"
				canPick: (game: GameSummary) => canPick(game, ownAccount()),
				picked,
				onToggle: toggle,
				full: picked.length >= ARCHIVE_PICK_LIMIT
			}
		: undefined}
/>

<style>
	.pick {
		margin: 0 0 10px;
	}

	.pick p {
		margin: 0 0 8px;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
	}

	.result a {
		margin-left: 6px;
	}
</style>
