<script lang="ts">
	// Einstellungen → "Meine Mannschaft" (user, 01.12.2026): the switch for
	// the team function, the four KGS names - yours and those of your three
	// mates - and the match-day switch (first on Beobachten; the user moved it
	// here: it belongs to the team match). Saved at once, like every setting. Players come in from their
	// profile, too ("In meine Mannschaft aufnehmen"); here names go in by hand,
	// e.g. of mates who are not online.
	import { app } from '#lib/app.svelte.ts';
	import { loadGameWindows } from '#lib/gameWindows.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { MY_TEAM_MAX, isValidKgsName } from '#lib/model/myTeam.ts';
	import { myTeam } from './myTeam.svelte.ts';

	let fields = $state(Array.from({ length: MY_TEAM_MAX }, (_, i) => myTeam.players[i] ?? ''));
	let invalid = $derived(fields.filter((name) => name.trim() && !isValidKgsName(name)));

	let matchDay = $derived(myTeam.isMatchDay());
	let mine = $derived(myTeam.has(app.state.currentUser?.name));
	const windows = loadGameWindows();

	function save() {
		myTeam.setPlayers(fields);
	}
</script>

<div class="MyTeamSettings">
	<label class="MyTeamSettings-switch">
		<input
			type="checkbox"
			checked={myTeam.enabled}
			onchange={(event) => myTeam.setEnabled(event.currentTarget.checked)}
		/>
		<span>
			<span class="name">{t('app.myTeam.enable')}</span>
			<span class="muted">{t('app.myTeam.enableHint')}</span>
		</span>
	</label>
	<div class="MyTeamSettings-howto">
		<span class="name">{t('app.myTeam.howTo')}</span>
		<ol class="muted">
			<li>{t('app.myTeam.howTo1')}</li>
			<li>{t('app.myTeam.howTo2')}</li>
			<li>{t('app.myTeam.howTo3')}</li>
			<li>{t('app.myTeam.howTo4')}</li>
		</ol>
	</div>
	{#if myTeam.enabled}
		<div class="MyTeamSettings-names">
			{#each fields, i (i)}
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
			{/each}
		</div>
		{#if invalid.length}
			<p class="MyTeamSettings-warn" role="alert">
				{t('app.myTeam.invalid', { names: invalid.join(', ') })}
			</p>
		{/if}
		<label class="MyTeamSettings-switch">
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
				{#if matchDay && app.state.currentUser && !mine}
					<span class="MyTeamSettings-warn">{t('app.myTeam.notMine')}</span>
				{/if}
			</span>
		</label>
	{/if}
</div>

<style>
	.MyTeamSettings {
		display: flex;
		flex-direction: column;
		gap: 10px;
		margin-top: 12px;
	}

	.MyTeamSettings p {
		margin: 0;
	}

	.MyTeamSettings-switch {
		display: flex;
		align-items: flex-start;
		gap: 10px;
	}

	.MyTeamSettings-switch input {
		flex: none;
		width: 18px;
		height: 18px;
		margin-top: 2px;
	}

	.MyTeamSettings-switch .name {
		display: block;
		font-weight: 600;
	}

	.MyTeamSettings-howto .name {
		font-weight: 600;
	}

	.MyTeamSettings-howto ol {
		margin: 4px 0 0;
		padding-left: 1.4em;
	}

	.MyTeamSettings-howto li + li {
		margin-top: 2px;
	}

	.MyTeamSettings-names {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 8px;
	}

	.MyTeamSettings-names input {
		width: 100%;
		min-height: 34px;
		padding: 5px 10px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
	}

	.MyTeamSettings-warn {
		display: block;
		color: var(--danger, #b3261e);
		font-size: 0.9em;
	}

	:global([data-design='oldschool']) .MyTeamSettings-names input {
		border: 2px inset var(--bevel-face, #ece9e2);
		border-radius: 0;
		background: var(--surface-sunk);
	}
</style>
