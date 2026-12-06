<script lang="ts">
	// A KGS game in its own window (gameWindows.ts, /partie?id=N), as in
	// CGoban. The window shares the KGS connection of the main window
	// (windowLink.ts). Closing it leaves a watched game at KGS; an own game
	// keeps running - KGS lets you come back to it.
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { app } from '#lib/app.svelte.ts';
	import { closeWhenSessionEnds } from '#lib/ui/closeOnSessionEnd.svelte.ts';
	import { isGamePlayer, isGamePlaying } from '#lib/model/game/index.ts';
	import { isOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import KgsGate from '#lib/ui/KgsGate.svelte';
	import Spinner from '#lib/ui/Spinner.svelte';
	import GameScreen from '#lib/ui/game/GameScreen.svelte';

	let gameId = $derived(Number(page.url.searchParams.get('id')));
	let game = $derived(Number.isFinite(gameId) ? (app.state.gamesById[gameId] ?? null) : null);
	let me = $derived(app.state.currentUser?.name ?? '');
	let mine = $derived(!!game && !!me && isGamePlayer(me, game.players));
	let playing = $derived(!!game && mine && isGamePlaying(game));
	let title = $derived.by(() => {
		const players = game?.players;
		const names = [players?.white?.name, players?.black?.name].filter(Boolean);
		return names.length ? names.join(' – ') : t('app.gameWindow.title');
	});

	// Logged out at KGS: this window closes (not while GoTV logs in again).
	closeWhenSessionEnds();

	// The game became a KGS review in a new channel (GAME_REVIEW): this
	// window goes on with the review.
	$effect(() => {
		const to = app.state.movedGames?.[gameId];
		if (to && to !== gameId) {
			const target = new URL(window.location.href);
			target.searchParams.set('id', String(to));
			window.location.replace(target.toString());
		}
	});

	// A game id KGS does not (or no longer) know: once the shared state is
	// there and a few seconds passed, say so instead of loading forever.
	let gone = $state(false);
	$effect(() => {
		if (game || !app.loggedIn || !app.state.initialized) {
			gone = false;
			return;
		}
		const timer = setTimeout(() => (gone = true), 5000);
		return () => clearTimeout(timer);
	});

	// This window shows the game: registered with the window that holds the
	// KGS connection, which joins it once and lets go when no window shows it
	// any more (AppActions.onViewGame).
	let viewing = false;
	$effect(() => {
		if (viewing || !game || !app.loggedIn || !app.started) return;
		viewing = true;
		app.viewGame(gameId);
	});

	onMount(() => {
		const leave = (closing: boolean) => {
			// Your own running game: closing its window leaves it (asked first,
			// +layout.svelte) - a reload comes back before that happens.
			const leaveOwn = closing && isOwnRunningGame(app.state, gameId);
			if (viewing && app.started) app.unviewGame(gameId, { leaveOwn });
			viewing = false;
		};
		const onPageHide = () => leave(true);
		window.addEventListener('pagehide', onPageHide);
		return () => {
			window.removeEventListener('pagehide', onPageHide);
			leave(false);
		};
	});
</script>

<svelte:head>
	<title>{title} – GoTV</title>
</svelte:head>

<KgsGate inWindow>
	{#if game}
		<GameScreen {game} {playing} inWindow />
	{:else if !Number.isFinite(gameId) || gameId <= 0 || gone}
		<p class="missing">{t('app.gameWindow.missing')}</p>
	{:else}
		<Spinner />
	{/if}
</KgsGate>

<style>
	.missing {
		margin: 24px;
	}
</style>
