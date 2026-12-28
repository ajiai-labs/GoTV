<script lang="ts">
	// One exercise on the small board of KataGo-Training (user, 28.12.2026: solve
	// it right there, without changing the page). The same training as on the big
	// board (training.svelte.ts), with what a small one needs: your move, KataGo's
	// rating, more tries, the solution, your verdict. Hints, whole lines and the
	// analysis are on the big board, which goes on where this one stands.
	import { onDestroy, onMount, untrack } from 'svelte';
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { computeGameNodeStates } from '#lib/model/game/tree.ts';
	import type { Attempt, KeptMoment } from '#lib/model/learningMoments.ts';
	import { formatPoint } from '#lib/model/KataGoEngine.ts';
	import { getMoveError } from '#lib/model/ReplayVariation.ts';
	import { parseSgf } from '#lib/model/sgf.ts';
	import type { GameTree, PlayerColor, Point } from '#lib/model/types.ts';
	import Board from '#lib/ui/Board.svelte';
	import RepeatVerdict from '#lib/ui/tv/RepeatVerdict.svelte';
	import { getTrainingLabels } from '#lib/ui/tv/replayView.ts';
	import {
		repeatSession,
		type RepeatResult,
		type RepeatTask
	} from '#lib/ui/tv/repeatSession.svelte.ts';
	import { Training } from '#lib/ui/tv/training.svelte.ts';
	import TrainingResult from '#lib/ui/tv/TrainingResult.svelte';
	import { gameOpener } from './exerciseGame.ts';
	import { importLibrary } from './importLibrary.svelte.ts';

	// Made anew for every exercise (PracticeBoard.svelte): both stay the same.
	let { moment, index }: { moment: KeptMoment; index: number } = $props();
	const exercise = untrack(() => moment);
	const place = untrack(() => index);

	function read(sgf: string | null | undefined): GameTree | null {
		if (!sgf) return null;
		try {
			return parseSgf(sgf);
		} catch {
			return null;
		}
	}

	let tree = $state.raw(read(exercise.sgf));
	let node = $state(untrack(() => tree?.rootNode ?? 0));
	let notice = $state<MessageKey | null>(null);
	let position = $derived(tree?.computedState[node] ?? null);

	const training = new Training({
		tree: () => tree,
		node: () => node,
		jump: (nodeId) => {
			if (!tree) return;
			if (!tree.computedState[nodeId]) {
				tree = { ...tree, computedState: computeGameNodeStates(tree, nodeId) };
			}
			node = nodeId;
		},
		// Your own game takes the whole small board away (PracticeBoard.svelte).
		blocked: () => false,
		shownMoves: () => null,
		size: () => tree?.computedState[tree.rootNode]?.board.length ?? 19,
		prepared: () => [],
		gameKey: () => null
	});
	let answer = $derived(training.answer);

	onMount(() => {
		training.practise([exercise.move + 1]);
		const state = repeatSession.states[place];
		if (!state) return;
		training.restore(state);
		// Whole lines are played on the big board only.
		training.backToQuestion();
	});
	onDestroy(() => training.stop());

	// Where it stands: for the big board, "Zur Partie" and "‹ Vorige Aufgabe".
	$effect(() => {
		const snapshot = training.snapshot();
		// Lines played on the big board stay with the exercise.
		untrack(() => {
			const lab = repeatSession.states[place]?.lab;
			repeatSession.report(place, snapshot && lab?.length ? { ...snapshot, lab } : snapshot);
		});
	});

	let labels = $derived(
		training.question && answer && !training.compare
			? getTrainingLabels(training.question, answer, {
					tries: training.tries,
					solution: training.solutionShown
				})
			: []
	);
	let preview = $derived.by(() => {
		const first = training.question?.color;
		if (!first || !training.compare) return [];
		const other: PlayerColor = first === 'black' ? 'white' : 'black';
		return training.comparePoints().map((point, at) => ({
			...point,
			color: at % 2 === 0 ? first : other,
			n: at + 1
		}));
	});

	const NOTICES: Record<string, MessageKey | undefined> = {
		ko: 'replay.view.koNotice',
		suicide: 'replay.view.suicideNotice'
	};
	function onpoint(point: Point, color: PlayerColor | null) {
		if (!tree || color) return;
		// Only the first answer counts: never an illegal one.
		const error = getMoveError(tree, node, point);
		notice = (error && NOTICES[error]) || null;
		if (error) return;
		if (training.open) training.guess(point);
		else training.explore(point);
	}

	// An exercise from an imported game: the game from GoTV's copy.
	let copy = $derived(exercise.url ? null : (importLibrary.find(exercise.game)?.text ?? null));
	let task: RepeatTask = $derived({
		move: exercise.move,
		number: place + 1,
		total: repeatSession.queue.length,
		onResult: (result: RepeatResult, attempt?: Attempt) =>
			repeatSession.answer(result, Date.now(), attempt),
		onOpenGame: gameOpener(exercise, place, copy)
	});
	let color = $derived(t(exercise.color === 'black' ? 'replay.train.black' : 'replay.train.white'));
	let found = $derived(training.foundByTrying);
</script>

<div class="exercise">
	{#if position}
		<div class="board">
			<Board
				board={position.board}
				markup={position.markup}
				{labels}
				{preview}
				ghost={training.open ? exercise.color : null}
				label={t('replay.count.boardLabel', { move: exercise.move })}
				zoomable
				{onpoint}
			/>
		</div>
	{/if}
	<div class="side">
		<p class="muted">{exercise.title}</p>
		{#if !position || training.finished}
			<p role="alert">{t('replay.training.unreadable')}</p>
		{:else if !answer}
			<p>
				<strong>
					{t('replay.repeat.ask', {
						number: task.number,
						total: task.total,
						move: exercise.move + 1,
						color
					})}
				</strong>
			</p>
			<p class="muted">{t('replay.training.clickBoard')}</p>
		{:else}
			<TrainingResult {training} />
			{#if found}
				<p class="found" role="status">
					{t(found.checked ? 'replay.train.foundChecked' : 'replay.train.found', {
						point: formatPoint(found.point.x, found.point.y, training.size)
					})}
				</p>
			{/if}
			{#if answer.rating && !training.solutionShown}
				<p class="muted">{t('replay.training.tryHere')}</p>
				<button type="button" class="button" onclick={() => training.reveal()}>
					{t('replay.train.reveal')}
				</button>
			{/if}
			<RepeatVerdict {training} repeat={task} />
		{/if}
		{#if notice}
			<p role="status">{t(notice)}</p>
		{/if}
	</div>
</div>

<style>
	.exercise {
		display: grid;
		grid-template-columns: minmax(0, 460px) minmax(0, 1fr);
		gap: 12px 16px;
		align-items: start;
	}

	.side {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 10px;
		min-width: 0;
	}

	p {
		margin: 0;
	}

	.found {
		color: var(--tone-good, #2e8b57);
		font-weight: 650;
	}

	/* Beside the board only where both have room (TrainingToday.svelte). */
	@container practice (min-width: 540px) {
		.exercise {
			grid-template-columns: minmax(300px, 460px) minmax(200px, 1fr);
		}
	}

	@container practice (max-width: 539.98px) {
		.exercise {
			grid-template-columns: minmax(0, 460px);
		}
	}
</style>
