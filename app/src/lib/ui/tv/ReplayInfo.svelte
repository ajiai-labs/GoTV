<script lang="ts">
	// The players, the result (only at the game's last move) and the board
	// size of a replayed game - above the board (compact) or in the head.
	import { t } from '#lib/i18n/index.svelte.ts';

	let {
		black,
		white,
		result = null,
		boardSize,
		large = false
	}: {
		black: string | null | undefined;
		white: string | null | undefined;
		// The result, or null while it must not show (no spoiler).
		result?: string | null;
		boardSize: string;
		// The title in the head beside the board (not the compact view).
		large?: boolean;
	} = $props();
</script>

<p class="info" class:large>
	{#if black && white}
		<span class="player">
			<span class="stone black" aria-hidden="true"></span>{black}
			<span class="muted">{t('replay.view.colorInParens', { color: t('replay.black') })}</span>
		</span>
		<span>{t('replay.view.versus')}</span>
		<span class="player">
			<span class="stone white" aria-hidden="true"></span>{white}
			<span class="muted">{t('replay.view.colorInParens', { color: t('replay.white') })}</span>
		</span>
	{/if}
	<span class="game-meta">
		{#if result}
			<span class="result">· {result}</span>
		{/if}
		<span class="muted">· {boardSize}×{boardSize}</span>
	</span>
</p>

<style>
	.info {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2px 8px;
	}

	.info.large {
		font-size: clamp(1.1rem, 1.8vw, 1.45rem);
		font-weight: 650;
		line-height: 1.2;
	}

	.info.large .muted {
		font-weight: 400;
	}

	.player,
	.game-meta {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		white-space: nowrap;
	}

	.stone {
		display: inline-block;
		width: 0.8em;
		height: 0.8em;
		border-radius: 50%;
	}

	.stone.black {
		background: radial-gradient(circle at 35% 30%, #4a524e, #0c0e0d 70%);
	}

	.stone.white {
		background: radial-gradient(circle at 35% 30%, #ffffff, #d5dbd4 80%);
		box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.25);
	}

	:global([data-design='oldschool']) .info.large {
		font-size: 16px;
	}
</style>
