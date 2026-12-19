// Chinese (Simplified) interface texts, machine-translated from English (not proofread).
// Sections as in de.ts; a missing text shows in English (index.svelte.ts).
import type { Messages } from './de.ts';
import { app } from './zh/app.ts';
import { chat } from './zh/chat.ts';
import { community } from './zh/community.ts';
import { game } from './zh/game.ts';
import { learn } from './zh/learn.ts';
import { play } from './zh/play.ts';
import { replay } from './zh/replay.ts';
import { settings } from './zh/settings.ts';
import { tv } from './zh/tv.ts';

export const zh: Partial<Messages> = {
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
