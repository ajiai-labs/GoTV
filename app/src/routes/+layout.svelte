<script lang="ts">
	import { t } from '#lib/i18n/index.svelte.ts';
	import '../app.css';
	import logo from '#lib/assets/gotv-logo.svg';
	import { onMount } from 'svelte';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { app, currentPath } from '#lib/app.svelte.ts';
	import { config, isDesktop } from '#lib/config.ts';
	import { registerServiceWorker } from '#lib/util/serviceWorker.ts';
	import UnseenBadge from '#lib/ui/UnseenBadge.svelte';
	import UserName from '#lib/ui/UserName.svelte';
	import OfflineAlert from '#lib/ui/OfflineAlert.svelte';
	import UserDetailsModal from '#lib/ui/user/UserDetailsModal.svelte';
	import FeedbackModal from '#lib/ui/FeedbackModal.svelte';
	import UnderConstructionModal from '#lib/ui/UnderConstructionModal.svelte';
	import LiveStreamPlayer from '#lib/ui/tv/LiveStreamPlayer.svelte';
	import { liveStream } from '#lib/ui/tv/liveStream.svelte.ts';
	import ReminderWatcher from '#lib/ui/tv/ReminderWatcher.svelte';
	import FollowWatcher from '#lib/ui/user/FollowWatcher.svelte';
	import MyTeamWatcher from '#lib/ui/user/MyTeamWatcher.svelte';
	import MyTeamBanner from '#lib/ui/user/MyTeamBanner.svelte';
	import FavoriteRoomsWatcher from '#lib/ui/chat/FavoriteRoomsWatcher.svelte';
	import HomeScreenHint from '#lib/ui/HomeScreenHint.svelte';
	import DesktopUpdateBanner from '#lib/ui/update/DesktopUpdateBanner.svelte';
	import ScriptUpdateBanner from '#lib/ui/update/ScriptUpdateBanner.svelte';
	import { DESKTOP_VERSION } from '#lib/desktopUpdate.ts';
	import MailboxNotice from '#lib/ui/community/MailboxNotice.svelte';
	import { learnMenu } from '#lib/ui/learnMenu.svelte.ts';
	import { effectiveNavOrder, navOrder } from '#lib/ui/navOrder.svelte.ts';
	import type { NavOrder } from '#lib/ui/navOrder.svelte.ts';
	import { fetchTvEvents, hasLiveBroadcast } from '#lib/model/tv.ts';
	import type { TvEvent } from '#lib/model/tv.ts';
	import type { LayoutProps } from './$types';
	import { taskById } from '#lib/model/learn/tasks.ts';
	import { asksBeforeClose, joinWindowFamily } from '#lib/windowFamily.ts';
	import { trainingNews } from '#lib/ui/training/ownGames.svelte.ts';
	import { trainingRun } from '#lib/ui/training/trainingRun.svelte.ts';
	import { hasOwnRunningGame, isOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import { getKataGoEngine } from '#lib/model/KataGoEngine.ts';

	let { children }: LayoutProps = $props();

	const tvSections = [
		{ path: '/', name: 'app.nav.live' },
		{ path: '/kalender', name: 'app.nav.calendar' },
		{ path: '/kanaele', name: 'app.nav.channels' },
		{ path: '/nachspielen', name: 'app.nav.replay' },
		{ path: '/training', name: 'app.nav.training' },
		{ path: '/lernen', name: 'app.nav.learn' }
	] as const;

	const kgsSections = [
		{ path: '/beobachten', name: 'app.nav.watch', badge: null },
		{ path: '/spielen', name: 'app.nav.play', badge: 'play' },
		{ path: '/chat', name: 'app.nav.chat', badge: 'chat' },
		{ path: '/suche', name: 'app.nav.search', badge: null }
	] as const;

	// "Live" lights up while a broadcast runs (same rule as the Live page), so
	// it is noticed also when the KGS order puts it further back.
	let tvEvents: Array<TvEvent> = $state([]);
	let now = $state(Date.now());
	let liveNow = $derived(
		hasLiveBroadcast(app.state.activeGames, tvEvents, app.state.roomsById, new Date(now))
	);
	// The KGS order switches to the GoTV order while a broadcast is on. Not
	// while the pointer is on the menu - an item must not move under a click.
	let pointerOnNav = $state(false);
	let shownOrder: NavOrder = $state(navOrder.current);
	$effect(() => {
		const wanted = effectiveNavOrder(navOrder.current, liveNow);
		if (!pointerOnNav) shownOrder = wanted;
	});

	function refreshLive() {
		now = Date.now();
		fetchTvEvents()
			.then((events) => (tvEvents = events))
			.catch(() => {
				// no calendar (offline): no light
			});
	}
	onMount(() => {
		refreshLive();
		const timer = setInterval(refreshLive, 60000);
		return () => clearInterval(timer);
	});

	// A livestream goes on in a small window when its page is left.
	onNavigate(({ from, to }) => {
		liveStream.leavingPage = from?.url.pathname !== to?.url.pathname;
	});
	afterNavigate(() => {
		liveStream.leavingPage = false;
	});

	onMount(() => {
		app.start();
		registerServiceWorker();
	});

	// The main window and its game windows / board overview (windowFamily.ts,
	// user 28.11.2026): closing the main window with others open asks first,
	// so does closing the last GoTV window while logged in (06.12.2026);
	// once it is gone they close too - except the window of your own running
	// game, which offers to open the main window again.
	let mainGone = $state(false);
	onMount(() => {
		// The stream window lives on its own: no question, no closing with
		// the main window (it needs no KGS).
		if (page.route.id === '/stream') return;
		const child = page.route.id === '/partie' || page.route.id === '/bretter';
		const family = joinWindowFamily(
			child ? 'child' : 'main',
			() => {
				const id = Number(page.url.searchParams.get('id'));
				const ownGame = page.route.id === '/partie' && id > 0 && isOwnRunningGame(app.state, id);
				if (ownGame) mainGone = true;
				else window.close();
			},
			() => (mainGone = false)
		);
		const beforeUnload = (event: BeforeUnloadEvent) => {
			const id = Number(page.url.searchParams.get('id'));
			const ask = asksBeforeClose({
				kind: child ? 'child' : 'main',
				mainWindows: family.count('main'),
				childWindows: family.count('child'),
				loggedIn: app.state.clientState.status === 'loggedIn',
				// Your own running game in this window (its own window, or shown
				// here under Spielen): ask (user, 06.12.2026: wherever it runs).
				ownGame:
					(page.route.id === '/partie' && id > 0 && isOwnRunningGame(app.state, id)) ||
					(page.route.id === '/spielen' &&
						typeof app.state.playGameId === 'number' &&
						isOwnRunningGame(app.state, app.state.playGameId))
			});
			if (!ask) return;
			event.preventDefault();
			event.returnValue = ''; // older Chromium needs it for the question
		};
		const leave = () => family.leave();
		window.addEventListener('beforeunload', beforeUnload);
		window.addEventListener('pagehide', leave);
		return () => {
			window.removeEventListener('beforeunload', beforeUnload);
			window.removeEventListener('pagehide', leave);
			family.leave();
		};
	});

	// The old app's "nav" follows the page (links, back/forward).
	$effect(() => {
		void page.url.pathname;
		app.syncNav(currentPath());
	});

	// Clicking "Beobachten" again while a game is open goes back to the list,
	// as the old app's second click on "Watch" did (AppActions.onChangeNav).
	function onReselect(path: string) {
		if (path === '/beobachten' && isCurrent(path) && app.started) {
			app.actions.onChangeNav('watch', { push: false });
		}
	}

	function isCurrent(path: string): boolean {
		void page.url.pathname;
		const here = currentPath();
		return path === '/' ? here === '/' : here === path || here.startsWith(path + '/');
	}

	let appState = $derived(app.state);
	// KataGo-Training: a quiet number for new games or exercises due. Nothing
	// is computed or fetched for it.
	let news = $derived(trainingNews(now));
	// Your own game comes first: an evaluation of old games ends at once.
	$effect(() => {
		const playing = hasOwnRunningGame(appState);
		if (playing && trainingRun.running) trainingRun.ownGameBegan();
		getKataGoEngine().setLocked(playing);
	});
	// An exercise of KataGo-Training ("Heute üben", "Zählen üben") is on the board.
	let practising = $derived(
		page.route.id === '/training' &&
			(page.url.searchParams.get('ueben') === '1' || page.url.searchParams.get('zaehlen') === '1')
	);
	// Go lernen: a task is open (its board).
	let learning = $derived(
		page.route.id === '/lernen' && !!taskById(page.url.searchParams.get('a'))
	);
	let wideBoard = $derived(
		page.route.id === '/nachspielen' ||
			practising ||
			learning ||
			page.route.id === '/partie' ||
			page.route.id === '/bretter' ||
			page.route.id === '/stream' ||
			(!config.guestOnly &&
				!!appState.currentUser &&
				((page.route.id === '/beobachten' &&
					appState.watchGameId != null &&
					!!appState.gamesById[appState.watchGameId]) ||
					(page.route.id === '/spielen' &&
						appState.playGameId != null &&
						!!appState.gamesById[appState.playGameId])))
	);
	// A board is open (own game, watching, a loaded replay): no top bar, like a
	// separate game window. The board pages show a small logo instead (HomeLink).
	// A game in its own window (/partie) or the Brettübersicht (/bretter):
	// only that, no top bar.
	let gameWindow = $derived(
		page.route.id === '/partie' || page.route.id === '/bretter' || page.route.id === '/stream'
	);
	// Windows that only mirror the KGS connection of another one: no second
	// notification, reminder or profile dialog from them.
	let mirror = $derived(app.role === 'follower' || gameWindow);
	// A profile shows in the window where its name was clicked.
	let showDetails = $derived.by(() => {
		const request = appState.userDetailsRequest;
		if (!request) return false;
		return app.role === 'follower'
			? request.name === app.detailsHere
			: request.name !== app.detailsElsewhere;
	});
	let boardOpen = $derived(
		gameWindow ||
			(page.route.id === '/nachspielen' &&
				(!!page.url.searchParams.get('sgf') ||
					!!app.localCopy ||
					(appState.tvReplayGameId != null && !!appState.gamesById[appState.tvReplayGameId]))) ||
			(wideBoard && page.route.id !== '/nachspielen')
	);

	// Unseen chat messages: direct messages count "major", rooms "minor".
	let chatBadge = $derived.by(() => {
		let major = 0;
		let minor = 0;
		for (const [id, convo] of Object.entries(appState.conversationsById)) {
			const chan = appState.channelMembership[id];
			if (!chan || (chan.type !== 'room' && chan.type !== 'conversation')) continue;
			if (!convo.unseenCount) continue;
			if (convo.user) major += convo.unseenCount;
			else minor += convo.unseenCount;
		}
		return { major, minor };
	});

	// The challenge being negotiated: received proposals and its chat.
	let playBadge = $derived.by(() => {
		const challenge = appState.playChallengeId
			? appState.gamesById[appState.playChallengeId]
			: null;
		if (!challenge) return { major: 0, minor: 0 };
		return {
			major: challenge.receivedProposals ? challenge.receivedProposals.length : 0,
			minor: appState.conversationsById[challenge.id]?.unseenCount ?? 0
		};
	});

	// Chat, Beobachten and Spielen fill the window height (iPad, no scrolling):
	// no footer there - but only when they do: in the web version and before
	// logging in they show a short note, and the GitHub line belongs under it
	// (user, 28.11.2026). Game windows and the board overview never have it.
	const WINDOW_PAGES = ['/partie', '/bretter', '/stream'];
	const FULL_HEIGHT_PAGES = ['/chat', '/beobachten', '/spielen'];
	let showFooter = $derived.by(() => {
		void page.url.pathname;
		if (WINDOW_PAGES.some((path) => isCurrent(path))) return false;
		const fillsWindow = !config.guestOnly && app.loggedIn;
		return !(fillsWindow && FULL_HEIGHT_PAGES.some((path) => isCurrent(path)));
	});

	let offline = $derived(
		!!appState.currentUser &&
			(appState.clientState.status === 'loggedOut' || appState.clientState.network !== 'online')
	);
	// "Heute üben" and "Go lernen" need no KGS: yesterday's session, expired before GoTV was
	// opened, is no red warning above the exercise (user's video, 15.12.2026).
	// A connection lost meanwhile still is - an opponent may be waiting.
	let expiredWhilePractising = $derived(
		(practising || page.route.id === '/lernen') &&
			appState.clientState.status === 'loggedOut' &&
			!appState.clientState.heard &&
			!appState.logoutError &&
			!hasOwnRunningGame(appState)
	);
</script>

<svelte:head>
	<link rel="icon" href={logo} type="image/svg+xml" />
</svelte:head>

{#snippet tvNav()}
	{#each tvSections.filter(({ path }) => path !== '/lernen' || learnMenu.shown) as section (section.path)}
		{@const live = section.path === '/' && liveNow}
		<a
			href={resolve(section.path)}
			aria-current={isCurrent(section.path) ? 'page' : undefined}
			class:live
			title={live ? t('app.nav.liveNow') : undefined}
		>
			{#if live}<span class="live-dot" aria-hidden="true"></span>{/if}
			{t(section.name)}
			{#if live}<span class="visually-hidden">– {t('app.nav.liveNow')}</span>{/if}
			{#if section.path === '/training' && !isCurrent(section.path)}
				<UnseenBadge
					minor={news.games || news.due}
					label={news.games
						? t('replay.training.newsGames', { count: news.games })
						: t('replay.training.newsDue', { count: news.due })}
				/>
			{/if}
		</a>
	{/each}
{/snippet}

{#snippet kgsNav()}
	{#each kgsSections as section (section.path)}
		{@const badge =
			section.badge === 'chat' ? chatBadge : section.badge === 'play' ? playBadge : null}
		<a
			href={resolve(section.path)}
			aria-current={isCurrent(section.path) ? 'page' : undefined}
			onclick={() => onReselect(section.path)}
		>
			{t(section.name)}
			{#if badge && !isCurrent(section.path)}
				<UnseenBadge major={badge.major} minor={badge.minor} />
			{/if}
		</a>
	{/each}
{/snippet}

<div
	class="app"
	class:wide-board={wideBoard || app.wideViews > 0}
	class:board-open={boardOpen}
	style:--page-width="{app.pageWidth}px"
>
	{#if !boardOpen}<header class="top">
			<a
				class="brand"
				class:on-air={liveNow}
				href={resolve('/')}
				aria-label={liveNow
					? `${t('app.layout.home')} – ${t('app.nav.liveNow')}`
					: t('app.layout.home')}
				title={liveNow ? t('app.nav.liveNow') : undefined}
			>
				<img src={logo} alt="" width="34" height="34" />
				<span>GoTV</span>
			</a>
			<nav
				aria-label={t('app.layout.areas')}
				onpointerenter={() => (pointerOnNav = true)}
				onpointerleave={() => (pointerOnNav = false)}
			>
				{#if shownOrder === 'kgs'}
					{@render kgsNav()}
					<span class="divider" aria-hidden="true"></span>
					{@render tvNav()}
				{:else}
					{@render tvNav()}
					<span class="divider" aria-hidden="true"></span>
					{@render kgsNav()}
				{/if}
			</nav>
			<div class="account">
				{#if appState.currentUser}
					<a
						class="who"
						href={resolve('/konto')}
						aria-current={isCurrent('/konto') ? 'page' : undefined}
					>
						<UserName user={appState.currentUser} />
					</a>
				{:else if !config.guestOnly}
					<a class="who" href={resolve('/beobachten')}>{t('app.layout.login')}</a>
				{/if}
				<a
					class="settings"
					href={resolve('/einstellungen')}
					aria-current={isCurrent('/einstellungen') ? 'page' : undefined}
					aria-label={t('app.layout.settings')}
					title={t('app.layout.settings')}
				>
					⚙
				</a>
			</div>
		</header>{/if}

	{#if offline && !expiredWhilePractising}
		<OfflineAlert />
	{/if}

	<!-- Web version on iPad/iPhone Safari: how to add GoTV to the home screen -->
	<HomeScreenHint />
	<!-- Desktop apps: a newer GoTV on GitHub -->
	{#if !mirror}
		<DesktopUpdateBanner />
	{/if}
	<!-- Script installation: new changes on GitHub, updated from "Über GoTV" -->
	{#if !DESKTOP_VERSION && !config.guestOnly && isDesktop()}
		<ScriptUpdateBanner fetchesGitHub={!mirror} />
	{/if}
	{#if !config.guestOnly && !mirror}
		<MailboxNotice />
		<MyTeamBanner />
	{/if}

	{#if mainGone}
		<aside class="main-gone" role="status">
			<span>{t('app.layout.mainGone')}</span>
			<button
				type="button"
				class="button"
				onclick={() => window.open(resolve('/beobachten'), '_blank')}
			>
				{t('app.layout.openMain')}
			</button>
		</aside>
	{/if}

	<!-- Before the pages: their cards look for it. -->
	{#if page.route.id !== '/stream'}<LiveStreamPlayer />{/if}

	<main>
		{@render children()}
	</main>

	{#if showFooter}
		<footer class="foot">
			<a href="https://github.com/ajiai-labs/GoTV" target="_blank" rel="noopener noreferrer">
				{t('app.layout.github')}
			</a>
			<span class="muted">{t('app.layout.openProject')}</span>
		</footer>
	{/if}

	{#if showDetails}
		<UserDetailsModal />
	{/if}
	<!-- "Mein GoTV": notifications 10 min before a starred event, app-wide -->
	{#if !mirror}
		<ReminderWatcher />
	{/if}
	<!-- Followed KGS players: a notification when one starts a game -->
	{#if !config.guestOnly && !mirror}
		<FollowWatcher />
		<FavoriteRoomsWatcher />
		<MyTeamWatcher />
	{/if}

	{#if appState.showUnderConstruction}
		<UnderConstructionModal onClose={() => app.actions.onHideUnderConstruction()} />
	{/if}
	{#if appState.showFeedbackModal}
		<FeedbackModal
			currentUser={appState.currentUser}
			onClose={() => app.actions.onHideFeedbackModal()}
		/>
	{/if}
</div>

<style>
	.app {
		min-height: 100dvh;
		padding: 0 max(16px, env(safe-area-inset-right)) 32px max(16px, env(safe-area-inset-left));
		max-width: max(1440px, var(--page-width, 0px));
		margin: 0 auto;
	}

	.app.wide-board {
		max-width: none;
	}

	.app.board-open {
		padding-top: max(10px, env(safe-area-inset-top));
	}

	@media (min-width: 901px) {
		/* Let the board use the remaining height, including after a banner
		   appears or changes height while the game is open. */
		.app:has(> main > :global(.GameScreen-fit)) {
			display: flex;
			flex-direction: column;
			height: 100dvh;
		}

		.app:has(> main > :global(.GameScreen-fit)) > main {
			display: flex;
			flex: 1;
			flex-direction: column;
			min-height: 0;
		}

		.app:has(> main > :global(.GameScreen-compact-header)) {
			padding-bottom: 8px;
		}

		.app:has(> main > :global(.GameScreen-compact-header)) .top {
			padding-block: max(4px, env(safe-area-inset-top)) 4px;
		}

		.app:has(> main > :global(.GameScreen-compact-header)) .top :is(nav, .account) a {
			padding-block: 4px;
		}
	}

	.top {
		display: flex;
		align-items: center;
		gap: 20px;
		padding: max(14px, env(safe-area-inset-top)) 0 14px;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--ink);
		text-decoration: none;
		font-weight: 750;
		font-size: 1.3rem;
		letter-spacing: -0.01em;
	}

	.brand img {
		display: block;
		width: 34px;
		height: 34px;
	}

	/* GoTV itself lights up while a broadcast runs, together with "Live". */
	.brand.on-air img {
		animation: brand-on-air 1.6s ease-in-out infinite alternate;
	}

	.brand.on-air span {
		color: var(--live);
	}

	@media (prefers-reduced-motion: reduce) {
		.brand.on-air img {
			animation: none;
			filter: drop-shadow(0 0 5px var(--live));
		}
	}

	@keyframes brand-on-air {
		from {
			filter: drop-shadow(0 0 1px color-mix(in srgb, var(--live) 50%, transparent));
		}
		to {
			filter: drop-shadow(0 0 7px var(--live));
		}
	}

	nav {
		display: flex;
		align-items: center;
		gap: 2px;
		flex: 1;
		min-width: 0;
		overflow-x: auto;
		scrollbar-width: none;
	}

	/* "Live" while a broadcast runs: an on-air light. */
	.live {
		color: var(--ink);
		font-weight: 650;
	}

	.live-dot {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--live);
		box-shadow: 0 0 0 0 var(--live);
		animation: on-air 1.6s ease-out infinite;
	}

	@keyframes on-air {
		0% {
			box-shadow: 0 0 0 0 color-mix(in srgb, var(--live) 70%, transparent);
		}
		100% {
			box-shadow: 0 0 0 8px transparent;
		}
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.divider {
		width: 1px;
		height: 20px;
		margin: 0 8px;
		background: var(--rule);
		flex: none;
	}

	nav a,
	.account a {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 8px 12px;
		border-radius: var(--radius-pill);
		color: var(--ink-soft);
		text-decoration: none;
		white-space: nowrap;
	}

	nav a:hover,
	.account a:hover {
		color: var(--ink);
	}

	nav a[aria-current='page'],
	.account a[aria-current='page'] {
		background: var(--ink);
		color: var(--bg);
	}

	.account {
		display: flex;
		align-items: center;
		gap: 2px;
		flex: none;
	}

	.settings {
		font-size: 1.15rem;
	}

	main {
		padding-top: 4px;
	}

	.foot {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 12px;
		margin-top: 40px;
		padding-top: 12px;
		border-top: 1px solid var(--rule);
		font-size: 0.85em;
	}

	/* Oldschool: a classic window menu bar */
	:global([data-design='oldschool']) .top {
		gap: 10px;
		padding: 4px 6px;
		margin: 0 -16px 8px;
		background: var(--surface);
		border-bottom: 2px solid var(--bevel-dark, #808080);
	}

	:global([data-design='oldschool']) .brand {
		font-size: 14px;
		font-weight: 700;
	}

	:global([data-design='oldschool']) .brand img {
		width: 22px;
		height: 22px;
	}

	:global([data-design='oldschool']) nav a,
	:global([data-design='oldschool']) .account a {
		padding: 2px 8px;
		color: var(--ink);
		border-radius: 0;
	}

	:global([data-design='oldschool']) nav a[aria-current='page'],
	:global([data-design='oldschool']) .account a[aria-current='page'] {
		background: var(--accent);
		color: var(--accent-ink);
	}

	:global([data-design='oldschool']) .divider {
		background: #808080;
	}

	@media (max-width: 760px) {
		.top {
			flex-wrap: wrap;
			gap: 8px 12px;
		}

		.account {
			margin-left: auto;
		}

		nav {
			order: 3;
			flex-basis: 100%;
		}
	}

	.main-gone {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 10px;
		margin: 6px 8px 0;
		padding: 6px 10px;
		border-left: 4px solid var(--accent);
		background: var(--surface);
		font-size: 0.9rem;
	}
</style>
