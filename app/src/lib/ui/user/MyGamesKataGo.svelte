<script lang="ts">
	// "Meine letzten 10 Partien mit KataGo" (own profile, Statistik): each of
	// the last finished games evaluated like "Ganze Partie auswerten" - the
	// phase where I lose the most and my three costliest mistakes to open
	// (model/myGames.ts). Runs on request, can be stopped.
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onDestroy } from 'svelte';
	import { locale, t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import {
		VERIFY_CANDIDATES,
		findMistakes,
		getKataGoEngine,
		type GameMistake
	} from '#lib/model/KataGoEngine.ts';
	import {
		recentOwnGames,
		localSgfUrl,
		ownMistakeCandidates,
		summarizeMyGames,
		type GamePhase,
		type MyGamesReport
	} from '#lib/model/myGames.ts';
	import { parseSgf } from '#lib/model/sgf.ts';
	import type { GameSummary } from '#lib/model/types.ts';
	import { formatLocaleDateTime } from '#lib/util/date.ts';

	let { games, me }: { games: Array<GameSummary>; me: string } = $props();

	const MIN_POINTS = 2;
	const PHASES: Array<[GamePhase, MessageKey]> = [
		['opening', 'chat.myGames.opening'],
		['middle', 'chat.myGames.middle'],
		['endgame', 'chat.myGames.endgame']
	];

	let status: 'idle' | 'running' | 'ready' = $state('idle');
	let progress = $state({ game: 0, total: 0 });
	let report: MyGamesReport | null = $state(null);
	let failed = $state(0);
	let stop = false;

	onDestroy(() => {
		stop = true;
	});

	async function run() {
		const chosen = recentOwnGames(games, me);
		const engine = getKataGoEngine();
		const results: Array<{ summary: GameSummary; mistakes: Array<GameMistake> }> = [];
		stop = false;
		failed = 0;
		status = 'running';
		progress = { game: 0, total: chosen.length };
		for (const [index, { summary, color }] of chosen.entries()) {
			if (stop) break;
			progress = { game: index + 1, total: chosen.length };
			try {
				const response = await fetch(localSgfUrl(summary));
				if (!response.ok) throw new Error(String(response.status));
				const tree = parseSgf(await response.text());
				const evals = await engine.evaluateGame(
					tree,
					() => {},
					() => stop
				);
				if (!evals) break;
				// All mistakes of the game (still sorted), then the own ones.
				const mine = ownMistakeCandidates(
					findMistakes(evals, tree, evals.length),
					color,
					VERIFY_CANDIDATES
				);
				const verified = await engine.verifyMistakes(
					tree,
					mine,
					() => {},
					() => stop
				);
				if (!verified) break;
				results.push({
					summary,
					mistakes: verified.filter((mistake) => mistake.pointsLost >= MIN_POINTS)
				});
			} catch {
				failed++;
			}
		}
		if (stop && !results.length) {
			status = 'idle';
			return;
		}
		report = summarizeMyGames(results);
		status = 'ready';
	}

	function points(value: number): string {
		return value.toLocaleString(locale(), { maximumFractionDigits: 1 });
	}

	let worstPhase = $derived.by(() => {
		if (!report) return null;
		const byPhase = report.byPhase;
		const best = PHASES.reduce((a, b) => (byPhase[b[0]].points > byPhase[a[0]].points ? b : a));
		return byPhase[best[0]].points > 0 ? best[1] : null;
	});

	function opponent(mistake: { summary: GameSummary; color: string }): string {
		const other = mistake.summary.players?.[mistake.color === 'black' ? 'white' : 'black'];
		return other?.name ?? '?';
	}

	function open(sgfUrl: string, move: number) {
		const target = new URL(resolve('/nachspielen'), window.location.href);
		target.searchParams.set('sgf', sgfUrl);
		target.searchParams.set('zug', String(Math.max(0, move - 1)));
		target.searchParams.set('katago', '1');
		// The path comes from resolve(); only the query is added.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(target.pathname + target.search).catch(() => {});
	}
</script>

<section class="MyGames" aria-labelledby="my-games-title">
	<h4 id="my-games-title">{t('chat.myGames.title')}</h4>
	{#if status === 'idle'}
		<p class="muted">{t('chat.myGames.hint')}</p>
		<button type="button" class="button" onclick={run}>{t('chat.myGames.start')}</button>
	{:else if status === 'running'}
		<p role="status">
			{t('chat.myGames.running', { game: progress.game, total: progress.total })}
			<button type="button" class="link" onclick={() => (stop = true)}>{t('replay.cancel')}</button>
		</p>
	{:else if report}
		<p>
			{t('chat.myGames.done', { count: report.games })}
			{#if worstPhase}<strong>{t('chat.myGames.worst', { phase: t(worstPhase) })}</strong>{/if}
		</p>
		<ul class="MyGames-phases">
			{#each PHASES as [phase, label] (phase)}
				<li>
					<span class="label">{t(label)}</span>
					{t('chat.myGames.phaseLine', {
						mistakes: report.byPhase[phase].mistakes,
						points: points(report.byPhase[phase].points)
					})}
				</li>
			{/each}
		</ul>
		{#if report.worst.length}
			<p class="MyGames-sub">{t('chat.myGames.costliest')}</p>
			<ul class="MyGames-worst">
				{#each report.worst as mistake (mistake.sgfUrl + mistake.move)}
					<li>
						{t('chat.myGames.mistake', {
							move: mistake.move,
							opponent: opponent(mistake),
							date: formatLocaleDateTime(mistake.summary.timestamp),
							points: points(mistake.pointsLost)
						})}
						<button type="button" class="link" onclick={() => open(mistake.sgfUrl, mistake.move)}>
							{t('chat.myGames.open')}
						</button>
					</li>
				{/each}
			</ul>
		{/if}
		{#if failed}<p class="muted">{t('chat.myGames.failed', { count: failed })}</p>{/if}
		<button type="button" class="link" onclick={run}>{t('chat.myGames.again')}</button>
	{/if}
</section>

<style>
	.MyGames {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin-top: 12px;
		padding-top: 10px;
		border-top: 1px solid var(--rule);
	}

	.MyGames h4,
	.MyGames p,
	.MyGames ul {
		margin: 0;
	}

	.MyGames ul {
		display: flex;
		flex-direction: column;
		gap: 3px;
		padding: 0;
		list-style: none;
		font-size: 0.92em;
	}

	.MyGames .label {
		display: inline-block;
		min-width: 9em;
		font-weight: 600;
	}

	.MyGames .button {
		align-self: flex-start;
	}

	.MyGames .link {
		padding: 0;
		border: 0;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
		font: inherit;
	}

	.MyGames-sub {
		margin-top: 4px;
		font-weight: 600;
	}
</style>
