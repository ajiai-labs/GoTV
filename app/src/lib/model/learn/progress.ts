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

// Returns everything solved, also when it could not be stored. What another
// tab or a restored backup stored meanwhile stays.
export function markLearned(done: ReadonlyArray<string>, id: string): Array<string> {
	const next = [...new Set([...loadLearned(), ...done, id])];
	try {
		localStorage.setItem(KEY, JSON.stringify({ done: next }));
	} catch {
		// full or switched off: known until the page closes
	}
	return next;
}

export const isLearnKey = (key: string | null): boolean => key === null || key === KEY;

// A backup: solved here or there is solved.
export function mergeLearned(own: unknown, incoming: unknown): { done: Array<string> } {
	return { done: [...new Set([...readLearned(own), ...readLearned(incoming)])] };
}
