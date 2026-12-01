<script lang="ts">
	// Runs app-wide in the main window (layout), renders nothing: on a match
	// day ("Meine Mannschaft", switch on Beobachten) every running game of a team mate
	// goes into the Brettübersicht - at once if it is open, otherwise it waits
	// for one click on the banner (a browser opens no window without a click)
	// and a notification says so.
	import { untrack } from 'svelte';
	import { app } from '#lib/app.svelte.ts';
	import { addToOpenBoards, loadGameWindows } from '#lib/gameWindows.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { findTeamGames, type TeamGame } from '#lib/model/myTeam.ts';
	import { loadRemindersEnabled } from '#lib/model/TvFavorites.ts';
	import { getNotificationPermission } from '#lib/ui/tv/reminders.ts';
	import { myTeam } from './myTeam.svelte.ts';

	const FLUSH_MS = 2000;

	function notify(item: TeamGame) {
		if (!loadRemindersEnabled() || getNotificationPermission() !== 'granted') return;
		try {
			new Notification(t('app.myTeam.notifyTitle', { name: item.player }), {
				body: t('app.myTeam.notifyBody'),
				tag: `gotv-team-${item.game.id}`
			});
		} catch {
			// notifications not available here
		}
	}

	// Only with the function on, on the match day, and logged in with one of
	// the four names (each plays with their own account; another account of
	// yours brings nothing).
	// Only in a live session (review 01.12.2026: currentUser outlives a logout).
	let me = $derived(
		app.state.clientState.status === 'loggedIn' ? (app.state.currentUser?.name ?? null) : null
	);
	let teamGames = $derived(
		myTeam.bringsGamesFor(me) && loadGameWindows()
			? findTeamGames(app.state.activeGames, myTeam.players, me)
			: []
	);

	$effect(() => {
		const found = teamGames;
		untrack(() => {
			const live = new Set(found.map((item) => item.game.id));
			let pending = myTeam.pending.filter((id) => live.has(id));
			for (const item of found) {
				if (myTeam.handled.has(item.game.id)) continue;
				myTeam.handled.add(item.game.id);
				// Closed or full (review 01.12.2026: a full overview lost the game):
				// it waits until there is room or the user dismisses it.
				if (addToOpenBoards(item.game.id, app.isLiveGame) !== 'added') {
					pending = [...pending, item.game.id];
					notify(item);
				}
			}
			if (pending.join(',') !== myTeam.pending.join(',')) myTeam.pending = pending;
		});
	});

	// Opened meanwhile (from Beobachten, a profile): the waiting games go in.
	$effect(() => {
		if (!myTeam.pending.length) return;
		const timer = setInterval(() => {
			const left = myTeam.pending.filter((id) => addToOpenBoards(id, app.isLiveGame) !== 'added');
			if (left.length !== myTeam.pending.length) myTeam.pending = left;
		}, FLUSH_MS);
		return () => clearInterval(timer);
	});
</script>
