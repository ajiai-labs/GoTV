<script lang="ts">
	// One exercise of "Heute üben" on the board (moved here from Nachspielen,
	// 12.12.2026): the position before the own mistake as a question; after
	// the answer "Zur Partie", "Nochmal" or "Sitzt".
	import { tick, untrack } from 'svelte';
	import { app } from '#lib/app.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { isFinishedRecord, isKgsRecordUrl } from '#lib/model/game/fairPlay.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import type { Attempt, KeptMoment } from '#lib/model/learningMoments.ts';
	import { parseSgf } from '#lib/model/sgf.ts';
	import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
	import RepeatHeader from '#lib/ui/tv/RepeatHeader.svelte';
	import SgfReplayView from '#lib/ui/tv/SgfReplayView.svelte';
	import { repeatSession, type RepeatResult } from '#lib/ui/tv/repeatSession.svelte.ts';
	import type { TrainingSnapshot } from '#lib/ui/tv/training.svelte.ts';
	import { importLibrary } from './importLibrary.svelte.ts';

	// The record of an older exercise: longer than that is not worth waiting.
	const CHECK_MS = 15_000;

	let { onPractise }: { onPractise: (only: KeptMoment | Array<KeptMoment> | null) => unknown } =
		$props();

	let moment = $derived(repeatSession.current);
	let tree = $derived.by(() => {
		if (!moment?.sgf) return null;
		try {
			return parseSgf(moment.sgf);
		} catch {
			return null;
		}
	});
	let element: HTMLElement | undefined = $state();

	// KataGo answers here, so the game must be over. Exercises say so; for an
	// older one from KGS's archive the record decides (Codex review,
	// 12.12.2026) - the local server has it on disk. Where it cannot be read,
	// as in the web version, the exercise stays blocked and can be skipped.
	let checked = $state.raw<{ game: string; finished: boolean } | null>(null);
	let needsCheck = $derived(!!moment && !moment.finished && isKgsRecordUrl(moment.url));
	let verdict = $derived(checked && checked.game === moment?.game ? checked : null);
	$effect(() => {
		const asked = needsCheck ? moment : null;
		if (!asked?.url) return;
		const { game, url } = asked;
		// The same game again: already known.
		if (untrack(() => checked?.game === game && checked.finished)) return;
		// Gone with its exercise: a late answer never touches the next one.
		const abort = new AbortController();
		const timer = setTimeout(() => abort.abort(), CHECK_MS);
		let current = true;
		void (async () => {
			let finished = false;
			try {
				const response = await fetch(url, { signal: abort.signal });
				finished = response.ok && isFinishedRecord(parseSgf(await response.text()));
			} catch {
				// not known: stays blocked, the next exercise goes on
			}
			clearTimeout(timer);
			if (!current) return;
			checked = { game, finished };
			if (finished) keptMoments.confirmFinished(game);
		})();
		return () => {
			current = false;
			clearTimeout(timer);
			abort.abort();
		};
	});

	function onResult(result: RepeatResult, attempt?: Attempt) {
		repeatSession.answer(result, Date.now(), attempt);
		void tick().then(() => element?.scrollIntoView({ block: 'start' }));
	}

	// The whole game at this position; "Zurück" there comes back to the
	// exercise.
	// An exercise from an imported game: the game from GoTV's copy.
	let copy = $state<string | null>(null);
	$effect(() => {
		const game = moment?.url ? null : moment?.game;
		copy = null;
		if (!game) return;
		void importLibrary.ready().then(() => {
			if (moment?.game === game) copy = importLibrary.find(game)?.text ?? null;
		});
	});

	// Leaving for the game keeps where the exercise stood (13.12.2026).
	let latest: TrainingSnapshot | null = null;
	function openGame() {
		// The game shows KataGo: the solution counts as seen (Codex review).
		repeatSession.left = latest
			? {
					serial: repeatSession.serial,
					index: repeatSession.index,
					snapshot: { ...latest, revealed: true }
				}
			: null;
		if (moment?.url) app.openReplay(moment.url, moment.move, { kataGo: true });
		else if (copy && moment) app.openSgfText(copy, moment.move);
	}
	const onState = (snapshot: TrainingSnapshot | null) => (latest = snapshot);
	// Back from the game: the same exercise as it was, once.
	const resume = untrack(() => {
		const left = repeatSession.left;
		repeatSession.left = null;
		return left && left.serial === repeatSession.serial && left.index === repeatSession.index
			? left.snapshot
			: null;
	});
</script>

<div bind:this={element}>
	{#key `${repeatSession.serial}-${repeatSession.index}`}
		<RepeatHeader {onPractise} />
		{#if moment && needsCheck && !verdict}
			<p class="muted" role="status">{t('replay.view.loading')}</p>
		{:else if moment}
			<SgfReplayView
				kataGoBlocked={needsCheck && !verdict?.finished}
				initialTree={tree}
				initialUrl={tree ? null : moment.url}
				initialMove={tree ? null : moment.move}
				ownGameRunning={hasOwnRunningGame(app.state)}
				repeat={{
					move: moment.move,
					number: repeatSession.index + 1,
					total: repeatSession.queue.length,
					onResult,
					onOpenGame: moment.url || copy ? openGame : undefined,
					resume,
					onState
				}}
			/>
		{/if}
	{/key}
</div>
