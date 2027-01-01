<script lang="ts">
	// Playing on from the exercise on the small board (user, 01.01.2027): in
	// place of KataGo's list, the line up to the move shown, every move rated.
	import { t } from '#lib/i18n/index.svelte.ts';
	import { formatPoint } from '#lib/model/KataGoEngine.ts';
	import type { PlayerColor, Point } from '#lib/model/types.ts';
	import { formatPoints } from '#lib/ui/tv/kataGoText.ts';
	import type { LabMove, Training } from '#lib/ui/tv/training.svelte.ts';

	let {
		training,
		solved
	}: {
		training: Training;
		// KataGo's best move for the exercise may be named.
		solved: boolean;
	} = $props();

	let line = $derived.by(() => {
		const moves: Array<LabMove> = [];
		let move = training.labAt(training.shownNode);
		while (move) {
			moves.unshift(move);
			move = training.labAt(move.parent);
		}
		return moves;
	});
	let here = $derived(line.at(-1) ?? null);
	// Only the last move of its line goes back.
	let canUndo = $derived(!!here && !training.lab.some((move) => move.parent === here?.nodeId));

	const colorName = (color: PlayerColor) =>
		t(color === 'black' ? 'replay.train.black' : 'replay.train.white');
	const name = (point: Point) => formatPoint(point.x, point.y, training.size);

	function rated(move: LabMove): string {
		const rating = move.rating;
		if (move.status === 'pending') return t('replay.katago.ownRating');
		if (!rating) return t('replay.train.labUnrated');
		const win = `${Math.round(rating.winRate * 100)} %`;
		if (rating.behindBest < 0.05) return `${win} · ${t('replay.katago.ownBest')}`;
		// The first move's best is the exercise's solution.
		if (!solved && move.parent === training.question?.nodeId) {
			return t('replay.train.labRating', {
				percent: Math.round(rating.winRate * 100),
				points: formatPoints(rating.behindBest)
			});
		}
		return `${win} · ${t('replay.katago.ownBehind', {
			points: formatPoints(rating.behindBest),
			best: name(rating.best)
		})}`;
	}
</script>

{#if here}
	<ol class="lab">
		{#each line as move, at (move.id)}
			<li>
				<span class="muted">{at + 1}</span>
				<strong>{colorName(move.color)} {name(move.point)}</strong>
				<span>{rated(move)}</span>
			</li>
		{/each}
	</ol>
	<p class="muted">
		{t('replay.training.labNext', {
			color: colorName(here.color === 'black' ? 'white' : 'black')
		})}
	</p>
	<div class="actions">
		{#if canUndo}
			<button type="button" class="button" onclick={() => training.undoLab(training.shownNode)}>
				{t('replay.train.undo')}
			</button>
		{/if}
		<button type="button" class="button" onclick={() => training.backToQuestion()}>
			{t('replay.train.backToQuestion')}
		</button>
	</div>
{/if}

<style>
	ol {
		list-style: none;
		margin: 8px 0 0;
		padding: 0;
		font-variant-numeric: tabular-nums;
	}

	li {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 10px;
		padding: 5px 0;
		border-top: 1px solid var(--rule);
	}

	p {
		margin: 8px 0 0;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 8px;
	}
</style>
