// "Importierte Partien" (user, 13.12.2026): SGF files from OGS, Fox, the club -
// or a KGS game of another player - for KataGo-Training. Kept apart from the
// own KGS games: per game "Das ist meine Partie" (your colour: its mistakes
// count in your statistics) or study material (black, white or both: only
// exercises, never in your statistics). The browser reads the files itself;
// nothing goes to a server.
import { isFinishedRecord } from './game/fairPlay.ts';
import { getSgfTextKey } from './ReplayProgress.ts';
import { getSgfRootProp, parseSgf } from './sgf.ts';

export type ImportSide = 'black' | 'white' | 'both';
export type ImportChoice = { mine: boolean; side: ImportSide };
export type ImportStatus = 'ready' | 'done' | 'unfinished' | 'broken' | 'twice';

export type ImportFile = {
	name: string;
	// the same key as a pasted game on Nachspielen ("sgf:…")
	key: string;
	text: string;
	black: string;
	white: string;
	date: string;
	size: number;
	status: ImportStatus;
	choice: ImportChoice;
};

const NAMES_KEY = 'gotv.myNames';
// A record is a few KB; anything far larger is no game record.
export const MAX_FILE_BYTES = 1024 * 1024;

// Your names elsewhere (OGS, Fox …), learnt from "Das ist meine Partie".
export function loadMyNames(): Array<string> {
	try {
		const names: unknown = JSON.parse(localStorage.getItem(NAMES_KEY) || '[]');
		return Array.isArray(names) ? names.filter((name) => typeof name === 'string') : [];
	} catch {
		return [];
	}
}

export function rememberMyName(name: string) {
	const clean = name.trim();
	if (!clean || clean === '?') return;
	const names = loadMyNames();
	if (names.some((known) => known.toLowerCase() === clean.toLowerCase())) return;
	try {
		localStorage.setItem(NAMES_KEY, JSON.stringify([...names, clean].slice(-20)));
	} catch {
		// not remembered without storage
	}
}

// One file: what it holds, whether it can be evaluated, and a first guess at
// your colour from your names (otherwise study material, both colours).
export function readImport(
	name: string,
	text: string,
	evaluated: Set<string>,
	seen: Set<string>,
	myNames: Array<string>
): ImportFile {
	const key = getSgfTextKey(text);
	const file: ImportFile = {
		name,
		key,
		text,
		black: '?',
		white: '?',
		date: '',
		size: 19,
		status: 'ready',
		choice: { mine: false, side: 'both' }
	};
	let tree;
	try {
		tree = parseSgf(text);
	} catch {
		return { ...file, status: 'broken' };
	}
	const prop = (id: string) => getSgfRootProp(tree, id)?.trim() || '';
	file.black = prop('PB') || '?';
	file.white = prop('PW') || '?';
	file.date = prop('DT');
	file.size = Number(prop('SZ').split(':')[0]) || 19;
	const own = new Set(myNames.map((known) => known.toLowerCase()));
	if (own.has(file.black.toLowerCase())) file.choice = { mine: true, side: 'black' };
	else if (own.has(file.white.toLowerCase())) file.choice = { mine: true, side: 'white' };
	// Only a game with its result written in it (as for KGS records).
	if (!isFinishedRecord(tree) || tree.currentLine.length < 2) file.status = 'unfinished';
	else if (seen.has(key)) file.status = 'twice';
	else if (evaluated.has(key)) file.status = 'done';
	seen.add(key);
	return file;
}

export function importCounts(files: Array<ImportFile>): Record<ImportStatus, number> {
	const counts = { ready: 0, done: 0, unfinished: 0, broken: 0, twice: 0 };
	for (const file of files) counts[file.status]++;
	return counts;
}

// The choice as one value for a list box, and back.
export type ChoiceValue =
	'mine-black' | 'mine-white' | 'study-black' | 'study-white' | 'study-both';
export const CHOICES: Array<ChoiceValue> = [
	'mine-black',
	'mine-white',
	'study-both',
	'study-black',
	'study-white'
];

export function choiceValue(choice: ImportChoice): ChoiceValue {
	if (choice.mine) return choice.side === 'white' ? 'mine-white' : 'mine-black';
	return `study-${choice.side}`;
}

export function choiceOf(value: ChoiceValue): ImportChoice {
	const [kind, side] = value.split('-') as ['mine' | 'study', ImportSide];
	return { mine: kind === 'mine', side };
}
