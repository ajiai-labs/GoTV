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
export type ImportStatus = 'ready' | 'done' | 'unfinished' | 'empty' | 'broken' | 'twice' | 'large';

export type ImportFile = {
	name: string;
	// the same key as a pasted game on Nachspielen ("sgf:…")
	key: string;
	text: string;
	black: string;
	white: string;
	date: string;
	size: number;
	// the game without line breaks and spaces between properties (doubles)
	fingerprint: string;
	status: ImportStatus;
	choice: ImportChoice;
	// RE as written in the file ('' when there is none)
	result: string;
	// the name of GoTV's copy (importedGames.ts) when there is one
	stored?: string;
	// a final result in the record (or one in Chinese/Japanese/Korean): KataGo
	// may look at it without asking (Codex review: not by the preview status)
	finished: boolean;
	// "Die Partie ist beendet" confirmed for a file without a readable
	// result: evaluated all the same (the file is yours to judge, as on
	// Nachspielen; GoTV never offers a running game itself).
	confirmed: boolean;
};

// At most so many files in one run - each takes the graphics card a while
// (user, 13.12.2026); the others come next time, done ones are known.
export const IMPORT_RUN_LIMIT = 20;
// At most so many files are read for the preview at once (a large folder
// would hold the page up); the others are named as not read.
export const IMPORT_READ_LIMIT = 200;

// The same game exported twice differs in line breaks and spaces between the
// properties: those do not make another game (Codex review, 13.12.2026).
export function normalizedSgf(text: string): string {
	let out = '';
	let inValue = false;
	for (let i = 0; i < text.length; i++) {
		const char = text[i];
		if (inValue) {
			if (char === '\\' && i + 1 < text.length) {
				out += char + text[++i];
				continue;
			}
			if (char === ']') inValue = false;
			if (char !== '\r') out += char;
		} else if (!/\s/.test(char)) {
			if (char === '[') inValue = true;
			out += char;
		}
	}
	return out;
}

// A file too large to be a game record: named, not read.
export function largeImport(name: string): ImportFile {
	return {
		name,
		key: 'large:' + name,
		fingerprint: 'large:' + name,
		finished: false,
		text: '',
		black: '?',
		white: '?',
		date: '',
		size: 19,
		status: 'large',
		choice: { mine: false, side: 'both' },
		result: '',
		confirmed: false
	};
}

// A result as Fox or Asian programs write it ("黑中盘胜", "白勝", "흑 불계승").
const ASIAN_RESULT = /[胜勝승]/;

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
	// The key as on Nachspielen (pasted text): the same game opens there with
	// its evaluation; doubles go by the fingerprint.
	const key = getSgfTextKey(text);
	const fingerprint = getSgfTextKey(normalizedSgf(text));
	const file: ImportFile = {
		name,
		key,
		fingerprint,
		finished: false,
		text,
		black: '?',
		white: '?',
		date: '',
		size: 19,
		status: 'ready',
		choice: { mine: false, side: 'both' },
		result: '',
		confirmed: false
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
	// Chosen before (taken over from Nachspielen, or evaluated): as then.
	const chosen = loadImportChoices()[fingerprint];
	if (chosen) file.choice = choiceOf(chosen);
	file.result = prop('RE');
	// A result in Chinese, Japanese or Korean counts as written.
	file.confirmed = !isFinishedRecord(tree) && ASIAN_RESULT.test(file.result);
	file.finished = isFinishedRecord(tree) || file.confirmed;
	// Only a game with moves and its result written in it (as for KGS
	// records) - a game won without play has nothing to evaluate.
	// Doubles first: confirming a missing result must not let a copy in
	// (Codex review, 13.12.2026).
	if (tree.currentLine.length < 2) file.status = 'empty';
	else if (seen.has(fingerprint)) file.status = 'twice';
	else if (evaluated.has(key) || evaluated.has(fingerprint)) file.status = 'done';
	else if (!isFinishedRecord(tree) && !file.confirmed) file.status = 'unfinished';
	seen.add(fingerprint);
	return file;
}

export function importCounts(files: Array<ImportFile>): Record<ImportStatus, number> {
	const counts = { ready: 0, done: 0, unfinished: 0, empty: 0, broken: 0, twice: 0, large: 0 };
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

// The choice per game (by fingerprint), so a game taken over now is
// evaluated later as what it was taken over as.
const CHOICES_KEY = 'gotv.importChoices';

export function loadImportChoices(): Record<string, ChoiceValue> {
	try {
		const data: unknown = JSON.parse(localStorage.getItem(CHOICES_KEY) || '{}');
		if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
		return Object.fromEntries(
			Object.entries(data as Record<string, unknown>).filter(
				(entry): entry is [string, ChoiceValue] => CHOICES.includes(entry[1] as ChoiceValue)
			)
		);
	} catch {
		return {};
	}
}

export function saveImportChoice(fingerprint: string, choice: ImportChoice) {
	try {
		const all = { ...loadImportChoices(), [fingerprint]: choiceValue(choice) };
		localStorage.setItem(CHOICES_KEY, JSON.stringify(all));
	} catch {
		// asked again next time
	}
}

export function choiceOf(value: ChoiceValue): ImportChoice {
	const [kind, side] = value.split('-') as ['mine' | 'study', ImportSide];
	return { mine: kind === 'mine', side };
}
