<script lang="ts">
	// "AlphaGo" and "Klassiker der Edo-Zeit" under Nachspielen (user,
	// 06.12.2026): bundled games, a click opens one; a famous move has its own
	// button. No results in the list (no spoiler), as with tournament games.
	import { config } from '#lib/config.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { classicGameUrl, classicGamesOf, type ClassicGroup } from '#lib/model/classicGames.ts';

	let {
		group,
		onOpen
	}: {
		group: ClassicGroup;
		onOpen: (url: string, move?: number) => unknown;
	} = $props();

	const uid = $props.id();
	const SOURCE_URL = 'https://homepages.cwi.nl/~aeb/go/games/';

	let games = $derived(classicGamesOf(group));
</script>

<section class="classics panel" aria-labelledby="{uid}-title">
	<h2 id="{uid}-title" class="panel-title">
		{group === 'alphago' ? t('replay.classics.alphagoTitle') : t('replay.classics.historyTitle')}
	</h2>
	<p class="note muted">
		{group === 'alphago' ? t('replay.classics.alphagoNote') : t('replay.classics.historyNote')}
	</p>
	<ul>
		{#each games as game (game.id)}
			{@const url = classicGameUrl(game, config.basePath)}
			<li>
				<button type="button" class="item" onclick={() => onOpen(url)}>
					<span class="name">{game.black} – {game.white}</span>
					<span class="about muted">
						{game.year} · {t(game.about, { game: game.game ?? 1 })}
					</span>
				</button>
				{#if game.moment}
					<button
						type="button"
						class="chip"
						title={t('replay.classics.openAt', { move: game.moment })}
						aria-label={t('replay.classics.openAtGame', {
							game: `${game.black} – ${game.white}`,
							move: game.moment
						})}
						onclick={() => onOpen(url, game.moment)}
					>
						{t('replay.classics.atMove', { move: game.moment })}
					</button>
				{/if}
			</li>
		{/each}
	</ul>
	<p class="source muted">
		{t('replay.classics.source')}
		<a href={SOURCE_URL} target="_blank" rel="noopener">homepages.cwi.nl/~aeb/go</a>
	</p>
</section>

<style>
	.note,
	.source {
		margin: 0;
		padding: 0 16px;
		font-size: 0.9em;
	}

	.note {
		padding-top: 2px;
	}

	.source {
		padding-bottom: 12px;
	}

	ul {
		margin: 0;
		padding: 4px 0 6px;
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
		gap: 8px;
		padding-right: 12px;
	}

	li + li {
		border-top: 1px solid var(--rule);
	}

	.item {
		display: flex;
		flex: 1;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 2px 12px;
		min-width: 0;
		padding: 9px 16px;
		border: none;
		background: none;
		color: inherit;
		font: inherit;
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

	.chip {
		flex: none;
		padding: 3px 10px;
		border: 1px solid var(--rule);
		border-radius: 999px;
		background: var(--surface);
		color: inherit;
		font: inherit;
		font-size: 0.85em;
		cursor: pointer;
	}

	.chip:hover,
	.chip:focus-visible {
		border-color: var(--accent);
	}

	:global([data-design='oldschool']) .chip {
		border-radius: 0;
		border-color: var(--bevel-light, #fff) var(--bevel-dark, #808080) var(--bevel-dark, #808080)
			var(--bevel-light, #fff);
		background: var(--bevel-face, #ece9e2);
	}
</style>
