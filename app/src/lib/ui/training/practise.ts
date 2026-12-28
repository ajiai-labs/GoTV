// Begins a round of exercises and shows its board (/training?ueben=1): the
// ones given, in this order, or (null) those due.
import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import type { KeptMoment } from '#lib/model/learningMoments.ts';
import { repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';

function openBoard(kind: 'ueben' | 'zaehlen') {
	const target = new URL(resolve('/training'), window.location.href);
	target.searchParams.set(kind, '1');
	// The path comes from resolve(); only the query is added.
	// eslint-disable-next-line svelte/no-navigation-without-resolve
	goto(target.pathname + target.search).catch(() => {});
}

export function practise(only: KeptMoment | Array<KeptMoment> | null) {
	repeatSession.start(only);
	openBoard('ueben');
}

// "Großes Brett": the round of the small one, where it stands.
export const showBigBoard = () => openBoard('ueben');
export const showBigCount = () => openBoard('zaehlen');
