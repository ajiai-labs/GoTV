<script lang="ts">
	// A list of game summaries (archive of a user, own unfinished games):
	// type, players (dot at the winner), date, result and rules - or
	// "Läuft gerade" for a game in play. With `player` set, the result is
	// marked as won or lost from that player's view.
	import { onMount } from 'svelte';
	import type { GameSummary } from '#lib/model/types.ts';
	import { getWinningColor } from '#lib/model/game/display.ts';
	import { formatLocaleDateTime } from '#lib/util/date.ts';
	import GameTypeIcon from './GameTypeIcon.svelte';
	import GamePlayersList from './GamePlayersList.svelte';
	import GameRulesDisplay from './GameRulesDisplay.svelte';
	import { formatScoreDe } from './gameText.ts';
	import { t } from '#lib/i18n/index.svelte.ts';

	let {
		games,
		player,
		onSelect,
		pick
	}: {
		games: Array<GameSummary>;
		player?: string;
		onSelect: (game: GameSummary) => unknown;
		// ticks to pick games (a profile's archive into the training,
		// Nutzer 19.12.2026); full: no more may be ticked
		pick?: {
			canPick: (game: GameSummary) => boolean;
			picked: ReadonlyArray<string>;
			onToggle: (game: GameSummary) => unknown;
			full: boolean;
		};
	} = $props();

	// Long archives: the first 15 at once, the rest right after (as before).
	const FIRST_RENDER = 15;
	let fullRender = $state(false);

	onMount(() => {
		if (games.length > FIRST_RENDER) {
			const timer = setTimeout(() => (fullRender = true), 0);
			return () => clearTimeout(timer);
		}
	});

	let shown = $derived(fullRender ? games : games.slice(0, FIRST_RENDER));

	function outcome(game: GameSummary): 'won' | 'lost' | null {
		const winningColor = getWinningColor(game.score);
		const winningPlayer = winningColor ? game.players[winningColor] : null;
		if (winningPlayer && winningPlayer.name === player) return 'won';
		if (player && winningColor) return 'lost';
		return null;
	}
</script>

<div class="GameSummaryList">
	{#each shown as game (game.timestamp)}
		{@const winningColor = getWinningColor(game.score)}
		{@const result = outcome(game)}
		{@const playingNow = game.inPlay && !winningColor}
		{@const checked = !!pick?.picked.includes(game.timestamp)}
		<div class="GameSummaryList-entry" class:GameSummaryList-entry-pick={!!pick}>
			{#if pick}
				<span class="GameSummaryList-pick">
					{#if pick.canPick(game)}
						<input
							type="checkbox"
							{checked}
							disabled={pick.full && !checked}
							aria-label={t('chat.profile.pickOne', {
								black: game.players.black?.name ?? '?',
								white: game.players.white?.name ?? '?'
							})}
							onchange={() => pick.onToggle(game)}
						/>
					{/if}
				</span>
			{/if}
			<button
				type="button"
				class="GameSummaryList-item"
				class:GameSummaryList-item-won={result === 'won'}
				class:GameSummaryList-item-lost={result === 'lost'}
				class:GameSummaryList-item-open={playingNow}
				onclick={() => onSelect(game)}
			>
				<span class="GameSummaryList-item-type">
					<GameTypeIcon type={game.type} isPrivate={game.private} />
				</span>
				<span class="GameSummaryList-item-players">
					<GamePlayersList players={game.players} winner={winningColor} />
					{#if game.tag}<span class="GameSummaryList-item-tag">„{game.tag}“</span>{/if}
				</span>
				<span class="GameSummaryList-item-info">
					{#if playingNow}
						<span class="GameSummaryList-item-date-now">
							{game.type === 'review' ? t('play.summary.inReview') : t('play.summary.playingNow')}
						</span>
					{:else}
						<!-- the date first, always as wide: the days stand in one column (Nutzer 19.12.2026) -->
						<span class="GameSummaryList-item-date">{formatLocaleDateTime(game.timestamp)}</span>
						<span class="GameSummaryList-item-result-rules">
							{#if game.score}
								<span class="GameSummaryList-item-result">
									{#if result}<span class="sr-only">
											{result === 'won' ? t('play.summary.won') : t('play.summary.lost')}
										</span>{/if}{formatScoreDe(game.score)}
								</span>
							{/if}
							{#if game.rules}
								<span class="GameSummaryList-item-rules">
									<GameRulesDisplay rules={game.rules} />
								</span>
							{/if}
						</span>
					{/if}
				</span>
			</button>
		</div>
	{/each}
</div>

<style>
	.GameSummaryList-item-tag {
		display: block;
		font-style: italic;
		color: var(--ink-soft);
	}

	.GameSummaryList {
		display: flex;
		flex-direction: column;
	}

	.GameSummaryList-entry {
		border-bottom: 1px solid var(--rule);
	}

	.GameSummaryList-entry-pick {
		display: grid;
		grid-template-columns: 32px 1fr;
		align-items: center;
	}

	.GameSummaryList-pick {
		display: flex;
		justify-content: center;
	}

	.GameSummaryList-item {
		display: grid;
		grid-template-columns: auto minmax(120px, 180px) 1fr;
		align-items: center;
		gap: 4px 16px;
		width: 100%;
		min-height: 44px;
		padding: 8px 12px;
		border: 0;
		background: none;
		color: var(--ink);
		text-align: left;
		cursor: pointer;
	}

	.GameSummaryList-item:hover,
	.GameSummaryList-item:focus-visible {
		background: var(--surface-sunk);
	}

	.GameSummaryList-item-players {
		min-width: 0;
		padding-left: 10px;
		line-height: 1.5;
	}

	.GameSummaryList-item-info {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2px 16px;
		min-width: 0;
		color: var(--ink-soft);
	}

	.GameSummaryList-item-result-rules {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2px 10px;
	}

	.GameSummaryList-item-result {
		position: relative;
		font-weight: 650;
		color: var(--ink);
		font-variant-numeric: tabular-nums;
	}

	.GameSummaryList-item-won .GameSummaryList-item-result,
	.GameSummaryList-item-lost .GameSummaryList-item-result {
		padding-left: 12px;
	}

	.GameSummaryList-item-won .GameSummaryList-item-result::before,
	.GameSummaryList-item-lost .GameSummaryList-item-result::before {
		content: '';
		position: absolute;
		left: 0;
		top: 50%;
		width: 7px;
		height: 7px;
		margin-top: -3.5px;
		border-radius: 50%;
	}

	.GameSummaryList-item-won .GameSummaryList-item-result::before {
		background: var(--accent);
	}

	.GameSummaryList-item-lost .GameSummaryList-item-result::before {
		background: #c0392b;
	}

	/* Open on KGS right now (an unfinished game: the opponent is waiting) -
	   bold, as in CGoban's "Fortsetzen" list. */
	.GameSummaryList-item-open .GameSummaryList-item-players {
		font-weight: 700;
	}

	.GameSummaryList-item-date-now {
		font-weight: 650;
		color: var(--live);
	}

	.GameSummaryList-item-date {
		min-width: 11em;
		font-size: 0.93em;
		font-variant-numeric: tabular-nums;
	}

	@media (max-width: 520px) {
		.GameSummaryList-item {
			grid-template-columns: auto 1fr;
		}

		.GameSummaryList-item-info {
			grid-column: 2;
			padding-left: 10px;
		}
	}

	:global([data-design='oldschool']) .GameSummaryList-item {
		min-height: 32px;
		padding: 3px 6px;
	}

	:global([data-design='oldschool']) .GameSummaryList-entry {
		border-bottom-color: #c0bcb2;
	}

	:global([data-design='oldschool']) .GameSummaryList-item:hover,
	:global([data-design='oldschool']) .GameSummaryList-item:focus-visible {
		background: var(--accent-soft);
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
