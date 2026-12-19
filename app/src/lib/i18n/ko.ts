// Korean interface texts, machine-translated from English (not proofread).
// Sections as in de.ts; a missing text shows in English (index.svelte.ts).
import type { Messages } from './de.ts';
import { app } from './ko/app.ts';
import { chat } from './ko/chat.ts';
import { community } from './ko/community.ts';
import { game } from './ko/game.ts';
import { learn } from './ko/learn.ts';
import { play } from './ko/play.ts';
import { replay } from './ko/replay.ts';
import { settings } from './ko/settings.ts';
import { tv } from './ko/tv.ts';

export const ko: Partial<Messages> = {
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
