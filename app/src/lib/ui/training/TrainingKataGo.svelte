<script lang="ts">
	// KataGo's box below the small board of KataGo-Training (user, 01.01.2027):
	// the list of the analysis - its suggestions, your moves framed among them
	// with what they cost - without going to the big board. Never before your
	// answer; after it with the solution, or at once when switched on.
	import { untrack } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { KataGoMove } from '#lib/model/KataGoEngine.ts';
	import { rateMove, type MoveRating } from '#lib/model/training.ts';
	import type { Point } from '#lib/model/types.ts';
	import { trainingKataGo } from '#lib/ui/tv/kataGoBoardValues.svelte.ts';
	import KataGoMoveList from '#lib/ui/tv/KataGoMoveList.svelte';
	import {
		getCompareText,
		mergeOwnMoves,
		type MoveRow,
		type OwnMove
	} from '#lib/ui/tv/kataGoPanel.ts';
	import { DEEP_VISITS } from '#lib/ui/tv/trainingDeepen.ts';
	import { exerciseKataGo } from './exerciseKataGo.svelte.ts';
	import MistakeKinds from './MistakeKinds.svelte';
	import TrainingLabLine from './TrainingLabLine.svelte';

	// A column beside the board: two lines a move; below it the whole width.
	let { beside = false }: { beside?: boolean } = $props();
	const uid = $props.id();

	let training = $derived(exerciseKataGo.training);
	let color = $derived(exerciseKataGo.color);
	let answer = $derived(training?.answer ?? null);
	let rating = $derived(answer?.rating ?? null);
	let analysis = $derived(exerciseKataGo.analysis);

	// Switched on, KataGo's moves are on view: the solution is seen.
	$effect(() => {
		const on = trainingKataGo.on && !!analysis;
		if (on) untrack(() => training?.analysed());
	});
	$effect(() => {
		if (rating && !training?.analysis) untrack(() => void training?.fetchAnalysis());
	});

	// Searched deeper, every move of yours is compared by its own points.
	let deep = $derived(training?.deep ?? null);
	function entry(point: Point, rated: MoveRating | null, checked = false): OwnMove {
		const best = analysis?.moves[0];
		const sign = color === 'black' ? 1 : -1;
		const deeply = deep?.status === 'done';
		return {
			x: point.x,
			y: point.y,
			move: rated?.moves.own ?? null,
			...(rated && (checked || deeply) && best
				? {
						checked: {
							best: `${best.x},${best.y}`,
							beats: deeply
								? sign * (rated.moves.own.scoreLead - best.scoreLead) > 0
								: rated.best.x === point.x && rated.best.y === point.y
						}
					}
				: {})
		};
	}
	// Your answer and every point clicked since.
	let own = $derived([
		...(answer?.guess ? [entry(answer.guess, rating)] : []),
		...(training?.tries ?? [])
			.filter((item) => item.status !== 'failed')
			.map((item) => entry(item.point, item.rating, item.checked))
	]);
	let gameMove = $derived(rating?.moves.game ?? null);
	// Played on from a move: the line instead of the list.
	let playing = $derived(!!training?.labAt(training.shownNode));
	function playOn(row: MoveRow) {
		if (!training) return;
		const here = (point: Point) => point.x === row.x && point.y === row.y;
		let rated =
			answer?.guess && here(answer.guess)
				? rating
				: (training.tries.find((item) => here(item.point))?.rating ?? null);
		if (!rated && row.move && analysis && rating) {
			rated = rateMove(analysis.moves[0], rating.moves.game, row.move, color);
		}
		// The list goes: no line of it stays on the board.
		exerciseKataGo.pointed = null;
		exerciseKataGo.clicked = null;
		training.continueWith({ x: row.x, y: row.y }, rated);
	}
	// As on the big board: after the solution, where another move is better.
	let canSwing = $derived(
		!!training?.solutionShown &&
			!!answer?.guess &&
			!!rating &&
			(answer.guess.x !== rating.best.x || answer.guess.y !== rating.best.y)
	);
</script>

{#if training}
	<section class="panel" class:beside aria-labelledby="{uid}-title">
		<h2 id="{uid}-title" class="panel-title">{t('replay.katago.title')}</h2>
		<div class="katago">
			<div class="tools">
				<label>
					<input
						type="checkbox"
						checked={trainingKataGo.on}
						onchange={(event) => trainingKataGo.set(event.currentTarget.checked)}
					/>
					{t('replay.training.kataGoAlways')}
				</label>
				{#if analysis}
					{#if deep?.status === 'done'}
						<span class="muted">{t('replay.training.deepDone', { visits: DEEP_VISITS })}</span>
					{:else}
						<button
							type="button"
							class="button"
							disabled={deep?.status === 'running'}
							onclick={() => training?.deepen()}
						>
							{t('replay.training.deepen')}
						</button>
						{#if deep?.status === 'running'}
							<span class="muted" role="status">
								{t('replay.training.deepening', { done: deep.done, total: deep.total })}
							</span>
						{:else if deep?.status === 'failed'}
							<span role="alert">{t('replay.training.deepFailed')}</span>
						{/if}
					{/if}
				{/if}
				{#if canSwing}
					<button
						type="button"
						class="button"
						aria-pressed={!!training.swing}
						onclick={() => training?.toggleSwing()}
					>
						{t('replay.train.swing')}
					</button>
					{#if training.swing}
						<span class="muted" role="status">
							{training.swing.status === 'running'
								? t('replay.train.swingRunning')
								: training.swing.status === 'failed'
									? t('replay.train.swingFailed')
									: training.swing.squares.length
										? t('replay.train.swingReady')
										: t('replay.train.swingNone')}
						</span>
					{/if}
				{/if}
			</div>
			{#if playing}
				<TrainingLabLine {training} solved={training.solutionShown || !!analysis} />
			{:else if analysis}
				<KataGoMoveList
					{analysis}
					size={training.size}
					toMove={color}
					continuing={false}
					compareText={answer?.gamePoint && gameMove
						? getCompareText(analysis, answer.gamePoint, [gameMove], training.size, color)
						: null}
					rows={mergeOwnMoves(analysis.moves, own, color)}
					canLay
					showsLine
					wide={!beside}
					onPlay={playOn}
					onLay={(move: KataGoMove) => exerciseKataGo.show(move)}
					onPreview={(move: KataGoMove | null) => (exerciseKataGo.pointed = move)}
				/>
				<p class="muted">{t('replay.katago.toolRateHint')}</p>
			{:else if !answer}
				<p class="muted">{t('replay.training.kataGoAfter')}</p>
			{:else if rating}
				<p class="muted">{t('replay.training.kataGoHidden')}</p>
			{/if}
			{#if answer && exerciseKataGo.exercise}
				<MistakeKinds exercise={exerciseKataGo.exercise} />
			{/if}
		</div>
	</section>
{/if}

<style>
	.beside {
		align-self: stretch;
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.katago {
		padding: 10px 16px 14px;
	}

	label {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		cursor: pointer;
	}

	p {
		margin: 6px 0 0;
	}

	.tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 12px;
	}

	.tools button[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	:global([data-design='oldschool']) .katago {
		padding: 8px 10px 10px;
	}
</style>
