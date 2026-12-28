// Points and leads of "Zählen üben" in words.
import { locale, t } from '#lib/i18n/index.svelte.ts';

export function formatPoints(points: number): string {
	return points.toLocaleString(locale(), { maximumFractionDigits: 1 });
}

// "Schwarz +5" - from Black's lead.
export function formatLead(lead: number): string {
	const points = Math.abs(lead);
	if (points < 0.05) return t('replay.count.even');
	return t('replay.count.lead', {
		color: t(lead > 0 ? 'replay.black' : 'replay.white'),
		points: formatPoints(points)
	});
}
