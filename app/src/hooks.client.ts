// Errors in the browser (SvelteKit client hooks).
import type { HandleClientError } from '@sveltejs/kit/hooks';
import { isStaleAppError, reloadOnce } from '#lib/util/staleApp.ts';

// A program part of an older published version that is gone: load the
// current version instead of showing "500 Internal Error" (lib/util/staleApp.ts).
export const handleError: HandleClientError = ({ error }) => {
	if (isStaleAppError(error)) reloadOnce();
	console.error(error);
	return { message: 'Internal Error' };
};

// Vite reports a failed preload of a program part this way.
window.addEventListener('vite:preloadError', (event) => {
	if (reloadOnce()) event.preventDefault();
});
