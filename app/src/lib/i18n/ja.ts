// Japanese interface texts, machine-translated from English (not proofread).
// Sections as in de.ts; a missing text shows in English (index.svelte.ts).
import type { Messages } from './de.ts';
import { app } from './ja/app.ts';
import { chat } from './ja/chat.ts';
import { community } from './ja/community.ts';
import { game } from './ja/game.ts';
import { learn } from './ja/learn.ts';
import { play } from './ja/play.ts';
import { replay } from './ja/replay.ts';
import { settings } from './ja/settings.ts';
import { tv } from './ja/tv.ts';

export const ja: Partial<Messages> = {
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
