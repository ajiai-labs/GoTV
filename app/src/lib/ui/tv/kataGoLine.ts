// The comment on the first move of a laid KataGo line - one text for the
// KataGo panel ("Variante legen") and the game tree (click on a suggestion).
// Starts with "KataGo" in every language: the replay recognises it.
import { formatPoint, type KataGoMove } from '#lib/model/KataGoEngine.ts';
import { t } from '#lib/i18n/index.svelte.ts';
import { formatLeadText } from './kataGoText.ts';

export function kataGoLineComment(move: KataGoMove, size: number): string {
	return t('replay.katago.lineComment', {
		point: formatPoint(move.x, move.y, size),
		winRate: t('replay.katago.percent', { value: Math.round(move.winRate * 100) }),
		lead: formatLeadText(move.scoreLead)
	});
}

// Is this node's comment the start of a laid KataGo line?
export function isKataGoLineStart(comment: string | null | undefined): boolean {
	return !!comment && comment.startsWith('KataGo');
}
