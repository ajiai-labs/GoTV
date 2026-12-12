<script lang="ts">
	// The one livestream player of the window, see liveStream.svelte.ts: over
	// its card, or as a small window (user, 12.12.2026) that can be moved,
	// made larger and smaller, put back and closed. It stays visible and at
	// least 400 x 300 where the screen allows it - Twitch asks for that.
	import { onDestroy, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { liveStream } from './liveStream.svelte.ts';
	import {
		STEP,
		clampBox,
		loadBox,
		moveBox,
		saveBox,
		sizeOf,
		sizeBox,
		type MiniBox
	} from './miniStreamBox.ts';

	liveStream.hosted = true;
	onDestroy(() => {
		liveStream.hosted = false;
		liveStream.close();
	});

	let viewport = $state.raw({ width: window.innerWidth, height: window.innerHeight });
	let box: MiniBox = $state.raw(loadBox());
	let shown = $derived(clampBox(box, viewport));
	let size = $derived(sizeOf(shown, viewport));
	let small = $derived(!!liveStream.current && !liveStream.slot);

	// Where the card keeps the place free, in the coordinates of the document
	// (so scrolling needs no work).
	let place = $state.raw({ left: 0, top: 0, width: 0, height: 0, radius: '0', cinema: false });
	function follow() {
		const slot = liveStream.slot;
		if (!slot) return;
		const rect = slot.getBoundingClientRect();
		const next = {
			left: rect.left + window.scrollX,
			top: rect.top + window.scrollY,
			width: rect.width,
			height: rect.height,
			radius: getComputedStyle(slot).borderTopLeftRadius,
			cinema: !!slot.closest('.BroadcastCard-cinema')
		};
		if (JSON.stringify(next) !== JSON.stringify(place)) place = next;
	}
	$effect(() => {
		const slot = liveStream.slot;
		if (!slot) return;
		untrack(follow);
		// Its size, the page above it, scrolling inside a panel; the timer for
		// what none of them notices.
		const sizes = new ResizeObserver(follow);
		sizes.observe(slot);
		sizes.observe(document.body);
		window.addEventListener('scroll', follow, { capture: true, passive: true });
		const timer = setInterval(follow, 250);
		return () => {
			sizes.disconnect();
			window.removeEventListener('scroll', follow, { capture: true });
			clearInterval(timer);
		};
	});

	function onResize() {
		viewport = { width: window.innerWidth, height: window.innerHeight };
		follow();
	}

	let style = $derived(
		small
			? `position: fixed; right: ${shown.right}px; bottom: ${shown.bottom}px; width: ${shown.width}px`
			: `position: absolute; left: ${place.left}px; top: ${place.top}px; width: ${place.width}px; height: ${place.height}px; z-index: ${place.cinema ? 1001 : 1}; border-radius: ${place.radius}`
	);

	// Dragging: the pointer stays with the handle, also over the video.
	let drag: { x: number; y: number; box: MiniBox; resize: boolean } | null = $state.raw(null);
	function onDown(event: PointerEvent, resize: boolean) {
		if (event.button !== 0 || (event.target as HTMLElement).closest('button')) return;
		event.preventDefault();
		(event.currentTarget as HTMLElement).focus();
		try {
			(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		} catch {
			// a synthetic event has no active pointer
		}
		drag = { x: event.clientX, y: event.clientY, box: shown, resize };
	}
	function onMove(event: PointerEvent) {
		if (!drag) return;
		const dx = event.clientX - drag.x;
		const dy = event.clientY - drag.y;
		box = drag.resize ? sizeBox(drag.box, dx, dy) : moveBox(drag.box, dx, dy);
	}
	function onUp() {
		if (!drag) return;
		drag = null;
		box = clampBox(box, viewport);
		saveBox(box);
	}
	function onKey(event: KeyboardEvent, resize: boolean) {
		const dx = { ArrowLeft: -STEP, ArrowRight: STEP }[event.key] ?? 0;
		const dy = { ArrowUp: -STEP, ArrowDown: STEP }[event.key] ?? 0;
		if ((!dx && !dy) || event.target !== event.currentTarget) return;
		event.preventDefault();
		event.stopPropagation(); // not the moves of a board
		box = clampBox(resize ? sizeBox(shown, dx, dy) : moveBox(shown, dx, dy), viewport);
		saveBox(box);
	}

	function back() {
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- the path as it was, base included
		if (liveStream.current) void goto(liveStream.current.home);
	}
</script>

<svelte:window onresize={onResize} />

{#if liveStream.current}
	{@const stream = liveStream.current}
	<section class="stream" class:small class:dragging={!!drag} aria-label={stream.title} {style}>
		{#if small}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
			<div
				class="bar"
				role="group"
				tabindex="0"
				aria-label={t('tv.mini.move')}
				title={t('tv.mini.move')}
				onpointerdown={(event) => onDown(event, false)}
				onpointermove={onMove}
				onpointerup={onUp}
				onpointercancel={onUp}
				onkeydown={(event) => onKey(event, false)}
			>
				<span class="title">{stream.title}</span>
				<button type="button" class="button" onclick={back}>{t('tv.mini.back')}</button>
				<button
					type="button"
					class="button close"
					aria-label={t('tv.mini.close')}
					title={t('tv.mini.close')}
					onclick={() => liveStream.close()}
				>
					×
				</button>
			</div>
		{/if}
		<div class="frame" style:height={small ? `${size.height}px` : '100%'}>
			{#key stream.serial}
				<iframe
					src={stream.embedUrl}
					title={stream.title}
					allow="autoplay; encrypted-media; picture-in-picture"
					allowfullscreen
				></iframe>
			{/key}
		</div>
		{#if small}
			<!-- At the corner towards the middle of the window. -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
			<div
				class="grip"
				role="group"
				tabindex="0"
				aria-label={t('tv.mini.resize')}
				title={t('tv.mini.resize')}
				onpointerdown={(event) => onDown(event, true)}
				onpointermove={onMove}
				onpointerup={onUp}
				onpointercancel={onUp}
				onkeydown={(event) => onKey(event, true)}
			>
				⤡
			</div>
		{/if}
	</section>
{/if}

<style>
	.stream {
		overflow: hidden;
		background: var(--stage);
	}

	.small {
		z-index: 60;
		border: 1px solid var(--rule);
		border-radius: var(--radius-m);
		box-shadow: 0 10px 34px rgba(0, 0, 0, 0.35);
	}

	.bar {
		display: flex;
		align-items: center;
		gap: 6px;
		height: 44px;
		padding: 0 6px 0 34px;
		color: var(--stage-ink);
		cursor: grab;
		touch-action: none;
		user-select: none;
	}

	.dragging .bar {
		cursor: grabbing;
	}

	.title {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		font-size: 0.85em;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.bar .button {
		min-height: 32px;
		padding: 2px 12px;
		font-size: 0.85em;
	}

	.bar .close {
		min-width: 34px;
		justify-content: center;
		padding: 2px 8px;
		font-size: 1.1em;
		line-height: 1;
	}

	.frame {
		position: relative;
		background: #000000;
	}

	iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
	}

	.grip {
		position: absolute;
		top: 0;
		left: 0;
		display: grid;
		place-items: center;
		width: 32px;
		height: 44px;
		color: var(--stage-ink);
		font-size: 1.1em;
		line-height: 1;
		cursor: nwse-resize;
		touch-action: none;
		user-select: none;
	}

	.bar:focus-visible,
	.grip:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	:global([data-design='oldschool']) .small {
		border: 2px outset var(--bevel-face, #ece9e2);
		border-radius: 0;
		box-shadow: none;
	}
</style>
