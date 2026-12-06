<script lang="ts">
	// "In meine Mannschaft aufnehmen" / "Aus meiner Mannschaft entfernen"
	// (user, 01.12.2026): wherever a player is shown with their name - the
	// profile, a challenge. Only with the team function on (settings), saved
	// at once, no fifth name (then the button is not there).
	import { config } from '#lib/config.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { myTeam } from './myTeam.svelte.ts';

	let { name, withName = false }: { name: string; withName?: boolean } = $props();

	let inTeam = $derived(myTeam.has(name));
</script>

{#if myTeam.enabled && !config.guestOnly && !config.mobile && name && (inTeam || !myTeam.full)}
	<button
		class="button TeamButton"
		type="button"
		aria-pressed={inTeam}
		onclick={() => (inTeam ? myTeam.remove(name) : myTeam.add(name))}
	>
		{#if withName}
			{inTeam ? t('app.myTeam.removeName', { name }) : t('app.myTeam.addName', { name })}
		{:else}
			{inTeam ? t('app.myTeam.remove') : t('app.myTeam.add')}
		{/if}
	</button>
{/if}
