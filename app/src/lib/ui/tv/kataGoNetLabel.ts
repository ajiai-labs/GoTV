// A net by the name people know: "Standard (b6)", "Stark (b18)", else its file.
import { t } from '#lib/i18n/index.svelte.ts';
import { STRONG_NET } from '#lib/model/kataGoNet.ts';

export function netLabel(name: string | null | undefined): string {
	if (!name) return t('replay.model.small');
	return name === STRONG_NET.file ? t('replay.model.strong') : name;
}
