<script lang="ts">
	// Brettübersicht (model/team.ts): several KGS games in one calm window,
	// apart from your own game - a team match or any games you follow, brought
	// in from Beobachten or a player's profile. Fixed boards; a click shows one
	// big - with the game's chat beside it, to read and write - Esc or "Alle
	// Bretter" goes back. The overview shows positions only; no analysis
	// anywhere (team matches forbid outside help, DGoB Bundesliga rules § 3).
	// New moves never bring this window to the front. Your own running game
	// can show as a framed preview first; a click on it brings back its own
	// window - you play only there.
	import { onMount } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { app } from '#lib/app.svelte.ts';
	import { closeWhenSessionEnds } from '#lib/ui/closeOnSessionEnd.svelte.ts';
	import { openGameWindow } from '#lib/gameWindows.ts';
	import { getGameLine, isGamePlayer, isGamePlaying } from '#lib/model/game/index.ts';
	import { TEAM_KEY, emptyBoards, loadBoards, removeBoard, saveBoards } from '#lib/model/team.ts';
	import type { TeamBoards } from '#lib/model/team.ts';
	import type { BoardMarkup, BoardState, GameChannel } from '#lib/model/types.ts';
	import Board from '#lib/ui/Board.svelte';
	import GameScreen from '#lib/ui/game/GameScreen.svelte';
	import KgsGate from '#lib/ui/KgsGate.svelte';
	import { accessNoticeDe, formatScoreDe } from '#lib/ui/game/gameText.ts';
	import { matchDayArchive, teamScore, type MatchDayGame } from '#lib/model/matchDay.ts';
	import { today } from '#lib/model/myTeam.ts';
	import { safeFileName } from '#lib/model/tournamentArchive.ts';
	import { myTeam } from '#lib/ui/user/myTeam.svelte.ts';

	const VIEW_KEY = 'gotv.teamView';
	const OWN_KEY = 'gotv.boardsOwnGame';

	let showOwn = $state(loadShowOwn());
	function loadShowOwn(): boolean {
		try {
			return localStorage.getItem(OWN_KEY) !== 'off';
		} catch {
			return true;
		}
	}
	function setShowOwn(on: boolean) {
		showOwn = on;
		try {
			localStorage.setItem(OWN_KEY, on ? 'on' : 'off');
		} catch {
			// not remembered without storage
		}
	}

	// Your own running game (joined at KGS) - also when its preview is off:
	// the team's score and the ZIP count it (Codex review, 05.12.2026).
	let myRunningGame = $derived.by(() => {
		const me = app.state.currentUser?.name;
		if (!me) return null;
		return (
			Object.values(app.state.gamesById).find(
				(game) =>
					!!app.state.channelMembership[game.id] &&
					isGamePlayer(me, game.players) &&
					isGamePlaying(game)
			) ?? null
		);
	});
	// ... shown as a framed preview.
	let ownGame = $derived.by(() => (!showOwn && !ownOnBoard ? null : myRunningGame));

	let boards: TeamBoards = $state(loadBoards());
	let big: number | null = $state(loadView());
	let refused = $state(false);

	function loadView(): number | null {
		try {
			const board = Number(localStorage.getItem(VIEW_KEY));
			return board > 0 ? board : null;
		} catch {
			return null;
		}
	}

	// The enlarged board is remembered, also after minimising or reopening.
	function show(board: number | null) {
		big = board;
		try {
			if (board) localStorage.setItem(VIEW_KEY, String(board));
			else localStorage.removeItem(VIEW_KEY);
		} catch {
			// not remembered without storage
		}
	}

	// All boards at once: off the overview, and KGS may let the games go.
	function clearAll() {
		boards = emptyBoards();
		saveBoards(boards);
		show(null);
		closeWhenEmpty();
	}

	function takeOff(board: number) {
		boards = removeBoard(boards, board);
		saveBoards(boards);
		if (big === board) show(null);
		closeWhenEmpty();
	}

	// The overview exists only while it has a board (user, 28.11.2026): it
	// opens with the first game clicked and goes with the last one (× or
	// "Alle entfernen"), so the window behind shows again. If your own game
	// is still shown as a preview, it asks first - not closed by accident.
	let askClose = $state(false);
	function closeWhenEmpty() {
		if (!boards.some((id) => id != null) && ownGame) askClose = true;
	}
	$effect(() => {
		if (!boards.some((id) => id != null) && !ownGame) window.close();
	});

	// Boards with their game (a list entry before joining has no moves yet).
	// Your own running game is never a board here (it would be playable): it
	// only shows as the framed preview, also when it was brought in by hand.
	let ownRunning = (game: GameChannel | undefined) => !!game && isMine(game) && isGamePlaying(game);
	let allBoards = $derived(
		boards
			.map((id, i) => ({
				board: i + 1,
				id,
				game: id != null ? app.state.gamesById[id] : undefined
			}))
			.filter((entry) => entry.id != null)
	);
	let shown = $derived(allBoards.filter((entry) => !ownRunning(entry.game)));
	let ownOnBoard = $derived(allBoards.some((entry) => ownRunning(entry.game)));
	// The boards fill the window: 1 alone, 2 side by side (one above the
	// other in a tall window), 3 and 4 two by two, 5 and 6 three by two, 7
	// (six boards and your own game) four by two.
	let innerWidth = $state(0);
	let innerHeight = $state(0);
	let grid = $derived.by(() => {
		const n = shown.length + (ownGame ? 1 : 0);
		if (n <= 1) return { cols: 1, rows: 1 };
		if (n === 2) return innerHeight > innerWidth ? { cols: 1, rows: 2 } : { cols: 2, rows: 1 };
		const tall = innerHeight > innerWidth;
		if (n <= 4) return { cols: 2, rows: 2 };
		if (n <= 6) return tall ? { cols: 2, rows: 3 } : { cols: 3, rows: 2 };
		return tall ? { cols: 2, rows: 4 } : { cols: 4, rows: 2 };
	});
	// One game only: shown large with chat at once - small boards to click
	// make sense from two games on (user, 28.11.2026).
	// (Until KGS has sent the game, its tile says it is loading.)
	// Your own game shown as a preview counts as a game.
	let single = $derived(shown.length === 1 && !!shown[0].game && !ownGame);
	let bigEntry = $derived(
		single ? shown[0] : big ? (shown.find((entry) => entry.board === big) ?? null) : null
	);

	// Logged out at KGS: this window closes (not while GoTV logs in again).
	closeWhenSessionEnds();

	// The games on the boards are registered as shown here with the window
	// that holds the KGS connection: it joins each once and lets go when no
	// window shows it any more - also when a board is taken off (×).
	let viewed: Array<number> = []; // not reactive: only bookkeeping
	function syncViews(ids: Array<number>) {
		for (const id of ids) {
			if (!viewed.includes(id)) app.viewGame(id);
		}
		for (const id of viewed) {
			if (!ids.includes(id)) app.unviewGame(id);
		}
		viewed = [...ids];
	}
	$effect(() => {
		if (!app.started || !app.loggedIn) return;
		syncViews(shown.flatMap(({ game }) => (game ? [game.id] : [])));
	});

	onMount(() => {
		// "Zur Brettübersicht" in another window changes the stored boards.
		const onStorage = (event: StorageEvent) => {
			if (event.key === TEAM_KEY) boards = loadBoards();
		};
		const onKey = (event: KeyboardEvent) => {
			// Esc in a text field or a dialog stays there.
			const target = event.target as HTMLElement | null;
			const typing =
				!!target?.closest('input, textarea, dialog, [role="dialog"]') ||
				!!document.querySelector('dialog[open]');
			if (event.key === 'Escape' && big && !typing) show(null);
		};
		const leave = () => {
			if (app.started) syncViews([]);
		};
		window.addEventListener('storage', onStorage);
		window.addEventListener('keydown', onKey);
		window.addEventListener('pagehide', leave);
		return () => {
			window.removeEventListener('storage', onStorage);
			window.removeEventListener('keydown', onKey);
			window.removeEventListener('pagehide', leave);
			leave();
		};
	});

	// Spieltag (user, 05.12.2026): the team's score over the boards and your
	// own game - which stays counted after it ended (its preview then goes) -
	// and the finished games as one ZIP. Results only, nothing for a running
	// game.
	let lastOwnId: number | null = $state(null);
	$effect(() => {
		if (myRunningGame) lastOwnId = myRunningGame.id;
	});
	let ownForScore = $derived(lastOwnId != null ? app.state.gamesById[lastOwnId] : undefined);
	let boardGames = $derived(
		shown.flatMap((entry) => (entry.game ? [{ board: entry.board, game: entry.game }] : []))
	);
	let score = $derived.by(() => {
		if (!myTeam.enabled) return null;
		const games = boardGames.map((entry) => entry.game);
		const own = ownForScore;
		const all = own && !games.some((game) => game.id === own.id) ? [...games, own] : games;
		return teamScore(all, myTeam.players);
	});
	let finished: Array<MatchDayGame> = $derived.by(() => {
		const done = boardGames
			.filter((entry) => entry.game.over && entry.game.tree)
			.map((entry) => ({
				label: t('app.boards.board', { board: String(entry.board) }),
				game: entry.game,
				result: entry.game.score != null ? formatScoreDe(entry.game.score) : ''
			}));
		const own = ownForScore;
		if (own?.over && own.tree && !done.some((item) => item.game.id === own.id)) {
			done.push({
				label: t('app.boards.ownGame'),
				game: own,
				result: own.score != null ? formatScoreDe(own.score) : ''
			});
		}
		return done;
	});

	function saveFinished() {
		const folder = t('app.boards.archiveFolder', { date: today() });
		const data = matchDayArchive(finished, folder, t('app.boards.archiveList'));
		if (!data) return;
		const url = URL.createObjectURL(new Blob([data], { type: 'application/zip' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = safeFileName(folder) + '.zip';
		document.body.append(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}

	function isMine(game: GameChannel): boolean {
		const me = app.state.currentUser?.name;
		return !!me && isGamePlayer(me, game.players);
	}

	// The latest position of a game (live), with its last-move mark.
	function position(game: GameChannel): { board: BoardState; markup: BoardMarkup } | null {
		const tree = game.tree;
		if (!tree) return null;
		// The latest move from KGS; a game without one: the end of its line.
		const node =
			typeof tree.activeNode === 'number'
				? tree.activeNode
				: (tree.currentLine?.[tree.currentLine.length - 1] ?? tree.currentNode);
		const state = tree.computedState?.[node] ?? tree.computedState?.[tree.currentNode];
		return state ? { board: state.board, markup: state.markup } : null;
	}

	function player(game: GameChannel, role: 'white' | 'black'): string {
		const p = game.players?.[role];
		return p ? p.name + (p.rank ? ` [${p.rank}]` : '') : '?';
	}

	function gameLine(game: GameChannel): string {
		return `${player(game, 'white')} – ${player(game, 'black')}`;
	}

	function stateLine(game: GameChannel): string {
		if (game.over && game.score != null) return formatScoreDe(game.score);
		// The move count of the list entry lags behind; the joined game's
		// moves are the real count.
		const line = game.tree ? getGameLine(game.tree, game.tree.activeNode).length - 1 : 0;
		return t('app.boards.move', { move: String(Math.max(game.moveNum ?? 0, line)) });
	}
</script>

<svelte:window bind:innerWidth bind:innerHeight />

<svelte:head>
	<title>{t('app.boards.title')} – GoTV</title>
</svelte:head>

<KgsGate inWindow>
	{#if bigEntry?.game}
		{@const game = bigEntry.game}
		<!-- The same game screen as a game window, with all it can do - right
		     under main, so it fills the window like a game window. -->
		<GameScreen
			{game}
			playing={isMine(game) && isGamePlaying(game)}
			inWindow
			overview
			onBack={single ? undefined : () => show(null)}
		/>
	{:else}
		<div class="boards">
			<header class="head">
				<h1>{t('app.boards.title')}</h1>
				{#if score}
					<span class="team-score" role="status">
						{t('app.boards.teamScore', {
							wins: score.wins,
							losses: score.losses
						})}{#if score.running}
							· {t('app.boards.teamRunning', { count: score.running })}{/if}
					</span>
				{/if}
				{#if finished.length}
					<button type="button" class="button" onclick={saveFinished}>
						{t('app.boards.saveFinished', { count: finished.length })}
					</button>
				{/if}
				<label class="own-switch">
					<input
						type="checkbox"
						checked={showOwn}
						onchange={(event) => setShowOwn(event.currentTarget.checked)}
					/>
					{t('app.boards.showOwn')}
				</label>
				{#if bigEntry}
					<button type="button" class="button" onclick={() => show(null)}>
						{t('app.boards.all')}
					</button>
				{/if}
				{#if shown.length}
					<button type="button" class="button" onclick={clearAll}>{t('app.boards.clear')}</button>
				{/if}
			</header>
			{#if askClose && ownGame}
				<div class="ask-close" role="alertdialog" aria-labelledby="ask-close-text">
					<p id="ask-close-text">{t('app.boards.askClose')}</p>
					<button type="button" class="button button-primary" onclick={() => window.close()}>
						{t('app.boards.close')}
					</button>
					<button type="button" class="button" onclick={() => (askClose = false)}>
						{t('app.boards.keepOpen')}
					</button>
				</div>
			{/if}
			{#if refused}
				<p class="muted" role="status">{t('game.screen.ownWindowRefused')}</p>
			{/if}

			{#if bigEntry}
				<!-- A board whose game is gone (an earlier KGS session). -->
				<section class="big">
					<p class="players">{t('app.boards.board', { board: String(bigEntry.board) })}</p>
					<p class="loading">{t('app.boards.gone')}</p>
					<div class="actions">
						<button
							type="button"
							class="button"
							onclick={() => bigEntry && takeOff(bigEntry.board)}
						>
							{t('app.boards.remove')}
						</button>
					</div>
				</section>
			{:else if shown.length || ownGame}
				<div class="grid" style:--cols={grid.cols} style:--rows={grid.rows}>
					{#if ownGame}
						{@const pos = position(ownGame)}
						<section class="tile own" aria-label={t('app.boards.own')}>
							<header><strong>{t('app.boards.own')}</strong></header>
							<div class="area">
								<button
									type="button"
									class="board-button own-button fit"
									title={t('app.boards.ownHint')}
									onclick={() => (refused = !openGameWindow(ownGame.id))}
								>
									{#if pos}
										<Board
											board={pos.board}
											markup={pos.markup}
											coordinates={false}
											label={`${t('app.boards.own')}: ${gameLine(ownGame)}, ${t('app.boards.ownHint')}`}
										/>
									{/if}
								</button>
							</div>
							<p class="players">{gameLine(ownGame)}</p>
							<p class="muted">{stateLine(ownGame)}</p>
						</section>
					{/if}
					{#each shown as entry (entry.board)}
						{@const game = entry.game}
						{@const pos = game ? position(game) : null}
						<section
							class="tile"
							aria-label={t('app.boards.board', { board: String(entry.board) })}
						>
							<header>
								<strong>{t('app.boards.board', { board: String(entry.board) })}</strong>
								<button
									type="button"
									class="remove"
									aria-label={t('app.boards.remove')}
									title={t('app.boards.remove')}
									onclick={() => takeOff(entry.board)}
								>
									×
								</button>
							</header>
							<div class="area">
								<button type="button" class="board-button fit" onclick={() => show(entry.board)}>
									{#if game && pos}
										<Board
											board={pos.board}
											markup={pos.markup}
											coordinates={false}
											label={`${gameLine(game)}, ${stateLine(game)}`}
										/>
									{:else}
										<span class="loading">
											{game
												? (accessNoticeDe(game) ?? t('app.boards.loading'))
												: t('app.boards.gone')}
										</span>
									{/if}
								</button>
							</div>
							{#if game}
								<p class="players">{gameLine(game)}</p>
								<p class="muted">{stateLine(game)}</p>
							{/if}
						</section>
					{/each}
				</div>
			{:else}
				<p class="empty">{t('app.boards.empty')}</p>
			{/if}
		</div>
	{/if}
</KgsGate>

<style>
	/* The whole window, whatever the layout around: the boards fill it. */
	.boards {
		position: fixed;
		inset: 0;
		display: flex;
		flex-direction: column;
		padding: 10px 14px 12px;
		background: var(--bg);
	}

	.head {
		flex: none;
		display: flex;
		align-items: center;
		gap: 10px;
		margin-bottom: 12px;
	}

	.head h1 {
		flex: 1;
		margin: 0;
		font-size: 1.15rem;
	}

	.team-score {
		font-weight: 650;
		white-space: nowrap;
	}

	.grid {
		flex: 1;
		min-height: 0;
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		grid-template-rows: repeat(var(--rows), minmax(0, 1fr));
		gap: 12px;
	}

	/* A square board as large as its area allows (width or height). */
	.area {
		flex: 1;
		min-height: 0;
		align-self: stretch;
		display: flex;
		align-items: center;
		justify-content: center;
		container-type: size;
	}

	.fit {
		width: min(100cqw, 100cqh);
	}

	.tile {
		display: flex;
		flex-direction: column;
		min-height: 0;
		gap: 6px;
		padding: 10px;
		border: 1px solid var(--panel-border);
		border-radius: var(--radius-m);
		background: var(--surface);
		box-shadow: var(--panel-shadow);
	}

	.tile header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	/* Your own game: framed, a click goes to its window. */
	.tile.own {
		border: 3px solid var(--accent);
	}

	.own-button {
		cursor: pointer;
	}

	.own-switch {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 0.9rem;
		color: var(--ink-soft);
	}

	.remove {
		border: 0;
		background: none;
		font-size: 1.2rem;
		line-height: 1;
		color: var(--ink-soft);
		cursor: pointer;
	}

	.board-button {
		display: block;
		padding: 0;
		border: 0;
		background: none;
		cursor: zoom-in;
	}

	.loading {
		display: block;
		padding: 40px 8px;
		text-align: center;
		color: var(--ink-soft);
	}

	.players {
		margin: 0;
		font-weight: 600;
	}

	.tile p {
		margin: 0;
	}

	.big {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
		align-items: center;
	}

	.actions {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
	}

	.ask-close {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2, 0.5rem);
		margin-bottom: var(--space-3, 0.75rem);
		padding: var(--space-2, 0.5rem) var(--space-3, 0.75rem);
		border: 1px solid var(--accent);
		border-radius: var(--radius, 8px);
		background: var(--surface);
	}

	.ask-close p {
		flex: 1 1 16rem;
		margin: 0;
	}

	.empty {
		color: var(--ink-soft);
	}
</style>
