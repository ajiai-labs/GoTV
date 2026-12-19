// French interface texts, machine-translated from English (not proofread).
// Sections as in de.ts; a missing text shows in English (index.svelte.ts).
import type { Messages } from './de.ts';
import { app } from './fr/app.ts';
import { chat } from './fr/chat.ts';
import { community } from './fr/community.ts';
import { game } from './fr/game.ts';
import { learn } from './fr/learn.ts';
import { play } from './fr/play.ts';
import { replay } from './fr/replay.ts';
import { settings } from './fr/settings.ts';
import { tv } from './fr/tv.ts';

export const fr: Partial<Messages> = {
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
