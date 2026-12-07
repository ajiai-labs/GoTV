<script lang="ts">
	// Under KataGo's box: "Weiter bei Zug N", the bookmarks of the game, why
	// there is no link (or the link to copy by hand) and the note field of a
	// new bookmark.
	import { untrack } from 'svelte';
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import type { ReplayBookmark } from '#lib/model/ReplayProgress.ts';

	let {
		resumedFrom,
		bookmarks,
		shareReason,
		shareReasonId,
		shareState,
		shareLink,
		linkMove,
		bookmarkDraft,
		moveNum,
		focusShare,
		onRestart,
		onJumpToBookmark,
		onRemoveBookmark,
		onDraft,
		onSaveBookmark
	}: {
		resumedFrom: number | null;
		bookmarks: Array<ReplayBookmark>;
		shareReason: MessageKey | null;
		shareReasonId: string;
		shareState: 'idle' | 'copied' | 'manual';
		shareLink: string | null;
		linkMove: number;
		// Text of a bookmark being written; null while the field is closed.
		bookmarkDraft: string | null;
		moveNum: number;
		// Counts up when the link must be copied by hand: the field gets the
		// focus, selected.
		focusShare: number;
		onRestart: () => unknown;
		onJumpToBookmark: (move: number) => unknown;
		onRemoveBookmark: (move: number) => unknown;
		onDraft: (draft: string | null) => unknown;
		onSaveBookmark: () => unknown;
	} = $props();

	let shareField: HTMLInputElement | undefined = $state();

	// The link to copy by hand: selected, ready to copy.
	// Only a new request (not one from before this part was shown again).
	let focused = untrack(() => focusShare);
	$effect(() => {
		if (focusShare === focused) return;
		focused = focusShare;
		untrack(() => {
			shareField?.focus();
			shareField?.select();
		});
	});
</script>

<div class="progress">
	{#if resumedFrom}
		<p class="resumed muted">
			{t('replay.view.resumed', { move: resumedFrom })}
			<button type="button" class="link" onclick={onRestart}>{t('replay.view.restart')}</button>
		</p>
	{/if}
	{#if bookmarks.length}
		<ul class="bookmarks" aria-label={t('replay.view.bookmarks')}>
			{#each bookmarks as bookmark (bookmark.move)}
				<li class="bookmark">
					<button
						type="button"
						class="bookmark-jump"
						onclick={() => onJumpToBookmark(bookmark.move)}
					>
						{bookmark.note
							? t('replay.view.bookmarkNote', { move: bookmark.move, note: bookmark.note })
							: t('replay.move', { move: bookmark.move })}
					</button>
					<button
						type="button"
						class="bookmark-remove"
						aria-label={t('replay.view.removeBookmark', { move: bookmark.move })}
						onclick={() => onRemoveBookmark(bookmark.move)}
					>
						×
					</button>
				</li>
			{/each}
		</ul>
	{/if}
	{#if shareReason}
		<p id={shareReasonId} class="share-note muted">{t(shareReason)}</p>
	{/if}
	{#if shareState === 'copied'}
		<p class="share-note share-copied" role="status">{t('replay.view.linkCopied')}</p>
	{/if}
	{#if shareState === 'manual' && shareLink}
		<div class="share-manual">
			<input
				bind:this={shareField}
				type="text"
				class="share-field"
				readonly
				value={shareLink}
				aria-label={t('replay.view.linkField', { move: linkMove })}
				onfocus={(e) => e.currentTarget.select()}
			/>
			<p class="muted">{t('replay.view.linkSelect')}</p>
		</div>
	{/if}
	{#if bookmarkDraft !== null}
		<form
			class="bookmark-form"
			onsubmit={(event) => {
				event.preventDefault();
				onSaveBookmark();
			}}
		>
			<input
				type="text"
				class="bookmark-input"
				value={bookmarkDraft}
				maxlength={200}
				placeholder={t('replay.view.notePlaceholder')}
				aria-label={t('replay.view.noteLabel', { move: moveNum })}
				oninput={(e) => onDraft(e.currentTarget.value)}
			/>
			<button type="submit" class="small-button">{t('replay.view.save')}</button>
			<button type="button" class="link" onclick={() => onDraft(null)}>
				{t('replay.cancel')}
			</button>
		</form>
	{/if}
</div>

<style>
	.progress {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.resumed {
		margin: 0;
	}

	.bookmarks {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.bookmark {
		display: inline-flex;
		align-items: center;
		border: 1px solid var(--rule);
		border-radius: var(--radius-pill);
		background: var(--surface);
	}

	.bookmark-jump,
	.bookmark-remove {
		padding: 4px 10px;
		border: none;
		background: none;
		cursor: pointer;
		text-align: left;
	}

	.bookmark-remove {
		padding: 4px 10px 4px 2px;
		color: var(--ink-soft);
	}

	.share-note,
	.share-manual p {
		margin: 0;
		font-size: 0.9em;
	}

	.share-copied {
		color: var(--accent);
		font-weight: 650;
	}

	.share-manual {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.share-field {
		width: 100%;
		min-width: 0;
		padding: 6px 8px;
		border: 1px solid var(--accent);
		border-radius: var(--radius-s);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		font-size: max(16px, 0.9em);
	}

	.bookmark-form {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.bookmark-input {
		flex: 1 1 220px;
		min-width: 0;
		padding: 6px 8px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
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

	.link {
		padding: 0;
		border: none;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
	}

	:global([data-design='oldschool']) .bookmark {
		border-radius: 2px;
	}

	:global([data-design='oldschool']) .small-button {
		padding: 2px 8px;
	}

	:global([data-design='oldschool']) .bookmark-input,
	:global([data-design='oldschool']) .share-field {
		border: 2px inset var(--bevel-face, #ece9e2);
		border-radius: 0;
		background: var(--paper, #ffffff);
	}
</style>
