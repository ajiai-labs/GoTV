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
	import { fetchTvEvents, getEmbedUrlForEvent, hasLinkedBoard } from '#lib/model/tv.ts';
	import type { TvEvent } from '#lib/model/tv.ts';
	import MiniStreamBoard from '#lib/ui/tv/MiniStreamBoard.svelte';
	import { isOfficialPlayer } from '#lib/ui/tv/streamWindow.ts';

	const BOARD_KEY = 'gotv.streamWindowBoard';

	let eventId = $derived(page.url.searchParams.get('e'));
	let board = $derived(page.url.searchParams.get('b'));
	let event = $state.raw<TvEvent | null>(null);
	let missing = $state(false);

	onMount(() => {
		if (!eventId) return;
		fetchTvEvents().then(
			(events) => {
				event = events.find((item) => item.id === eventId) ?? null;
				missing = !event;
			},
			() => (missing = true)
		);
	});

	let src = $derived.by(() => {
		if (event) return getEmbedUrlForEvent(event, window.location.hostname, new Date()) ?? null;
		const given = page.url.searchParams.get('u');
		return given && isOfficialPlayer(given) ? given : null;
	});
	let title = $derived(event?.name ?? page.url.searchParams.get('t') ?? t('tv.mini.window'));
	let withBoard = $state(readBoard());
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
		{#if hasBoard}
			<button type="button" class="button" aria-pressed={withBoard} onclick={toggleBoard}>
				{t('tv.mini.board')}
			</button>
		{/if}
	</header>
	{#if src}
		<div class="body">
			<div class="video">
				<iframe
					{src}
					{title}
					allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
					allowfullscreen
				></iframe>
			</div>
			{#if hasBoard && withBoard && event}
				<aside class="side" aria-label={t('tv.mini.board')}>
					<MiniStreamBoard {event} {board} />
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
		gap: 8px;
		padding: 6px 10px;
	}

	.title {
		flex: 1;
		min-width: 0;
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

	/* The board: a square as high as the window allows, at most 45 % wide. */
	.side {
		flex: none;
		width: min(45%, calc(100dvh - 44px - 26px));
		border-left: 1px solid var(--rule);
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
