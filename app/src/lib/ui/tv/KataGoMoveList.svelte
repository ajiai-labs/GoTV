<script lang="ts">
	// KataGo's answer for the shown position: its value for the side to move,
	// the suggestions as columns (move, win chance, lead, visits, the expected
	// line below) with your own moves framed among them, and how the game's move
	// compares.
	import { formatPoint, type KataGoAnalysis, type KataGoMove } from '#lib/model/KataGoEngine.ts';
	import { moveTone, pointsBehind, type MoveTone } from '#lib/model/kataGoLabels.ts';
	import type { PlayerColor } from '#lib/model/types.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { kataGoBoardValues } from './kataGoBoardValues.svelte.ts';
	import { formatLeadText, formatPercent, formatPoints } from './kataGoText.ts';
	import { ownRowText, type MoveRow } from './kataGoPanel.ts';

	let {
		analysis,
		size,
		toMove,
		continuing,
		continuePaused = null,
		compareText,
		rows,
		ownHint = false,
		canLay,
		onLay,
		showsLine = false,
		wide = false,
		onPreview,
		onPlay
	}: {
		analysis: KataGoAnalysis;
		size: number;
		toMove: PlayerColor;
		// "Weiterrechnen" is searching on.
		continuing: boolean;
		// Weiterrechnen waits while GoTV is in the background.
		continuePaused?: 'hidden' | 'ownGame' | null;
		compareText: string | null;
		// KataGo's suggestions and your own moves (kataGoPanel.mergeOwnMoves).
		rows: Array<MoveRow>;
		// No own move here yet: the framed line saying how to get one.
		ownHint?: boolean;
		// "Variante legen" possible (a pass lays nothing).
		canLay: boolean;
		onLay: (move: KataGoMove) => unknown;
		// The button only shows the line (KataGo-Training), it lays nothing.
		showsLine?: boolean;
		// The whole page's width: every move on one line.
		wide?: boolean;
		onPreview?: (move: KataGoMove | null) => unknown;
		// "weiterspielen" at the end of every row (KataGo-Training).
		onPlay?: (row: MoveRow) => unknown;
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

<div class="position" class:wide>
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
		{#each rows as row (row.x + '-' + row.y)}
			{@const move = row.move}
			<li
				class:own={row.own}
				class:playable={!!onPlay}
				onpointerenter={() => onPreview?.(move)}
				onpointerleave={() => onPreview?.(null)}
			>
				{#if move && row.number !== null}
					<!-- Number and point lay KataGo's line (user, 06.12.2026: "Variante
					     legen" on every row took the room); the rest of the row only
					     reads and previews, so reading never lays a line (Codex). -->
					<button
						type="button"
						class="row-lay"
						disabled={!canLay || move.pass}
						title={t(showsLine ? 'replay.train.tryLine' : 'replay.katago.layLine')}
						aria-label={showsLine
							? `${row.number} ${formatPoint(move.x, move.y, size)}: ${t('replay.train.tryLine')}`
							: t('replay.katago.layLineAt', {
									rank: row.number,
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
							class:tone-best={kataGoBoardValues.on && toneOf(move, row.number - 1) === 'best'}
							class:tone-good={kataGoBoardValues.on && toneOf(move, row.number - 1) === 'good'}
							class:tone-fair={kataGoBoardValues.on && toneOf(move, row.number - 1) === 'fair'}
							class:tone-poor={kataGoBoardValues.on && toneOf(move, row.number - 1) === 'poor'}
							aria-hidden="true"
						>
							{row.number}
						</span>
						<strong class="m-point">{formatPoint(move.x, move.y, size)}</strong>
					</button>
				{:else}
					<strong class="m-point own-point">{formatPoint(row.x, row.y, size)}</strong>
				{/if}
				<!-- Columns: move, win chance, lead, visits (Codex, 06.12.2026);
				     the expected line below. -->
				<span class="move-cols">
					{#if move}
						<span class="m-win">{formatPercent(moverRate(move.winRate))}</span>
						<span class="m-lead">
							{moverLead(move.scoreLead) >= 0 ? '+' : '−'}{formatPoints(moverLead(move.scoreLead))}
						</span>
						<span class="m-visits muted" title={t('replay.katago.visitsHint')}>
							{t('replay.katago.visitCount', { visits: move.visits })}
						</span>
					{:else}
						<span class="muted rating">{t('replay.katago.ownRating')}</span>
					{/if}
					{#if row.own}
						<span class="own-tag">
							{ownRowText(row, analysis.moves[0], size, toMove)}
						</span>
					{/if}
					{#if move && move.pv.length > 1}
						<span class="muted pv">
							{t('replay.katago.expected', {
								line: move.pv.slice(0, PV_SHOWN).join(' ') + (move.pv.length > PV_SHOWN ? ' …' : '')
							})}
						</span>
					{/if}
				</span>
				{#if onPlay && !move?.pass}
					{@const name = t('replay.train.continueTry', { point: formatPoint(row.x, row.y, size) })}
					<button
						type="button"
						class="button play"
						title={name}
						aria-label={name}
						onclick={() => onPlay(row)}
					>
						{t('replay.katago.play')}
					</button>
				{/if}
			</li>
		{/each}
		{#if ownHint}
			<li class="own-hint">
				<strong>{t('replay.katago.ownMove')}</strong>
				<span class="muted">{t('replay.katago.ownHint')}</span>
			</li>
		{/if}
	</ol>
	{#if compareText}
		<p class="compare">{compareText}</p>
	{/if}
</div>

<style>
	.position {
		container-type: inline-size;
	}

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

	.moves li.playable {
		grid-template-columns: 5.6em minmax(0, 1fr) auto;
	}

	.play {
		padding: 2px 8px;
		font-size: 0.85em;
	}

	/* A phone: the button below the values, not over them. */
	@container (max-width: 430px) {
		.moves li.playable {
			grid-template-columns: 5.6em minmax(0, 1fr);
		}

		.play {
			grid-column: 2;
			justify-self: end;
		}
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

	@media (min-width: 900px) {
		.wide .moves li {
			padding-block: 3px;
		}

		.wide .move-cols {
			display: flex;
			flex-wrap: wrap;
			column-gap: 14px;
		}

		.wide .m-win {
			width: 3.5em;
		}

		.wide .m-lead {
			width: 3.5em;
		}

		.wide .m-visits {
			width: 5em;
		}
	}

	/* Your move, framed among KataGo's (01.01.2027). */
	.moves li.own,
	.moves li.own-hint {
		margin: 2px 0;
		padding-inline: 6px;
		border: 2px solid var(--accent);
		border-radius: var(--radius-s);
	}

	.own-point {
		padding-left: 32px;
	}

	.move-cols .own-tag,
	.move-cols .rating {
		grid-column: 1 / -1;
		font-size: 0.85em;
	}

	.own-tag {
		font-weight: 650;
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

	:global([data-design='oldschool']) .moves li.own,
	:global([data-design='oldschool']) .moves li.own-hint {
		padding-inline: 4px;
		border: 2px solid var(--accent);
		border-radius: 0;
	}

	:global([data-design='oldschool']) .compare {
		border: 1px solid var(--bevel-dark, #808080);
		background: var(--warn-bg, #ffffe1);
	}
</style>
