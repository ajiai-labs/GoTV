<script lang="ts">
	// "Meine Partien auf KGS" under Nachspielen (user, 09.12.2026: a finished
	// own game should go straight into the analysis, not through a KGS review
	// and "Lokal betrachten"). The own finished, public games of the KGS
	// archive (loaded after the login); a click opens one on Nachspielen from
	// KGS's SGF archive through the local server (/kgs-sgf/, desktop only).
	// Unfinished games are left out: they can go on, KataGo never sees them.
	// The ten latest; "Alle Partien (N)" opens the rest right here (user,
	// 09.12.2026: no detour through the profile). Amber with two stones like
	// the KataGo buttons: every entry opens the analysis.
	import { t } from '#lib/i18n/index.svelte.ts';
	import { localSgfUrl, recentOwnGames } from '#lib/model/myGames.ts';
	import { EVALUATIONS_CHANGED, evaluatedGames } from '#lib/model/savedEvaluations.ts';
	import type { GameSummary } from '#lib/model/types.ts';
	import { formatLocaleDateTime } from '#lib/util/date.ts';
	import { formatScoreDe } from '#lib/ui/game/gameText.ts';

	let {
		games,
		me,
		onOpen
	}: {
		games: Array<GameSummary>;
		me: string;
		onOpen: (url: string) => unknown;
	} = $props();

	const MAX_SHOWN = 10;
	const uid = $props.id();
	let allOpen = $state(false);

	// Games with a kept whole-game evaluation carry a mark (12.12.2026), also
	// when it was made in the game open above this list or in another window.
	let evaluated = $state.raw(evaluatedGames());
	$effect(() => {
		const read = () => (evaluated = evaluatedGames());
		window.addEventListener(EVALUATIONS_CHANGED, read);
		window.addEventListener('storage', read);
		return () => {
			window.removeEventListener(EVALUATIONS_CHANGED, read);
			window.removeEventListener('storage', read);
		};
	});

	let entries = $derived(
		recentOwnGames(games, me, Infinity).flatMap(({ summary, color }) => {
			try {
				const opponent = summary.players[color === 'black' ? 'white' : 'black'];
				return [{ summary, color, opponent, url: localSgfUrl(summary) }];
			} catch {
				return [];
			}
		})
	);
	let shown = $derived(entries.slice(0, MAX_SHOWN));
	let more = $derived(entries.slice(MAX_SHOWN));
	type Entry = (typeof entries)[number];
</script>

{#snippet item(entry: Entry)}
	{@const mistakes = evaluated.get('url:' + entry.url)?.[entry.color]}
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
				{entry.color === 'black' ? t('replay.myKgs.colorBlack') : t('replay.myKgs.colorWhite')}
				· {formatLocaleDateTime(entry.summary.timestamp)}
				{#if entry.summary.score}· {formatScoreDe(entry.summary.score)}{/if}
			</span>
			{#if mistakes !== undefined}
				<span class="evaluated">
					<span aria-hidden="true">✓</span>
					{t('replay.myKgs.evaluated', { count: mistakes })}
				</span>
			{/if}
		</button>
	</li>
{/snippet}

{#if shown.length}
	<section class="mine panel panel-katago" aria-labelledby="{uid}-title">
		<h2 id="{uid}-title" class="panel-title">{t('replay.myKgs.title')}</h2>
		<p class="note muted">{t('replay.myKgs.note')}</p>
		<ul>
			{#each shown as entry (entry.url)}
				{@render item(entry)}
			{/each}
		</ul>
		{#if more.length}
			<p class="all">
				<button
					type="button"
					class="button"
					aria-expanded={allOpen}
					aria-controls="{uid}-more"
					onclick={() => (allOpen = !allOpen)}
				>
					<span aria-hidden="true">{allOpen ? '▾' : '▸'}</span>
					{t('replay.myKgs.all', { count: entries.length })}
				</button>
			</p>
			{#if allOpen}
				<ul id="{uid}-more" class="more">
					{#each more as entry (entry.url)}
						{@render item(entry)}
					{/each}
				</ul>
			{/if}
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

	.more {
		max-height: min(50vh, 420px);
		overflow-y: auto;
		border-top: 1px solid var(--rule);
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
		background: color-mix(in srgb, var(--katago) 22%, var(--surface));
	}

	.name {
		font-weight: 600;
	}

	.about {
		font-size: 0.9em;
	}

	.evaluated {
		flex-basis: 100%;
		font-size: 0.9em;
		font-weight: 600;
	}

	:global([data-design='oldschool']) .item {
		padding: 4px 6px;
	}

	:global([data-design='oldschool']) .item:hover,
	:global([data-design='oldschool']) .item:focus-visible {
		background: var(--katago);
		color: var(--katago-ink);
	}

	:global([data-design='oldschool']) .item:hover .about,
	:global([data-design='oldschool']) .item:focus-visible .about {
		color: var(--katago-ink);
	}
</style>
