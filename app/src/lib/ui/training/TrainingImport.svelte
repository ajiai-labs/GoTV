<script lang="ts">
	// "Importierte Partien" (user, 13.12.2026): SGF files - own games from OGS,
	// Fox, the club, or another player's KGS game - for KataGo-Training, kept
	// apart from the own KGS games. First a preview (what can be evaluated, and
	// per game: yours with your colour, or study material), then the same run
	// as for the KGS games.
	import { app } from '#lib/app.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import { isDesktop } from '#lib/config.ts';
	import { openImportFolder } from '#lib/model/importedGames.ts';
	import { estimateMinutes } from '#lib/model/trainingGames.ts';
	import {
		CHOICES,
		IMPORT_READ_LIMIT,
		IMPORT_RUN_LIMIT,
		largeImport,
		choiceOf,
		saveImportChoice,
		choiceValue,
		importCounts,
		loadMyNames,
		MAX_FILE_BYTES,
		readImport,
		rememberMyName,
		type ChoiceValue,
		type ImportFile
	} from '#lib/model/trainingImport.ts';
	import { kataGoNet } from '#lib/ui/tv/kataGoNet.svelte.ts';
	import { ownAccount } from './ownGames.svelte.ts';
	import ImportedGamesList from './ImportedGamesList.svelte';
	import { importLibrary } from './importLibrary.svelte.ts';
	import type { LibraryEntry } from './importLibrary.svelte.ts';
	import TrainingRunResult from './TrainingRunResult.svelte';
	import { trainingRun } from './trainingRun.svelte.ts';

	const uid = $props.id();
	// A folder can be picked where the browser offers it (Chromium, WebView2).
	const folders =
		typeof document !== 'undefined' && 'webkitdirectory' in document.createElement('input');

	let files = $state.raw<Array<ImportFile>>([]);
	let reading = $state(false);
	// files beyond IMPORT_READ_LIMIT, not read
	let unread = $state(0);
	let dragging = $state(false);
	let counts = $derived(importCounts(files));
	let ready = $derived(files.filter((file) => file.status === 'ready'));
	// One run evaluates at most IMPORT_RUN_LIMIT; the rest next time.
	let batch = $derived(ready.slice(0, IMPORT_RUN_LIMIT));
	let skipped = $derived(files.filter((file) => file.status !== 'ready'));
	let ownGame = $derived(hasOwnRunningGame(app.state));
	let minutes = $derived(
		batch.length ? (void trainingRun.games, estimateMinutes(kataGoNet, batch.length)) : null
	);

	// Files and texts alike: chosen files, or copies already in the
	// library ("Noch nicht ausgewertete auswerten").
	type Source = { name: string; size: number; text: () => Promise<string>; stored?: string };

	async function read(list: Array<Source>) {
		reading = true;
		// Older evaluations have no fingerprint: their copy's counts (Codex review).
		await importLibrary.ready();
		const evaluated = new Set(
			trainingRun.games.flatMap((game) => [
				game.url,
				game.imported?.fingerprint ?? importLibrary.find(game.url)?.game.fingerprint ?? game.url
			])
		);
		const seen = new Set<string>();
		const names = [...loadMyNames(), ...(ownAccount() ? [ownAccount() as string] : [])];
		const next: Array<ImportFile> = [];
		const games = list.filter((file) => /\.sgf$/i.test(file.name));
		unread = Math.max(0, games.length - IMPORT_READ_LIMIT);
		for (const file of games.slice(0, IMPORT_READ_LIMIT)) {
			if (file.size > MAX_FILE_BYTES) {
				next.push(largeImport(file.name));
				continue;
			}
			try {
				const text = await file.text();
				const read = readImport(file.name, text, evaluated, seen, names);
				const stored = file.stored ?? importLibrary.find(read.fingerprint)?.file.name;
				// Evaluated before GoTV kept copies: chosen again, the copy is
				// added, the evaluation stays.
				if (read.status === 'done' && !stored) {
					await importLibrary.add(file.name, text, read.fingerprint, read.choice);
				}
				next.push(stored ? { ...read, stored } : read);
			} catch {
				// a file that cannot be read is left out
			}
		}
		files = next;
		reading = false;
	}

	// The ones not evaluated yet from the list below, into the preview.
	function preview(entries: Array<LibraryEntry>) {
		void read(
			entries.map((entry) => ({
				name: entry.file.name,
				size: entry.file.size,
				text: () => Promise.resolve(entry.text),
				stored: entry.file.name
			}))
		);
	}

	const fromFile = (file: File): Source => ({
		name: file.name,
		size: file.size,
		text: () => file.text()
	});

	function pick(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		// Copied first: clearing the input empties its list while it is read.
		const chosen = [...(input.files ?? [])];
		input.value = '';
		void read(chosen.map(fromFile));
	}

	function drop(event: DragEvent) {
		event.preventDefault();
		dragging = false;
		void read([...(event.dataTransfer?.files ?? [])].map(fromFile));
	}

	function choose(file: ImportFile, value: ChoiceValue) {
		files = files.map((item) => (item === file ? { ...item, choice: choiceOf(value) } : item));
	}

	// "Die Partie ist beendet – trotzdem auswerten" for a file without a result.
	function confirm(file: ImportFile) {
		files = files.map((item) =>
			item === file ? { ...item, confirmed: true, status: 'ready' } : item
		);
	}

	// A copy of each in the library (the import folder on the desktop), with
	// what it is; the name it got there.
	async function keep(list: Array<ImportFile>): Promise<Array<ImportFile>> {
		const kept: Array<ImportFile> = [];
		for (const file of list) {
			// "Das ist meine Partie": that name is yours next time too.
			if (file.choice.mine) rememberMyName(file.choice.side === 'white' ? file.white : file.black);
			if (file.stored) {
				saveImportChoice(file.fingerprint, file.choice);
				kept.push(file);
				continue;
			}
			const stored = await importLibrary.add(file.name, file.text, file.fingerprint, file.choice);
			kept.push(stored ? { ...file, stored, name: stored } : file);
		}
		return kept;
	}

	// Files whose copy could not be stored (full disk or storage): said, and
	// with "Nur übernehmen" they stay in the preview (Codex review, 13.12.2026).
	let notKept = $state(0);

	async function start() {
		const chosen = batch;
		const kept = await keep(chosen);
		notKept = kept.filter((file) => !file.stored).length;
		files = [];
		const entries = kept.map((file) => ({ file }));
		void trainingRun.start(entries, ownAccount() ?? 'local', () => hasOwnRunningGame(app.state));
	}

	// "Nur übernehmen": copies, the evaluation later.
	async function takeOver() {
		const kept = await keep(batch);
		const missing = kept.filter((file) => !file.stored);
		notKept = missing.length;
		const done = new Set(kept.filter((file) => file.stored).map((file) => file.fingerprint));
		files = files.filter((file) => !done.has(file.fingerprint));
	}

	let folderFailed = $state(false);
	async function openFolder() {
		folderFailed = !(await openImportFolder());
	}
</script>

<section
	class="import panel"
	class:dragging
	aria-labelledby="{uid}-title"
	ondragover={(event) => {
		event.preventDefault();
		dragging = true;
	}}
	ondragleave={() => (dragging = false)}
	ondrop={drop}
>
	<h2 id="{uid}-title" class="panel-title">{t('replay.import.title')}</h2>
	<div class="body">
		{#if trainingRun.running && trainingRun.kind === 'import'}
			<p role="status">
				<span class="katago-stones" aria-hidden="true"></span>
				{trainingRun.stopped
					? t('replay.training.stopping')
					: t('replay.import.running', {
							game: trainingRun.current || 1,
							total: trainingRun.total,
							name: trainingRun.opponent || '…'
						})}
			</p>
			<progress max={trainingRun.total} value={Math.max(0, trainingRun.current - 1)}></progress>
			<p>
				<button
					type="button"
					class="button"
					disabled={!!trainingRun.stopped}
					onclick={() => trainingRun.stop()}
				>
					{t('replay.training.stop')}
				</button>
			</p>
		{:else}
			<p class="muted">{t('replay.import.hint')}</p>
			<p class="row">
				<label class="button">
					{t('replay.import.files')}
					<input type="file" accept=".sgf" multiple class="picker" onchange={pick} />
				</label>
				{#if folders}
					<label class="button">
						{t('replay.import.folder')}
						<input type="file" webkitdirectory class="picker" onchange={pick} />
					</label>
				{/if}
				<span class="muted">{t('replay.import.drop')}</span>
			</p>
			{#if isDesktop()}
				<p class="row">
					<button type="button" class="button" onclick={() => void openFolder()}>
						{t('replay.import.openFolder')}
					</button>
					<span class="muted small">{t('replay.import.folderHint')}</span>
				</p>
				{#if folderFailed}
					<p class="muted small" role="alert">{t('replay.import.folderFailed')}</p>
				{/if}
			{/if}
			{#if reading}
				<p class="muted" role="status">{t('replay.import.reading')}</p>
			{:else if files.length}
				<p role="status">
					<strong>{t('replay.import.files.count', { count: files.length })}</strong>
					· {t('replay.import.ready', { count: counts.ready })}
					{#if counts.done}· {t('replay.import.done', { count: counts.done })}{/if}
					{#if counts.twice}· {t('replay.import.twice', { count: counts.twice })}{/if}
					{#if counts.unfinished}· {t('replay.import.unfinished', {
							count: counts.unfinished
						})}{/if}
					{#if counts.empty}· {t('replay.import.empty', { count: counts.empty })}{/if}
					{#if counts.broken}· {t('replay.import.broken', { count: counts.broken })}{/if}
					{#if counts.large}· {t('replay.import.large', { count: counts.large })}{/if}
					{#if unread}· {t('replay.import.unread', { count: unread })}{/if}
				</p>
				{#if skipped.length}
					<ul class="files skipped" aria-label={t('replay.import.skippedList')}>
						{#each skipped as file, index (index)}
							<li>
								<span class="name">{file.name}</span>
								<span class="muted small">
									{t(`replay.import.why.${file.status}`, { result: file.result || '–' })}
								</span>
								{#if file.status === 'unfinished'}
									<button type="button" class="link" onclick={() => confirm(file)}>
										{t('replay.import.confirm')}
									</button>
								{/if}
							</li>
						{/each}
					</ul>
				{/if}
				{#if ready.length}
					<ul class="files">
						{#each batch as file (file.key)}
							<li>
								<span class="name">
									● {file.black} – ○ {file.white}
									<span class="muted">{file.date} · {file.size}×{file.size}</span>
									{#if file.stored}
										<span class="muted small">· {t('replay.import.inFolder')}</span>
									{/if}
								</span>
								<select
									aria-label={t('replay.import.choice', { game: `${file.black} – ${file.white}` })}
									value={choiceValue(file.choice)}
									onchange={(event) => choose(file, event.currentTarget.value as ChoiceValue)}
								>
									{#each CHOICES as option (option)}
										<option value={option}>
											{t(`replay.import.choice.${option}`, {
												black: file.black,
												white: file.white
											})}
										</option>
									{/each}
								</select>
							</li>
						{/each}
					</ul>
					<p class="muted small">{t('replay.import.choiceHint')}</p>
					{#if ready.length > batch.length}
						<p class="muted small">
							{t('replay.import.limit', { count: batch.length, total: ready.length })}
						</p>
					{/if}
					<p class="row">
						<button
							type="button"
							class="button button-katago"
							disabled={ownGame || trainingRun.running}
							onclick={start}
						>
							{t('replay.import.start', { count: batch.length })}
						</button>
						<button type="button" class="button" onclick={() => void takeOver()}>
							{t('replay.import.takeOver', { count: batch.length })}
						</button>
						{#if minutes}<span class="muted">
								{t('replay.training.minutes', { count: minutes })}
							</span>{/if}
						<button type="button" class="link" onclick={() => (files = [])}>
							{t('replay.import.cancel')}
						</button>
					</p>
				{/if}
			{/if}
			{#if notKept}
				<p class="small" role="alert">{t('replay.import.notKept', { count: notKept })}</p>
			{/if}
			<TrainingRunResult kind="import" />
			<ImportedGamesList onPreview={preview} />
		{/if}
	</div>
</section>

<style>
	.body {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 12px 16px 14px;
	}

	p {
		margin: 0;
	}

	.dragging {
		outline: 2px dashed var(--accent);
		outline-offset: -4px;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
	}

	/* Hidden, but reachable with Tab: the label shows the focus (Codex review). */
	label:has(.picker) {
		position: relative;
	}

	label:has(.picker:focus-visible) {
		outline: 2px solid var(--focus, var(--accent));
		outline-offset: 2px;
	}

	.picker {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.files {
		display: flex;
		flex-direction: column;
		gap: 6px;
		max-height: 320px;
		margin: 0;
		padding: 0;
		overflow-y: auto;
		list-style: none;
	}

	.skipped li {
		justify-content: flex-start;
	}

	.files li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 4px 10px;
		padding: 4px 0;
		border-bottom: 1px solid var(--rule);
	}

	.name .muted,
	.small {
		font-size: 0.85em;
	}

	.link {
		padding: 0;
		border: none;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
	}

	progress {
		width: 100%;
	}
</style>
