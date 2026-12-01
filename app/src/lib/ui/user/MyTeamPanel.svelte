<script lang="ts">
	// "Meine Mannschaft" on Beobachten: only the match-day switch, one line
	// (user, 01.12.2026 - the names live in the settings). Shown while the
	// team function is on and names are entered. On a match day
	// MyTeamWatcher brings the mates' games into the Brettübersicht - only
	// when you are logged in with one of the four names.
	import { app } from '#lib/app.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { myTeam } from './myTeam.svelte.ts';

	let matchDay = $derived(myTeam.isMatchDay());
	let mine = $derived(myTeam.has(app.state.currentUser?.name));
</script>

{#if myTeam.enabled && myTeam.players.length}
	<div class="MyTeam panel">
		<label class="MyTeam-switch">
			<input
				type="checkbox"
				checked={matchDay}
				onchange={(event) => myTeam.setMatchDay(event.currentTarget.checked)}
			/>
			<span>
				<span class="name">{t('app.myTeam.matchDay')}</span>
				<span class="muted">{myTeam.players.join(' · ')} – {t('app.myTeam.matchDayHint')}</span>
				{#if matchDay && !mine}
					<span class="MyTeam-warn">{t('app.myTeam.notMine')}</span>
				{/if}
			</span>
		</label>
	</div>
{/if}

<style>
	.MyTeam {
		max-width: 960px;
		margin: 0 auto var(--gap);
		padding: 10px 16px;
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

	.MyTeam-switch .name {
		font-weight: 600;
	}

	.MyTeam-switch .name,
	.MyTeam-warn {
		display: block;
	}

	.MyTeam-warn {
		color: var(--danger, #b3261e);
		font-size: 0.9em;
	}
</style>
