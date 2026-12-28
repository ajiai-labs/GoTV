// The own KGS games and their state in the training - one place for the
// button, the progress line, "Ins Training aufnehmen" and the number in the
// menu (ChatGPT review, 12.12.2026), so they never tell different things.
// Call these from $derived or markup: they read the app's state.
import { app } from '#lib/app.svelte.ts';
import { isDesktop } from '#lib/config.ts';
import { dueMoments } from '#lib/model/learningMoments.ts';
import {
	TRAINING_COUNTS,
	TRAINING_GAMES,
	trainingEntries,
	trainingEntryOf
} from '#lib/model/trainingGames.ts';
import { kataGoNet } from '#lib/ui/tv/kataGoNet.svelte.ts';
import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
import { trainingRun } from './trainingRun.svelte.ts';

// The account, where the own archive can be read: logged in, in the desktop
// apps (their local server fetches the records).
export function ownAccount(): string | null {
	return isDesktop() && app.state.clientState?.status === 'loggedIn'
		? (app.state.currentUser?.name ?? null)
		: null;
}

function archive(me: string) {
	return app.state.gameSummariesByUser[me] ?? [];
}

// Your evaluated games, newest first; logged out: of the account evaluated
// last. Only your own speak for you: study material stays out (13.12.2026).
export function evaluatedGames() {
	const account = ownAccount()?.toLowerCase() ?? trainingRun.games[0]?.me;
	return trainingRun.games.filter((game) => game.me === account && !game.material);
}

export function ownEntries(count: number) {
	const me = ownAccount();
	return me ? trainingEntries(archive(me), me, trainingRun.games, kataGoNet, count) : [];
}

export function ownEntryOf(url: string) {
	const me = ownAccount();
	return me ? trainingEntryOf(archive(me), me, trainingRun.games, kataGoNet, url) : null;
}

// For the menu: new games once you use the training (before, all would be
// "new"), else the exercises due.
export function trainingNews(now: number): { games: number; due: number } {
	const me = ownAccount()?.toLowerCase();
	const used = !!me && trainingRun.games.some((game) => game.me === me);
	return {
		games: used ? ownEntries(TRAINING_GAMES).filter(({ state }) => state === 'new').length : 0,
		due: dueMoments(keptMoments.list, now).length
	};
}

const COUNT_KEY = 'gotv.trainingCount';

// "Wie viele Partien": the latest 5, 10 or 20, remembered.
class TrainingCount {
	current: number = $state(TRAINING_GAMES);

	constructor() {
		try {
			const stored = Number(localStorage.getItem(COUNT_KEY));
			if (TRAINING_COUNTS.includes(stored)) this.current = stored;
		} catch {
			// not remembered without storage
		}
	}

	set(count: number) {
		this.current = count;
		try {
			localStorage.setItem(COUNT_KEY, String(count));
		} catch {
			// not remembered without storage
		}
	}
}

export const trainingCount = new TrainingCount();
