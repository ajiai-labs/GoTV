<script lang="ts">
	// "Meine Mannschaft" on Beobachten: up to five KGS names, the match-day
	// switch and who of them plays right now (model/myTeam.ts). On a match
	// day MyTeamWatcher brings their games into the Brettübersicht.
	import { app } from '#lib/app.svelte.ts';
	import { loadGameWindows } from '#lib/gameWindows.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { MY_TEAM_MAX, findTeamGames, isValidKgsName } from '#lib/model/myTeam.ts';
	import { myTeam } from './myTeam.svelte.ts';

	let fields = $state(Array.from({ length: MY_TEAM_MAX }, (_, i) => myTeam.players[i] ?? ''));
	let invalid = $derived(fields.filter((name) => name.trim() && !isValidKgsName(name)));
	let windows = loadGameWindows();
	let matchDay = $derived(myTeam.isMatchDay());
	// Open at first when there is nothing yet or it is match day - then the
	// user opens and closes it (typing the first name must not close it).
	const initiallyOpen = !myTeam.players.length || myTeam.isMatchDay();
	let games = $derived(findTeamGames(app.state.activeGames, myTeam.players));

	function save() {
		myTeam.setPlayers(fields);
	}

	function gameOf(player: string) {
		return games.find((item) => item.player === player)?.game ?? null;
	}

	function opponent(player: string): string {
		const game = gameOf(player);
		if (!game?.players) return '';
		const { white, black } = game.players;
		const other = white?.name?.toLowerCase() === player.toLowerCase() ? black : white;
		return other ? other.name + (other.rank ? ' [' + other.rank + ']' : '') : '';
	}
</script>

<details class="MyTeam panel" open={initiallyOpen}>
	<summary class="MyTeam-summary">
		<span class="panel-title">{t('app.myTeam.title')}</span>
		{#if matchDay}
			<span class="MyTeam-badge">{t('app.myTeam.matchDayOn')}</span>
		{/if}
	</summary>
	<div class="MyTeam-body">
		<p class="muted">{t('app.myTeam.hint')}</p>
		<div class="MyTeam-names">
			{#each fields, i (i)}
				<label class="MyTeam-name">
					<input
						aria-label={t('app.myTeam.player', { number: i + 1 })}
						type="text"
						maxlength="10"
						autocomplete="off"
						spellcheck="false"
						placeholder={t('app.myTeam.player', { number: i + 1 })}
						bind:value={fields[i]}
						oninput={save}
					/>
				</label>
			{/each}
		</div>
		{#if invalid.length}
			<p class="MyTeam-warn" role="alert">
				{t('app.myTeam.invalid', { names: invalid.join(', ') })}
			</p>
		{/if}
		<label class="MyTeam-switch">
			<input
				type="checkbox"
				checked={matchDay}
				disabled={!myTeam.players.length || !windows}
				onchange={(event) => myTeam.setMatchDay(event.currentTarget.checked)}
			/>
			<span>
				<span class="name">{t('app.myTeam.matchDay')}</span>
				<span class="muted">
					{windows ? t('app.myTeam.matchDayHint') : t('app.myTeam.needsWindows')}
				</span>
			</span>
		</label>
		{#if myTeam.players.length}
			<ul class="MyTeam-list">
				{#each myTeam.players as player (player)}
					{@const game = gameOf(player)}
					<li>
						<span class="name">{player}</span>
						{#if game}
							<span>
								{t('chat.followed.playsAgainst', { opponent: opponent(player) })}{game.moveNum
									? t('chat.followed.move', { move: game.moveNum })
									: ''}
							</span>
							<button type="button" class="link" onclick={() => app.watchGame(game.id)}>
								{t('chat.followed.watch')}
							</button>
						{:else}
							<span class="muted">{t('chat.followed.noGame')}</span>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</details>

<style>
	.MyTeam {
		max-width: 960px;
		margin: 0 auto var(--gap);
	}

	.MyTeam-summary {
		display: flex;
		align-items: center;
		gap: 10px;
		cursor: pointer;
		list-style-position: inside;
	}

	.MyTeam-badge {
		padding: 2px 10px;
		border-radius: var(--radius-pill);
		background: var(--accent);
		color: var(--accent-ink);
		font-size: 0.82em;
	}

	.MyTeam-body {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 0 16px 16px;
	}

	.MyTeam-body p {
		margin: 0;
	}

	.MyTeam-names {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 8px;
	}

	.MyTeam-name input {
		width: 100%;
		min-height: 34px;
		padding: 5px 10px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
	}

	.MyTeam-warn {
		color: var(--danger, #b3261e);
		font-size: 0.9em;
	}

	.MyTeam-switch {
		display: flex;
		align-items: flex-start;
		gap: 10px;
	}

	.MyTeam-switch input {
		flex: none;
		width: 18px;
		height: 18px;
		margin-top: 2px;
	}

	.MyTeam-switch .name,
	.MyTeam-list .name {
		font-weight: 600;
	}

	.MyTeam-switch .name {
		display: block;
	}

	.MyTeam-list {
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.MyTeam-list li {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 10px;
	}

	.MyTeam-list .link {
		padding: 0;
		border: 0;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
		font: inherit;
	}

	:global([data-design='oldschool']) .MyTeam-name input {
		border: 2px inset var(--bevel-face, #ece9e2);
		border-radius: 0;
		background: var(--surface-sunk);
	}
</style>
