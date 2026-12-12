<script lang="ts">
	// "Aufgaben aus meinen Partien erstellen" (trainingRun.svelte.ts): how far
	// it is, how many games, how long it takes, KataGo's net and the folder
	// with the games. The button is always there (user, 12.12.2026: it was not
	// clear that nothing is made twice) - nothing to do: "Alles ausgewertet".
	import { onMount } from 'svelte';
	import { locale, t } from '#lib/i18n/index.svelte.ts';
	import { app } from '#lib/app.svelte.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import {
		estimateMinutes,
		TRAINING_COUNTS,
		type TrainingEntry
	} from '#lib/model/trainingGames.ts';
	import { hasGraphicsCard } from '#lib/model/gpu.ts';
	import { kataGoNet, restoreKataGoNet } from '#lib/ui/tv/kataGoNet.svelte.ts';
	import NetFileButton from '#lib/ui/tv/NetFileButton.svelte';
	import { ownAccount, ownEntries, trainingCount } from './ownGames.svelte.ts';
	import { trainingRun } from './trainingRun.svelte.ts';

	const uid = $props.id();
	let folderFailed = $state(false);

	// The kept net has to be known before the first click: a game is
	// evaluated once, with this net.
	onMount(() => {
		void restoreKataGoNet();
		void hasGraphicsCard().then((found) => (graphicsCard = found));
	});
	let graphicsCard: boolean | null = $state(null);

	let me = $derived(ownAccount());
	let ownGame = $derived(hasOwnRunningGame(app.state));
	let entries = $derived(ownEntries(trainingCount.current));
	let fresh = $derived(entries.filter(({ state }) => state === 'new'));
	let withOtherNet = $derived(entries.filter(({ state }) => state === 'otherNet'));
	let done = $derived(entries.length - fresh.length);
	let lastAt = $derived(
		Math.max(
			0,
			...trainingRun.games
				.filter((game) => game.me === me?.toLowerCase())
				.map((game) => game.evaluatedAt)
		)
	);
	// trainingRun.games: a finished game brings a new measurement.
	let minutes = $derived((games: number) => {
		void trainingRun.games;
		return games ? estimateMinutes(kataGoNet, games) : null;
	});

	function run(list: Array<TrainingEntry>) {
		if (me) void trainingRun.start(list, me, () => hasOwnRunningGame(app.state));
	}

	function when(at: number): string {
		const date = new Date(at);
		const time = date.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
		return date.toDateString() === new Date().toDateString()
			? t('replay.training.today', { time })
			: t('replay.training.onDay', {
					day: date.toLocaleDateString(locale(), { day: 'numeric', month: 'long' }),
					time
				});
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
			{@const left = minutes(trainingRun.total - Math.max(0, trainingRun.current - 1))}
			<p role="status">
				<span class="katago-stones" aria-hidden="true"></span>
				{#if trainingRun.stopped}
					{t('replay.training.stopping')}
				{:else}
					{t('replay.training.running', {
						game: trainingRun.current || 1,
						total: trainingRun.total,
						name: trainingRun.opponent || '…'
					})}
					{#if left}<span class="muted">{t('replay.training.left', { count: left })}</span>{/if}
				{/if}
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
				<span class="muted">{t('replay.training.stopHint')}</span>
			</p>
		{:else if !me}
			<p>{t('replay.training.login')}</p>
		{:else}
			<p class="muted">{t('replay.training.makeHint')}</p>
			<div class="counts" role="group" aria-labelledby="{uid}-count">
				<span id="{uid}-count">{t('replay.training.howMany')}</span>
				{#each TRAINING_COUNTS as count (count)}
					<button
						type="button"
						class="count"
						aria-pressed={trainingCount.current === count}
						onclick={() => trainingCount.set(count)}
					>
						{count}
					</button>
				{/each}
			</div>
			{#if entries.length}
				<p>
					<strong>{t('replay.training.state', { done, total: entries.length })}</strong>
					{#if lastAt}<span class="muted">{when(lastAt)}</span>{/if}
				</p>
				<p>
					<button
						type="button"
						class="button button-katago"
						disabled={ownGame || !fresh.length}
						onclick={() => run(fresh)}
					>
						{!fresh.length
							? t('replay.training.allDone')
							: done
								? t('replay.training.more', { count: fresh.length })
								: t('replay.training.make')}
					</button>
					{#if fresh.length}
						{@const all = minutes(fresh.length)}
						<span class="muted">
							{all ? t('replay.training.minutes', { count: all }) : t('replay.training.noPace')}
						</span>
					{/if}
				</p>
			{:else}
				<p>{t('replay.training.noGames')}</p>
			{/if}
			{#if withOtherNet.length}
				{@const all = minutes(withOtherNet.length)}
				<p>
					<button type="button" class="link" disabled={ownGame} onclick={() => run(withOtherNet)}>
						{t('replay.training.otherNet', { count: withOtherNet.length })}
					</button>
					{#if all}<span class="muted">{t('replay.training.minutes', { count: all })}</span>{/if}
				</p>
			{/if}
			{#if ownGame}<p class="muted">{t('replay.training.ownGame')}</p>{/if}
		{/if}

		{#if !trainingRun.running}
			{#if trainingRun.elsewhere}
				<p role="status">{t('replay.training.elsewhere')}</p>
			{:else if trainingRun.full}
				<p class="error" role="alert">{t('replay.training.full')}</p>
			{:else if trainingRun.error}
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
			{#if trainingRun.failed.length}
				<p class="muted">{t('chat.myGames.failed', { count: trainingRun.failed.length })}</p>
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
			{#if graphicsCard === false}
				<p class="muted">{t('replay.training.cpuHint')}</p>
			{:else if graphicsCard && !kataGoNet.name}
				<p class="muted">{t('replay.training.netHint')}</p>
			{/if}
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

	.counts {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}

	.count {
		min-width: 3em;
		padding: 4px 10px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		cursor: pointer;
	}

	.count[aria-pressed='true'] {
		border-color: var(--katago-edge);
		background: color-mix(in srgb, var(--katago) 30%, var(--surface));
		font-weight: 600;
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

	:global([data-design='oldschool']) .count {
		padding: 1px 8px;
	}

	:global([data-design='oldschool']) .count[aria-pressed='true'] {
		border-style: inset;
	}

	:global([data-design='oldschool']) .body {
		padding: 8px 10px 10px;
	}
</style>
