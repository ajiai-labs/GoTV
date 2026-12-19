// Polish interface texts, machine-translated from English (not proofread).
// Sections as in de.ts; a missing text shows in English (index.svelte.ts).
import type { Messages } from './de.ts';
import { app } from './pl/app.ts';
import { chat } from './pl/chat.ts';
import { community } from './pl/community.ts';
import { game } from './pl/game.ts';
import { learn } from './pl/learn.ts';
import { play } from './pl/play.ts';
import { replay } from './pl/replay.ts';
import { settings } from './pl/settings.ts';
import { tv } from './pl/tv.ts';

export const pl: Partial<Messages> = {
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
