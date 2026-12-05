<script lang="ts">
	// The whole game at a glance: black's chance to win after every move
	// (top = black wins), the current move marked, mistakes as red marks.
	// A click on the curve jumps to that move; with the curve focused, the
	// arrow keys step through the game.
	import { formatPoint } from '#lib/model/KataGoEngine.ts';
	import type { GameMistake, PositionEval } from '#lib/model/KataGoEngine.ts';
	import type { GameTree } from '#lib/model/types.ts';
	import { locale, t } from '#lib/i18n/index.svelte.ts';
	import { mistakeSummaries, neighbourMistakes } from '#lib/model/gameSummary.ts';

	let {
		tree,
		evals,
		mistakes,
		confirmed = mistakes,
		checked = confirmed.length,
		currentMove,
		onJump
	}: {
		tree: GameTree;
		evals: Array<PositionEval>;
		mistakes: Array<GameMistake>;
		// all mistakes the search confirmed (the list shows the first few)
		confirmed?: Array<GameMistake>;
		// how many moves the search checked - the texts say exactly that
		checked?: number;
		currentMove: number;
		onJump: (nodeId: number) => unknown;
	} = $props();

	const WIDTH = 600;
	const HEIGHT = 90;
	const COLOR_LABEL = { black: 'replay.black', white: 'replay.white' } as const;

	function formatPoints(value: number): string {
		return value.toLocaleString(locale(), {
			minimumFractionDigits: 1,
			maximumFractionDigits: 1
		});
	}

	function x(move: number): number {
		const last = Math.max(1, evals.length - 1);
		return (move / last) * WIDTH;
	}

	function y(winRate: number): number {
		return (1 - Math.max(0, Math.min(1, winRate))) * HEIGHT;
	}

	// "Gewinnchance | Punkte" (05.12.2026, as Fox): the curve of the win rate
	// or of black's lead in points, remembered in this browser.
	const MODE_KEY = 'gotv.graphMode';
	function loadMode(): 'winRate' | 'points' {
		try {
			return localStorage.getItem(MODE_KEY) === 'points' ? 'points' : 'winRate';
		} catch {
			return 'winRate';
		}
	}
	let mode = $state<'winRate' | 'points'>(loadMode());
	function setMode(next: 'winRate' | 'points') {
		mode = next;
		try {
			localStorage.setItem(MODE_KEY, next);
		} catch {
			// not remembered without storage
		}
	}

	// The lead, smoothed over two moves: the network alone (no search)
	// overrates the side to move in fights, its leads jump from move to move;
	// the mean of two neighbouring positions cancels that.
	let leads = $derived(
		evals.map((value, index) => {
			const before = evals[index - 1]?.scoreLead;
			const lead = value.scoreLead;
			if (!isFinite(lead)) return NaN;
			return typeof before === 'number' && isFinite(before) ? (before + lead) / 2 : lead;
		})
	);
	// ±10 … ±60 points, in steps of 10, as far as the game went.
	let scale = $derived(
		Math.min(
			60,
			Math.max(10, Math.ceil(Math.max(0, ...leads.filter(isFinite).map(Math.abs)) / 10) * 10)
		)
	);
	function yLead(lead: number): number {
		return Math.max(0, Math.min(HEIGHT, (0.5 - lead / (2 * scale)) * HEIGHT));
	}
	function yAt(move: number): number | null {
		if (mode === 'points') {
			const lead = leads[move];
			return typeof lead === 'number' && isFinite(lead) ? yLead(lead) : null;
		}
		const value = evals[move]?.winRate;
		return typeof value === 'number' && isFinite(value) ? y(value) : null;
	}

	let points = $derived(
		evals
			.map((value) => [value.move, yAt(value.move)] as const)
			.filter(([, at]) => at !== null)
			.map(([move, at]) => x(move) + ',' + at)
			.join(' ')
	);
	let size = $derived(tree.computedState[tree.rootNode]?.board.length ?? 19);
	let currentValue = $derived(evals[currentMove]?.winRate);
	// Who played better: the confirmed mistakes per colour and their points.
	let summaries = $derived(mistakeSummaries(confirmed));
	// "Voriger / Nächster Fehler" (buttons, PageUp/PageDown).
	// through every confirmed mistake, also those the short list leaves out
	let neighbours = $derived(neighbourMistakes(confirmed, currentMove));

	function onWindowKey(event: KeyboardEvent) {
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		const target = event.target instanceof Element ? event.target : null;
		// Fields, and sliders with their own keys - the curve itself moves ten
		// moves with Page Up/Down (found in a review, 05.12.2026).
		if (target?.closest('input, textarea, select, [contenteditable="true"], [role="slider"]')) {
			return;
		}
		const mistake =
			event.key === 'PageUp'
				? neighbours.previous
				: event.key === 'PageDown'
					? neighbours.next
					: undefined;
		// No mistake that way: the key scrolls the page as usual.
		if (!mistake) return;
		event.preventDefault();
		onJump(mistake.beforeNodeId);
	}

	function jumpToMove(move: number) {
		if (!evals.length) return;
		const target = evals[Math.max(0, Math.min(evals.length - 1, move))];
		onJump(target.nodeId);
	}

	function onClickGraph(event: MouseEvent) {
		const box = (event.currentTarget as SVGElement).getBoundingClientRect();
		const share = box.width ? (event.clientX - box.left) / box.width : 0;
		jumpToMove(Math.round(share * (evals.length - 1)));
	}

	function onKey(event: KeyboardEvent) {
		const steps: Record<string, number> = {
			ArrowLeft: -1,
			ArrowRight: 1,
			PageDown: -10,
			PageUp: 10
		};
		let next: number | null = null;
		if (event.key in steps) next = currentMove + steps[event.key];
		if (event.key === 'Home') next = 0;
		if (event.key === 'End') next = evals.length - 1;
		if (next === null) return;
		event.preventDefault();
		jumpToMove(next);
	}

	function mistakePoint(mistake: GameMistake): string {
		const move = tree.nodes[mistake.nodeId]?.props.find((prop) => prop.name === 'MOVE');
		const loc = move?.loc;
		return loc && loc !== 'PASS' ? formatPoint(loc.x, loc.y, size) : t('replay.pass');
	}
</script>

<div class="graph">
	<p class="modes" role="group" aria-label={t('replay.graph.mode')}>
		<button
			type="button"
			class="mode-button"
			aria-pressed={mode === 'winRate'}
			onclick={() => setMode('winRate')}
		>
			{t('replay.graph.modeWinRate')}
		</button>
		<button
			type="button"
			class="mode-button"
			aria-pressed={mode === 'points'}
			onclick={() => setMode('points')}
		>
			{t('replay.graph.modePoints')}
		</button>
	</p>
	<svg
		class="curve"
		viewBox="0 0 {WIDTH} {HEIGHT}"
		preserveAspectRatio="none"
		role="slider"
		tabindex="0"
		aria-label={t('replay.graph.label')}
		aria-valuemin={0}
		aria-valuemax={Math.max(0, evals.length - 1)}
		aria-valuenow={currentMove}
		aria-valuetext={typeof currentValue === 'number' && isFinite(currentValue)
			? t('replay.graph.valueText', {
					move: currentMove,
					percent: Math.round(currentValue * 100)
				})
			: t('replay.move', { move: currentMove })}
		onclick={onClickGraph}
		onkeydown={onKey}
	>
		<rect width={WIDTH} height={HEIGHT / 2} class="half-black" />
		<rect y={HEIGHT / 2} width={WIDTH} height={HEIGHT / 2} class="half-white" />
		<line x1="0" x2={WIDTH} y1={HEIGHT / 2} y2={HEIGHT / 2} class="middle" />
		<polyline {points} class="line" />
		{#each mistakes as mistake (mistake.move)}
			{@const at = yAt(mistake.move)}
			{#if at !== null}
				<line
					x1={x(mistake.move)}
					x2={x(mistake.move)}
					y1={Math.max(0, at - 10)}
					y2={Math.min(HEIGHT, at + 10)}
					class="mistake"
				/>
			{/if}
		{/each}
		<line x1={x(currentMove)} x2={x(currentMove)} y1="0" y2={HEIGHT} class="current" />
	</svg>
	<p class="legend muted">
		{mode === 'points' ? t('replay.graph.legendPoints', { scale }) : t('replay.graph.legend')}
	</p>
	<p class="summary-title">
		{checked
			? t('replay.graph.confirmedTitle', { count: checked })
			: t('replay.graph.nothingChecked')}
	</p>
	<p class="summary">
		{#each [summaries.black, summaries.white] as summary (summary.color)}
			<span>
				<strong>{t(COLOR_LABEL[summary.color])}:</strong>
				{t('replay.graph.summary', {
					count: summary.count,
					points: formatPoints(summary.points)
				})}
			</span>
		{/each}
	</p>
	{#if confirmed.length}
		<p class="jump">
			<button
				type="button"
				class="jump-button"
				disabled={!neighbours.previous}
				title={t('replay.graph.previousMistakeKey')}
				onclick={() => neighbours.previous && onJump(neighbours.previous.beforeNodeId)}
			>
				{t('replay.graph.previousMistake')}
			</button>
			<button
				type="button"
				class="jump-button"
				disabled={!neighbours.next}
				title={t('replay.graph.nextMistakeKey')}
				onclick={() => neighbours.next && onJump(neighbours.next.beforeNodeId)}
			>
				{t('replay.graph.nextMistake')}
			</button>
		</p>
	{/if}
	<div class="mistakes">
		{#if mistakes.length}
			<span class="mistakes-title">{t('replay.graph.mistakesTitle')}</span>
			{#each mistakes as mistake (mistake.move)}
				<button
					type="button"
					class="mistake-button"
					title={t('replay.graph.mistakeTitle')}
					onclick={() => onJump(mistake.beforeNodeId)}
				>
					{t('replay.graph.mistake', {
						move: mistake.move,
						color: t(COLOR_LABEL[mistake.color]),
						point: mistakePoint(mistake),
						winRate: Math.round(mistake.winRateLost * 100),
						points: formatPoints(mistake.pointsLost)
					})}
				</button>
			{/each}
		{:else}
			<span>
				{checked
					? t('replay.graph.checkedNone', { count: checked })
					: t('replay.graph.nothingChecked')}
			</span>
		{/if}
	</div>
</div>

<svelte:window onkeydown={onWindowKey} />

<style>
	.modes {
		display: flex;
		gap: 6px;
		margin: 0 0 6px;
	}

	.mode-button {
		padding: 3px 12px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.9em;
		cursor: pointer;
	}

	.mode-button[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	:global([data-design='oldschool']) .mode-button {
		padding: 2px 8px;
		border-radius: 0;
	}

	.summary-title {
		margin: 6px 0 0;
		font-weight: 600;
	}

	.summary {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 16px;
		margin: 6px 0;
	}

	.jump {
		display: flex;
		gap: 6px;
		margin: 6px 0;
	}

	.jump-button {
		padding: 4px 12px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.9em;
		cursor: pointer;
	}

	.jump-button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	:global([data-design='oldschool']) .jump-button {
		padding: 2px 8px;
		border-radius: 0;
	}

	.graph {
		margin: 8px 0;
	}

	.curve {
		display: block;
		width: 100%;
		height: 90px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
		cursor: crosshair;
		touch-action: manipulation;
	}

	.half-black {
		fill: var(--surface-sunk);
	}

	.half-white {
		fill: var(--surface);
	}

	.middle {
		stroke: var(--rule);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}

	.line {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
		vector-effect: non-scaling-stroke;
	}

	.mistake {
		stroke: #c4302b;
		stroke-width: 3;
		vector-effect: non-scaling-stroke;
	}

	.current {
		stroke: var(--accent);
		stroke-width: 2;
		vector-effect: non-scaling-stroke;
	}

	.legend {
		margin: 4px 0 0;
		font-size: 0.8em;
	}

	.mistakes {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
		margin-top: 8px;
	}

	.mistakes-title {
		font-weight: 650;
	}

	.mistake-button {
		padding: 4px 10px;
		border: 1px solid #c4302b;
		border-radius: var(--radius-pill);
		background: var(--surface);
		color: var(--danger-ink, #8a1f1b);
		cursor: pointer;
		text-align: left;
	}

	:global([data-design='oldschool']) .curve {
		border: 2px inset var(--bevel-face, #ece9e2);
		border-radius: 0;
	}

	:global([data-design='oldschool']) .half-white {
		fill: #ffffff;
	}

	:global([data-design='oldschool']) .mistakes-title {
		font-weight: 700;
	}
</style>
