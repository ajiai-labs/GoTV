<script lang="ts">
	// Profile tab "Statistik": wins and losses from the player's KGS archive
	// (model/archiveStats.ts) - colour, opponent's rank, type, size, tempo,
	// how games ended, the latest form.
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { archiveStats, winPercent, type Tally } from '#lib/model/archiveStats.ts';
	import type { GameSummary } from '#lib/model/types.ts';

	let { games, player }: { games: Array<GameSummary>; player: string } = $props();

	let stats = $derived(archiveStats(games, player));

	type Row = { label: string; tally: Tally };
	type Group = { title: MessageKey; rows: Array<Row> };

	const SPEEDS: Array<[keyof typeof stats.bySpeed, MessageKey]> = [
		['very fast', 'play.filter.speed.veryFast'],
		['fast', 'play.filter.speed.fast'],
		['normal', 'play.filter.speed.normal'],
		['slow', 'play.filter.speed.slow']
	];

	let groups = $derived.by((): Array<Group> => {
		const rows = (entries: Array<[string, Tally | undefined]>): Array<Row> =>
			entries
				.filter(
					(entry): entry is [string, Tally] => !!entry[1] && entry[1].wins + entry[1].losses > 0
				)
				.map(([label, tally]) => ({ label, tally }));
		const all: Array<Group> = [
			{
				title: 'chat.stats.color',
				rows: rows([
					[t('replay.black'), stats.byColor.black],
					[t('replay.white'), stats.byColor.white]
				])
			},
			{
				title: 'chat.stats.opponent',
				rows: rows([
					[t('chat.stats.stronger'), stats.byOpponent.stronger],
					[t('chat.stats.equal'), stats.byOpponent.equal],
					[t('chat.stats.weaker'), stats.byOpponent.weaker]
				])
			},
			{
				title: 'chat.stats.type',
				rows: rows([
					[t('game.type.ranked'), stats.byType.ranked],
					[t('chat.stats.otherTypes'), stats.byType.other]
				])
			},
			{
				title: 'chat.stats.size',
				rows: rows(
					Object.entries(stats.bySize)
						.sort((a, b) => Number(b[0]) - Number(a[0]))
						.map(([size, tally]) => [size + '×' + size, tally])
				)
			},
			{
				title: 'chat.stats.speed',
				rows: rows(SPEEDS.map(([speed, key]) => [t(key), stats.bySpeed[speed]]))
			},
			{
				title: 'chat.stats.ending',
				rows: rows([
					[t('chat.stats.resign'), stats.endings.resign],
					[t('chat.stats.points'), stats.endings.points],
					[t('chat.stats.time'), stats.endings.time],
					[t('chat.stats.forfeit'), stats.endings.forfeit]
				])
			}
		];
		return all.filter((group) => group.rows.length);
	});

	function line(tally: Tally): string {
		const percent = winPercent(tally);
		return t('chat.stats.line', { wins: tally.wins, losses: tally.losses, percent: percent ?? 0 });
	}
</script>

<div class="ArchiveStats">
	{#if stats.total.wins + stats.total.losses}
		<p class="ArchiveStats-total">
			<strong>{line(stats.total)}</strong>
			<span class="muted">
				{t('chat.stats.games', { count: stats.total.wins + stats.total.losses })}
			</span>
		</p>
		<p class="ArchiveStats-form" aria-label={t('chat.stats.form')}>
			<span class="muted">{t('chat.stats.form')}</span>
			{#each stats.form as result, i (i)}
				<span
					class="ArchiveStats-dot"
					class:win={result === 'W'}
					title={result === 'W' ? t('chat.stats.win') : t('chat.stats.loss')}
				>
					{result === 'W' ? t('chat.stats.winShort') : t('chat.stats.lossShort')}
				</span>
			{/each}
		</p>
		{#each groups as group (group.title)}
			<h4>{t(group.title)}</h4>
			<ul>
				{#each group.rows as row (row.label)}
					{@const percent = winPercent(row.tally) ?? 0}
					<li>
						<span class="label">{row.label}</span>
						<span class="bar" aria-hidden="true"><span style:width="{percent}%"></span></span>
						<span class="value">{line(row.tally)}</span>
					</li>
				{/each}
			</ul>
		{/each}
		<p class="muted ArchiveStats-note">{t('chat.stats.note')}</p>
	{:else}
		<p class="muted">{t('chat.stats.none')}</p>
	{/if}
</div>

<style>
	.ArchiveStats {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.ArchiveStats p,
	.ArchiveStats h4,
	.ArchiveStats ul {
		margin: 0;
	}

	.ArchiveStats h4 {
		margin-top: 8px;
		font-size: 0.95em;
	}

	.ArchiveStats ul {
		display: flex;
		flex-direction: column;
		gap: 3px;
		padding: 0;
		list-style: none;
	}

	.ArchiveStats li {
		display: grid;
		grid-template-columns: minmax(90px, 9em) minmax(60px, 1fr) auto;
		align-items: center;
		gap: 10px;
		font-size: 0.92em;
	}

	.bar {
		height: 8px;
		border-radius: 4px;
		background: var(--danger-soft, #f3d3d0);
		overflow: hidden;
	}

	.bar span {
		display: block;
		height: 100%;
		background: var(--accent);
	}

	.value {
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.ArchiveStats-form {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px;
	}

	.ArchiveStats-dot {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.6em;
		height: 1.6em;
		border-radius: 50%;
		background: var(--danger, #b3261e);
		color: #ffffff;
		font-size: 0.8em;
		font-weight: 650;
	}

	.ArchiveStats-dot.win {
		background: var(--accent);
	}

	.ArchiveStats-note {
		margin-top: 6px;
		font-size: 0.86em;
	}
</style>
