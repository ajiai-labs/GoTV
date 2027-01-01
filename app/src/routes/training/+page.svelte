<script lang="ts">
	// KataGo-Training (user, 12.12.2026): Nachspielen is for one game, this is
	// for learning over many own games. "Meine Partien" first (evaluate,
	// practise), then what came out of them; imports and the model last.
	// ?ueben=1: the round itself, on the board; ?zaehlen=1: "Zählen üben".
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { GamePhase } from '#lib/model/myGames.ts';
	import HomeLink from '#lib/ui/HomeLink.svelte';
	import { repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';
	import { practise } from '#lib/ui/training/practise.ts';
	import CountPractice from '#lib/ui/training/CountPractice.svelte';
	import RepeatBoard from '#lib/ui/training/RepeatBoard.svelte';
	import { desk } from '#lib/ui/training/desk.svelte.ts';
	import { evaluatedGames } from '#lib/ui/training/ownGames.svelte.ts';
	import TrainingGames from '#lib/ui/training/TrainingGames.svelte';
	import TrainingImport from '#lib/ui/training/TrainingImport.svelte';
	import TrainingKataGo from '#lib/ui/training/TrainingKataGo.svelte';
	import TrainingModel from '#lib/ui/training/TrainingModel.svelte';
	import TrainingStats from '#lib/ui/training/TrainingStats.svelte';

	let practising = $derived(page.url.searchParams.get('ueben') === '1');
	let counting = $derived(page.url.searchParams.get('zaehlen') === '1');
	// Opened by its address: the round due. Otherwise one is there already - of
	// practise() or the small board, which goes on with it after "back".
	$effect(() => {
		const on = practising;
		untrack(() => {
			if (on && !repeatSession.active) repeatSession.start();
		});
	});

	let evaluated = $derived(evaluatedGames());
</script>

<svelte:head>
	<title>{t('replay.training.pageTitle')}</title>
</svelte:head>

{#if practising}
	<h1 class="visually-hidden">{t('replay.repeat.title')}</h1>
	<div class="board-top"><HomeLink /></div>
	<RepeatBoard onPractise={practise} />
{:else if counting}
	<h1 class="visually-hidden">{t('replay.count.title')}</h1>
	<div class="board-top"><HomeLink /></div>
	<CountPractice />
{:else}
	<h1>{t('app.nav.training')}</h1>
	<p class="intro muted">{t('replay.training.intro')}</p>
	<div class="games">
		<TrainingGames />
		<!-- For the exercise above; in a wide window it stands beside the board. -->
		{#if !desk.kataGoBeside}
			<TrainingKataGo />
		{/if}
	</div>
	<div class="page">
		{#if evaluated.length}
			<div class="column">
				<!-- A part of the game chosen here applies above as well. -->
				<TrainingStats
					games={evaluated}
					phase={repeatSession.phase}
					onPhase={(phase: GamePhase | null) => repeatSession.choosePhase(phase)}
				/>
				<TrainingModel />
			</div>
			<TrainingImport />
		{:else}
			<!-- Nothing evaluated yet: no empty half. -->
			<TrainingImport />
			<TrainingModel />
		{/if}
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

	.games {
		display: flex;
		flex-direction: column;
		gap: var(--gap);
		margin-bottom: var(--gap);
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
