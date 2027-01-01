<script lang="ts">
	// KataGo's box below the small board of KataGo-Training (user, 01.01.2027):
	// the list of the analysis - its suggestions, your moves framed among them
	// with what they cost - without going to the big board. Never before your
	// answer; after it with the solution, or at once when switched on.
	import { untrack } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import type { KataGoMove } from '#lib/model/KataGoEngine.ts';
	import type { MoveRating } from '#lib/model/training.ts';
	import type { Point } from '#lib/model/types.ts';
	import { trainingKataGo } from '#lib/ui/tv/kataGoBoardValues.svelte.ts';
	import KataGoMoveList from '#lib/ui/tv/KataGoMoveList.svelte';
	import { getCompareText, mergeOwnMoves, type OwnMove } from '#lib/ui/tv/kataGoPanel.ts';
	import { exerciseKataGo } from './exerciseKataGo.svelte.ts';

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

	function entry(point: Point, rated: MoveRating | null, checked = false): OwnMove {
		const best = analysis?.moves[0];
		return {
			x: point.x,
			y: point.y,
			move: rated?.moves.own ?? null,
			...(rated && checked && best
				? {
						checked: {
							best: `${best.x},${best.y}`,
							beats: rated.best.x === point.x && rated.best.y === point.y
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
</script>

{#if training}
	<section class="panel" aria-labelledby="{uid}-title">
		<h2 id="{uid}-title" class="panel-title">{t('replay.katago.title')}</h2>
		<div class="katago">
			<label>
				<input
					type="checkbox"
					checked={trainingKataGo.on}
					onchange={(event) => trainingKataGo.set(event.currentTarget.checked)}
				/>
				{t('replay.training.kataGoAlways')}
			</label>
			{#if analysis}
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
					wide
					onLay={(move: KataGoMove) => exerciseKataGo.show(move)}
					onPreview={(move: KataGoMove | null) => (exerciseKataGo.pointed = move)}
				/>
				<p class="muted">{t('replay.katago.toolRateHint')}</p>
			{:else if !answer}
				<p class="muted">{t('replay.training.kataGoAfter')}</p>
			{:else if rating}
				<p class="muted">{t('replay.training.kataGoHidden')}</p>
			{/if}
		</div>
	</section>
{/if}

<style>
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

	:global([data-design='oldschool']) .katago {
		padding: 8px 10px 10px;
	}
</style>
