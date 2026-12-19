// Russian interface texts, machine-translated from English (not proofread).
// Sections as in de.ts; a missing text shows in English (index.svelte.ts).
import type { Messages } from './de.ts';
import { app } from './ru/app.ts';
import { chat } from './ru/chat.ts';
import { community } from './ru/community.ts';
import { game } from './ru/game.ts';
import { learn } from './ru/learn.ts';
import { play } from './ru/play.ts';
import { replay } from './ru/replay.ts';
import { settings } from './ru/settings.ts';
import { tv } from './ru/tv.ts';

export const ru: Partial<Messages> = {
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
