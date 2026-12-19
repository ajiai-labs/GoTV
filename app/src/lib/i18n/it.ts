// Italian interface texts, machine-translated from English (not proofread).
// Sections as in de.ts; a missing text shows in English (index.svelte.ts).
import type { Messages } from './de.ts';
import { app } from './it/app.ts';
import { chat } from './it/chat.ts';
import { community } from './it/community.ts';
import { game } from './it/game.ts';
import { learn } from './it/learn.ts';
import { play } from './it/play.ts';
import { replay } from './it/replay.ts';
import { settings } from './it/settings.ts';
import { tv } from './it/tv.ts';

export const it: Partial<Messages> = {
	...app,
	...chat,
	...community,
	...game,
	...learn,
	...play,
	...replay,
	...settings,
	...tv
};
