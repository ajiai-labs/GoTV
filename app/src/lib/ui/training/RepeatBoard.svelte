<script lang="ts">
	// One exercise of "Heute üben" on the board (moved here from Nachspielen,
	// 12.12.2026): the position before the own mistake as a question; after
	// the answer "Zur Partie", "Nochmal" or "Sitzt".
	import { tick } from 'svelte';
	import { app } from '#lib/app.svelte.ts';
	import { isDesktop } from '#lib/config.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { isFinishedRecord, isKgsRecordUrl } from '#lib/model/game/fairPlay.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import type { KeptMoment } from '#lib/model/learningMoments.ts';
	import { parseSgf } from '#lib/model/sgf.ts';
	import RepeatHeader from '#lib/ui/tv/RepeatHeader.svelte';
	import SgfReplayView from '#lib/ui/tv/SgfReplayView.svelte';
	import { repeatSession, type RepeatResult } from '#lib/ui/tv/repeatSession.svelte.ts';

	let { onPractise }: { onPractise: (only: KeptMoment | null) => unknown } = $props();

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

	// KataGo answers here, so the game must be over. Exercises made by the
	// training say so; for an older one from KGS's archive the record decides
	// (Codex review, 12.12.2026) - the local server has it on disk. The web
	// version has no such server, and no KGS games to play either.
	let checked = $state.raw<{ game: string; finished: boolean } | null>(null);
	let needsCheck = $derived(
		!!moment && !moment.finished && isDesktop() && isKgsRecordUrl(moment.url)
	);
	let blocked = $derived(
		needsCheck && !(checked && checked.game === moment?.game && checked.finished)
	);
	$effect(() => {
		const asked = needsCheck ? moment : null;
		if (!asked?.url) return;
		const { game, url } = asked;
		void (async () => {
			let finished = false;
			try {
				const response = await fetch(url);
				finished = response.ok && isFinishedRecord(parseSgf(await response.text()));
			} catch {
				// not known: stays blocked, the next exercise goes on
			}
			checked = { game, finished };
		})();
	});

	function onResult(result: RepeatResult) {
		repeatSession.answer(result);
		void tick().then(() => element?.scrollIntoView({ block: 'start' }));
	}

	// The whole game at this position; "Zurück" there comes back to the
	// exercise.
	function openGame() {
		if (moment?.url) app.openReplay(moment.url, moment.move, { kataGo: true });
	}
</script>

<div bind:this={element}>
	{#key `${repeatSession.serial}-${repeatSession.index}`}
		<RepeatHeader {onPractise} />
		{#if moment && blocked && checked?.game !== moment.game}
			<p class="muted" role="status">{t('replay.view.loading')}</p>
		{:else if moment}
			<SgfReplayView
				kataGoBlocked={blocked}
				initialTree={tree}
				initialUrl={tree ? null : moment.url}
				initialMove={tree ? null : moment.move}
				ownGameRunning={hasOwnRunningGame(app.state)}
				repeat={{
					move: moment.move,
					number: repeatSession.index + 1,
					total: repeatSession.queue.length,
					onResult,
					onOpenGame: moment.url ? openGame : undefined
				}}
			/>
		{/if}
	{/key}
</div>
