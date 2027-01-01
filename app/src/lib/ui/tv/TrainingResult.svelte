<script lang="ts">
	// What an answer was worth: hit or not, KataGo's rating of the move, and
	// the lines to compare. Beside the big board (TrainingPanel.svelte) and the
	// small one on KataGo-Training (PracticeExercise.svelte).
	import { formatPoint } from '#lib/model/KataGoEngine.ts';
	import { answerHit, beatsGame } from '#lib/model/training.ts';
	import type { Point } from '#lib/model/types.ts';
	import { locale, t } from '#lib/i18n/index.svelte.ts';
	import type { Training } from './training.svelte.ts';

	let { training }: { training: Training } = $props();

	// Within this many points two moves count as equally good.
	const EQUAL = 0.5;

	let round = $derived(training.round);
	let question = $derived(training.question);
	let answer = $derived(training.answer);
	let rating = $derived(answer?.rating ?? null);
	let hit = $derived(answer && round ? answerHit(answer, round.target) : null);

	const point = (p: Point) => formatPoint(p.x, p.y, training.size);
	const samePoint = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
	const points = (value: number) =>
		Math.abs(value).toLocaleString(locale(), {
			minimumFractionDigits: 1,
			maximumFractionDigits: 1
		});
	const percent = (value: number) => Math.round(value * 100);
</script>

{#if question && answer && round}
	{@const game = answer.gamePoint ? point(answer.gamePoint) : ''}
	{#if !answer.guess}
		<p role="status">{t('replay.train.skippedAnswer', { game })}</p>
	{:else if hit === null && answer.ratingStatus === 'failed'}
		<!-- KataGo could not rate it: your own verdict counts, as such -->
		<p class="muted" role="status">{t('replay.train.unratedSelf')}</p>
	{:else if hit === null}
		<p class="muted" role="status">{t('replay.train.judging')}</p>
	{:else if hit}
		<p class="hit" role="status">
			{round.target !== 'kataGo' && answer.gamePoint && samePoint(answer.guess, answer.gamePoint)
				? t('replay.train.hitGame', { point: game })
				: rating && rating.behindBest >= 0.05
					? t('replay.train.hitNear', { point: point(answer.guess) })
					: t('replay.train.hitKataGo', { point: point(answer.guess) })}
		</p>
	{:else if round.target !== 'game' && beatsGame(rating)}
		<!-- Better than the mistake, not yet the best: no red (user, 15.12.2026). -->
		<p class="near" role="status">{t('replay.train.beatsGame')}</p>
	{:else}
		<p class="miss" role="status">
			{round.target !== 'game' &&
			rating &&
			!(answer.gamePoint && samePoint(answer.gamePoint, rating.best)) &&
			training.solutionShown
				? t('replay.train.missKataGo', { best: point(rating.best), game })
				: t('replay.train.miss', { game })}
		</p>
	{/if}
{/if}

{#if answer?.guess}
	{#if answer.ratingStatus === 'pending'}
		<p class="muted">{t('replay.train.ratingPending')}</p>
	{:else if answer.ratingStatus === 'failed'}
		<p class="row">
			<span class="muted">{t('replay.train.ratingFailed')}</span>
			<button type="button" class="small-button" onclick={() => training.retryRating()}>
				{t('replay.train.retry')}
			</button>
		</p>
	{:else if rating}
		<p class="rating">
			{rating.behindBest < 0.05
				? t('replay.train.ratingBest', {
						point: point(rating.point),
						win: percent(rating.winRate)
					})
				: training.solutionShown
					? t('replay.train.rating', {
							point: point(rating.point),
							win: percent(rating.winRate),
							drop: percent(rating.bestWinRate) - percent(rating.winRate),
							points: points(rating.behindBest),
							best: point(rating.best)
						})
					: t('replay.train.ratingHidden', {
							point: point(rating.point),
							win: percent(rating.winRate),
							drop: percent(rating.bestWinRate) - percent(rating.winRate),
							points: points(rating.behindBest)
						})}
			{#if rating.vsGame !== null && answer.gamePoint && !samePoint(answer.gamePoint, rating.point) && (!training.solutionShown || !samePoint(answer.gamePoint, rating.best))}
				{@const game = point(answer.gamePoint)}
				<strong class:better={rating.vsGame >= EQUAL} class:worse={rating.vsGame <= -EQUAL}>
					{rating.vsGame >= EQUAL
						? t('replay.train.vsGameBetter', { points: points(rating.vsGame), game })
						: rating.vsGame <= -EQUAL
							? t('replay.train.vsGameWorse', { points: points(rating.vsGame), game })
							: t('replay.train.vsGameEqual', { game })}
				</strong>
			{/if}
		</p>
		<p class="row" role="group" aria-label={t('replay.train.showLine')}>
			<span class="choice">{t('replay.train.showLine')}</span>
			{#each ['own', 'game', 'best'] as const as line (line)}
				{#if (line !== 'game' || rating.moves.game) && (line !== 'best' || (training.solutionShown && !samePoint(rating.point, rating.best)))}
					<button
						type="button"
						class="small-button"
						aria-pressed={training.compare === line}
						onclick={() => training.showLine(training.compare === line ? null : line)}
					>
						{t(`replay.train.line.${line}`)}
					</button>
				{/if}
			{/each}
		</p>
	{/if}
{/if}

<style>
	p {
		margin: 0;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}

	.choice {
		min-width: 7.5em;
		color: var(--muted);
		font-size: 0.9em;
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

	.small-button[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	.hit,
	.better {
		color: var(--tone-good, #2e8b57);
		font-weight: 650;
	}

	.near {
		font-weight: 650;
	}

	.miss,
	.worse {
		color: var(--tone-poor, #c0462f);
	}

	:global([data-design='oldschool']) .small-button {
		padding: 2px 8px;
		border-radius: 0;
	}
</style>
