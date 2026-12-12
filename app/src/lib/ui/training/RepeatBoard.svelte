<script lang="ts">
	// One exercise of "Heute üben" on the board (moved here from Nachspielen,
	// 12.12.2026): the position before the own mistake as a question; after
	// the answer "Zur Partie", "Nochmal" or "Sitzt".
	import { tick } from 'svelte';
	import { app } from '#lib/app.svelte.ts';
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
		{#if moment}
			<SgfReplayView
				initialTree={tree}
				initialUrl={tree ? null : moment.url}
				initialMove={tree ? null : moment.move}
				ownGameRunning={hasOwnRunningGame(app.state)}
				repeat={{
					move: moment.move,
					number: repeatSession.index + 1,
					total: repeatSession.queue.length,
					onResult,
					onSkip: () => repeatSession.skip(),
					onOpenGame: moment.url ? openGame : undefined
				}}
			/>
		{/if}
	{/key}
</div>
