// Game windows and the board overview close when the KGS session ends (in any
// window) instead of offering a login of their own - also when KGS ended it
// (LOGOUT keeps the user for the notice).
//
// Not while GoTV logs in again by itself after a KGS internal error
// (autoRelogin.ts): the game window of the running game must stay. A window
// that is not the owner hears "logged out" a moment before it hears of the
// automatic login (one BroadcastChannel message each), so it waits briefly
// before closing.
import { app } from '#lib/app.svelte.ts';

export const SESSION_END_GRACE_MS = 2000;

const inSession = () => app.loggedIn && app.state.clientState.status !== 'loggedOut';

export function closeWhenSessionEnds() {
	let wasLoggedIn = false;
	$effect(() => {
		if (inSession()) {
			wasLoggedIn = true;
			return;
		}
		if (!wasLoggedIn || !app.state.initialized || app.state.autoRelogin) return;
		const timer = setTimeout(() => {
			if (!inSession() && !app.state.autoRelogin) window.close();
		}, SESSION_END_GRACE_MS);
		return () => clearTimeout(timer);
	});
}
