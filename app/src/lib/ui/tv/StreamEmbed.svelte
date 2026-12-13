<script lang="ts">
	// Two-click embed: nothing external is loaded until the user clicks
	// "Stream laden". If embedding is not possible (a channel URL instead of a
	// video id, embedding switched off), only the external link is offered.
	// "loaded" given: the parent decides (e.g. "Nur Brett" / "Video
	// zuschalten"); otherwise the component remembers the click itself.
	import {
		getEmbedUrlForChannel,
		getEmbedUrlForEvent,
		getStreamUrlInfo,
		hasLinkedBoard,
		isEventLiveNow,
		hasVideoStream
	} from '#lib/model/tv.ts';
	import type { StreamUrlInfo, TvChannel, TvEvent } from '#lib/model/tv.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { untrack } from 'svelte';
	import { config } from '#lib/config.ts';
	import { liveStream } from './liveStream.svelte.ts';
	import { openStreamWindow, streamWindowUrl } from './streamWindow.ts';

	const PLATFORM_LABEL: Record<StreamUrlInfo['platform'], string> = {
		youtube: 'YouTube',
		twitch: 'Twitch',
		other: ''
	};

	let {
		event,
		channel,
		url,
		onLoad,
		loaded
	}: {
		event?: TvEvent;
		channel?: TvChannel;
		url?: string;
		onLoad?: () => unknown;
		loaded?: boolean;
	} = $props();

	const key = untrack(() =>
		channel ? 'channel:' + channel.id : event ? 'event:' + event.id : 'url:' + url
	);
	// Back on the page whose livestream went on in the small window.
	let clicked = $state(liveStream.returnsTo(key));
	let wanted = $derived(loaded === undefined ? clicked : loaded);
	// A livestream plays in the window's own player and goes on when you leave
	// the page (liveStream.svelte.ts); a recording stops with its card.
	let hosted = $state(liveStream.returnsTo(key));
	let isLoaded = $derived(wanted && (!hosted || liveStream.current?.key === key));

	let info: StreamUrlInfo = $derived.by(() => {
		const host = window.location.hostname;
		if (url) return getStreamUrlInfo(url, host);
		if (channel) {
			return {
				platform: channel.platform,
				embedUrl: getEmbedUrlForChannel(channel, host),
				externalUrl: channel.url
			};
		}
		if (event) {
			return {
				platform: event.platform,
				embedUrl: getEmbedUrlForEvent(event, host),
				externalUrl: event.stream_url
			};
		}
		return { platform: 'other', embedUrl: null, externalUrl: '' };
	});

	let title = $derived(channel ? channel.name : event ? event.name : url || 'Stream');
	let platformLabel = $derived(PLATFORM_LABEL[info.platform]);
	// A tournament without a stream that is listed for its linked boards.
	let noVideo = $derived(!!event && !hasVideoStream(event) && hasLinkedBoard(event));

	function isLivestream(): boolean {
		if (channel) return true;
		if (event) return isEventLiveNow(event, new Date());
		return !!info.embedUrl?.startsWith('https://player.twitch.tv/?channel=');
	}

	function start() {
		hosted = liveStream.hosted && !!info.embedUrl && isLivestream();
		if (!hosted || !info.embedUrl) return;
		liveStream.start({
			key,
			embedUrl: info.embedUrl,
			externalUrl: info.externalUrl,
			title,
			event: untrack(() => event)
		});
	}

	function load() {
		clicked = true;
		start();
		onLoad?.();
	}

	// Straight into a window of its own (user, 13.12.2026: moving a playing
	// stream there starts it again, advertisement included) - one start only.
	// The browser keeps the window shut: here, as with "Stream laden".
	function loadInWindow() {
		const embedUrl = info.embedUrl;
		if (!embedUrl) return;
		const address = streamWindowUrl({ event, embedUrl, title }, config.basePath);
		// One stream at a time: one playing here ends (Codex review).
		if (openStreamWindow(address)) liveStream.close();
		else load();
	}

	// Opened by the parent (a board was clicked, "Video zuschalten").
	$effect.pre(() => {
		if (loaded && untrack(() => liveStream.current?.key !== key)) untrack(start);
	});

	// The place the livestream player lies over. Untracked: only the element
	// coming and going counts, not what the player does meanwhile.
	function place(element: HTMLElement) {
		untrack(() => liveStream.dock(key, element));
		return () => untrack(() => liveStream.undock(key, element));
	}
</script>

{#if !info.embedUrl}
	<div class="StreamEmbed">
		<p class="StreamEmbed-notice">
			{#if noVideo}
				{t('tv.stream.noVideo')}
			{:else if platformLabel}
				{t('tv.stream.cannotEmbedOn', { platform: platformLabel })}
			{:else}
				{t('tv.stream.cannotEmbed')}
			{/if}
		</p>
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the stream's own page, outside GoTV -->
		<a class="button" href={info.externalUrl} target="_blank" rel="noopener noreferrer">
			{noVideo ? t('tv.stream.openTournamentPage') : t('tv.stream.openExternally')}
		</a>
	</div>
{:else if !isLoaded}
	<div class="StreamEmbed StreamEmbed-placeholder">
		<p class="StreamEmbed-placeholder-text">
			{t('tv.stream.placeholder', { platform: platformLabel })}
		</p>
		{#if channel}
			<p class="StreamEmbed-placeholder-hint">
				{t('tv.stream.channelHint')}
			</p>
		{/if}
		<div class="StreamEmbed-actions">
			<button type="button" class="button button-primary" onclick={load}>
				{t('tv.stream.load')}
			</button>
			{#if liveStream.hosted}
				<button type="button" class="button" title={t('tv.mini.popOutHint')} onclick={loadInWindow}>
					{t('tv.stream.loadInWindow')}
				</button>
			{/if}
			<!-- A channel card has its own "Auf YouTube/Twitch öffnen". -->
			{#if !channel}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the stream's own page, outside GoTV -->
				<a class="button" href={info.externalUrl} target="_blank" rel="noopener noreferrer">
					{t('tv.stream.openExternally')}
				</a>
			{/if}
		</div>
	</div>
{:else}
	<div class="StreamEmbed">
		{#if hosted}
			<div class="StreamEmbed-frame" {@attach place}></div>
		{:else}
			<div class="StreamEmbed-frame">
				<iframe
					class="StreamEmbed-iframe"
					src={info.embedUrl}
					{title}
					allow="autoplay; encrypted-media; picture-in-picture"
					allowfullscreen
				></iframe>
			</div>
		{/if}
		<div class="StreamEmbed-external">
			{#if hosted}
				<button
					type="button"
					class="StreamEmbed-popout"
					title={t('tv.mini.popOutHint')}
					onclick={() => liveStream.popOut()}
				>
					{t('tv.mini.popOut')}
				</button>
			{/if}
			<!-- eslint-disable svelte/no-navigation-without-resolve -- the stream's own page, outside GoTV -->
			<a
				class="StreamEmbed-external-link"
				href={info.externalUrl}
				target="_blank"
				rel="noopener noreferrer"
			>
				{t('tv.stream.openExternally')}
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</div>
	</div>
{/if}

<style>
	.StreamEmbed {
		margin-top: 8px;
	}

	.StreamEmbed-notice {
		margin: 0 0 8px;
		color: var(--ink-soft);
		font-size: 0.9em;
	}

	.StreamEmbed-placeholder {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		padding: 20px 16px;
		border-radius: var(--radius-m);
		background: var(--stage);
		color: var(--stage-ink);
		text-align: center;
	}

	.StreamEmbed-placeholder-text,
	.StreamEmbed-placeholder-hint {
		max-width: 44ch;
		margin: 0;
		font-size: 0.9em;
		opacity: 0.85;
	}

	.StreamEmbed-placeholder-hint {
		font-size: 0.82em;
	}

	.StreamEmbed-actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px;
	}

	.StreamEmbed-frame {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 9;
		border-radius: var(--radius-m);
		background: var(--stage);
		overflow: hidden;
	}

	.StreamEmbed-iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
	}

	.StreamEmbed-external {
		margin-top: 6px;
		text-align: right;
	}

	.StreamEmbed-popout {
		margin-right: 12px;
		padding: 0;
		border: none;
		background: none;
		color: var(--accent);
		font-size: 0.9em;
		text-decoration: underline;
		cursor: pointer;
	}

	.StreamEmbed-external-link {
		font-size: 0.9em;
	}

	:global([data-design='oldschool']) .StreamEmbed-placeholder {
		border: 2px inset var(--bevel-face, #ece9e2);
	}
</style>
