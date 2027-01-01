<script lang="ts">
	// The small board under "2. Üben" (user, 28.12.2026): the exercises due, one
	// after the other, without leaving the page. It is the round of the big board
	// (repeatSession.svelte.ts): "Großes Brett" and back go on where it stands.
	import { onMount, untrack } from 'svelte';
	import { app } from '#lib/app.svelte.ts';
	import { isDesktop } from '#lib/config.ts';
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { isKgsRecordUrl } from '#lib/model/game/fairPlay.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import { getKataGoEngine } from '#lib/model/KataGoEngine.ts';
	import { phaseOfMoment } from '#lib/model/learningMoments.ts';
	import type { GamePhase } from '#lib/model/myGames.ts';
	import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
	import { restoreKataGoNet } from '#lib/ui/tv/kataGoNet.svelte.ts';
	import { REPEAT_COUNT, repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';
	import { desk } from './desk.svelte.ts';
	import { gameOpener } from './exerciseGame.ts';
	import { importLibrary } from './importLibrary.svelte.ts';
	import PracticeExercise from './PracticeExercise.svelte';
	import { showBigBoard } from './practise.ts';

	let {
		due,
		dueAnywhere
	}: {
		// exercises due in the chosen part of the game, and in all of them
		due: number;
		dueAnywhere: boolean;
	} = $props();

	const PHASE_NAMES: Record<GamePhase, MessageKey> = {
		opening: 'chat.myGames.opening',
		middle: 'chat.myGames.middle',
		endgame: 'chat.myGames.endgame'
	};

	let playing = $derived(hasOwnRunningGame(app.state));
	let moment = $derived(repeatSession.current);
	// An older exercise without its position, or whose game must first prove to
	// be over (RepeatBoard.svelte does that): on the big board only.
	let over = $derived(
		!!moment?.finished ||
			keptMoments.list.some((kept) => kept.game === moment?.game && kept.finished)
	);
	let small = $derived(!!moment?.sgf && (over || !isKgsRecordUrl(moment.url)));
	let hits = $derived(Object.values(repeatSession.hits));
	let known = $derived(repeatSession.results.filter((result) => result === 'known').length);
	let again = $derived(repeatSession.results.filter((result) => result === 'again').length);

	// The whole game with KataGo: from its address, or GoTV's copy of the file
	// it was imported from.
	let openGame = $derived(
		moment &&
			gameOpener(
				moment,
				repeatSession.index,
				moment.url ? null : (importLibrary.find(moment.game)?.text ?? null)
			)
	);

	onMount(() => {
		void restoreKataGoNet();
		// Finished earlier: a new round.
		if (repeatSession.finished) repeatSession.end();
	});

	// There is always an exercise on the board while one is due; another part of
	// the game begins its own round.
	$effect(() => {
		const { phase } = repeatSession;
		const waiting = due > 0;
		const empty = !repeatSession.active || !repeatSession.queue.length;
		untrack(() => {
			if (!empty && repeatSession.roundPhase === phase) return;
			if (waiting) repeatSession.start();
			else if (repeatSession.active) repeatSession.end();
		});
	});

	// Once it rated an answer, KataGo stays loaded for the next ones.
	let rating = $derived(hits.length > 0 && !playing);
	$effect(() => {
		if (rating) return getKataGoEngine().open();
	});
</script>

{#snippet bar()}
	<div class="bar">
		{#if repeatSession.index > 0}
			<button type="button" class="button" onclick={() => repeatSession.back()}>
				{t('replay.train.prevTask')}
			</button>
		{/if}
		{#if !repeatSession.judging}
			<button type="button" class="button" onclick={() => repeatSession.skip()}>
				{t(repeatSession.judged ? 'replay.repeat.skip' : 'replay.train.skip')}
			</button>
		{/if}
		<button
			type="button"
			class="button"
			title={t('replay.training.bigHint')}
			onclick={showBigBoard}
		>
			{t('replay.training.big')}
		</button>
		{#if openGame && !(isKgsRecordUrl(moment?.url) && !isDesktop())}
			<button type="button" class="button" onclick={openGame}>
				{t('replay.training.analyseGame')}
			</button>
		{/if}
		<span class="muted">
			{t(PHASE_NAMES[phaseOfMoment(moment!)])}
			{#if hits.length}
				· {t('replay.repeat.hits', { hits: hits.filter(Boolean).length, total: hits.length })}
			{/if}
		</span>
	</div>
{/snippet}

{#if playing}
	<p role="status">{t('replay.training.ownGame')}</p>
{:else if moment}
	{#key `${repeatSession.serial}-${repeatSession.index}`}
		{#if small}
			<!-- Beside KataGo's box the text is the longer column: the buttons
			     then stay with the board. -->
			<PracticeExercise
				{moment}
				index={repeatSession.index}
				foot={desk.kataGoBeside ? bar : undefined}
			/>
		{:else}
			<p>{moment.title}</p>
			<p class="muted">{t('replay.training.bigOnly')}</p>
		{/if}
	{/key}
	{#if !small || !desk.kataGoBeside}
		{@render bar()}
	{/if}
{:else if repeatSession.finished && repeatSession.queue.length}
	<p role="status">
		<strong>{t('replay.repeat.finished')}</strong>
		{t('replay.repeat.summary', { known, again })}
		{#if hits.length}
			· {t('replay.repeat.hits', { hits: hits.filter(Boolean).length, total: hits.length })}
		{/if}
	</p>
	{#if repeatSession.notSaved}
		<p role="alert">{t('replay.repeat.notSaved', { count: repeatSession.notSaved })}</p>
	{/if}
	<div class="bar">
		<button type="button" class="button" onclick={() => repeatSession.back()}>
			{t('replay.train.prevTask')}
		</button>
		{#if due}
			<button type="button" class="button button-katago" onclick={() => repeatSession.start()}>
				{t('replay.repeat.start', { count: Math.min(due, REPEAT_COUNT) })}
			</button>
		{:else}
			<span class="muted">
				{t(dueAnywhere ? 'replay.training.noneInPhase' : 'replay.repeat.noneDue')}
			</span>
		{/if}
	</div>
{:else if !due}
	<p role="status">
		{t(dueAnywhere ? 'replay.training.noneInPhase' : 'replay.repeat.noneDue')}
	</p>
{/if}

<style>
	p {
		margin: 0;
	}

	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}
</style>
