<script lang="ts">
	// Under the board while replaying: why a click was not played (ko,
	// suicide), the variation shown ("Zurück zur Partie") and the ways on at
	// a branch ("Weiter mit: Partie F3 · KataGo C17 · Variante E5").
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import type { Continuation } from './replayView.ts';

	let {
		notice,
		variation,
		continuations,
		onReturnToGame,
		onRemoveVariation,
		onShowContinuation
	}: {
		notice: MessageKey | null;
		// The variation shown: the game's move where it left, who is to move.
		variation: { move: number; color: string } | null;
		// Empty: none shown (also while practising).
		continuations: Array<Continuation>;
		onReturnToGame: () => unknown;
		onRemoveVariation: () => unknown;
		onShowContinuation: (nodeId: number) => unknown;
	} = $props();
</script>

{#if notice}
	<p class="move-notice" role="status">{t(notice)}</p>
{/if}
{#if variation}
	<div class="variation">
		<span>
			{t('replay.view.variation', variation)}
		</span>
		<button type="button" class="small-button" onclick={onReturnToGame}>
			{t('replay.view.backToGame')}
		</button>
		<button type="button" class="link" onclick={onRemoveVariation}>
			{t('replay.view.removeVariation')}
		</button>
	</div>
{/if}
{#if continuations.length}
	<div class="continuations">
		<span class="muted">{t('replay.view.continueWith')}</span>
		{#each continuations as continuation (continuation.nodeId)}
			<button
				type="button"
				class="chip"
				class:shown={continuation.shown}
				aria-pressed={continuation.shown}
				onclick={() => onShowContinuation(continuation.nodeId)}
			>
				{continuation.label}
			</button>
		{/each}
	</div>
{/if}

<style>
	.move-notice {
		margin: 0;
		padding: 8px 12px;
		border-left: 4px solid #c4302b;
		border-radius: var(--radius-s);
		background: var(--danger-bg, #fdf0ef);
		color: var(--danger-ink, #5c1512);
	}

	.variation {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
		padding: 8px 12px;
		border-left: 4px solid var(--accent);
		border-radius: var(--radius-s);
		background: var(--accent-soft);
	}

	.continuations {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}

	.chip {
		padding: 4px 12px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-pill);
		background: var(--surface);
		cursor: pointer;
	}

	.chip.shown {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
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

	:global([data-design='oldschool']) .variation,
	:global([data-design='oldschool']) .move-notice {
		border-radius: 0;
	}

	:global([data-design='oldschool']) .chip {
		border-radius: 2px;
	}

	:global([data-design='oldschool']) .chip.shown {
		border: 1px solid var(--accent);
	}

	:global([data-design='oldschool']) .small-button {
		padding: 2px 8px;
	}
</style>
