<script lang="ts">
	// "Aufgaben aus meinen Partien erstellen" (trainingRun.svelte.ts): which
	// games are new, the progress, KataGo's net and the folder with the games.
	import { onMount } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { app } from '#lib/app.svelte.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import { openTrainingGames, type TrainingEntry } from '#lib/model/trainingGames.ts';
	import type { GameSummary } from '#lib/model/types.ts';
	import { kataGoNet, restoreKataGoNet } from '#lib/ui/tv/kataGoNet.svelte.ts';
	import NetFileButton from '#lib/ui/tv/NetFileButton.svelte';
	import { trainingRun } from './trainingRun.svelte.ts';

	let {
		games,
		me
	}: {
		// The own KGS archive; null: not logged in.
		games: Array<GameSummary>;
		me: string | null;
	} = $props();

	const uid = $props.id();
	let folderFailed = $state(false);

	// The kept net has to be known before the first click: a game is
	// evaluated once, with this net.
	onMount(() => void restoreKataGoNet());

	let ownGame = $derived(hasOwnRunningGame(app.state));
	let mine = $derived(trainingRun.games.filter((game) => game.me === me?.toLowerCase()));
	let fresh = $derived(me ? openTrainingGames(games, me, mine) : []);
	// Evaluated, but with another net than the one chosen now.
	let withOtherNet = $derived(
		me
			? openTrainingGames(
					games,
					me,
					mine.filter((game) => game.net === kataGoNet.name)
				).filter((entry) => !fresh.some((item) => item.url === entry.url))
			: []
	);

	function run(entries: Array<TrainingEntry>) {
		if (me) void trainingRun.start(entries, me, () => hasOwnRunningGame(app.state));
	}

	async function openFolder() {
		try {
			const response = await fetch('/desktop/open-sgf-folder', { method: 'POST' });
			folderFailed = !response.ok;
		} catch {
			folderFailed = true;
		}
	}
</script>

<section class="make panel" aria-labelledby="{uid}-title">
	<h2 id="{uid}-title" class="panel-title">{t('replay.training.makeTitle')}</h2>
	<div class="body">
		{#if trainingRun.running}
			<p role="status">
				<span class="katago-stones" aria-hidden="true"></span>
				{t('replay.training.running', {
					game: trainingRun.current || 1,
					total: trainingRun.total,
					name: trainingRun.opponent || '…'
				})}
			</p>
			<progress max={trainingRun.total} value={Math.max(0, trainingRun.current - 1)}></progress>
			<p>
				<button type="button" class="button" onclick={() => trainingRun.stop()}>
					{t('replay.training.stop')}
				</button>
				<span class="muted">{t('replay.training.stopHint')}</span>
			</p>
		{:else if !me}
			<p>{t('replay.training.login')}</p>
		{:else}
			<p class="muted">{t('replay.training.makeHint')}</p>
			{#if fresh.length}
				<button
					type="button"
					class="button button-katago"
					disabled={ownGame}
					onclick={() => run(fresh)}
				>
					{mine.length
						? t('replay.training.more', { count: fresh.length })
						: t('replay.training.make')}
				</button>
			{:else if mine.length}
				<p>{t('replay.training.allDone')}</p>
			{:else}
				<p>{t('replay.training.noGames')}</p>
			{/if}
			{#if withOtherNet.length}
				<button type="button" class="link" disabled={ownGame} onclick={() => run(withOtherNet)}>
					{t('replay.training.otherNet', { count: withOtherNet.length })}
				</button>
			{/if}
			{#if ownGame}<p class="muted">{t('replay.training.ownGame')}</p>{/if}
		{/if}

		{#if !trainingRun.running}
			{#if trainingRun.error}
				<p class="error" role="alert">
					{t('replay.katago.failed', { error: trainingRun.error })}
				</p>
			{:else if trainingRun.finished || trainingRun.stopped}
				<p role="status">
					{#if trainingRun.stopped}
						{t(
							trainingRun.stopped === 'ownGame'
								? 'replay.training.stoppedOwnGame'
								: 'replay.training.stopped'
						)}
					{/if}
					{t('replay.training.added', { count: trainingRun.added })}
				</p>
			{/if}
			{#if trainingRun.failed}
				<p class="muted">{t('chat.myGames.failed', { count: trainingRun.failed })}</p>
			{/if}
		{/if}

		<div class="foot">
			<p>
				{t('replay.katago.network', {
					name: kataGoNet.name || t('replay.katago.smallNetwork')
				})}
				{#if !trainingRun.running}
					<NetFileButton label={t('replay.katago.loadNetwork')} />
				{/if}
			</p>
			{#if !kataGoNet.name}<p class="muted">{t('replay.training.netHint')}</p>{/if}
			<p>
				<button type="button" class="button" onclick={openFolder}>
					{t('replay.training.folder')}
				</button>
				<span class="muted">{t('replay.training.folderHint')}</span>
			</p>
			{#if folderFailed}
				<p class="error" role="alert">{t('replay.training.folderFailed')}</p>
			{/if}
		</div>
	</div>
</section>

<style>
	.body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 10px;
		padding: 10px 16px 14px;
	}

	p {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 10px;
		margin: 0;
	}

	progress {
		width: 100%;
		accent-color: var(--katago);
	}

	.foot {
		display: flex;
		flex-direction: column;
		gap: 8px;
		align-self: stretch;
		padding-top: 10px;
		border-top: 1px solid var(--rule);
		font-size: 0.94em;
	}

	.link {
		padding: 0;
		border: 0;
		background: none;
		color: var(--accent);
		font: inherit;
		text-align: left;
		text-decoration: underline;
		cursor: pointer;
	}

	.link:disabled,
	.button:disabled {
		opacity: 0.5;
		cursor: default;
	}

	.error {
		color: var(--danger, #b3261e);
	}

	:global([data-design='oldschool']) .body {
		padding: 8px 10px 10px;
	}
</style>
