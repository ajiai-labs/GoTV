// Begins a round of exercises and shows its board (/training?ueben=1): the
// ones given, in this order, or (null) those due.
import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import type { KeptMoment } from '#lib/model/learningMoments.ts';
import { repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';

export function practise(only: KeptMoment | Array<KeptMoment> | null) {
	repeatSession.start(only);
	const target = new URL(resolve('/training'), window.location.href);
	target.searchParams.set('ueben', '1');
	// The path comes from resolve(); only the query is added.
	// eslint-disable-next-line svelte/no-navigation-without-resolve
	goto(target.pathname + target.search).catch(() => {});
}
