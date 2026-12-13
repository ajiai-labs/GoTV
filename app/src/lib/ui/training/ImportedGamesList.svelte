<script lang="ts">
	// "Importierte Partien (N)" (user, 13.12.2026): the copies GoTV keeps (the
	// import folder on the desktop, this browser on the web), each with where
	// it came from and whose moves are trained. Opened again, saved as a file
	// again; "Aus dem Training entfernen" and "SGF-Kopie löschen" are two
	// things - the training can go and the game stay, or the other way round.
	import { onMount } from 'svelte';
	import { app } from '#lib/app.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { removeFromTraining } from '#lib/model/importedGames.ts';
	import { loadTrainedGames } from '#lib/model/trainingGames.ts';
	import type { TrainedGame } from '#lib/model/trainingGames.ts';
	import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
	import { importLibrary } from './importLibrary.svelte.ts';
	import type { LibraryEntry } from './importLibrary.svelte.ts';
	import { ownAccount } from './ownGames.svelte.ts';
	import { trainingRun } from './trainingRun.svelte.ts';

	let { onPreview }: { onPreview: (entries: Array<LibraryEntry>) => unknown } = $props();

	onMount(() => void importLibrary.ready());

	// Only the account signed in (on a shared computer the other player's
	// evaluation of the same file is theirs, Codex review).
	// Not signed in: all of them (each row removes exactly its own evaluation).
	let me = $derived(ownAccount()?.toLowerCase() ?? null);
	let mine = $derived(
		trainingRun.games.filter(
			(game) => game.imported && (me === null || game.me === me || game.me === 'local')
		)
	);
	const evaluationOf = (entry: LibraryEntry) =>
		mine.find(
			(game) =>
				game.imported &&
				(game.url === entry.game.key ||
					game.url === entry.game.fingerprint ||
					game.imported.fingerprint === entry.game.fingerprint)
		) ?? null;

	type Row = { key: string; entry: LibraryEntry | null; game: TrainedGame | null };
	let rows = $derived.by((): Array<Row> => {
		const withCopy = importLibrary.entries.map((entry) => ({
			key: 'file:' + entry.file.name,
			entry,
			game: evaluationOf(entry)
		}));
		const kept = new Set(withCopy.map((row) => row.game?.url));
		// Evaluated before GoTV kept copies (or the copy was deleted).
		const without = mine
			.filter((game) => !kept.has(game.url))
			.map((game) => ({ key: 'game:' + game.url, entry: null, game }));
		return [...withCopy, ...without];
	});
	let fresh = $derived(
		rows.filter((row) => row.entry && !row.game).map((row) => row.entry as LibraryEntry)
	);
	let asking = $state<{ key: string; what: 'training' | 'copy' } | null>(null);
	let busy = $state(false);
	// the row whose copy could not be deleted
	let failed = $state<string | null>(null);

	const colorName = (color: string) =>
		t(color === 'white' ? 'replay.train.white' : 'replay.train.black');
	function label(row: Row): string {
		if (!row.game) return t('replay.import.list.notYet');
		return t(row.game.material ? 'replay.import.list.material' : 'replay.import.list.own', {
			color: colorName(row.game.color)
		});
	}
	// Only the exercises made from the game go; ones kept by hand stay.
	const exercises = (game: TrainedGame) =>
		keptMoments.list.filter((moment) => moment.game === game.url && moment.made).length;
	const players = (row: Row) =>
		row.entry
			? `${row.entry.game.black} – ${row.entry.game.white}`
			: `${row.game?.imported?.black ?? '?'} – ${row.game?.imported?.white ?? '?'}`;
	const date = (row: Row) => row.entry?.game.date || row.game?.timestamp || '';

	function download(entry: LibraryEntry) {
		const link = document.createElement('a');
		const url = URL.createObjectURL(new Blob([entry.text], { type: 'application/x-go-sgf' }));
		link.href = url;
		link.download = entry.file.name;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}

	async function confirmed(row: Row) {
		if (!asking) return;
		busy = true;
		if (asking.what === 'training' && row.game) {
			removeFromTraining(row.game.url, row.game.me);
			trainingRun.games = loadTrainedGames();
			keptMoments.reload();
		} else if (asking.what === 'copy' && row.entry) {
			failed = (await importLibrary.delete(row.entry.file)) ? null : row.key;
		}
		asking = null;
		busy = false;
	}
</script>

{#if rows.length}
	<details class="imported" id="importierte-partien" open>
		<summary>{t('replay.import.list.title', { count: rows.length })}</summary>
		{#if fresh.length}
			<p class="row">
				<button type="button" class="button" onclick={() => onPreview(fresh)}>
					{t('replay.import.list.evaluateNew', { count: fresh.length })}
				</button>
			</p>
		{/if}
		<ul>
			{#each rows as row (row.key)}
				<li>
					<div class="head">
						<strong>{players(row)}</strong>
						<span class="muted small">{date(row)}</span>
					</div>
					<div class="muted small">
						{label(row)}{row.entry
							? ' · ' + row.entry.file.name
							: ' · ' + t('replay.import.list.noCopyShort')}{row.game
							? ' · ' + t('replay.import.list.exercises', { count: exercises(row.game) })
							: ''}
					</div>
					{#if failed === row.key}
						<p class="small" role="alert">{t('replay.import.list.deleteFailed')}</p>
					{/if}
					{#if asking?.key === row.key}
						<p class="ask small" role="alert">
							{#if asking.what === 'training' && row.game}
								{t('replay.import.list.removeWhat', { count: exercises(row.game) })}
							{:else}
								{t('replay.import.list.deleteWhat')}
							{/if}
						</p>
						<div class="actions">
							<button
								type="button"
								class="button"
								disabled={busy}
								onclick={() => void confirmed(row)}
							>
								{t(
									asking.what === 'training'
										? 'replay.import.list.removeYes'
										: 'replay.import.list.deleteYes'
								)}
							</button>
							<button type="button" class="link" onclick={() => (asking = null)}>
								{t('replay.import.cancel')}
							</button>
						</div>
					{:else}
						<div class="actions">
							{#if row.entry}
								{@const entry = row.entry}
								<button
									type="button"
									class="button"
									onclick={() =>
										app.openSgfText(entry.text, null, {
											// without a final result and never confirmed by evaluating it
											blocked: !entry.game.finished && !row.game
										})}
								>
									{t('replay.import.list.open')}
								</button>
								<button type="button" class="button" onclick={() => download(entry)}>
									{t('replay.import.list.save')}
								</button>
							{:else}
								<span class="muted small">{t('replay.import.list.noCopy')}</span>
							{/if}
							{#if row.game}
								<button
									type="button"
									class="link"
									onclick={() => (asking = { key: row.key, what: 'training' })}
								>
									{t('replay.import.list.remove')}
								</button>
							{/if}
							{#if row.entry}
								<button
									type="button"
									class="link"
									onclick={() => (asking = { key: row.key, what: 'copy' })}
								>
									{t('replay.import.list.delete')}
								</button>
							{/if}
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	</details>
{/if}

<style>
	summary {
		cursor: pointer;
		font-weight: 600;
	}

	.row {
		margin: 8px 0 0;
	}

	ul {
		display: flex;
		flex-direction: column;
		gap: 8px;
		max-height: 420px;
		margin: 8px 0 0;
		padding: 0;
		overflow-y: auto;
		list-style: none;
	}

	li {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 8px 0;
		border-top: 1px solid var(--rule);
	}

	.head,
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.head {
		justify-content: space-between;
	}

	.ask {
		margin: 0;
	}
</style>
