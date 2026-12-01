<script lang="ts">
	// "Meine Mannschaft": games of team mates waiting for the Brettübersicht
	// (it was closed when they began). One click opens it with all of them.
	import { app } from '#lib/app.svelte.ts';
	import { bringToBoards } from '#lib/gameWindows.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { myTeam } from './myTeam.svelte.ts';

	let note: string | null = $state(null);

	function open() {
		const left: Array<number> = [];
		for (const id of myTeam.pending) {
			const result = bringToBoards(id, app.isLiveGame);
			if (result === 'refused') {
				note = t('game.screen.ownWindowRefused');
				return;
			}
			if (result === 'full') left.push(id);
		}
		myTeam.pending = [];
		note = left.length ? t('app.myTeam.full', { count: left.length }) : null;
	}
</script>

{#if myTeam.pending.length}
	<div class="MyTeamBanner" role="status">
		<span>{t('app.myTeam.waiting', { count: myTeam.pending.length })}</span>
		<button type="button" class="button button-primary" onclick={open}>
			{t('app.myTeam.open')}
		</button>
		<button
			type="button"
			class="MyTeamBanner-close"
			aria-label={t('app.myTeam.dismiss')}
			title={t('app.myTeam.dismiss')}
			onclick={() => (myTeam.pending = [])}
		>
			×
		</button>
	</div>
{:else if note}
	<p class="MyTeamBanner MyTeamBanner-note" role="status">{note}</p>
{/if}

<style>
	.MyTeamBanner {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 14px;
		margin: 0 auto var(--gap);
		padding: 8px 14px;
		border: 1px solid var(--accent);
		border-radius: var(--radius-m);
		background: var(--accent-soft);
		max-width: 960px;
	}

	.MyTeamBanner-note {
		border-color: var(--rule);
		background: var(--surface);
	}

	.MyTeamBanner-close {
		margin-left: auto;
		border: 0;
		background: none;
		color: var(--ink-soft);
		font-size: 1.2em;
		cursor: pointer;
	}
</style>
