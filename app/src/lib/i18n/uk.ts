// Ukrainian interface texts, machine-translated from English (not proofread).
// Sections as in de.ts; a missing text shows in English (index.svelte.ts).
import type { Messages } from './de.ts';
import { app } from './uk/app.ts';
import { chat } from './uk/chat.ts';
import { community } from './uk/community.ts';
import { game } from './uk/game.ts';
import { learn } from './uk/learn.ts';
import { play } from './uk/play.ts';
import { replay } from './uk/replay.ts';
import { settings } from './uk/settings.ts';
import { tv } from './uk/tv.ts';

export const uk: Partial<Messages> = {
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
