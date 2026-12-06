<script lang="ts">
	// A dialog over the page (native <dialog>: focus stays inside, Esc closes).
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { Snippet } from 'svelte';

	let {
		title,
		onclose,
		children,
		wide = false,
		fullKey
	}: {
		title: string;
		onclose: () => void;
		children: Snippet;
		wide?: boolean;
		// Offers "Vollbild" (user, 06.12.2026), remembered under this key;
		// also a double click on the title bar, as with windows.
		fullKey?: string;
	} = $props();

	function loadFull(): boolean {
		try {
			return !!fullKey && localStorage.getItem(fullKey) === '1';
		} catch {
			return false;
		}
	}
	let full = $state(loadFull());
	function toggleFull() {
		if (!fullKey) return;
		full = !full;
		try {
			localStorage.setItem(fullKey, full ? '1' : '0');
		} catch {
			// not remembered without storage
		}
	}

	let dialog: HTMLDialogElement | undefined = $state();

	$effect(() => {
		if (dialog && !dialog.open) dialog.showModal();
	});
</script>

<dialog
	bind:this={dialog}
	class="modal"
	class:wide
	class:full={!!fullKey && full}
	aria-label={title}
	{onclose}
	onclick={(e) => {
		if (e.target === dialog) onclose();
	}}
>
	<header ondblclick={toggleFull}>
		<h2 class="panel-title">{title}</h2>
		<span class="actions">
			{#if fullKey}
				<button
					type="button"
					class="close"
					aria-pressed={full}
					aria-label={full ? t('app.modal.fullOff') : t('app.modal.fullOn')}
					title={full ? t('app.modal.fullOff') : t('app.modal.fullOn')}
					onclick={toggleFull}
				>
					{full ? '❐' : '⛶'}
				</button>
			{/if}
			<button class="close" onclick={onclose} aria-label={t('app.modal.close')}>×</button>
		</span>
	</header>
	<div class="body">
		{@render children()}
	</div>
</dialog>

<style>
	.modal {
		width: min(560px, calc(100vw - 24px));
		max-height: calc(100dvh - 24px);
		padding: 0;
		border: var(--panel-border);
		border-color: var(--rule);
		border-radius: var(--radius-m);
		background: var(--surface);
		color: var(--ink);
	}

	/* The player profile (user, 06.12.2026: twice as large - it looked small
	   on a large screen). */
	.wide {
		width: min(1400px, calc(100vw - 48px));
	}

	/* Full screen: all of the window but a thin edge. */
	.wide.full {
		width: calc(100vw - 16px);
		max-width: none;
		height: calc(100dvh - 16px);
		max-height: none;
	}

	.modal::backdrop {
		background: rgba(0, 0, 0, 0.4);
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		background: var(--title-bar);
	}

	header .panel-title {
		padding-bottom: 12px;
		/* the header already carries the title bar (Oldschool gradient) */
		background: none;
	}

	.actions {
		display: flex;
		align-items: center;
	}

	.close {
		border: 0;
		background: none;
		color: var(--title-ink);
		font-size: 1.5rem;
		padding: 4px 14px;
		cursor: pointer;
	}

	.body {
		padding: 0 16px 16px;
	}
</style>
