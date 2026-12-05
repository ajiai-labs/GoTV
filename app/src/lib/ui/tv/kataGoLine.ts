// The comment on the first move of a laid KataGo line - one text for the
// KataGo panel ("Variante legen") and the game tree (click on a suggestion).
// Starts with "KataGo" in every language: the replay recognises it.
import { formatPoint, type KataGoMove } from '#lib/model/KataGoEngine.ts';
import { locale, t } from '#lib/i18n/index.svelte.ts';

function formatLead(lead: number): string {
	if (Math.abs(lead) < 0.05) return t('replay.katago.even');
	return t('replay.katago.lead', {
		color: t(lead > 0 ? 'replay.black' : 'replay.white'),
		points: Math.abs(lead).toLocaleString(locale(), {
			minimumFractionDigits: 1,
			maximumFractionDigits: 1
		})
	});
}

export function kataGoLineComment(move: KataGoMove, size: number): string {
	return t('replay.katago.lineComment', {
		point: formatPoint(move.x, move.y, size),
		winRate: t('replay.katago.percent', { value: Math.round(move.winRate * 100) }),
		lead: formatLead(move.scoreLead)
	});
}

// Is this node's comment the start of a laid KataGo line?
export function isKataGoLineStart(comment: string | null | undefined): boolean {
	return !!comment && comment.startsWith('KataGo');
}
