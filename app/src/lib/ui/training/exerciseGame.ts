// "Zur Partie" in an exercise: the whole game at its position, from its
// address or GoTV's copy of the imported file. Null: no game to open.
import { app } from '#lib/app.svelte.ts';
import type { KeptMoment } from '#lib/model/learningMoments.ts';
import { repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';

export function gameOpener(
	moment: KeptMoment,
	index: number,
	copy: string | null
): (() => void) | undefined {
	const { url, move } = moment;
	if (!url && !copy) return undefined;
	return () => {
		// The game shows KataGo: the solution counts as seen (Codex review).
		const state = repeatSession.states[index];
		if (state) repeatSession.states[index] = { ...state, revealed: true };
		if (url) app.openReplay(url, move, { kataGo: true });
		else if (copy) app.openSgfText(copy, move);
	};
}
