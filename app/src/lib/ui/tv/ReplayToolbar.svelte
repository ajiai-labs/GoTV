<script lang="ts">
	// The replay's head buttons: Lesezeichen and "Andere Partie …" (opens the
	// loader); Ergebnis schätzen, SGF and Link behind "Mehr" (12.12.2026: five
	// buttons took three rows above KataGo). Open or not is remembered.
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { loadFold, saveFold } from '#lib/ui/media.svelte.ts';

	const MORE_KEY = 'gotv.foldReplayMore';
	const moreId = $props.id();
	let moreOpen = $state(loadFold(MORE_KEY));
	function toggleMore() {
		moreOpen = !moreOpen;
		saveFold(MORE_KEY, moreOpen);
	}

	let {
		blocked,
		canShare,
		shareReason,
		bookmarkMove,
		showOtherGame,
		sourcesOpen,
		onEstimate,
		onExport,
		onCopyLink,
		onBookmark,
		onToggleSources
	}: {
		// A copy of a game still running on KGS: no file or link that could be
		// opened elsewhere with KataGo (no help during a game).
		blocked: boolean;
		canShare: boolean;
		// Why there is no link, next to the button.
		shareReason: MessageKey | null;
		// "Lesezeichen bei Zug N": the shown move; null: no button.
		bookmarkMove: number | null;
		showOtherGame: boolean;
		sourcesOpen: boolean;
		onEstimate: () => unknown;
		onExport: () => unknown;
		onCopyLink: () => unknown;
		onBookmark: () => unknown;
		onToggleSources: () => unknown;
	} = $props();
</script>

<div class="progress-actions toolbar">
	{#if bookmarkMove !== null}
		<button type="button" class="small-button" disabled={bookmarkMove < 1} onclick={onBookmark}>
			{t('replay.view.addBookmark', { move: bookmarkMove })}
		</button>
	{/if}
	{#if showOtherGame}
		<button
			type="button"
			class="small-button"
			aria-expanded={sourcesOpen}
			onclick={onToggleSources}
		>
			{t('replay.view.otherGame')}
		</button>
	{/if}
	<button
		type="button"
		class="small-button"
		aria-expanded={moreOpen}
		aria-controls={moreId}
		onclick={toggleMore}
	>
		{t('replay.view.more')}
		<span aria-hidden="true">{moreOpen ? '▴' : '▾'}</span>
	</button>
	{#if moreOpen}
		<div id={moreId} class="more">
			<button type="button" class="small-button" onclick={onEstimate}>
				{t('game.estimate.title')}
			</button>
			<button
				type="button"
				class="small-button"
				disabled={blocked}
				title={blocked ? t('replay.view.exportBlocked') : undefined}
				onclick={onExport}
			>
				{t('replay.view.exportSgf')}
			</button>
			<button
				type="button"
				class="small-button"
				disabled={!canShare || blocked}
				title={blocked ? t('replay.view.exportBlocked') : undefined}
				aria-describedby={shareReason ? `${moreId}-reason` : undefined}
				onclick={onCopyLink}
			>
				{t('replay.view.copyLink')}
			</button>
			{#if shareReason}
				<p id="{moreId}-reason" class="reason muted">{t(shareReason)}</p>
			{/if}
		</div>
	{/if}
</div>

<style>
	.progress-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	/* In the head, under the title. */
	.toolbar {
		margin-top: 6px;
	}

	.more {
		display: flex;
		flex-basis: 100%;
		flex-wrap: wrap;
		gap: 8px;
	}

	.reason {
		flex-basis: 100%;
		margin: 0;
		font-size: 0.9em;
	}

	.small-button {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		padding: 5px 12px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.92em;
		cursor: pointer;
		white-space: nowrap;
	}

	.small-button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	:global([data-design='oldschool']) .small-button {
		padding: 2px 8px;
	}
</style>
