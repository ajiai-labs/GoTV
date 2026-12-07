<script lang="ts">
	// The replay's head buttons: Ergebnis schätzen, SGF, Link, Lesezeichen,
	// "Andere Partie …" (opens the loader).
	import { t } from '#lib/i18n/index.svelte.ts';

	let {
		blocked,
		canShare,
		shareReasonId,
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
		// The note saying why there is no link (aria-describedby).
		shareReasonId: string | undefined;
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
		aria-describedby={shareReasonId}
		onclick={onCopyLink}
	>
		{t('replay.view.copyLink')}
	</button>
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

	.small-button {
		display: inline-flex;
		align-items: center;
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
