<script lang="ts">
	// Beobachten as tiles: the tiles of the Turnierübersicht (BoardPreviewGrid),
	// all games one below the other, scrolled with the mouse (user,
	// 29.11.2026). KGS lists games without their position, so GoTV joins only
	// the games whose tile is on screen - registered as shown here with the
	// window holding the KGS connection, like a game window or the
	// Brettübersicht (AppActions.onViewGame: joins once, only games KGS still
	// lists, lets go a moment after the last view). Scrolled away or leaving
	// Beobachten lets them go; a tile keeps its last board meanwhile.
	import { onDestroy } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { app } from '#lib/app.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { WATCH_TILES_JOIN_DELAY_MS, gamesToJoin } from '#lib/model/game/watchTiles.ts';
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
	const onScreen = new SvelteSet<number>();

	// Which tiles are in the window (a little beyond its edges, so boards are
	// there when scrolled to). Observed afresh when the tiles change.
	$effect(() => {
		void tileIds;
		if (!container) return;
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const id = Number((entry.target as HTMLElement).dataset.gameId);
					if (entry.isIntersecting) onScreen.add(id);
					else onScreen.delete(id);
				}
			},
			{ rootMargin: '150px 0px' }
		);
		// Not cleared first: every observed tile reports at once whether it is
		// in view, and a moment of "nothing on screen" would restart the join
		// timer each time KGS adds or removes a game.
		for (const tile of container.querySelectorAll<HTMLElement>('[data-game-id]')) {
			observer.observe(tile);
		}
		return () => observer.disconnect();
	});

	let joinIds = $derived(gamesToJoin(shown, onScreen).join(','));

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
		const ids = joinIds ? joinIds.split(',').map(Number) : [];
		if (!app.loggedIn) return;
		const timer = setTimeout(() => syncViews(ids), WATCH_TILES_JOIN_DELAY_MS);
		return () => clearTimeout(timer);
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
