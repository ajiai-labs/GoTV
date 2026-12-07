<script lang="ts">
	// One exercise of the mistake drill or of the Lernmomente: the task, then
	// KataGo's verdict, the game's and KataGo's line side by side, "Zum
	// Wiederholen merken", and the way on.
	import { formatPoint, getGameNextMove, type GameMistake } from '#lib/model/KataGoEngine.ts';
	import type { GameTree } from '#lib/model/types.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { formatPoints } from './kataGoText.ts';
	import { getBoardSize, type ComparisonLines, type Drill } from './kataGoPanel.ts';

	let {
		drill,
		mistake,
		tree,
		nodeId,
		comparisonLines,
		canKeep,
		momentKept,
		momentsKept,
		onBack,
		onReveal,
		onStart,
		onCompare,
		onKeep,
		onEnd
	}: {
		drill: Drill;
		mistake: GameMistake;
		tree: GameTree;
		nodeId: number;
		comparisonLines: ComparisonLines | null;
		// "Zum Wiederholen merken" (the game has a replay key).
		canKeep: boolean;
		momentKept: boolean;
		// Lernmomente of this round kept so far.
		momentsKept: number;
		// Back to the position before the mistake.
		onBack: () => unknown;
		onReveal: () => unknown;
		// The exercise of that number (again, or the next).
		onStart: (index: number) => unknown;
		onCompare: (view: 'game' | 'katago') => unknown;
		onKeep: () => unknown;
		onEnd: () => unknown;
	} = $props();

	let verdict = $derived.by(() => {
		const result = drill.result;
		if (!result) return '';
		const lost = formatPoints(mistake.pointsLost);
		const points = formatPoints(result.pointsLost);
		return t(`replay.drill.verdict.${result.verdict}`, { points, lost });
	});
	let reveal = $derived.by(() => {
		const played = getGameNextMove(tree, mistake.beforeNodeId);
		const best = drill.before?.moves[0];
		// The size of the exercise position (a placed variation may not be
		// computed yet).
		const boardSize = getBoardSize(tree, mistake.beforeNodeId);
		const playedText = played ? formatPoint(played.x, played.y, boardSize) : '?';
		return best
			? t('replay.drill.reveal', {
					played: playedText,
					best: formatPoint(best.x, best.y, boardSize)
				})
			: t('replay.drill.revealPlayed', { played: playedText });
	});
</script>

<div class="drill" role="status">
	<p class="drill-title">
		{t(drill.moments ? 'replay.moments.title' : 'replay.drill.title', {
			number: drill.index + 1,
			count: drill.list.length
		})}
	</p>
	{#if drill.phase === 'guess'}
		<p>
			{t('replay.drill.task', {
				color: t(mistake.color === 'black' ? 'replay.black' : 'replay.white'),
				move: mistake.move,
				lost: formatPoints(mistake.pointsLost)
			})}
		</p>
		{#if nodeId !== mistake.beforeNodeId}
			<button type="button" class="small-button" onclick={onBack}>
				{t('replay.drill.back')}
			</button>
		{/if}
		<button type="button" class="link" onclick={onReveal}>
			{t('replay.drill.revealButton')}
		</button>
	{:else if drill.phase === 'checking'}
		<p class="muted">{t('replay.drill.checking')}</p>
		<!-- A search cancelled by moving on would leave the check hanging:
		     try again or show the answer (Codex, 05.12.2026). -->
		<p class="drill-actions">
			<button type="button" class="small-button" onclick={() => onStart(drill.index)}>
				{t('replay.drill.again')}
			</button>
			<button type="button" class="link" onclick={onReveal}>
				{t('replay.drill.revealButton')}
			</button>
		</p>
	{:else}
		{#if verdict}<p><strong>{verdict}</strong></p>{/if}
		<p>{reveal}</p>
		{#if drill.moments && comparisonLines}
			<p class="compare-lines" role="group" aria-label={t('replay.moments.compare')}>
				<span>{t('replay.moments.compare')}</span>
				<button
					type="button"
					class="small-button"
					class:active={drill.view === 'game'}
					aria-pressed={drill.view === 'game'}
					disabled={!comparisonLines.game.length}
					onclick={() => onCompare('game')}
				>
					{t('replay.moments.showGame')}
				</button>
				<button
					type="button"
					class="small-button"
					class:active={drill.view === 'katago'}
					aria-pressed={drill.view === 'katago'}
					disabled={!comparisonLines.kataGo.length}
					onclick={() => onCompare('katago')}
				>
					{t('replay.moments.showKataGo')}
				</button>
			</p>
			{#if drill.view}
				<p class="muted">
					{drill.view === 'game'
						? t('replay.moments.gameLine', { moves: comparisonLines.gameText })
						: t('replay.moments.kataGoLine', { moves: comparisonLines.kataGoText })}
				</p>
			{/if}
			{#if canKeep}
				<p>
					<button type="button" class="small-button" aria-pressed={momentKept} onclick={onKeep}>
						{momentKept ? t('replay.moments.kept') : t('replay.moments.keep')}
					</button>
				</p>
			{/if}
			{#if drill.index + 1 >= drill.list.length}
				<p>
					<strong>
						{t('replay.moments.done', {
							count: drill.list.length,
							kept: momentsKept
						})}
					</strong>
				</p>
			{/if}
		{/if}
	{/if}
	<p class="drill-actions">
		{#if drill.phase === 'done'}
			<button type="button" class="small-button" onclick={() => onStart(drill.index)}>
				{t('replay.drill.again')}
			</button>
			{#if drill.index + 1 < drill.list.length}
				<button type="button" class="small-button" onclick={() => onStart(drill.index + 1)}>
					{t(drill.moments ? 'replay.moments.next' : 'replay.drill.next')}
				</button>
			{/if}
		{/if}
		<button type="button" class="link" onclick={onEnd}>
			{t(drill.moments ? 'replay.moments.end' : 'replay.drill.end')}
		</button>
	</p>
</div>

<style>
	.drill {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin: 8px 0;
		padding: 10px 12px;
		border: 1px solid var(--accent);
		border-radius: var(--radius-s);
		background: var(--accent-soft);
	}

	/* As every paragraph in KataGo's box (KataGoPanel `.body p`, which came
	   after the drill's own `margin: 0` and won). */
	.drill p {
		margin: 10px 0 0;
	}

	.drill-title {
		font-weight: 650;
	}

	.drill-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
	}

	.compare-lines {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}

	.compare-lines .active {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	.small-button {
		display: inline-flex;
		align-items: center;
		padding: 4px 12px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.9em;
		cursor: pointer;
		white-space: nowrap;
	}

	.link {
		padding: 0;
		border: none;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
	}

	:global([data-design='oldschool']) .small-button {
		padding: 2px 8px;
	}
</style>
