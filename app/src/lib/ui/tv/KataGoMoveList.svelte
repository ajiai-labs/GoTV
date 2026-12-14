<script lang="ts">
	// KataGo's answer for the shown position: its value for the side to move,
	// the suggestions as columns (move, win chance, lead, visits, the expected
	// line below), how the game's move compares and moves rated on request.
	import { formatPoint, type KataGoAnalysis, type KataGoMove } from '#lib/model/KataGoEngine.ts';
	import { moveTone, pointsBehind, type MoveTone } from '#lib/model/kataGoLabels.ts';
	import type { PlayerColor } from '#lib/model/types.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { kataGoBoardValues } from './kataGoBoardValues.svelte.ts';
	import { formatLeadText, formatPercent, formatPoints } from './kataGoText.ts';

	let {
		analysis,
		size,
		toMove,
		continuing,
		continuePaused = null,
		compareText,
		rated,
		canLay,
		onLay,
		onPreview
	}: {
		analysis: KataGoAnalysis;
		size: number;
		toMove: PlayerColor;
		// "Weiterrechnen" is searching on.
		continuing: boolean;
		// Weiterrechnen waits while GoTV is in the background.
		continuePaused?: 'hidden' | 'ownGame' | null;
		compareText: string | null;
		rated: Array<{ move: KataGoMove; text: string }>;
		// "Variante legen" possible (a pass lays nothing).
		canLay: boolean;
		onLay: (move: KataGoMove) => unknown;
		onPreview?: (move: KataGoMove | null) => unknown;
	} = $props();

	// How many moves of the expected line the list spells out.
	const PV_SHOWN = 6;

	// Win rate and lead for the player to move (user, 05.12.2026: with white
	// to move, "Schwarz 41 %" for white's best move read like a bad move).
	let toMoveName = $derived(t(toMove === 'black' ? 'replay.black' : 'replay.white'));
	function moverRate(winRate: number): number {
		return toMove === 'black' ? winRate : 1 - winRate;
	}
	function moverLead(lead: number): number {
		return toMove === 'black' ? lead : -lead;
	}

	// The quality colour of a suggestion, as on the board (kataGoLabels.ts).
	function toneOf(move: KataGoMove, index: number): MoveTone {
		const best = analysis.moves[0];
		return moveTone(index, best ? pointsBehind(best, move, toMove) : 0);
	}
</script>

<div class="position">
	<p class="summary">
		{t('replay.katago.winRateFor', {
			color: toMoveName,
			winRate: formatPercent(moverRate(analysis.winRate))
		})} · {formatLeadText(analysis.scoreLead)}
		<span class="muted meta">
			({t('replay.katago.visitCountTotal', { visits: analysis.visits })}{analysis.backend
				? ', ' + t(analysis.backend === 'webgpu' ? 'replay.katago.onGpu' : 'replay.katago.onCpu')
				: ''}{continuing ? ' · ' + t('replay.katago.continuing') : ''}{continuePaused
				? ' · ' +
					t(
						continuePaused === 'ownGame'
							? 'replay.katago.continuePausedOwnGame'
							: 'replay.katago.continuePaused'
					)
				: ''})
		</span>
	</p>
	<ol class="moves">
		{#each analysis.moves as move, index (move.x + '-' + move.y)}
			<li onpointerenter={() => onPreview?.(move)} onpointerleave={() => onPreview?.(null)}>
				<!-- Number and point lay KataGo's line (user, 06.12.2026: "Variante
				     legen" on every row took the room); the rest of the row only
				     reads and previews, so reading never lays a line (Codex). -->
				<button
					type="button"
					class="row-lay"
					disabled={!canLay || move.pass}
					title={t('replay.katago.layLine')}
					aria-label={t('replay.katago.layLineAt', {
						rank: index + 1,
						point: formatPoint(move.x, move.y, size)
					})}
					onfocus={() => onPreview?.(move)}
					onblur={() => onPreview?.(null)}
					onclick={() => onLay(move)}
				>
					<!-- Coloured like its circle on the board (user, 05.12.2026). -->
					<span
						class="badge"
						class:tone={kataGoBoardValues.on}
						class:tone-best={kataGoBoardValues.on && toneOf(move, index) === 'best'}
						class:tone-good={kataGoBoardValues.on && toneOf(move, index) === 'good'}
						class:tone-fair={kataGoBoardValues.on && toneOf(move, index) === 'fair'}
						class:tone-poor={kataGoBoardValues.on && toneOf(move, index) === 'poor'}
						aria-hidden="true"
					>
						{index + 1}
					</span>
					<strong class="m-point">{formatPoint(move.x, move.y, size)}</strong>
				</button>
				<!-- Columns: move, win chance, lead, visits (Codex, 06.12.2026);
				     the expected line below. -->
				<span class="move-cols">
					<span class="m-win">{formatPercent(moverRate(move.winRate))}</span>
					<span class="m-lead">
						{moverLead(move.scoreLead) >= 0 ? '+' : '−'}{formatPoints(moverLead(move.scoreLead))}
					</span>
					<span class="m-visits muted" title={t('replay.katago.visitsHint')}>
						{t('replay.katago.visitCount', { visits: move.visits })}
					</span>
					{#if move.pv.length > 1}
						<span class="muted pv">
							{t('replay.katago.expected', {
								line: move.pv.slice(0, PV_SHOWN).join(' ') + (move.pv.length > PV_SHOWN ? ' …' : '')
							})}
						</span>
					{/if}
				</span>
			</li>
		{/each}
	</ol>
	{#if compareText}
		<p class="compare">{compareText}</p>
	{/if}
	{#each rated as item (item.move.x + '-' + item.move.y)}
		<p class="rated">{item.text}</p>
	{/each}
</div>

<style>
	/* As every paragraph in KataGo's box (KataGoPanel `.body p`). */
	.position p {
		margin: 10px 0 0;
	}

	.summary {
		font-weight: 650;
	}

	.meta {
		font-weight: normal;
	}

	.moves {
		list-style: none;
		margin: 8px 0 0;
		padding: 0;
	}

	.moves li {
		display: grid;
		grid-template-columns: 5.6em minmax(0, 1fr);
		align-items: center;
		gap: 10px;
		padding: 6px 0;
		border-top: 1px solid var(--rule);
	}

	/* [1 R16]: a button that lays the line. */
	.row-lay {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 2px 8px 2px 2px;
		border: 1px solid var(--rule);
		border-radius: 999px;
		background: var(--surface);
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	.row-lay:hover:not(:disabled),
	.row-lay:focus-visible {
		border-color: var(--accent);
		background: var(--accent-soft, var(--surface-2, rgba(0, 0, 0, 0.05)));
	}

	.row-lay:disabled {
		cursor: default;
	}

	.move-cols {
		display: grid;
		grid-template-columns: 4em 4.2em minmax(0, 1fr);
		align-items: baseline;
		column-gap: 8px;
		font-variant-numeric: tabular-nums;
	}

	.move-cols .m-win,
	.move-cols .m-lead {
		text-align: right;
	}

	.move-cols .m-visits {
		font-size: 0.85em;
	}

	.move-cols .pv {
		grid-column: 1 / -1;
		font-size: 0.85em;
		overflow-wrap: anywhere;
	}

	.badge {
		width: 24px;
		height: 24px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: var(--accent);
		color: var(--accent-ink);
		font-weight: 700;
		font-size: 0.85em;
	}

	.compare {
		padding: 10px 12px;
		border-radius: var(--radius-s);
		background: var(--accent-soft);
	}

	.badge.tone {
		color: #ffffff;
	}

	.badge.tone-best {
		background: var(--tone-best);
	}

	.badge.tone-good {
		background: var(--tone-good);
	}

	.badge.tone-fair {
		background: var(--tone-fair);
	}

	.badge.tone-poor {
		background: var(--tone-poor);
	}

	:global([data-design='oldschool']) .badge {
		border-radius: 0;
	}

	:global([data-design='oldschool']) .row-lay {
		border: 1px solid var(--bevel-dark, #808080);
		border-radius: 0;
		background: var(--bevel-face, #ece9e2);
	}

	:global([data-design='oldschool']) .moves li {
		padding: 3px 0;
		border-top-color: #b9b3a5;
	}

	:global([data-design='oldschool']) .compare {
		border: 1px solid var(--bevel-dark, #808080);
		background: var(--warn-bg, #ffffe1);
	}
</style>
