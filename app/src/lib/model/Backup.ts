// "Meine Daten mitnehmen": everything GoTV keeps in this browser (stars,
// replays with bookmarks and variations, OGS links, board delays, settings)
// as one file, to carry from the desktop to a tablet and back. No account,
// no server: the viewer moves the file.
//
// Restoring merges and never deletes: lists are joined, a replayed game
// keeps its newer state, plain settings come from the file.
import { mergeLearned } from './learn/progress.ts';
import { mergeCountRounds, readCountRounds } from './countPractice.ts';
import { mergeMoments, readKeptMoments } from './learningMoments.ts';
import { mergeEvaluations, readEvaluations } from './savedEvaluations.ts';
import { mergeTrainedGames, readTrainedGames } from './trainingGames.ts';
import { mergeReplayStores } from './ReplayProgress.ts';
import { mergeFollowed } from './FollowedPlayers';
import { mergeFavoriteRooms } from './FavoriteRooms';
import { t } from '#lib/i18n/index.svelte.ts';
export const BACKUP_FORMAT = 'gotv-backup';
export const BACKUP_VERSION = 1;
const KEY_RE = /^gotv\.[A-Za-z]+$/;
// Reminders already shown here: carrying them over would silence the
// other device's own reminders. The closed "Zum Home-Bildschirm" hint
// belongs to this device too (the tablet should still show it).
const LOCAL_ONLY_KEYS = [
	'gotv.notified',
	'gotv.homeHintDismissed',
	'gotv.kgsChannels',
	'gotv.trainingPace',
	'gotv.katagoModel',
	'gotv.twitchSchedule',
	'gotv.miniStream',
	'gotv.miniStreamBoard'
];
// Large collections (300 exercises with their attempts) pass; a browser keeps
// about 5 MB in all, so nothing larger can come from a GoTV backup.
const MAX_VALUE_LENGTH = 4 * 1024 * 1024;
const MAX_KEYS = 100;
export type BackupData = Record<string, string>;
export type Backup = {
	format: string;
	version: number;
	createdAt: string;
	data: BackupData;
};
export type BackupSummary = {
	favoriteChannels: number;
	favoriteEvents: number;
	games: number;
	bookmarks: number;
	variationMoves: number;
	settings: number;
	// The settings a viewer recognises, by name (BACKUP_SETTING_NAMES), so
	// the file says what it brings (28.11.2026: design, tone, sounds …).
	settingNames?: Array<BackupSettingName>;
};
export const BACKUP_SETTING_NAMES = {
	'gotv.design': 'design',
	'gotv.tone': 'tone',
	'gotv.font': 'font',
	'gotv.language': 'language',
	'gotv.navOrder': 'navOrder',
	'gotv.learnMenu': 'learnMenu',
	'gotv.countries': 'countries',
	'gotv.nearby': 'nearby',
	'gotv.sounds': 'sounds',
	'gotv.stoneSound': 'stoneSound',
	'gotv.startSound': 'startSound',
	'gotv.countdownSound': 'countdownSound',
	'gotv.messageSound': 'messageSound',
	'gotv.gameWindows': 'gameWindows',
	'gotv.katago': 'katago'
} as const;
export type BackupSettingName = (typeof BACKUP_SETTING_NAMES)[keyof typeof BACKUP_SETTING_NAMES];
type Storage = {
	length: number;
	key: (index: number) => string | null | undefined;
	getItem: (key: string) => string | null | undefined;
	setItem: (key: string, value: string) => void;
	removeItem: (key: string) => void;
};
export function collectBackup(storage: Storage, now: Date): Backup {
	const data: BackupData = {};

	for (let i = 0; i < storage.length; i++) {
		const key = storage.key(i);

		if (key && KEY_RE.test(key) && !LOCAL_ONLY_KEYS.includes(key)) {
			const value = storage.getItem(key);

			if (typeof value === 'string') {
				data[key] = value;
			}
		}
	}

	return {
		format: BACKUP_FORMAT,
		version: BACKUP_VERSION,
		createdAt: now.toISOString(),
		data
	};
}
// The file name with the date: "gotv-sicherung-2026-11-23.json" (English
// "gotv-backup-2026-11-23.json").
export function getBackupFileName(now: Date): string {
	const pad = (n: number) => String(n).padStart(2, '0');

	const date = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
	return t('replay.backup.fileName', { date });
}
// A checked backup, or an error message for the viewer.
export type ParsedBackup =
	| {
			ok: true;
			backup: Backup;
			// keys of the file that were left out (shown before restoring)
			skipped: Array<string>;
	  }
	| {
			ok: false;
			error: string;
	  };
export function parseBackup(text: string): ParsedBackup {
	let raw;

	try {
		raw = JSON.parse(text);
	} catch {
		return {
			ok: false,
			error: t('replay.backup.errorNotJson')
		};
	}

	if (!raw || typeof raw !== 'object' || raw.format !== BACKUP_FORMAT) {
		return {
			ok: false,
			error: t('replay.backup.errorFormat')
		};
	}

	if (!Number.isInteger(raw.version) || raw.version > BACKUP_VERSION) {
		return {
			ok: false,
			error: t('replay.backup.errorVersion')
		};
	}

	const data = raw.data;

	if (!data || typeof data !== 'object' || Array.isArray(data)) {
		return {
			ok: false,
			error: t('replay.backup.errorEmpty')
		};
	}

	const keys = Object.keys(data);

	if (keys.length > MAX_KEYS) {
		return {
			ok: false,
			error: t('replay.backup.errorTooBig')
		};
	}

	const checked: BackupData = {};
	const skipped: Array<string> = [];

	for (const key of keys) {
		const value = data[key];

		if (
			!KEY_RE.test(key) ||
			LOCAL_ONLY_KEYS.includes(key) ||
			typeof value !== 'string' ||
			value.length > MAX_VALUE_LENGTH
		) {
			// foreign or broken entries are left out, not trusted - and said
			if (!LOCAL_ONLY_KEYS.includes(key)) skipped.push(key);
			continue;
		}

		checked[key] = value;
	}

	return {
		ok: true,
		backup: {
			format: BACKUP_FORMAT,
			version: raw.version,
			createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
			data: checked
		},
		skipped
	};
}

function parseJson(value: string | null | undefined): any {
	if (typeof value !== 'string') {
		return null;
	}

	try {
		return JSON.parse(value);
	} catch {
		return null;
	}
}

function isPlainObject(value: unknown): boolean {
	return !!value && typeof value === 'object' && !Array.isArray(value);
}

function joinLists(own: unknown, incoming: unknown): Array<unknown> {
	const result = Array.isArray(own) ? [...own] : [];

	for (const item of Array.isArray(incoming) ? incoming : []) {
		if (!result.includes(item)) {
			result.push(item);
		}
	}

	return result;
}

function mergeFavorites(own: any, incoming: any): any {
	return {
		channels: joinLists(own && own.channels, incoming && incoming.channels),
		events: joinLists(own && own.events, incoming && incoming.events)
	};
}

const MERGERS: Record<string, (own: any, incoming: any) => any> = {
	'gotv.favorites': mergeFavorites,
	// Every collection is read through its own check, also without own data.
	'gotv.replays': mergeReplayStores,
	// Followed KGS players: both lists together.
	'gotv.followedPlayers': mergeFollowed,
	// Favourite KGS rooms: both lists together.
	'gotv.favoriteRooms': mergeFavoriteRooms,
	// Per event / per channel: the file's value wins, others stay.
	'gotv.ogsLinks': (own, incoming) => ({
		...(isPlainObject(own) ? own : {}),
		...(isPlainObject(incoming) ? incoming : {})
	}),
	// Go lernen: solved here or there.
	'gotv.learn': mergeLearned,
	// KataGo-Training: the games and exercises of both; an exercise known here
	// keeps its place in the repetition.
	'gotv.trainingGames': (own, incoming) =>
		mergeTrainedGames(readTrainedGames(own), readTrainedGames(incoming)),
	'gotv.reviewMoments': (own, incoming) =>
		mergeMoments(readKeptMoments(own), readKeptMoments(incoming)),
	'gotv.countRounds': (own, incoming) =>
		mergeCountRounds(readCountRounds(own), readCountRounds(incoming)),
	'gotv.gameEvaluations': (own, incoming) =>
		mergeEvaluations(readEvaluations(own), readEvaluations(incoming)),
	// Your names elsewhere: both lists, each name once (any case).
	'gotv.myNames': (own, incoming) => {
		const names: Array<string> = [];
		for (const name of [
			...(Array.isArray(own) ? own : []),
			...(Array.isArray(incoming) ? incoming : [])
		]) {
			if (
				typeof name === 'string' &&
				!names.some((known) => known.toLowerCase() === name.toLowerCase())
			)
				names.push(name);
		}
		return names;
	},
	'gotv.boardDelays': (own, incoming) => ({
		...(isPlainObject(own) ? own : {}),
		...(isPlainObject(incoming) ? incoming : {})
	})
};
// Writes the backup into storage, merging where the data is a collection.
// Returns how many keys changed. All or nothing: when the storage is full,
// everything is as before and the error goes to the caller (Codex review,
// 12.12.2026).
export function restoreBackup(storage: Storage, backup: Backup): number {
	const before: Array<[key: string, value: string | null]> = [];

	for (const key of Object.keys(backup.data)) {
		const incoming = backup.data[key];
		const current = storage.getItem(key) ?? null;
		let value = incoming;
		const merge = MERGERS[key];

		if (merge) {
			const theirs = parseJson(incoming);

			if (theirs === null) {
				continue; // broken collection in the file: keep what is here
			}

			const mine = parseJson(current);
			value = JSON.stringify(merge(mine, theirs));
		}

		if (value !== current) {
			try {
				storage.setItem(key, value);
			} catch (error) {
				// Step by step back: each of these states fitted before.
				for (const [written, old] of before.reverse()) {
					if (old === null) storage.removeItem(written);
					else storage.setItem(written, old);
				}
				throw error;
			}
			before.push([key, current]);
		}
	}

	return before.length;
}
// What the file holds, in words the viewer can check before restoring.
export function describeBackup(backup: Backup): BackupSummary {
	const favorites = parseJson(backup.data['gotv.favorites']) || {};
	const replays = parseJson(backup.data['gotv.replays']) || {};
	const games = isPlainObject(replays) ? Object.keys(replays) : [];

	const count = (field: string) =>
		games.reduce((sum, key) => {
			const list = replays[key] && replays[key][field];
			return sum + (Array.isArray(list) ? list.length : 0);
		}, 0);

	const known = ['gotv.favorites', 'gotv.replays'];
	return {
		favoriteChannels: Array.isArray(favorites.channels) ? favorites.channels.length : 0,
		favoriteEvents: Array.isArray(favorites.events) ? favorites.events.length : 0,
		games: games.length,
		bookmarks: count('bookmarks'),
		variationMoves: count('variations'),
		settings: Object.keys(backup.data).filter((key) => !known.includes(key)).length,
		settingNames: Object.entries(BACKUP_SETTING_NAMES)
			.filter(([key]) => key in backup.data)
			.map(([, name]) => name)
	};
}
