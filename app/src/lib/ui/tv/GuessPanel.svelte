<script lang="ts">
	// "Nächsten Zug raten" (05.12.2026): the controls and the score. The
	// replay view does the guessing (board clicks, moving on).
	import { formatPoint } from '#lib/model/KataGoEngine.ts';
	import {
		guessSummary,
		KATAGO_TOP,
		type GuessResult,
		type GuessSide
	} from '#lib/model/guessMoves.ts';
	import type { PlayerColor } from '#lib/model/types.ts';
	import { t } from '#lib/i18n/index.svelte.ts';

	let {
		active,
		side,
		onSide,
		onStart,
		onRestart,
		onStop,
		results,
		last,
		finished,
		waiting,
		turn,
		canStart,
		size
	}: {
		active: boolean;
		side: GuessSide;
		onSide: (side: GuessSide) => unknown;
		onStart: () => unknown;
		onRestart: () => unknown;
		onStop: () => unknown;
		results: Array<GuessResult>;
		last: GuessResult | null;
		finished: boolean;
		// the opponent's moves are being played
		waiting: boolean;
		// the guess asked for now: move number and colour
		turn: { move: number; color: PlayerColor } | null;
		// only on the game's own line
		canStart: boolean;
		size: number;
	} = $props();

	const SIDES: Array<GuessSide> = ['black', 'white', 'both'];
	const uid = $props.id();

	let summary = $derived(guessSummary(results));
	let usedKataGo = $derived(results.some((result) => result.kataGoRank !== null));
	const colorName = (color: PlayerColor) => t(color === 'black' ? 'replay.black' : 'replay.white');
	const point = (p: { x: number; y: number }) => formatPoint(p.x, p.y, size);
</script>

<section class="guess panel" aria-labelledby="{uid}-title">
	<h2 id="{uid}-title" class="panel-title">{t('replay.guess.title')}</h2>
	<div class="body">
		{#if !active}
			<p class="muted">{t('replay.guess.intro')}</p>
			<p class="row" role="group" aria-label={t('replay.guess.side')}>
				<span>{t('replay.guess.side')}</span>
				{#each SIDES as option (option)}
					<button
						type="button"
						class="small-button"
						aria-pressed={side === option}
						onclick={() => onSide(option)}
					>
						{t(`replay.guess.sides.${option}`)}
					</button>
				{/each}
			</p>
			<p class="row">
				<button type="button" class="small-button primary" disabled={!canStart} onclick={onStart}>
					{t('replay.guess.start')}
				</button>
				<button type="button" class="small-button" onclick={onRestart}>
					{t('replay.guess.fromStart')}
				</button>
				{#if !canStart}<span class="muted">{t('replay.guess.onlyGame')}</span>{/if}
			</p>
		{:else}
			{#if last}
				<p class:hit={last.hit} class:miss={!last.hit} role="status">
					{last.hit
						? t('replay.guess.hit', { point: point(last.played) })
						: t('replay.guess.miss', { played: point(last.played), guess: point(last.guess) })}
					{#if last.kataGoRank !== null}
						{t('replay.guess.kataGo', { rank: last.kataGoRank + 1 })}
					{/if}
				</p>
			{/if}
			{#if finished}
				<p><strong>{t('replay.guess.done')}</strong></p>
			{:else if waiting}
				<p class="muted">{t('replay.guess.waiting')}</p>
			{:else if turn}
				<p>
					<strong>
						{t('replay.guess.ask', { move: turn.move, color: colorName(turn.color) })}
					</strong>
				</p>
			{/if}
			<p class="score">
				{t('replay.guess.score', {
					hits: summary.hits,
					total: summary.total,
					percent: summary.percent
				})}
				{#if usedKataGo}
					· {t('replay.guess.scoreKataGo', { count: summary.kataGoTop, top: KATAGO_TOP })}
				{/if}
			</p>
			<p class="row">
				{#if finished}
					<button type="button" class="small-button" onclick={onRestart}>
						{t('replay.guess.again')}
					</button>
				{/if}
				<button type="button" class="link" onclick={onStop}>{t('replay.guess.stop')}</button>
			</p>
		{/if}
	</div>
</section>

<style>
	.body {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 10px 16px 14px;
	}

	.body p {
		margin: 0;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}

	.small-button {
		padding: 4px 12px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.9em;
		cursor: pointer;
	}

	.small-button[aria-pressed='true'],
	.small-button.primary {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	.small-button:disabled {
		opacity: 0.5;
		cursor: default;
	}

	.link {
		padding: 0;
		border: none;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
	}

	.hit {
		color: var(--tone-good, #2e8b57);
		font-weight: 650;
	}

	.miss {
		color: var(--tone-poor, #c0462f);
	}

	.score {
		font-weight: 600;
	}

	:global([data-design='oldschool']) .small-button {
		padding: 2px 8px;
		border-radius: 0;
	}
</style>
