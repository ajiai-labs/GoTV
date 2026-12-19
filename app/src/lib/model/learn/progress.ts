// The solved tasks of the course and the last result of each position of the
// mixed rounds, in this browser and in "Meine Daten" (gotv.learn). Without
// storage the course works, only nothing is remembered.
const KEY = 'gotv.learn';

// A position of "Alles gemischt": solved (without "Zeig es mir"), with a hint
// or not, and when.
export type RoundResult = { solved: boolean; tip: boolean; at: number };
type Stored = { done: Array<string>; results: Record<string, RoundResult> };

const isResult = (value: unknown): value is RoundResult => {
	const item = value as RoundResult | null;
	return (
		!!item &&
		typeof item.solved === 'boolean' &&
		typeof item.tip === 'boolean' &&
		typeof item.at === 'number' &&
		Number.isFinite(item.at)
	);
};

export function readLearned(value: unknown): Array<string> {
	const done = (value as { done?: unknown } | null)?.done;
	return Array.isArray(done)
		? [...new Set(done.filter((id): id is string => typeof id === 'string'))]
		: [];
}

export function readResults(value: unknown): Record<string, RoundResult> {
	const results = (value as { results?: unknown } | null)?.results;
	if (!results || typeof results !== 'object' || Array.isArray(results)) return {};
	return Object.fromEntries(Object.entries(results).filter(([, item]) => isResult(item)));
}

function load(): Stored {
	try {
		const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
		return { done: readLearned(value), results: readResults(value) };
	} catch {
		return { done: [], results: {} };
	}
}

function store(value: Stored) {
	try {
		const { done, results } = value;
		localStorage.setItem(
			KEY,
			JSON.stringify(Object.keys(results).length ? { done, results } : { done })
		);
	} catch {
		// full or switched off: known until the page closes
	}
}

export const loadLearned = (): Array<string> => load().done;
export const loadResults = (): Record<string, RoundResult> => load().results;

// Returns everything solved, also when it could not be stored. What another
// tab or a restored backup stored meanwhile stays - the round results too.
export function markLearned(done: ReadonlyArray<string>, id: string): Array<string> {
	const now = load();
	const next = [...new Set([...now.done, ...done, id])];
	store({ done: next, results: now.results });
	return next;
}

// The last result of a position of the mixed round; the course stays as it is.
export function saveResult(id: string, result: RoundResult): void {
	const now = load();
	store({ done: now.done, results: { ...now.results, [id]: result } });
}

export const isLearnKey = (key: string | null): boolean => key === null || key === KEY;

// A backup: solved here or there is solved; per position the newer result.
export function mergeLearned(
	own: unknown,
	incoming: unknown
): { done: Array<string>; results?: Record<string, RoundResult> } {
	const done = [...new Set([...readLearned(own), ...readLearned(incoming)])];
	const results = { ...readResults(own) };
	for (const [id, item] of Object.entries(readResults(incoming)))
		if (!results[id] || item.at > results[id].at) results[id] = item;
	return Object.keys(results).length ? { done, results } : { done };
}
