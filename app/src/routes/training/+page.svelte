<script lang="ts">
	// KataGo-Training (user, 12.12.2026): Nachspielen is for one game, this is
	// for learning over many own games. "Heute üben" first, then exercises
	// from the own games, where the points go, all exercises.
	// ?ueben=1: the round itself, on the board.
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { app } from '#lib/app.svelte.ts';
	import { isDesktop } from '#lib/config.ts';
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import type { GamePhase } from '#lib/model/myGames.ts';
	import type { KeptMoment } from '#lib/model/learningMoments.ts';
	import HomeLink from '#lib/ui/HomeLink.svelte';
	import KeptMomentsList from '#lib/ui/tv/KeptMomentsList.svelte';
	import { repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';
	import RepeatBoard from '#lib/ui/training/RepeatBoard.svelte';
	import { ownAccount } from '#lib/ui/training/ownGames.svelte.ts';
	import TrainingImport from '#lib/ui/training/TrainingImport.svelte';
	import TrainingMake from '#lib/ui/training/TrainingMake.svelte';
	import TrainingModel from '#lib/ui/training/TrainingModel.svelte';
	import TrainingStats from '#lib/ui/training/TrainingStats.svelte';
	import TrainingToday from '#lib/ui/training/TrainingToday.svelte';
	import { trainingRun } from '#lib/ui/training/trainingRun.svelte.ts';

	// The part of the game chosen under "Heute üben" applies to the whole page:
	// games and exercises beside it follow (user's video, 12.12.2026).
	const PHASE_NAMES: Record<GamePhase, MessageKey> = {
		opening: 'chat.myGames.opening',
		middle: 'chat.myGames.middle',
		endgame: 'chat.myGames.endgame'
	};
	let practising = $derived(page.url.searchParams.get('ueben') === '1');
	// Only when the address changes: practise() begins the round before the
	// page gets there - ending it meanwhile lost the position just picked, and
	// the due ones came instead (found 12.12.2026).
	$effect(() => {
		const on = practising;
		untrack(() => {
			if (on && !repeatSession.active) repeatSession.start();
			if (!on && repeatSession.active) repeatSession.end();
		});
	});

	let desktop = isDesktop();
	let me = $derived(ownAccount());
	// Logged out: the account evaluated last.
	let account = $derived(me?.toLowerCase() ?? trainingRun.games[0]?.me);
	// Only your own games speak for you: study material stays out (13.12.2026).
	let evaluated = $derived(
		trainingRun.games.filter((game) => game.me === account && !game.material)
	);

	function practise(only: KeptMoment | Array<KeptMoment> | null) {
		repeatSession.start(only);
		const target = new URL(resolve('/training'), window.location.href);
		target.searchParams.set('ueben', '1');
		// The path comes from resolve(); only the query is added.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(target.pathname + target.search).catch(() => {});
	}
	const analyse = (url: string) => app.openReplay(url, undefined, { kataGo: true });
</script>

<svelte:head>
	<title>{t('replay.training.pageTitle')}</title>
</svelte:head>

{#if practising}
	<h1 class="visually-hidden">{t('replay.repeat.title')}</h1>
	<div class="board-top"><HomeLink /></div>
	<RepeatBoard onPractise={practise} />
{:else}
	<h1>{t('app.nav.training')}</h1>
	<p class="intro muted">{t('replay.training.intro')}</p>
	<div class="page">
		<div class="column">
			<TrainingToday onPractise={(round: Array<KeptMoment>) => practise(round)} />
			<TrainingModel />
			{#if desktop}
				<TrainingMake />
			{:else}
				<p class="muted">{t('replay.training.desktopOnly')}</p>
			{/if}
			<TrainingImport />
		</div>
		<div class="column">
			<TrainingStats
				games={evaluated}
				onOpen={desktop ? (url: string) => url.startsWith('/') && analyse(url) : null}
				phase={repeatSession.phase}
				onPhase={(phase: GamePhase | null) => (repeatSession.phase = phase)}
			/>
			<KeptMomentsList
				onPractise={practise}
				onPractiseSelection={practise}
				phase={repeatSession.phase}
				phaseName={repeatSession.phase ? t(PHASE_NAMES[repeatSession.phase]) : ''}
			/>
		</div>
	</div>
{/if}

<style>
	h1 {
		margin: 0 0 4px;
	}

	.intro {
		margin: 0 0 var(--gap);
	}

	.page {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
		gap: var(--gap);
		align-items: start;
	}

	.column {
		display: flex;
		flex-direction: column;
		gap: var(--gap);
		min-width: 0;
	}

	.column:empty {
		display: none;
	}

	.board-top {
		margin-bottom: var(--gap);
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		border: 0;
	}
</style>
