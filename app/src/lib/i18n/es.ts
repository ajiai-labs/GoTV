// Spanish interface texts, machine-translated from English (not proofread).
// Sections as in de.ts; a missing text shows in English (index.svelte.ts).
import type { Messages } from './de.ts';
import { app } from './es/app.ts';
import { chat } from './es/chat.ts';
import { community } from './es/community.ts';
import { game } from './es/game.ts';
import { learn } from './es/learn.ts';
import { play } from './es/play.ts';
import { replay } from './es/replay.ts';
import { settings } from './es/settings.ts';
import { tv } from './es/tv.ts';

export const es: Partial<Messages> = {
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
