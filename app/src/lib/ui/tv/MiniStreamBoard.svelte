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
	import GameBoardNav from '#lib/ui/game/GameBoardNav.svelte';

	const TICK_MS = 500;
	const GAME_TYPES = ['ranked', 'free', 'tournament'];

	let {
		event,
		board,
		delay: delaySeconds,
		nav = false
	}: {
		event: TvEvent;
		board?: string | null;
		// seconds; without it the delay remembered for the channel
		delay?: number;
		// The move bar under the board (the stream's own window). Not in the
		// small window: its arrow keys would step the board of the page behind.
		nav?: boolean;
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
	// The moves up to the newest one shown: the record may already have more.
	let newest = $derived(shown?.tree?.activeNode);
	let line = $derived.by(() => {
		const tree = shown?.tree;
		if (!tree || typeof newest !== 'number') return null;
		const whole = getGameLine(tree, newest);
		return whole.slice(0, whole.indexOf(newest) + 1);
	});
	// Stepped back with the move bar; null follows the newest move. Belongs to
	// one game: the next one of a series starts at its newest move.
	let stepped = $state.raw<{ game: string; node: number } | null>(null);
	let current = $derived(
		stepped && shown && line && stepped.game === keyOf(shown) && line.includes(stepped.node)
			? stepped.node
			: newest
	);
	function goTo(node: number) {
		stepped = shown && node !== newest ? { game: keyOf(shown), node } : null;
	}
	let atMove = $derived.by(() => {
		if (!shown?.tree || !line || typeof current !== 'number') return null;
		return { ...shown, tree: { ...shown.tree, currentNode: current, currentLine: line } };
	});
	let moves = $derived(line ? line.length - 1 : 0);
	let names = $derived(
		atMove ? `${atMove.players.black?.name ?? '?'} – ${atMove.players.white?.name ?? '?'}` : ''
	);
</script>

<div class="mini-board">
	{#if atMove}
		<div class="board"><BoardContainer game={atMove} /></div>
		{#if nav}
			<div class="moves">
				<GameBoardNav
					nodeId={current}
					currentLine={line}
					onChangeCurrentNode={goTo}
					live={!atMove.over}
				/>
			</div>
			<p class="line names">
				{current === newest ? names : `${names} · ${t('tv.mini.gameAt', { move: moves })}`}
			</p>
		{:else}
			<p class="line">{names} · {t('tv.status.move', { move: moves })}</p>
		{/if}
	{:else}
		<p class="wait">{live ? t('tv.mini.boardDelayed') : t('tv.mini.boardWaiting')}</p>
	{/if}
</div>

<style>
	.mini-board {
		display: flex;
		flex-direction: column;
		justify-content: center;
		width: 100%;
		height: 100%;
		container-type: size;
		background: var(--stage);
		color: var(--stage-ink);
	}

	/* A square as wide as the place beside the video, smaller where the height
	   is missing (BoardContainer); what stands below follows right under it. */
	.board {
		flex: 0 1 100cqw;
		min-height: 0;
	}

	/* On the dark ground of the video. */
	.moves {
		--ink-soft: var(--stage-ink);

		flex: none;
		padding: 0 8px;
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

	.names {
		text-align: center;
	}

	.wait {
		margin: auto;
		white-space: normal;
		text-align: center;
	}
</style>
