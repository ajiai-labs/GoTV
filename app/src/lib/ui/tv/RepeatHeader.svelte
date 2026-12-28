<script lang="ts">
	// "Heute üben" (07.12.2026): which kept position of the round is shown,
	// at the end what sits and what comes again (repeatSession.svelte.ts).
	import { resolve } from '$app/paths';
	import { phaseOfMoment, type KeptMoment } from '#lib/model/learningMoments.ts';
	import type { GamePhase } from '#lib/model/myGames.ts';
	import type { MessageKey } from '#lib/i18n/index.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { repeatSession } from './repeatSession.svelte.ts';

	let {
		onPractise
	}: {
		onPractise: (only: KeptMoment | Array<KeptMoment> | null) => unknown;
	} = $props();

	const PHASE_NAMES: Record<GamePhase, MessageKey> = {
		opening: 'chat.myGames.opening',
		middle: 'chat.myGames.middle',
		endgame: 'chat.myGames.endgame'
	};

	// The round by part of the game: "Eröffnung 1 von 1 · Mittelspiel 0 von 2".
	let roundByPhase = $derived(
		(['opening', 'middle', 'endgame'] as Array<GamePhase>).flatMap((phase) => {
			const answered = repeatSession.attempts.filter((item) => item.phase === phase);
			if (!answered.length) return [];
			const hits = answered.filter((item) => item.hit).length;
			return [
				t('replay.training.roundPhase', {
					phase: t(PHASE_NAMES[phase]),
					hits,
					total: answered.length
				})
			];
		})
	);

	let hits = $derived(Object.values(repeatSession.hits));

	let known = $derived(repeatSession.results.filter((result) => result === 'known').length);
	let again = $derived(repeatSession.results.filter((result) => result === 'again').length);
	// Due after this round (a "Nochmal" comes back in a few minutes).
	let due = $derived(repeatSession.finished ? repeatSession.due().length : 0);
</script>

<section class="repeat panel" aria-live="polite">
	<h2 class="title">{t('replay.repeat.title')}</h2>
	{#if repeatSession.current}
		<p class="muted">
			{t('replay.repeat.progress', {
				number: repeatSession.index + 1,
				total: repeatSession.queue.length
			})}
			· {t(PHASE_NAMES[phaseOfMoment(repeatSession.current)])}
			{#if hits.length}
				· {t('replay.repeat.hits', { hits: hits.filter(Boolean).length, total: hits.length })}
			{/if}
		</p>
		{#if repeatSession.index > 0}
			<button type="button" class="button" onclick={() => repeatSession.back()}>
				{t('replay.train.prevTask')}
			</button>
		{/if}
		<!-- Answered, it goes on with "Sitzt" or "Später wiederholen" below: one
		     way on, and no answer lost (user, 15.12.2026). -->
		{#if !repeatSession.judging}
			<button type="button" class="button" onclick={() => repeatSession.skip()}>
				{t(repeatSession.judged ? 'replay.repeat.skip' : 'replay.train.skip')}
			</button>
		{/if}
	{:else if !repeatSession.queue.length}
		<p role="status">{t('replay.repeat.noneDue')}</p>
	{:else}
		<p role="status">
			<strong>{t('replay.repeat.finished')}</strong>
			{t('replay.repeat.summary', { known, again })}
			{#if roundByPhase.length}
				<br />
				<span class="muted">{roundByPhase.join(' · ')}</span>
			{/if}
		</p>
		<button type="button" class="button" onclick={() => repeatSession.back()}>
			{t('replay.train.prevTask')}
		</button>
		{#if repeatSession.notSaved}
			<p class="small" role="alert">
				{t('replay.repeat.notSaved', { count: repeatSession.notSaved })}
			</p>
		{/if}
		{#if due}
			<button type="button" class="button button-primary" onclick={() => onPractise(null)}>
				{t('replay.repeat.start', { count: Math.min(due, 3) })}
			</button>
		{/if}
	{/if}
	<!-- Left on purpose: the small board there begins anew. The browser's "back"
	     keeps the round for it. -->
	<a class="button" href={resolve('/training')} onclick={() => (repeatSession.left = true)}>
		{t('replay.repeat.end')}
	</a>
</section>

<style>
	.repeat {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 14px;
		margin-bottom: var(--gap);
		padding: 10px 16px;
	}

	.title {
		margin: 0;
		font-size: 1.05em;
	}

	p {
		margin: 0;
	}

	a.button {
		margin-left: auto;
		text-decoration: none;
	}
</style>
