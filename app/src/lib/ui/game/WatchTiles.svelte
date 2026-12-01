<script lang="ts">
	// Browsing never joins a KGS game. A tile can use an already known board;
	// clicking it uses the same watch action as clicking a game in the list.
	import { app } from '#lib/app.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import {
		WATCH_TILES_PER_PAGE,
		watchTilePage,
		watchTilePages
	} from '#lib/model/game/watchTiles.ts';
	import type { GameChannel } from '#lib/model/types.ts';
	import BoardPreviewGrid from '#lib/ui/tv/BoardPreviewGrid.svelte';
	import { followed } from '#lib/ui/user/followed.svelte.ts';
	import { gameTension } from '#lib/model/game/tension.ts';
	import { accessNoticeDe } from './gameText.ts';

	let {
		games,
		resetKey,
		pageSize = WATCH_TILES_PER_PAGE,
		onSelect
	}: {
		// Filtered and sorted like the list.
		games: Array<GameChannel>;
		// A changed filter or page size starts again on the first page.
		resetKey: string;
		pageSize?: number;
		onSelect: (gameId: number) => unknown;
	} = $props();

	let page = $state(0);
	$effect(() => {
		void resetKey;
		void pageSize;
		page = 0;
	});

	// Games of followed players first (user, 01.12.2026), so they are on page
	// one; otherwise the order of the list.
	let ordered = $derived.by(() => {
		if (!followed.names.length) return games;
		const isFollowedGame = (game: GameChannel) =>
			[game.players?.black?.name, game.players?.white?.name].some(
				(name) => !!name && followed.has(name)
			);
		return [...games.filter(isFollowedGame), ...games.filter((game) => !isFollowedGame(game))];
	});
	let pages = $derived(watchTilePages(games.length, pageSize));
	let current = $derived(Math.min(page, pages - 1));
	let shown = $derived(
		watchTilePage(ordered, current, pageSize).map((game) => app.state.gamesById[game.id] ?? game)
	);
</script>

{#snippet pager()}
	<div class="WatchTiles-pager">
		<button
			type="button"
			class="button"
			disabled={current === 0}
			onclick={() => (page = current - 1)}
		>
			{t('app.watch.prev')}
		</button>
		<span class="muted" aria-live="polite">
			{t('app.watch.page', { page: current + 1, pages, count: games.length })}
		</span>
		<button
			type="button"
			class="button"
			disabled={current >= pages - 1}
			onclick={() => (page = current + 1)}
		>
			{t('app.watch.next')}
		</button>
	</div>
{/snippet}

<div class="WatchTiles">
	{#if games.length}
		<BoardPreviewGrid
			games={shown}
			selectedKey={null}
			getKey={(game: GameChannel) => String(game.id)}
			onSelect={(gameId: number) => onSelect(gameId)}
			showSource={false}
			isMarked={(name: string) => followed.has(name)}
			badge={(game: GameChannel) => {
				const tension = gameTension(game);
				return tension ? t(`app.watch.tension.${tension}`) : null;
			}}
			emptyText={(game: GameChannel) =>
				accessNoticeDe(game) ??
				// GoTV never joins a finished game (KGS logs out) - no board will come.
				(game.over ? t('app.watch.boardOver') : t('tv.preview.boardAfterClick'))}
		/>
		{#if pages > 1}
			{@render pager()}
		{/if}
	{:else}
		<p class="WatchTiles-empty muted">{t('play.list.empty')}</p>
	{/if}
</div>

<style>
	.WatchTiles {
		padding: 0 16px 16px;
	}

	.WatchTiles :global(.BoardPreview-grid) {
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 10px;
	}

	.WatchTiles-pager {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 8px 14px;
		margin-top: 4px;
	}

	.WatchTiles-empty {
		margin: 8px 0;
	}
</style>
