<script lang="ts">
	// Beobachten (old WatchScreen): the running KGS games with a filter (room,
	// bots - remembered by the app), or the game being watched. A game of a
	// live broadcast shows its stream; the calendar events for that are
	// loaded once.
	import { t } from '#lib/i18n/index.svelte.ts';
	import { onMount } from 'svelte';
	import { app } from '#lib/app.svelte.ts';
	import { fetchTvEvents } from '#lib/model/tv.ts';
	import type { TvEvent } from '#lib/model/tv.ts';
	import KgsGate from '#lib/ui/KgsGate.svelte';
	import FollowedPlayers from '#lib/ui/user/FollowedPlayers.svelte';
	import MyTeamPanel from '#lib/ui/user/MyTeamPanel.svelte';
	import { followed } from '#lib/ui/user/followed.svelte.ts';
	import GameList from '#lib/ui/game/GameList.svelte';
	import GameListFilter from '#lib/ui/game/GameListFilter.svelte';
	import GameScreen from '#lib/ui/game/GameScreen.svelte';
	import WatchTiles from '#lib/ui/game/WatchTiles.svelte';
	import { filterGames } from '#lib/model/game/filter.ts';
	import {
		loadWatchView,
		saveWatchView,
		loadWatchPageSize,
		saveWatchPageSize,
		WATCH_TILE_PAGE_SIZES,
		type WatchTilePageSize,
		type WatchView
	} from '#lib/model/game/watchTiles.ts';
	import type { MessageKey } from '#lib/i18n/index.svelte.ts';
	import {
		loadBoardsMode,
		loadGameWindows,
		isBoardsWindowOpen,
		openBoardsWindow,
		saveBoardsMode
	} from '#lib/gameWindows.ts';

	let tvEvents: Array<TvEvent> = $state([]);
	let boardsRefused = $state(false);
	// The button shows only while an overview is open (it closes itself with
	// its last board); a closed window sends no event, so look once a second.
	let boardsOpen = $state(isBoardsWindowOpen());
	$effect(() => {
		const timer = setInterval(() => (boardsOpen = isBoardsWindowOpen()), 1000);
		return () => clearInterval(timer);
	});
	let boardsMode = $state(loadBoardsMode());
	let boardsFull = $state(false);

	let boardsAdded = $state(false);
	function select(id: number) {
		const result = app.watchGame(id, { toBoards: true });
		boardsFull = result === 'full';
		boardsAdded = result === 'added';
	}

	// Tiles with a small board (12 per page) or the list (user, 29.11.2026).
	const VIEWS: Array<[WatchView, MessageKey]> = [
		['tiles', 'app.watch.tiles'],
		['list', 'app.watch.list']
	];
	let view = $state(loadWatchView());
	let pageSize = $state(loadWatchPageSize());
	function selectPageSize(size: WatchTilePageSize) {
		pageSize = size;
		saveWatchPageSize(size);
	}
	function selectView(next: WatchView) {
		view = next;
		saveWatchView(next);
	}

	let appState = $derived(app.state);
	let tileGames = $derived(
		view === 'tiles'
			? filterGames(appState.activeGames, appState.watchFilter, appState.roomsById)
			: []
	);
	let activeGame = $derived(
		appState.watchGameId != null ? (appState.gamesById[appState.watchGameId] ?? null) : null
	);
	let hasGame = $derived(!!activeGame);

	onMount(() => {
		window.scrollTo(0, 0);
		fetchTvEvents()
			.then((events) => (tvEvents = events))
			.catch((err: unknown) => {
				console.warn('[tv] Failed to load live calendar events:', err);
			});
	});

	// Opening a game starts at the top of the page.
	$effect(() => {
		if (hasGame) window.scrollTo(0, 0);
	});
</script>

<svelte:head>
	<title>{t('app.watch.pageTitle')}</title>
</svelte:head>

<KgsGate>
	{#if activeGame}
		<GameScreen game={activeGame} {tvEvents} />
	{:else}
		{#if followed.names.length}
			<div class="WatchScreen-followed">
				<FollowedPlayers />
			</div>
		{/if}
		{#if loadGameWindows()}
			<MyTeamPanel />
		{/if}
		<section class="WatchScreen-list panel" aria-labelledby="watch-title">
			<div class="WatchScreen-head">
				<h1 id="watch-title" class="panel-title">{t('app.watch.title')}</h1>
				{#if loadGameWindows() && boardsOpen}
					<button
						type="button"
						class="button"
						title={t('app.boards.openHint')}
						onclick={() => (boardsRefused = !openBoardsWindow())}
					>
						{t('app.boards.open')}
					</button>
				{/if}
			</div>
			{#if loadGameWindows()}
				<label class="WatchScreen-mode">
					<input
						type="checkbox"
						checked={boardsMode}
						onchange={(event) => {
							boardsMode = event.currentTarget.checked;
							boardsFull = false;
							saveBoardsMode(boardsMode);
						}}
					/>
					<span>
						<span class="name">{t('app.boards.mode')}</span>
						<span class="muted">{t('app.boards.modeHint')}</span>
					</span>
				</label>
			{/if}
			{#if boardsRefused}
				<p class="muted WatchScreen-note" role="status">{t('game.screen.ownWindowRefused')}</p>
			{/if}
			{#if boardsAdded}
				<p class="WatchScreen-note" role="status">{t('app.boards.added')}</p>
			{/if}
			{#if boardsFull}
				<p class="WatchScreen-warn" role="status">{t('app.boards.fullOpened')}</p>
			{/if}
			<GameListFilter
				games={appState.activeGames}
				roomsById={appState.roomsById}
				filter={appState.watchFilter}
				onChange={app.actions.onShowGames}
			/>
			<div class="WatchScreen-view">
				<div class="WatchScreen-switch" role="group" aria-label={t('app.watch.view')}>
					{#each VIEWS as [id, label] (id)}
						<button
							type="button"
							class="WatchScreen-switch-item"
							class:WatchScreen-switch-item-active={view === id}
							aria-pressed={view === id}
							onclick={() => selectView(id)}
						>
							{t(label)}
						</button>
					{/each}
				</div>
				{#if view === 'tiles'}
					<div class="WatchScreen-switch" role="group" aria-label={t('app.watch.perPage')}>
						{#each WATCH_TILE_PAGE_SIZES as size (size)}
							<button
								type="button"
								class="WatchScreen-switch-item"
								class:WatchScreen-switch-item-active={pageSize === size}
								aria-pressed={pageSize === size}
								title={t('app.watch.perPage')}
								onclick={() => selectPageSize(size)}
							>
								{size}
							</button>
						{/each}
					</div>
					<span class="muted WatchScreen-view-hint">
						{t('app.watch.tilesHint', { count: pageSize })}
					</span>
				{/if}
			</div>
			{#if view === 'tiles'}
				<WatchTiles
					games={tileGames}
					resetKey={JSON.stringify(appState.watchFilter ?? null)}
					{pageSize}
					onSelect={select}
				/>
			{:else}
				<GameList
					games={appState.activeGames}
					filter={appState.watchFilter}
					roomsById={appState.roomsById}
					onSelect={select}
				/>
			{/if}
		</section>
	{/if}
</KgsGate>

<style>
	.WatchScreen-followed {
		margin-bottom: var(--gap);
	}

	.WatchScreen-list {
		max-width: 960px;
		margin: 0 auto;
	}

	.WatchScreen-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		padding-right: 12px;
	}

	.WatchScreen-mode {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		margin: 0 16px 10px;
	}

	.WatchScreen-mode input {
		flex: none;
		width: 18px;
		height: 18px;
		margin-top: 2px;
	}

	.WatchScreen-mode .name {
		display: block;
		font-weight: 600;
	}

	.WatchScreen-warn {
		margin: 0 16px 10px;
		padding: 8px 12px;
		border-radius: var(--radius-s);
		background: var(--warn-bg);
		color: var(--warn-ink);
	}

	.WatchScreen-note {
		margin: 0 16px 8px;
	}

	.WatchScreen-view {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 14px;
		margin: 0 16px 10px;
	}

	.WatchScreen-view-hint {
		font-size: 0.88em;
	}

	.WatchScreen-switch {
		display: inline-flex;
		padding: 3px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-pill);
		background: var(--surface);
	}

	.WatchScreen-switch-item {
		min-height: 32px;
		padding: 4px 16px;
		border: 0;
		border-radius: var(--radius-pill);
		background: none;
		color: var(--ink-soft);
		cursor: pointer;
	}

	.WatchScreen-switch-item-active {
		background: var(--accent);
		color: var(--accent-ink);
	}

	:global([data-design='oldschool']) .WatchScreen-switch {
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
	}

	:global([data-design='oldschool']) .WatchScreen-switch-item {
		min-height: 26px;
		padding: 2px 12px;
		border: 2px outset var(--bevel-face, #ece9e2);
		border-radius: 0;
		background: var(--button-bg);
		color: var(--ink);
	}

	:global([data-design='oldschool']) .WatchScreen-switch-item-active {
		border-style: inset;
		background: var(--accent-soft);
		font-weight: 700;
	}

	.WatchScreen-list .panel-title {
		padding-bottom: 10px;
	}

	:global([data-design='oldschool']) .WatchScreen-list .panel-title {
		padding-bottom: 3px;
	}
</style>
