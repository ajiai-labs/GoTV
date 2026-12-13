<script lang="ts">
	// The board of a broadcast next to its video in the small window (user,
	// 12.12.2026): the game chosen in the card, else the first running one,
	// lagging behind the game server like the card's (BoardDelay) so it never
	// shows a move before the video. Only the position - no KataGo, no
	// estimate: the game runs.
	import { onMount, untrack } from 'svelte';
	import { app } from '#lib/app.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { loadDelay } from '#lib/model/BoardDelay.ts';
	import { DelayBuffer } from '#lib/model/DelayBuffer.ts';
	import { getGameLine } from '#lib/model/game/tree.ts';
	import { ogsTvSource } from '#lib/model/OgsTvSource.ts';
	import { gameMatchesEvent, hasOgsBoard } from '#lib/model/tv.ts';
	import type { TvEvent } from '#lib/model/tv.ts';
	import type { GameChannel } from '#lib/model/types.ts';
	import BoardContainer from '#lib/ui/game/BoardContainer.svelte';

	const TICK_MS = 500;
	const GAME_TYPES = ['ranked', 'free', 'tournament'];

	let {
		event,
		board,
		delay: delaySeconds
	}: {
		event: TvEvent;
		board?: string | null;
		// seconds; without it the delay remembered for the channel
		delay?: number;
	} = $props();

	const keyOf = (game: GameChannel) => (game.tvSource || 'kgs') + '-' + String(game.id);

	// OGS: the same search as the card's (observeEvent).
	let ogsGame = $state.raw<GameChannel | null>(null);
	onMount(() => {
		if (!hasOgsBoard(event)) return;
		return ogsTvSource.observeEvent(event, (game) => {
			if (game) ogsGame = game;
		});
	});

	// KGS: the event's games in KGS's list (no request for that).
	let kgsGames = $derived(
		app.state.activeGames.filter(
			(game) =>
				game.event &&
				!game.deletedTime &&
				GAME_TYPES.includes(game.type) &&
				game.players?.black &&
				game.players?.white &&
				gameMatchesEvent(game, event, app.state.roomsById)
		)
	);
	let games = $derived([...kgsGames, ...(ogsGame ? [ogsGame] : [])]);
	let chosen = $derived(
		games.find((game) => keyOf(game) === board) ||
			games.find((game) => !game.over) ||
			games[0] ||
			null
	);
	let kgsId = $derived(chosen && chosen.tvSource !== 'ogs' ? chosen.id : null);
	// The moves come only while the game is observed, as in the card.
	$effect(() => {
		const id = kgsId;
		if (id === null || !app.started) return;
		// Another window holds the KGS connection (the stream window next to
		// the main window): registered there like a game window, so the game
		// stays observed when the card closes (Codex review, 13.12.2026).
		if (app.role === 'follower') {
			untrack(() => app.viewGame(id));
			return () => untrack(() => app.unviewGame(id));
		}
		return untrack(() => app.actions.onObserveTvGame(id));
	});
	let live = $derived.by(() => {
		if (!chosen) return null;
		return chosen.tvSource === 'ogs' ? chosen : (app.state.gamesById[chosen.id] ?? chosen);
	});

	// As it was delay seconds ago; nothing before that.
	const remembered = untrack(() => loadDelay(event));
	let delay = $derived((delaySeconds ?? remembered) * 1000);
	const buffer = new DelayBuffer<GameChannel>();
	let now = $state(Date.now());
	$effect(() => {
		if (!delay) return;
		const timer = setInterval(() => (now = Date.now()), TICK_MS);
		return () => clearInterval(timer);
	});
	let shown = $derived.by(() => {
		if (!live) return null;
		if (!delay) return live;
		if (buffer.latest() !== live) buffer.push(live, Date.now());
		return buffer.get(now, delay, true) ?? null;
	});
	// The newest move, whatever the board was showing before.
	let atLatest = $derived.by(() => {
		const tree = shown?.tree;
		if (!shown || !tree || typeof tree.activeNode !== 'number') return null;
		return {
			...shown,
			tree: {
				...tree,
				currentNode: tree.activeNode,
				currentLine: getGameLine(tree, tree.activeNode)
			}
		};
	});
	// The line goes on past the newest move where the game record already has more.
	let moves = $derived(
		atLatest ? Math.max(0, atLatest.tree.currentLine.indexOf(atLatest.tree.currentNode)) : 0
	);
	let names = $derived(
		atLatest
			? `${atLatest.players.black?.name ?? '?'} – ${atLatest.players.white?.name ?? '?'}`
			: ''
	);
</script>

<div class="mini-board">
	{#if atLatest}
		<div class="board"><BoardContainer game={atLatest} /></div>
		<p class="line">{names} · {t('tv.status.move', { move: moves })}</p>
	{:else}
		<p class="wait">{live ? t('tv.mini.boardDelayed') : t('tv.mini.boardWaiting')}</p>
	{/if}
</div>

<style>
	.mini-board {
		display: flex;
		flex-direction: column;
		width: 100%;
		height: 100%;
		background: var(--stage);
		color: var(--stage-ink);
	}

	/* As large as the square beside the video allows (BoardContainer). */
	.board {
		flex: 1;
		min-height: 0;
	}

	.line,
	.wait {
		margin: 0;
		padding: 2px 8px 4px;
		overflow: hidden;
		font-size: 0.78em;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.wait {
		margin: auto;
		white-space: normal;
		text-align: center;
	}
</style>
