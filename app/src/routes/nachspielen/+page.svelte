<script lang="ts">
	// Nachspielen: the board large, beside it the game, variations, KataGo and
	// the curve; below the games played last and the tournament games.
	// Opens, in this order: ?sgf=<address>, the KGS game handed over after it
	// ended (app.state.tvReplayGameId), else the loader (file or SGF text).
	// &zug=<n> (a shared link) opens ?sgf= at move n of the main line;
	// ?katago=1 switches KataGo on for the handed-over KGS game - only once
	// that game is over (no help during a running game).
	import { isKgsRecordUrl, isRunningMatch } from '#lib/model/game/fairPlay.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { onDestroy, onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { app } from '#lib/app.svelte.ts';
	import { fetchTvEvents } from '#lib/model/tv.ts';
	import type { TvEvent } from '#lib/model/tv.ts';
	import type { GameChannel } from '#lib/model/types.ts';
	import { applyOgsLinks, loadOgsLinks } from '#lib/model/OgsLinks.ts';
	import { parseMoveParam } from '#lib/model/ReplayLink.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import { archiveRecordUrl } from '#lib/model/game/recordKey.ts';
	import SgfReplayView from '#lib/ui/tv/SgfReplayView.svelte';
	import RecentlyReplayed from '#lib/ui/tv/RecentlyReplayed.svelte';
	import RecentReplays from '#lib/ui/tv/RecentReplays.svelte';
	import ClassicGames from '#lib/ui/tv/ClassicGames.svelte';
	import TrainGameButton from '#lib/ui/training/TrainGameButton.svelte';
	import MyKgsGames from '#lib/ui/tv/MyKgsGames.svelte';
	import { isDesktop } from '#lib/config.ts';
	import HomeLink from '#lib/ui/HomeLink.svelte';

	// "Meine Partien auf KGS" (user, 09.12.2026): the own finished games from
	// the archive GoTV joins after the login - no extra request; the record
	// comes from KGS's SGF archive through the local server (desktop only).
	let me = $derived(
		isDesktop() && app.state.clientState?.status === 'loggedIn'
			? (app.state.currentUser?.name ?? null)
			: null
	);
	let myGames = $derived(me ? (app.state.gameSummariesByUser[me] ?? []) : []);

	// Calendar data and "now" are refreshed like the old TV screen did.
	const REFRESH_MS = 60000;

	// "Heute üben" moved to KataGo-Training (12.12.2026); old links lead there.
	$effect(() => {
		if (page.url.searchParams.get('wiederholen') !== '1') return;
		const target = new URL(resolve('/training'), window.location.href);
		target.searchParams.set('ueben', '1');
		// The path comes from resolve(); only the query is added.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(target.pathname + target.search, { replaceState: true }).catch(() => {});
	});

	let sgfUrl = $derived(page.url.searchParams.get('sgf') || null);
	// A KGS game record through the local server (own games, the profile's
	// "Mit KataGo analysieren"): only the analysis, the chat is on KGS.
	let isKgsGameRecord = $derived(isKgsRecordUrl(sgfUrl));
	// While a game from an address loads, the lists stay away (user,
	// 09.12.2026: they flashed up between the click and the board).
	let urlLoading = $state(false);
	let linkedMove = $derived(sgfUrl ? parseMoveParam(page.url.searchParams.get('zug')) : null);
	// "Lokal betrachten" of a watched game (app.openLocalCopy).
	let localCopy = $derived(sgfUrl ? null : app.localCopy);
	// An imported game from its kept copy (app.openSgfText).
	let sgfText = $derived(sgfUrl || localCopy ? null : app.sgfText);
	let replayGameId = $derived(localCopy || sgfText ? null : (app.state.tvReplayGameId ?? null));
	let replayGame = $derived(
		!sgfUrl && replayGameId ? (app.state.gamesById[replayGameId] ?? null) : null
	);
	let replayTree = $derived(replayGame?.tree ?? null);
	// Both ways in decide alike (Codex, 06.12.2026): no KataGo for a game that
	// is still being played; a finished archive game is free (fairPlay.ts).
	let replayRunning = $derived(
		!!replayGame && isRunningMatch(replayGame, app.state.archiveResults?.[replayGame.id])
	);
	// The local server of the desktop apps reads the archive (recordKey.ts).
	function recordOf(game: GameChannel | null | undefined): string | null {
		return game && isDesktop() ? archiveRecordUrl(game, app.state.gameSummariesByUser) : null;
	}
	// Asked for with the click ("Mit KataGo analysieren"): a KGS game that is
	// over, or a record of KGS's archive (finished games only).
	let replayKataGo = $derived(
		page.url.searchParams.get('katago') === '1' &&
			(isKgsGameRecord || (!!replayTree && !!replayGame?.over))
	);
	// "Ins Training aufnehmen": the archive address of the game shown.
	let trainUrl = $derived(
		isKgsGameRecord
			? sgfUrl
			: localCopy
				? localCopy.running
					? null
					: recordOf(app.state.gamesById[localCopy.gameId])
				: replayRunning
					? null
					: recordOf(replayGame)
	);
	let viewKey = $derived(
		sgfUrl
			? 'url:' + sgfUrl + (linkedMove === null ? '' : '@' + String(linkedMove))
			: localCopy
				? 'local-' + String(localCopy.serial)
				: sgfText
					? 'text-' + String(sgfText.serial)
					: replayTree
						? 'game-' + String(replayGameId)
						: 'manual'
	);

	// A game is open: the layout hides the top bar, this page shows the
	// small logo and "Zurück" instead.
	let boardOpen = $derived(!!sgfUrl || !!replayTree || !!localCopy || !!sgfText);
	// "Zurück" returns to where the game was opened from (calendar, game,
	// list); opened directly from a link, it goes to the Nachspielen lists.
	let cameFromApp = false;
	afterNavigate(({ from }) => {
		if (from) cameFromApp = true;
	});
	function onBack() {
		app.closeReplay();
		if (cameFromApp) {
			history.back();
		} else {
			goto(resolve('/nachspielen')).catch(() => {});
		}
	}

	let events = $state.raw<Array<TvEvent>>([]);
	let now = $state(Date.now());
	let mounted = true;
	let timer: ReturnType<typeof setInterval> | null = null;

	function loadEvents() {
		fetchTvEvents().then(
			(loaded) => {
				if (mounted) events = applyOgsLinks(loaded, loadOgsLinks());
			},
			(err: unknown) => {
				console.warn('[tv] Failed to load calendar events:', err);
			}
		);
	}

	onMount(() => {
		loadEvents();
		timer = setInterval(() => {
			now = Date.now();
			loadEvents();
		}, REFRESH_MS);
	});

	onDestroy(() => {
		mounted = false;
		if (timer) clearInterval(timer);
	});

	// The board sits above the game lists: bring it into view after a game
	// was opened from them.
	let replayElement: HTMLElement | undefined = $state();
	let scrollPending = false;

	function scrollToReplay() {
		void tick().then(() => replayElement?.scrollIntoView({ block: 'start' }));
	}

	function openReplay(url: string, options: { kataGo?: boolean } = {}) {
		if (url === sgfUrl) {
			scrollToReplay();
			return;
		}
		scrollPending = true;
		if (options.kataGo) app.openReplay(url, undefined, options);
		else app.openReplay(url);
	}

	// A classic game, at a famous move if asked.
	function openClassic(url: string, move?: number) {
		if (move === undefined) {
			openReplay(url);
			return;
		}
		scrollPending = true;
		app.openReplay(url, move);
		if (url === sgfUrl) scrollToReplay();
	}

	$effect(() => {
		void sgfUrl;
		if (scrollPending) {
			scrollPending = false;
			scrollToReplay();
		}
	});
</script>

<svelte:head>
	<title>{t('app.replay.pageTitle')}</title>
</svelte:head>

<h1 class="visually-hidden">{t('app.replay.title')}</h1>

<div class="page">
	{#if boardOpen}
		<div class="board-top">
			<HomeLink />
			<button type="button" class="button" onclick={onBack}>
				<span aria-hidden="true">‹</span>
				{t('app.replay.back')}
			</button>
			{#if trainUrl}<TrainGameButton url={trainUrl} />{/if}
		</div>
	{/if}
	<div class="replay" bind:this={replayElement}>
		{#key viewKey}
			{#if localCopy}
				<SgfReplayView
					initialTree={localCopy.tree}
					replayKey={'kgs-' + String(localCopy.gameId)}
					recordUrl={localCopy.running ? null : recordOf(app.state.gamesById[localCopy.gameId])}
					initialMove={localCopy.move}
					kataGoBlocked={localCopy.running}
					ownGameRunning={hasOwnRunningGame(app.state)}
				/>
			{:else if sgfText}
				<SgfReplayView
					initialText={sgfText.text}
					initialMove={sgfText.move}
					kataGo={!sgfText.blocked}
					kataGoBlocked={sgfText.blocked}
					ownGameRunning={hasOwnRunningGame(app.state)}
				/>
			{:else}
				<SgfReplayView
					initialUrl={sgfUrl}
					initialTree={replayTree}
					replayKey={replayTree ? 'kgs-' + String(replayGameId) : null}
					recordUrl={replayRunning ? null : recordOf(replayGame)}
					initialMove={linkedMove}
					kataGo={replayKataGo}
					kataGoBlocked={replayRunning}
					ownGameRunning={hasOwnRunningGame(app.state)}
					trainOnOpen={page.url.searchParams.get('training') === 'zuege'}
					noChat={isKgsGameRecord}
					bind:loading={urlLoading}
				/>
			{/if}
		{/key}
	</div>

	<!-- First your own finished KGS games (09.12.2026), then the tournaments
	     of the calendar, then AlphaGo and the classics
	     (user, 06.12.2026), then what you replayed. Not under a KGS
	     game being analysed (an own game after its end, "Lokal betrachten"):
	     there only the analysis counts (user, 06.12.2026). -->
	{#if !localCopy && !replayTree && !(sgfUrl && urlLoading)}
		<div class="lists">
			{#if me}
				<MyKgsGames
					games={myGames}
					{me}
					onOpen={(url: string) => openReplay(url, { kataGo: true })}
				/>
			{/if}
			<RecentReplays {events} {now} onOpenReplay={openReplay} />
			<ClassicGames group="alphago" onOpen={openClassic} />
			<ClassicGames group="history" onOpen={openClassic} />
			<RecentlyReplayed onOpenReplay={openReplay} refreshKey={sgfUrl} />
		</div>
	{/if}
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--gap);
	}

	.replay {
		scroll-margin-top: 8px;
	}

	.board-top {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.lists {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
		gap: var(--gap);
		align-items: start;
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
