<script lang="ts">
	// One exercise on the small board of KataGo-Training (user, 28.12.2026: solve
	// it right there, without changing the page). The same training as on the big
	// board (training.svelte.ts), with what a small one needs: your move, KataGo's
	// rating, more tries, the solution, KataGo's moves and playing on from them
	// (TrainingKataGo.svelte), your verdict. Hints and the whole analysis are on
	// the big board, which goes on where this one stands.
	import { onDestroy, onMount, untrack, type Snippet } from 'svelte';
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { computeGameNodeStates } from '#lib/model/game/tree.ts';
	import type { Attempt, KeptMoment } from '#lib/model/learningMoments.ts';
	import { formatPoint, getPvPoints } from '#lib/model/KataGoEngine.ts';
	import {
		getColorToPlay,
		getMoveError,
		playVariationMove,
		removeNodes
	} from '#lib/model/ReplayVariation.ts';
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
	import { desk } from './desk.svelte.ts';
	import { exerciseKataGo } from './exerciseKataGo.svelte.ts';
	import SmallBoard from './SmallBoard.svelte';
	import TrainingKataGo from './TrainingKataGo.svelte';

	// Made anew for every exercise (PracticeBoard.svelte): both stay the same.
	let {
		moment,
		index,
		foot
	}: {
		moment: KeptMoment;
		index: number;
		// right below the board, in its column
		foot?: Snippet;
	} = $props();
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
		// Playing on: moves of this board only, gone with the exercise.
		play: (from, point) => {
			if (!tree) return null;
			const color = getColorToPlay(tree, from);
			const played = playVariationMove(tree, from, point);
			if (!played) return null;
			const created = !tree.nodes[played.nodeId];
			tree = played.tree;
			return { nodeId: played.nodeId, color, created };
		},
		remove: (nodeIds) => {
			if (!tree) return;
			const next = removeNodes(tree, nodeIds, node);
			if (!next.computedState[next.currentNode]) {
				next.computedState = computeGameNodeStates(next, next.currentNode);
			}
			tree = next;
			node = next.currentNode;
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
		exerciseKataGo.open(training, exercise);
		const state = repeatSession.states[place];
		if (state) {
			training.restore(state);
			// Left on another move of the game on the big board: back to the
			// question, there is no way from there here. Lab moves stay.
			if (node !== training.question?.nodeId && !training.labAt(node)) training.backToQuestion();
		}
	});
	onDestroy(() => {
		exerciseKataGo.close(training);
		training.stop();
	});

	// Where it stands: for the big board, "Zur Partie" and "‹ Vorige Aufgabe".
	// After onMount has restored it: else the empty board would overwrite it.
	$effect(() => {
		const snapshot = training.snapshot();
		untrack(() => repeatSession.report(place, snapshot));
	});
	// Off the exercise's position: playing on, or a move of the game.
	let away = $derived(!!training.question && training.question.nodeId !== node);

	// The line of a row in KataGo's box, else of "Folge zeigen".
	let line = $derived.by(() => {
		const move = exerciseKataGo.pointed ?? (training.compare ? null : exerciseKataGo.clicked);
		if (away) return [];
		return move && !move.pass ? getPvPoints(move, training.size) : training.comparePoints();
	});
	let labels = $derived(
		training.question && answer && !away && !line.length
			? getTrainingLabels(training.question, answer, {
					tries: training.tries,
					solution: training.solutionShown,
					suggestions: exerciseKataGo.analysis?.moves
				})
			: []
	);
	let preview = $derived.by(() => {
		const first = training.question?.color;
		if (!first) return [];
		const other: PlayerColor = first === 'black' ? 'white' : 'black';
		return line.map((point, at) => ({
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
		// The territory map belongs to the moves compared before this click.
		training.dropSwing();
		if (training.open) training.guess(point);
		else if (away) training.labMove(point);
		else {
			// The values again, not the line shown.
			exerciseKataGo.clicked = null;
			training.showLine(null);
			training.explore(point);
		}
	}

	let task: RepeatTask = $derived({
		move: exercise.move,
		number: place + 1,
		total: repeatSession.queue.length,
		onResult: (result: RepeatResult, attempt?: Attempt) =>
			repeatSession.answer(result, Date.now(), attempt)
	});
	let color = $derived(t(exercise.color === 'black' ? 'replay.train.black' : 'replay.train.white'));
	let found = $derived(training.foundByTrying);
</script>

<div class="exercise">
	<SmallBoard {foot}>
		{#snippet board()}
			{#if position}
				<Board
					board={position.board}
					markup={position.markup}
					{labels}
					{preview}
					swing={training.swing && !away && !line.length ? training.swing.squares : []}
					ghost={away && tree ? getColorToPlay(tree, node) : training.open ? exercise.color : null}
					label={t('replay.count.boardLabel', { move: exercise.move })}
					zoomable
					{onpoint}
				/>
			{/if}
		{/snippet}
		{#snippet side()}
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
			{#if desk.kataGoBeside}
				<TrainingKataGo beside />
			{/if}
		{/snippet}
	</SmallBoard>
</div>

<style>
	p {
		margin: 0;
	}

	.found {
		color: var(--tone-good, #2e8b57);
		font-weight: 650;
	}
</style>
