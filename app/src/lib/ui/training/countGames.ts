// The game "Zählen üben" asks about: one of your own finished games - from
// your KGS archive (desktop) or imported - else one of the classic games that
// come with GoTV. Only finished ones: KataGo answers here (fair play).
import { config, isDesktop } from '#lib/config.ts';
import { CLASSIC_GAMES, classicGameUrl } from '#lib/model/classicGames.ts';
import { countMoves } from '#lib/model/countPractice.ts';
import { isFinishedRecord, isKgsRecordUrl } from '#lib/model/game/fairPlay.ts';
import { computeGameNodeStates } from '#lib/model/game/tree.ts';
import { getMainLine } from '#lib/model/ReplayVariation.ts';
import { getSgfPlayerNames, parseSgf } from '#lib/model/sgf.ts';
import { TRAINING_GAMES } from '#lib/model/trainingGames.ts';
import type { GameTree } from '#lib/model/types.ts';
import { importLibrary } from './importLibrary.svelte.ts';
import { ownAccount, ownEntries } from './ownGames.svelte.ts';
import { trainingRun } from './trainingRun.svelte.ts';

const FETCH_TIMEOUT_MS = 30_000;
// KGS's archive is not for crawling: at most so many of your games are tried.
const MAX_TRIES = 3;

export type CountSource = { key: string; own: boolean; url?: string; text?: string };
export type CountGame = {
	source: CountSource;
	tree: GameTree;
	black: string;
	white: string;
	size: number;
	// the positions asked, with their move numbers
	places: Array<{ move: number; nodeId: number }>;
};

function ownSources(): Array<CountSource> {
	const me = ownAccount();
	const evaluated = trainingRun.games.filter((game) => !me || game.me === me.toLowerCase());
	const urls = new Set(
		me
			? [
					...ownEntries(TRAINING_GAMES).map((entry) => entry.url),
					...evaluated.map((game) => game.url).filter(isKgsRecordUrl)
				]
			: []
	);
	const known = new Set(evaluated.map((game) => game.url));
	const imported = importLibrary.entries.filter(({ game }) => game.finished || known.has(game.key));
	return [
		...[...urls].map((url) => ({ key: url, own: true, url })),
		...imported.map(({ game, text }) => ({ key: game.key, own: true, text }))
	];
}

function shuffled<T>(list: ReadonlyArray<T>): Array<T> {
	return list
		.map((item) => ({ item, at: Math.random() }))
		.sort((a, b) => a.at - b.at)
		.map(({ item }) => item);
}

async function open(source: CountSource, signal: AbortSignal): Promise<CountGame | null> {
	let text = source.text;
	if (text === undefined) {
		const response = await fetch(source.url ?? '', {
			signal: AbortSignal.any([signal, AbortSignal.timeout(FETCH_TIMEOUT_MS)])
		});
		if (!response.ok) return null;
		text = await response.text();
	}
	// No komi named (three Edo games, some files): KataGo would count 6.5.
	if (!/KM\[/.test(text)) return null;
	const tree = parseSgf(text);
	// The list said finished; only the record decides.
	if (isKgsRecordUrl(source.url) && !isFinishedRecord(tree)) return null;
	const line = getMainLine(tree);
	tree.computedState = computeGameNodeStates(tree, line[line.length - 1]);
	const size = tree.computedState[tree.rootNode].board.length;
	const places = countMoves(line.length - 1, size).map((move) => ({ move, nodeId: line[move] }));
	if (!places.length) return null;
	const names = getSgfPlayerNames(tree);
	return { source, tree, black: names.black ?? '?', white: names.white ?? '?', size, places };
}

// The game chosen in the list; null when it cannot be counted in (too short,
// without a final result, or not to be had here).
export async function chosenCountGame(key: string, signal: AbortSignal): Promise<CountGame | null> {
	await importLibrary.ready();
	const url = key.startsWith('url:') ? key.slice(4) : null;
	const copy = url ? null : importLibrary.find(key);
	const text = copy?.text;
	if (!url && !text) return null;
	// Without a final result only when it was evaluated, i.e. you said it is over
	// (as in the list of imported games; Sol's review, 29.12.2026).
	if (copy && !copy.game.finished && !trainingRun.games.some((game) => game.url === copy.game.key))
		return null;
	if (isKgsRecordUrl(url) && !isDesktop()) return null;
	try {
		return await open(url ? { key: url, own: true, url } : { key, own: true, text }, signal);
	} catch (err) {
		if (!signal.aborted) console.warn('[count] game not usable:', err);
		return null;
	}
}

// Another game than `last`; null when none could be opened.
export async function nextCountGame(
	last: string | null,
	signal: AbortSignal
): Promise<CountGame | null> {
	await importLibrary.ready();
	const classics = CLASSIC_GAMES.map((game): CountSource => {
		const url = classicGameUrl(game, config.basePath);
		return { key: url, own: false, url };
	});
	const others = (list: Array<CountSource>) => shuffled(list).filter(({ key }) => key !== last);
	const tries = [...others(ownSources()).slice(0, MAX_TRIES), ...others(classics)];
	for (const source of tries) {
		if (signal.aborted) return null;
		try {
			const game = await open(source, signal);
			if (game) return game;
		} catch (err) {
			if (!signal.aborted) console.warn('[count] game not usable:', err);
		}
	}
	return null;
}
