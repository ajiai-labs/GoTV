<script lang="ts">
	// The whole game with KataGo: "Ganze Partie auswerten" and its progress,
	// the curve (when not under the board), then the ways to practise the
	// mistakes (Fehler-Drill, Drei Lernmomente) and the kept positions.
	import type { Snippet } from 'svelte';
	import type { KeptMoment, MomentSide } from '#lib/model/learningMoments.ts';
	import { locale, t } from '#lib/i18n/index.svelte.ts';
	import { netLabel } from './kataGoNetLabel.ts';
	import { formatPoints } from './kataGoText.ts';
	import type { GameState } from './kataGoPanel.ts';

	let {
		game,
		canJump,
		graph,
		drillActive,
		momentCounts,
		kept,
		onEvaluate,
		onStop,
		onStartDrill,
		onStartMoments,
		onJumpToKept,
		onForget
	}: {
		game: GameState;
		// Positions can be shown (the curve and the exercises need it).
		canJump: boolean;
		// The curve here (no layout puts it under the board), else null.
		graph: Snippet | null;
		// An exercise runs: no other way in meanwhile.
		drillActive: boolean;
		momentCounts: Record<MomentSide, number>;
		// Positions of this game kept to repeat.
		kept: Array<KeptMoment>;
		onEvaluate: () => unknown;
		onStop: () => unknown;
		onStartDrill: () => unknown;
		onStartMoments: (side: MomentSide) => unknown;
		onJumpToKept: (move: number) => unknown;
		onForget: (move: number) => unknown;
	} = $props();

	const MOMENT_SIDES: Array<MomentSide> = ['black', 'white', 'both'];

	// "Auswertung vom 07.12.2026, 14:03 · Modell: Standard (b6)"
	let savedText = $derived.by(() => {
		const saved = game.saved;
		if (!saved) return null;
		const date = new Date(saved.at).toLocaleString(locale(), {
			dateStyle: 'medium',
			timeStyle: 'short'
		});
		return t('replay.katago.savedEvaluation', {
			date,
			net: netLabel(saved.net)
		});
	});
</script>

{#if game.status === 'running'}
	<p class="game" role="status">
		{t(game.step === 'curve' ? 'replay.katago.evaluating' : 'replay.katago.checking', {
			done: game.done,
			total: game.total || '?'
		})}
		<button type="button" class="link" onclick={onStop}>
			{t('replay.cancel')}
		</button>
	</p>
{:else if game.status !== 'ready' || !canJump}
	<p class="game">
		<button type="button" class="small-button" onclick={onEvaluate}>
			{t('replay.katago.evaluateGame')}
		</button>
		<span class="muted">
			{game.status === 'error'
				? t('replay.katago.evaluationFailed', { error: game.error || '' })
				: t('replay.katago.evaluateHint')}
		</span>
	</p>
{:else if graph}
	{@render graph()}
{/if}
{#if game.status === 'ready' && savedText && canJump}
	<p class="game saved">
		<span class="muted">{savedText}</span>
		<button type="button" class="small-button" onclick={onEvaluate}>
			{t('replay.katago.evaluateAgain')}
		</button>
	</p>
{/if}

{#if game.status === 'ready' && game.mistakes.length && canJump && !drillActive}
	<p class="game">
		<button type="button" class="small-button" onclick={onStartDrill}>
			{t('replay.drill.start', { count: game.mistakes.length })}
		</button>
		<span class="muted">{t('replay.drill.startHint')}</span>
	</p>
{/if}
{#if game.status === 'ready' && game.confirmed.length && canJump && !drillActive}
	<p class="game moments-start">
		<span>{t('replay.moments.start')}</span>
		{#each MOMENT_SIDES as side (side)}
			<button
				type="button"
				class="small-button"
				disabled={!momentCounts[side]}
				onclick={() => onStartMoments(side)}
			>
				{t(`replay.moments.side.${side}`, { count: momentCounts[side] })}
			</button>
		{/each}
		<span class="muted">{t('replay.moments.startHint')}</span>
	</p>
{/if}
{#if kept.length && canJump && !drillActive}
	<p class="game kept-moments">
		<span>{t('replay.moments.keptTitle')}</span>
		{#each kept as moment (moment.move)}
			<span class="kept-moment">
				<button type="button" class="small-button" onclick={() => onJumpToKept(moment.move)}>
					{t('replay.moments.keptEntry', {
						move: moment.move + 1,
						color: t(moment.color === 'black' ? 'replay.black' : 'replay.white'),
						points: formatPoints(moment.pointsLost)
					})}
				</button>
				<button
					type="button"
					class="link"
					aria-label={t('replay.moments.forget', { move: moment.move + 1 })}
					title={t('replay.moments.forget', { move: moment.move + 1 })}
					onclick={() => onForget(moment.move)}
				>
					×
				</button>
			</span>
		{/each}
	</p>
{/if}

<style>
	.kept-moment {
		display: inline-flex;
		align-items: center;
		gap: 2px;
	}

	.game {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 10px;
		/* As every paragraph in KataGo's box (KataGoPanel `.body p`). */
		margin: 10px 0 0;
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
