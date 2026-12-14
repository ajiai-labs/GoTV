<script lang="ts">
	// A livestream in a window of its own (user, 13.12.2026: "ein neues
	// Fenster, das man über zwei Bildschirme hinweg verschieben kann"): the
	// video as large as the window, the broadcast's board beside it as in the
	// small window. /stream?e=<event id>&b=<board> for a calendar broadcast,
	// /stream?u=<player address>&t=<title> for a channel or a stream from the
	// chat - only the official players of Twitch and YouTube.
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { clampDelay, DELAY_STEP_SECONDS, loadDelay, saveDelay } from '#lib/model/BoardDelay.ts';
	import { applyOgsLinks, loadOgsLinks } from '#lib/model/OgsLinks.ts';
	import { fetchTvEvents, getEmbedUrlForEvent, hasLinkedBoard } from '#lib/model/tv.ts';
	import type { TvEvent } from '#lib/model/tv.ts';
	import MiniStreamBoard from '#lib/ui/tv/MiniStreamBoard.svelte';
	import { officialPlayer } from '#lib/ui/tv/streamWindow.ts';

	const BOARD_KEY = 'gotv.streamWindowBoard';

	let eventId = $derived(page.url.searchParams.get('e'));
	let board = $derived(page.url.searchParams.get('b'));
	let event = $state.raw<TvEvent | null>(null);
	let missing = $state(false);

	onMount(() => {
		if (!eventId) return;
		fetchTvEvents().then(
			(events) => {
				// With the OGS game linked by hand on Live (Codex review).
				event = applyOgsLinks(events, loadOgsLinks()).find((item) => item.id === eventId) ?? null;
				if (event && delay === null) delay = loadDelay(event);
				missing = !event;
			},
			() => (missing = true)
		);
	});

	let src = $derived.by(() => {
		if (event) return getEmbedUrlForEvent(event, window.location.hostname, new Date()) ?? null;
		const given = page.url.searchParams.get('u');
		return given ? officialPlayer(given, window.location.hostname) : null;
	});
	let title = $derived(event?.name ?? page.url.searchParams.get('t') ?? t('tv.mini.window'));
	let withBoard = $state(readBoard());
	// The card's delay comes along; here it can be set too.
	const givenText = page.url.searchParams.get('d');
	const given = givenText === null || givenText === '' ? NaN : Number(givenText);
	let delay = $state<number | null>(Number.isFinite(given) ? clampDelay(given) : null);
	function changeDelay(step: number) {
		if (!event) return;
		delay = clampDelay((delay ?? 0) + step);
		saveDelay(event, delay);
	}
	// Opened by GoTV itself (a click there): the stream plays at once. A link
	// from elsewhere first shows the button, like every stream in GoTV.
	let loaded = $state(openedByGoTv());
	function openedByGoTv(): boolean {
		try {
			const opener = window.opener as Window | null;
			return !!opener && opener.location.origin === window.location.origin;
		} catch {
			return false;
		}
	}
	let platform = $derived(src?.includes('twitch.tv') ? 'Twitch' : 'YouTube');
	let hasBoard = $derived(!!event && hasLinkedBoard(event));

	function readBoard(): boolean {
		try {
			return localStorage.getItem(BOARD_KEY) !== '0';
		} catch {
			return true;
		}
	}

	function toggleBoard() {
		withBoard = !withBoard;
		try {
			localStorage.setItem(BOARD_KEY, withBoard ? '1' : '0');
		} catch {
			// not remembered without storage
		}
	}
</script>

<svelte:head>
	<title>{title} – GoTV</title>
</svelte:head>

<div class="window">
	<header class="bar">
		<h1 class="title">{title}</h1>
		{#if hasBoard && withBoard}
			<span class="delay">
				<button
					type="button"
					class="button"
					disabled={!delay}
					onclick={() => changeDelay(-DELAY_STEP_SECONDS)}
				>
					{t('tv.mini.delayLess')}
				</button>
				<span class="muted small">{t('tv.mini.delay', { seconds: delay ?? 0 })}</span>
				<button type="button" class="button" onclick={() => changeDelay(DELAY_STEP_SECONDS)}>
					{t('tv.mini.delayMore')}
				</button>
			</span>
		{/if}
		{#if hasBoard}
			<button type="button" class="button" aria-pressed={withBoard} onclick={toggleBoard}>
				{t('tv.mini.board')}
			</button>
		{/if}
	</header>
	{#if src}
		<div class="body">
			<div class="video">
				{#if loaded}
					<iframe
						{src}
						{title}
						allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
						allowfullscreen
					></iframe>
				{:else}
					<div class="placeholder">
						<p>{t('tv.mini.loadHint', { platform })}</p>
						<button type="button" class="button button-primary" onclick={() => (loaded = true)}>
							{t('tv.mini.load')}
						</button>
					</div>
				{/if}
			</div>
			<!-- The board only with the video: before the click it would run ahead. -->
			{#if hasBoard && withBoard && event && loaded}
				<aside class="side" aria-label={t('tv.mini.board')}>
					<MiniStreamBoard {event} {board} delay={delay ?? undefined} nav />
				</aside>
			{/if}
		</div>
	{:else if missing || (!eventId && !src)}
		<p class="muted notice" role="status">{t('tv.mini.windowGone')}</p>
	{/if}
</div>

<style>
	/* The whole window, past the page's margins. */
	.window {
		position: fixed;
		inset: 0;
		z-index: 10;
		display: flex;
		flex-direction: column;
		background: var(--stage);
		color: var(--stage-ink);
	}

	.bar {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
		padding: 6px 10px;
	}

	/* In a narrow window a line of its own: the buttons pushed it to nothing. */
	.title {
		flex: 1 1 180px;
		min-width: min(180px, 100%);
		margin: 0;
		overflow: hidden;
		font-size: 0.95em;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.bar .button[aria-pressed='true'] {
		background: var(--accent-soft);
	}

	.body {
		display: flex;
		flex: 1;
		min-height: 0;
	}

	.video {
		position: relative;
		flex: 1;
		min-width: 0;
		background: #000000;
	}

	iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
	}

	/* The board: a square as high as the window allows with its move bar and
	   the names below, at most 45 % wide - but never narrower than the bar's
	   buttons need (a flat window, Codex 14.12.2026). */
	.side {
		flex: none;
		width: max(250px, min(45%, calc(100dvh - 44px - 100px)));
		border-left: 1px solid var(--rule);
	}

	.delay {
		/* On the dark ground of the video. */
		--ink-soft: var(--stage-ink);

		display: flex;
		align-items: center;
		gap: 6px;
	}

	.placeholder {
		display: flex;
		position: absolute;
		inset: 0;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 12px;
		padding: 20px;
		color: #ffffff;
		text-align: center;
	}

	.notice {
		margin: auto;
		padding: 20px;
	}

	@media (max-width: 700px) {
		.body {
			flex-direction: column;
		}

		.side {
			width: 100%;
			height: 50%;
			border-left: none;
		}
	}
</style>
