// "etwa 10 Sekunden", "noch etwa 2 Minuten" - in steps, it is an estimate.
// Seconds too: a few games take less than a minute on a graphics card, "noch
// etwa 1 Minute" was too much (user, 13.12.2026).
import { t } from '#lib/i18n/index.svelte.ts';

const STEP_SECONDS = 5;
const MINUTES_FROM = 90;

export function aboutTime(seconds: number, left = false): string {
	if (seconds >= MINUTES_FROM) {
		const count = Math.round(seconds / 60);
		return t(left ? 'replay.training.left' : 'replay.training.minutes', { count });
	}
	const count = Math.max(1, Math.ceil(seconds / STEP_SECONDS)) * STEP_SECONDS;
	return t(left ? 'replay.training.secondsLeft' : 'replay.training.seconds', { count });
}
