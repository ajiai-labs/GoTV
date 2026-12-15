<script lang="ts">
	// "Züge finden" (user, 05.12.2026): one training tool - the choices
	// before a round, the question, the answer with KataGo's rating of your
	// move, the score. The replay view (ui/tv/training.svelte.ts) does the
	// work: board clicks, the other side's moves, KataGo.
	import { formatPoint } from '#lib/model/KataGoEngine.ts';
	import {
		answerHit,
		beatsGame,
		findsSolution,
		trainSummary,
		type TrainSide,
		type TrainSource,
		type TrainTarget
	} from '#lib/model/training.ts';
	import type { PlayerColor, Point } from '#lib/model/types.ts';
	import { locale, t } from '#lib/i18n/index.svelte.ts';
	import type { Training } from './training.svelte.ts';
	import type { RepeatTask } from './repeatSession.svelte.ts';
	import type { Attempt } from '#lib/model/learningMoments.ts';

	let {
		training,
		size,
		blocked,
		ownGame,
		kept,
		onKeep,
		repeat = null,
		atQuestion = true,
		node = null
	}: {
		training: Training;
		size: number;
		// KataGo not allowed here (a game still running)
		blocked: boolean;
		// your own game is on
		ownGame: boolean;
		// the shown question is kept to repeat
		kept: boolean;
		onKeep: (() => unknown) | null;
		// "Meine Fehler wiederholen": a kept position, "Nochmal" / "Sitzt".
		repeat?: RepeatTask | null;
		// the question's position is on the board (for "Zur Ausgangsstellung")
		atQuestion?: boolean;
		// the position on the board (the lab's move shown there)
		node?: number | null;
	} = $props();
	let labHere = $derived(node === null ? null : training.labAt(node));
	// "Zug zurück" only for the last move of a lab line.
	let canUndo = $derived(
		!!labHere && !training.lab.some((move) => move.parent === labHere?.nodeId)
	);

	const uid = $props.id();
	const SOURCES: Array<TrainSource> = ['every', 'key'];
	const TARGETS: Array<TrainTarget> = ['game', 'kataGo', 'either'];
	const SIDES: Array<TrainSide> = ['black', 'white', 'both'];
	// Within this many points two moves count as equally good.
	const EQUAL = 0.5;

	let settings = $derived(training.settings);
	let round = $derived(training.round);
	let question = $derived(training.question);
	let answer = $derived(training.answer);
	let rating = $derived(answer?.rating ?? null);
	let summary = $derived(trainSummary(training.answers, round?.target ?? 'game'));
	let hit = $derived(answer && round ? answerHit(answer, round.target) : null);
	let disabled = $derived(blocked || ownGame);

	const point = (p: Point) => formatPoint(p.x, p.y, size);
	const samePoint = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
	const colorName = (color: PlayerColor) =>
		t(color === 'black' ? 'replay.train.black' : 'replay.train.white');
	const points = (value: number) =>
		Math.abs(value).toLocaleString(locale(), {
			minimumFractionDigits: 1,
			maximumFractionDigits: 1
		});
	const percent = (value: number) => Math.round(value * 100);
	// What this answer was, for the exercise's history (13.12.2026).
	function attempt(): Attempt {
		const found = !!training.foundByTrying;
		return {
			at: Date.now(),
			hit: !!hit,
			// Gone on while KataGo still rated it (or could not): neither.
			rated: hit !== null && (answer?.ratingStatus === 'done' || !answer?.guess),
			hints: training.hints,
			found,
			revealed: training.revealed && !hit && !found,
			tries: training.tried
		};
	}

	let roundInfo = $derived(
		round
			? [
					t(round.source === 'every' ? 'replay.train.source.every' : 'replay.train.source.key'),
					t(`replay.train.side.${round.side}`),
					t(`replay.train.target.${round.target}`)
				].join(' · ')
			: ''
	);
</script>

<section class="training panel" aria-labelledby="{uid}-title">
	<h2 id="{uid}-title" class="panel-title">{t('replay.train.title')}</h2>
	<div class="body">
		{#if !round}
			<p class="muted">
				{t(settings.source === 'every' ? 'replay.train.introEvery' : 'replay.train.introKey')}
			</p>
			{@render choice(
				'replay.train.sourceLabel',
				SOURCES,
				(o) => settings.source === o,
				(o) => training.set({ source: o }),
				(o) => t(`replay.train.source.${o}`)
			)}
			{@render choice(
				'replay.train.sideLabel',
				SIDES,
				(o) => settings.side === o,
				(o) => training.set({ side: o }),
				(o) => t(`replay.train.side.${o}`)
			)}
			<!-- What counts as a hit: rarely changed, folded (user 07.12.2026: do
			     not overload the tool). Open when not the game's move. -->
			<details class="more" open={settings.target !== 'game'}>
				<summary>
					{t('replay.train.targetLabel')}:
					<span class="muted">{t(`replay.train.target.${settings.target}`)}</span>
				</summary>
				{@render choice(
					'replay.train.targetLabel',
					TARGETS,
					(o) => settings.target === o,
					(o) => training.set({ target: o }),
					(o) => t(`replay.train.target.${o}`)
				)}
			</details>
			<p class="row">
				{#if settings.source === 'every'}
					<button
						type="button"
						class="small-button primary"
						disabled={disabled || !training.canStartHere()}
						onclick={() => training.startEvery(false)}
					>
						{t('replay.train.startHere')}
					</button>
					<button
						type="button"
						class="small-button"
						{disabled}
						onclick={() => training.startEvery(true)}
					>
						{t('replay.train.fromStart')}
					</button>
				{:else}
					<button
						type="button"
						class="small-button primary"
						{disabled}
						onclick={() => training.searchKeys()}
					>
						{t('replay.train.search')}
					</button>
				{/if}
			</p>
			{#if ownGame || training.paused}
				<p class="notice" role="status">{t('replay.train.paused')}</p>
			{:else if blocked}
				<p class="muted">{t('replay.train.blocked')}</p>
			{:else if training.empty}
				<p class="muted" role="status">{t('replay.train.empty')}</p>
			{/if}
		{:else}
			<p class="muted small">{repeat ? t('replay.repeat.info') : roundInfo}</p>
			{#if round.source === 'key' && training.search === 'searching'}
				<p class="muted small" role="status">
					{t('replay.train.searching', {
						done: training.searchDone,
						total: training.searchTotal,
						found: training.tasks.length
					})}
					{#if training.searchLeft !== null}
						{t('replay.train.eta', { minutes: Math.max(1, Math.round(training.searchLeft / 60)) })}
					{/if}
				</p>
			{/if}

			{#if question && !answer}
				<p>
					<strong>
						{repeat
							? t('replay.repeat.ask', {
									number: repeat.number,
									total: repeat.total,
									move: question.move,
									color: colorName(question.color)
								})
							: training.taskIndex !== null
								? t('replay.train.askTask', {
										number: training.taskIndex + 1,
										move: question.move,
										color: colorName(question.color)
									})
								: t('replay.train.ask', { move: question.move, color: colorName(question.color) })}
					</strong>
				</p>
				<!-- In "Heute üben" the head skips (one button for it). -->
				{#if !repeat}
					<p class="row">
						<button type="button" class="small-button" onclick={() => training.guess(null)}>
							{t('replay.train.skip')}
						</button>
					</p>
				{/if}
			{:else if question && answer}
				{@render verdict()}
				{@render ratingText()}
				{@render tryMore()}
				{#if repeat}
					{@const how = t(
						repeat.number < repeat.total ? 'replay.repeat.how' : 'replay.repeat.howLast'
					)}
					<p class="row verdict" role="group" aria-label={how}>
						<strong>{how}</strong>
						<!-- Highlighted: what the answer suggests; the choice is yours. -->
						<button
							type="button"
							class="small-button"
							class:primary={hit}
							disabled={answer.ratingStatus === 'pending'}
							onclick={() => repeat.onResult('known', attempt())}
						>
							{t('replay.repeat.known')}
						</button>
						<button
							type="button"
							class="small-button"
							class:primary={!hit}
							disabled={answer.ratingStatus === 'pending'}
							onclick={() => repeat.onResult('again', attempt())}
						>
							{t('replay.repeat.again')}
						</button>
						{#if repeat.onOpenGame}
							<button type="button" class="link" onclick={() => repeat.onOpenGame?.()}>
								{t('replay.training.toGame')}
							</button>
						{/if}
					</p>
				{:else}
					<p class="row">
						{#if training.canGoBack}
							<button type="button" class="small-button" onclick={() => training.prev()}>
								{t('replay.train.prevTask')}
							</button>
						{/if}
						<button type="button" class="small-button primary" onclick={() => training.next()}>
							{t(round.source === 'every' ? 'replay.train.next' : 'replay.train.nextTask')}
						</button>
						{#if onKeep}
							<button type="button" class="small-button" aria-pressed={kept} onclick={onKeep}>
								{t(kept ? 'replay.moments.kept' : 'replay.moments.keep')}
							</button>
						{/if}
					</p>
				{/if}
			{:else if training.waiting}
				<p class="muted" role="status">{t('replay.train.waiting')}</p>
			{:else if training.finished}
				<p role="status">
					<strong>
						{round.source === 'key' && !training.tasks.length
							? t('replay.train.noTasks')
							: t('replay.train.done')}
					</strong>
				</p>
			{:else if round.source === 'key'}
				<p class="muted" role="status">{t('replay.train.waitTask')}</p>
			{/if}

			<!-- "Heute üben" counts over the round, in its head. -->
			{#if !repeat && (summary.decided || summary.open)}
				<p class="score">
					{t('replay.train.score', {
						hits: summary.hits,
						total: summary.decided,
						percent: summary.percent
					})}
					{#if summary.skipped}
						· {t('replay.train.skipped', { count: summary.skipped })}
					{/if}
				</p>
			{/if}
			{#if !repeat}
				<p class="row">
					{#if training.finished}
						<button
							type="button"
							class="small-button"
							{disabled}
							onclick={() =>
								round.source === 'every' ? training.startEvery(true) : training.searchKeys()}
						>
							{t('replay.train.again')}
						</button>
					{/if}
					<button type="button" class="link" onclick={() => training.stop()}>
						{t('replay.train.stop')}
					</button>
				</p>
			{/if}
		{/if}
	</div>
</section>

{#snippet choice<T>(
	label: 'replay.train.sourceLabel' | 'replay.train.targetLabel' | 'replay.train.sideLabel',
	options: Array<T>,
	pressed: (option: T) => boolean,
	pick: (option: T) => unknown,
	name: (option: T) => string
)}
	<p class="row" role="group" aria-label={t(label)}>
		<span class="choice">{t(label)}</span>
		{#each options as option, index (index)}
			<button
				type="button"
				class="small-button"
				aria-pressed={pressed(option)}
				onclick={() => pick(option)}
			>
				{name(option)}
			</button>
		{/each}
	</p>
{/snippet}

{#snippet verdict()}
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
{/snippet}

{#snippet ratingText()}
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
								drop: percent(rating.bestWinRate - rating.winRate),
								points: points(rating.behindBest),
								best: point(rating.best)
							})
						: t('replay.train.ratingHidden', {
								point: point(rating.point),
								win: percent(rating.winRate),
								drop: percent(rating.bestWinRate - rating.winRate),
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
			{@render better()}
			<p class="muted small">{t('replay.train.estimate')}</p>
		{/if}
	{/if}
{/snippet}

<!-- "Was ändert der bessere Zug?" (13.12.2026): the shown line move by move,
     and where your move costs territory against KataGo's best. -->
{#snippet better()}
	{@const total = training.lineLength}
	{#if (training.compare || training.compareTry !== null) && total > 1}
		{@const shown = training.lineStep ?? total}
		<p class="row" role="group" aria-label={t('replay.train.stepLabel')}>
			<span class="choice">{t('replay.train.stepLabel')}</span>
			<button
				type="button"
				class="small-button"
				aria-label={t('replay.train.stepBack')}
				disabled={shown <= 1}
				onclick={() => training.stepLine(-1)}
			>
				‹
			</button>
			<span class="small" aria-live="polite">
				{t('replay.train.stepOf', { shown, total })}
			</span>
			<button
				type="button"
				class="small-button"
				aria-label={t('replay.train.stepNext')}
				disabled={shown >= total}
				onclick={() => training.stepLine(1)}
			>
				›
			</button>
			{#if training.lineStep !== null}
				<button type="button" class="link" onclick={() => training.stepLine(total)}>
					{t('replay.train.stepAll')}
				</button>
			{/if}
		</p>
	{/if}
	{#if training.solutionShown && answer?.guess && rating && !samePoint(answer.guess, rating.best)}
		<p class="row">
			<button
				type="button"
				class="small-button"
				aria-pressed={!!training.swing}
				onclick={() => training.toggleSwing()}
			>
				{t('replay.train.swing')}
			</button>
			{#if training.swing?.status === 'running'}
				<span class="muted small" role="status">{t('replay.train.swingRunning')}</span>
			{:else if training.swing?.status === 'failed'}
				<span class="muted small" role="status">{t('replay.train.swingFailed')}</span>
			{:else if training.swing}
				<span class="muted small" role="status">
					{training.swing.squares.length
						? t('replay.train.swingReady')
						: t('replay.train.swingNone')}
				</span>
			{/if}
		</p>
	{/if}
{/snippet}

{#snippet tryMore()}
	{#if answer && rating !== undefined && answer.ratingStatus !== 'pending'}
		{@const tries = training.tries}
		{@const found = training.foundByTrying}
		<div class="tries">
			<p class="muted small">{t('replay.train.tryMore')}</p>
			{#if tries.length}
				<p class="row" role="group" aria-label={t('replay.train.tries')}>
					<span class="choice">{t('replay.train.tries')}</span>
					{#each tries as item, index (index)}
						{@const tried = item.rating}
						<button
							type="button"
							class="small-button"
							class:better={findsSolution(tried)}
							aria-pressed={training.compareTry === index}
							disabled={!tried}
							title={tried ? t('replay.train.tryLine') : undefined}
							onclick={() => training.showTry(training.compareTry === index ? null : index)}
						>
							{point(item.point)}
							{#if item.status === 'pending'}
								…
							{:else if !tried}
								✕
							{:else if tried.behindBest <= 0.05}
								✓
							{:else}
								−{points(tried.behindBest)}
							{/if}
							{#if tried && tried.vsGame !== null && tried.vsGame >= EQUAL}
								· {t('replay.train.tryBetterThanGame')}
							{/if}
						</button>
						<button
							type="button"
							class="remove"
							aria-label={t('replay.train.removeTry', { point: point(item.point) })}
							title={t('replay.train.removeTry', { point: point(item.point) })}
							onclick={() => training.removeTry(index)}
						>
							×
						</button>
					{/each}
				</p>
				{#if training.compareTry !== null && tries[training.compareTry]}
					{@const chosen = training.compareTry}
					<p class="row">
						<button type="button" class="small-button" onclick={() => training.continueTry(chosen)}>
							{t('replay.train.continueTry', { point: point(tries[chosen].point) })}
						</button>
					</p>
				{/if}
			{/if}
			{#if labHere}
				<p class="row lab" role="status">
					<span class="choice">{t('replay.train.labMove')}</span>
					{point(labHere.point)} ({colorName(labHere.color)}):
					{#if labHere.status === 'pending'}
						{t('replay.train.judging')}
					{:else if !labHere.rating}
						{t('replay.train.labUnrated')}
					{:else}
						{t('replay.train.labRating', {
							percent: percent(labHere.rating.winRate),
							points: points(labHere.rating.behindBest)
						})}
					{/if}
				</p>
			{/if}
			{#if found?.rating}
				<p class="hit" role="status">
					{found.checked
						? t('replay.train.foundChecked', { point: point(found.point) })
						: t('replay.train.found', { point: point(found.point) })}
				</p>
			{/if}
			<p class="row">
				{#if !training.solutionShown && rating}
					<button
						type="button"
						class="small-button"
						disabled={training.hints >= 2 && training.hintsShown}
						onclick={() => training.hint()}
					>
						{training.hints === 0 ? t('replay.train.hintArea') : t('replay.train.hintCandidates')}
					</button>
					{#if training.hints > 0}
						<button
							type="button"
							class="small-button"
							aria-pressed={training.hintsShown}
							onclick={() => training.toggleHints()}
						>
							{t(training.hintsShown ? 'replay.train.hintsHide' : 'replay.train.hintsShow')}
						</button>
					{/if}
					<button type="button" class="small-button" onclick={() => training.reveal()}>
						{t('replay.train.reveal')}
					</button>
				{/if}
				{#if canUndo}
					<button
						type="button"
						class="small-button"
						onclick={() => node !== null && training.undoLab(node)}
					>
						{t('replay.train.undo')}
					</button>
				{/if}
				{#if !atQuestion}
					<button type="button" class="small-button" onclick={() => training.backToQuestion()}>
						{t('replay.train.backToQuestion')}
					</button>
				{/if}
				{#if tries.length || training.lab.length || (training.hints > 0 && training.hintsShown)}
					<button type="button" class="link" onclick={() => training.restart()}>
						{t('replay.train.restart')}
					</button>
				{/if}
			</p>
		</div>
	{/if}
{/snippet}

<style>
	.remove {
		padding: 0 4px;
		border: none;
		background: none;
		color: var(--muted);
		cursor: pointer;
	}

	.remove:hover,
	.remove:focus-visible {
		color: var(--ink);
	}

	.tries {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding-top: 6px;
		border-top: 1px solid var(--rule);
	}

	.body {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 10px 16px 14px;
	}

	.body p {
		margin: 0;
	}

	.more {
		margin: 6px 0;
	}

	.more summary {
		cursor: pointer;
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

	.small {
		font-size: 0.85em;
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
		align-self: flex-start;
		padding: 0;
		border: none;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
	}

	.hit,
	.better {
		color: var(--tone-good, #2e8b57);
		font-weight: 650;
	}

	.near {
		font-weight: 650;
	}

	.verdict {
		padding-top: 10px;
		border-top: 1px solid var(--rule);
	}

	.verdict .small-button {
		padding: 6px 16px;
		font-size: 1em;
	}

	.miss,
	.worse {
		color: var(--tone-poor, #c0462f);
	}

	.notice {
		font-weight: 600;
	}

	.score {
		font-weight: 600;
	}

	:global([data-design='oldschool']) .small-button {
		padding: 2px 8px;
		border-radius: 0;
	}
</style>
