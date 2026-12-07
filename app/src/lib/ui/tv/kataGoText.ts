// How KataGo's numbers read in the replay (KataGo panel, its parts, the tree's
// branches, laid lines): percent, points with one decimal, who leads.
import { locale, t } from '#lib/i18n/index.svelte.ts';

export function formatPercent(value: number): string {
	return t('replay.katago.percent', { value: Math.round(value * 100) });
}

// Points without sign, one decimal ("1,5").
export function formatPoints(value: number): string {
	return Math.abs(value).toLocaleString(locale(), {
		minimumFractionDigits: 1,
		maximumFractionDigits: 1
	});
}

// "Schwarz führt mit 1,5" / "ausgeglichen" - black's view of the lead.
export function formatLeadText(lead: number): string {
	if (Math.abs(lead) < 0.05) return t('replay.katago.even');
	return t('replay.katago.lead', {
		color: t(lead > 0 ? 'replay.black' : 'replay.white'),
		points: formatPoints(lead)
	});
}
