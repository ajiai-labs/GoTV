// After a new web version is published (GitHub Pages), a tab that still runs
// the old one can ask for a program part under its old file name - gone on
// the server, and the offline cache of the new version dropped it too. The
// page then fell over with "500 Internal Error" (user, 01.12.2026: on
// opening a stream). Such a failed load reloads the page once - at most once
// in RELOAD_GUARD_MS, so a real error never loops.
const RELOAD_KEY = 'gotv.reloadedForUpdate';
export const RELOAD_GUARD_MS = 30_000;

// Chrome, Safari and Firefox word a failed module load differently.
const STALE_PATTERNS = [
	/failed to fetch dynamically imported module/i,
	/importing a module script failed/i,
	/error loading dynamically imported module/i,
	/unable to preload css/i
];

export function isStaleAppError(error: unknown): boolean {
	const message =
		error instanceof Error ? error.message : typeof error === 'string' ? error : String(error);
	return STALE_PATTERNS.some((pattern) => pattern.test(message));
}

// Reloads unless it did so a moment ago; true if it reloads.
export function reloadOnce(
	storage: Pick<Storage, 'getItem' | 'setItem'> = window.sessionStorage,
	reload: () => void = () => window.location.reload(),
	now: number = Date.now()
): boolean {
	try {
		const last = storage.getItem(RELOAD_KEY);
		if (last && now - Number(last) < RELOAD_GUARD_MS) return false;
		storage.setItem(RELOAD_KEY, String(now));
	} catch {
		return false; // no storage: better an error page than a loop
	}
	reload();
	return true;
}
