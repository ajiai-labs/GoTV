// The solved tasks of the course, in this browser and in "Meine Daten"
// (gotv.learn). Without storage the course works, only nothing is remembered.
const KEY = 'gotv.learn';

export function readLearned(value: unknown): Array<string> {
	const done = (value as { done?: unknown } | null)?.done;
	return Array.isArray(done)
		? [...new Set(done.filter((id): id is string => typeof id === 'string'))]
		: [];
}

export function loadLearned(): Array<string> {
	try {
		return readLearned(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
	} catch {
		return [];
	}
}

// Returns the list with the task, also when it could not be stored.
export function markLearned(done: ReadonlyArray<string>, id: string): Array<string> {
	const next = done.includes(id) ? [...done] : [...done, id];
	try {
		localStorage.setItem(KEY, JSON.stringify({ done: next }));
	} catch {
		// full or switched off: known until the page closes
	}
	return next;
}

// A backup: solved here or there is solved.
export function mergeLearned(own: unknown, incoming: unknown): { done: Array<string> } {
	return { done: [...new Set([...readLearned(own), ...readLearned(incoming)])] };
}
