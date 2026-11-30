<script lang="ts">
	// Beobachten as tiles: the tiles of the Turnierübersicht (BoardPreviewGrid),
	// all games one below the other, scrolled with the mouse (user,
	// 29.11.2026). KGS lists games without their position, so GoTV joins only
	// the games whose tile has been on screen a moment (model/game/watchTiles.ts)
	// - registered as shown here with the window holding the KGS connection,
	// like a game window or the Brettübersicht (AppActions.onViewGame: joins
	// once, only games KGS still lists, lets go a moment after the last view).
	// Up to 24 stay followed after scrolling away; leaving Beobachten lets all
	// go. A tile let go keeps its last board.
	import { onDestroy } from 'svelte';
	import { app } from '#lib/app.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { WATCH_TILES_TICK_MS, nextFollowed, readyTiles } from '#lib/model/game/watchTiles.ts';
	import type { GameChannel } from '#lib/model/types.ts';
	import BoardPreviewGrid from '#lib/ui/tv/BoardPreviewGrid.svelte';
	import { accessNoticeDe } from './gameText.ts';

	let {
		games,
		onSelect
	}: {
		// Filtered and sorted like the list.
		games: Array<GameChannel>;
		onSelect: (gameId: number) => unknown;
	} = $props();

	let shown = $derived(games.map((game) => app.state.gamesById[game.id] ?? game));
	// Strings, so list messages that change nothing on screen restart nothing.
	let tileIds = $derived(shown.map((game) => game.id).join(','));

	let container: HTMLElement | undefined = $state();
	// When each tile on screen came into view. Only the tick reads it, so it
	// is deliberately not reactive (scrolling would rerun effects for nothing).
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	const enteredAt = new Map<number, number>();

	// Which tiles are in the window (a little beyond its edges, so boards are
	// there when scrolled to). Observed afresh when the tiles change.
	$effect(() => {
		void tileIds;
		if (!container) return;
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const id = Number((entry.target as HTMLElement).dataset.gameId);
					if (!entry.isIntersecting) enteredAt.delete(id);
					else if (!enteredAt.has(id)) enteredAt.set(id, Date.now());
				}
			},
			{ rootMargin: '150px 0px' }
		);
		// Not cleared first: every observed tile reports at once whether it is
		// in view, and a tile already on screen keeps its time.
		for (const tile of container.querySelectorAll<HTMLElement>('[data-game-id]')) {
			observer.observe(tile);
		}
		return () => observer.disconnect();
	});

	let viewed: Array<number> = []; // not reactive: only bookkeeping
	function syncViews(ids: Array<number>) {
		if (!app.started) return;
		for (const id of ids) {
			if (!viewed.includes(id)) app.viewGame(id);
		}
		for (const id of viewed) {
			if (!ids.includes(id)) app.unviewGame(id);
		}
		viewed = [...ids];
	}

	$effect(() => {
		if (!app.loggedIn) return;
		const timer = setInterval(() => {
			const listed = new Set(shown.map((game) => game.id));
			const next = nextFollowed(viewed, readyTiles(shown, enteredAt, Date.now()), listed);
			if (next.join(',') !== viewed.join(',')) syncViews(next);
		}, WATCH_TILES_TICK_MS);
		return () => clearInterval(timer);
	});

	onDestroy(() => syncViews([]));
</script>

<div class="WatchTiles" bind:this={container}>
	{#if games.length}
		<p class="WatchTiles-count muted">{t('app.watch.count', { count: games.length })}</p>
		<BoardPreviewGrid
			games={shown}
			selectedKey={null}
			getKey={(game: GameChannel) => String(game.id)}
			onSelect={(gameId: number) => onSelect(gameId)}
			showSource={false}
			emptyText={(game: GameChannel) => accessNoticeDe(game) ?? t('app.watch.boardLoading')}
		/>
	{:else}
		<p class="WatchTiles-empty muted">{t('play.list.empty')}</p>
	{/if}
</div>

<style>
	.WatchTiles {
		padding: 0 16px 16px;
	}

	/* Big tiles (user, 30.11.2026: half as many on screen - each board has to
	   be asked of KGS one after the other, many at once took a while). */
	.WatchTiles :global(.BoardPreview-grid) {
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 10px;
	}

	.WatchTiles-count {
		margin: 0 0 4px;
		font-size: 0.88em;
	}

	.WatchTiles-empty {
		margin: 8px 0;
	}
</style>
