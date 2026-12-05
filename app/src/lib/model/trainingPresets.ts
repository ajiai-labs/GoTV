// Key moves prepared beforehand (Codex idea, 05.12.2026): while the automatic
// opponent search waits there is no time for KataGo's search - the first
// tasks of the bundled game are ready at once, the search adds more.
// Found with KataGo in the browser (findStrongMoves, target "game", both
// sides, 60 visits, the bundled b6c96 net; 05.12.2026, 189 s): the move to
// find and how much worse the next best move was.
export type PreparedTask = { move: number; gap: number };

const PRESETS: Record<string, Array<PreparedTask>> = {
	'em-finale-2026.sgf': [
		{ move: 22, gap: 3.8 },
		{ move: 24, gap: 6.9 },
		{ move: 30, gap: 5.5 },
		{ move: 65, gap: 5.5 },
		{ move: 75, gap: 3.5 },
		{ move: 84, gap: 7.3 },
		{ move: 111, gap: 3.3 },
		{ move: 119, gap: 11.5 },
		{ move: 128, gap: 8.6 },
		{ move: 129, gap: 19.9 },
		{ move: 130, gap: 8.9 },
		{ move: 131, gap: 19.7 },
		{ move: 133, gap: 6.3 },
		{ move: 141, gap: 16 },
		{ move: 157, gap: 5.1 },
		{ move: 160, gap: 3.5 }
	]
};

export function preparedTasks(url: string | null): Array<PreparedTask> {
	if (!url) return [];
	const name = url.split(/[?#]/)[0].split('/').pop() ?? '';
	return PRESETS[name] ?? [];
}
