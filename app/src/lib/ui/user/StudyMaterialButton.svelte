<script lang="ts">
	// "Als Studienmaterial übernehmen" in the archive dialog of a finished
	// public game (Nutzer 19.12.2026, KISS): the record from KGS's archive is
	// laid down with the imported games as study material of both colours -
	// nothing is computed yet. The evaluation comes with "N noch nicht
	// ausgewertete auswerten" under KataGo-Training (20 per run, no game has to
	// give way). Shown only where "Mit KataGo analysieren" fetches the same
	// record (desktop apps, UserGameSummary).
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { GameSummary } from '#lib/model/types.ts';
	import { fetchArchiveGames } from '#lib/ui/training/archiveImport.ts';
	import { importLibrary } from '#lib/ui/training/importLibrary.svelte.ts';
	import { trainingRun } from '#lib/ui/training/trainingRun.svelte.ts';

	let { game, onCloseUserDetail }: { game: GameSummary; onCloseUserDetail: () => void } = $props();

	// a record is a few KB; the local server gives up after 20 s
	const FETCH_TIMEOUT_MS = 30000;

	type State = 'idle' | 'working' | 'added' | 'there' | 'done' | 'empty' | 'failed' | 'notKept';
	let status = $state<State>('idle');

	async function fetchText(url: string): Promise<string | null> {
		try {
			const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
			return response.ok ? await response.text() : null;
		} catch {
			return null;
		}
	}

	async function adopt() {
		status = 'working';
		try {
			status = await fetchAndKeep();
		} catch {
			status = 'failed'; // never stays at "Hole die Partie …"
		}
	}

	async function fetchAndKeep(): Promise<State> {
		await importLibrary.ready();
		// as TrainingImport: what was evaluated before is not laid down again
		const evaluated = new Set(
			trainingRun.games.flatMap((item) => [
				item.url,
				item.imported?.fingerprint ?? importLibrary.find(item.url)?.game.fingerprint ?? item.url
			])
		);
		const result = await fetchArchiveGames([game], {
			fetchText,
			pause: () => Promise.resolve(),
			evaluated
		});
		const file = result.files[0];
		if (result.failed.length) return 'failed';
		if (result.known.length || result.skipped[0]?.status === 'done') return 'done';
		if (!file) return 'empty';
		if (importLibrary.find(file.fingerprint)) return 'there';
		const stored = await importLibrary.add(file.name, file.text, file.fingerprint, file.choice);
		return stored ? 'added' : 'notKept';
	}

	const MESSAGES = {
		added: 'chat.summary.studyAdded',
		there: 'chat.summary.studyThere',
		done: 'chat.summary.studyDone',
		empty: 'chat.summary.studyEmpty',
		failed: 'chat.summary.studyFailed',
		notKept: 'chat.summary.studyNotKept'
	} as const;
</script>

<div class="study">
	<button
		class="button"
		type="button"
		disabled={status === 'working' || status === 'added' || status === 'there'}
		onclick={adopt}
	>
		{t('chat.summary.study')}
	</button>
	{#if status === 'working'}
		<p class="muted" role="status">{t('chat.summary.studyWorking')}</p>
	{:else if status !== 'idle'}
		<p role="status" class={{ error: status === 'failed' || status === 'notKept' }}>
			{t(MESSAGES[status])}
			{#if status === 'added' || status === 'there'}
				<a href={resolve('/training')} onclick={onCloseUserDetail}>
					{t('chat.profile.pickToTraining')}
				</a>
			{/if}
		</p>
	{:else}
		<p class="muted">{t('chat.summary.studyHint')}</p>
	{/if}
</div>

<style>
	.study {
		margin-top: 10px;
	}

	.study p {
		margin: 6px 0 0;
	}

	.study a {
		margin-left: 6px;
	}
</style>
