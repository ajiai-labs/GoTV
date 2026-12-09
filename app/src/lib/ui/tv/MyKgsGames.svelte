<script lang="ts">
	// "Meine Partien auf KGS" under Nachspielen (user, 09.12.2026: a finished
	// own game should go straight into the analysis, not through a KGS review
	// and "Lokal betrachten"). The own finished, public games of the KGS
	// archive (loaded after the login); a click opens one on Nachspielen from
	// KGS's SGF archive through the local server (/kgs-sgf/, desktop only).
	// Unfinished games are left out: they can go on, KataGo never sees them.
	import { t } from '#lib/i18n/index.svelte.ts';
	import { localSgfUrl, recentOwnGames } from '#lib/model/myGames.ts';
	import type { GameSummary } from '#lib/model/types.ts';
	import { formatLocaleDateTime } from '#lib/util/date.ts';
	import { formatScoreDe } from '#lib/ui/game/gameText.ts';

	let {
		games,
		me,
		onOpen,
		onShowAll
	}: {
		games: Array<GameSummary>;
		me: string;
		onOpen: (url: string) => unknown;
		// "Alle Partien": the own profile with the whole archive.
		onShowAll?: () => unknown;
	} = $props();

	const MAX_SHOWN = 5;
	const uid = $props.id();

	let shown = $derived(
		recentOwnGames(games, me, MAX_SHOWN).flatMap(({ summary, color }) => {
			try {
				const opponent = summary.players[color === 'black' ? 'white' : 'black'];
				return [{ summary, color, opponent, url: localSgfUrl(summary) }];
			} catch {
				return [];
			}
		})
	);
</script>

{#if shown.length}
	<section class="mine panel" aria-labelledby="{uid}-title">
		<h2 id="{uid}-title" class="panel-title">{t('replay.myKgs.title')}</h2>
		<p class="note muted">{t('replay.myKgs.note')}</p>
		<ul>
			{#each shown as entry (entry.url)}
				<li>
					<button type="button" class="item" onclick={() => onOpen(entry.url)}>
						<span class="name">
							{t('replay.myKgs.against', {
								name:
									(entry.opponent?.name ?? '?') +
									(entry.opponent?.rank ? ` [${entry.opponent.rank}]` : '')
							})}
						</span>
						<span class="about muted">
							{entry.color === 'black'
								? t('replay.myKgs.colorBlack')
								: t('replay.myKgs.colorWhite')} · {formatLocaleDateTime(entry.summary.timestamp)}
							{#if entry.summary.score}· {formatScoreDe(entry.summary.score)}{/if}
						</span>
					</button>
				</li>
			{/each}
		</ul>
		{#if onShowAll}
			<p class="all">
				<button type="button" class="button" onclick={() => onShowAll()}>
					{t('replay.myKgs.all')}
				</button>
			</p>
		{/if}
	</section>
{/if}

<style>
	.note {
		margin: 0;
		padding: 2px 16px 0;
		font-size: 0.9em;
	}

	.all {
		margin: 0;
		padding: 0 16px 12px;
	}

	ul {
		margin: 0;
		padding: 4px 0 6px;
		list-style: none;
	}

	li + li {
		border-top: 1px solid var(--rule);
	}

	.item {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 4px 12px;
		width: 100%;
		padding: 10px 16px;
		border: none;
		background: none;
		text-align: left;
		cursor: pointer;
	}

	.item:hover,
	.item:focus-visible {
		background: var(--surface-sunk);
	}

	.name {
		font-weight: 600;
	}

	.about {
		font-size: 0.9em;
	}

	:global([data-design='oldschool']) .item {
		padding: 4px 6px;
	}

	:global([data-design='oldschool']) .item:hover,
	:global([data-design='oldschool']) .item:focus-visible {
		background: var(--accent);
		color: var(--accent-ink);
	}

	:global([data-design='oldschool']) .item:hover .about,
	:global([data-design='oldschool']) .item:focus-visible .about {
		color: var(--accent-ink);
	}
</style>
