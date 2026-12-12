<script lang="ts">
	// "Aktualisieren" on Live and in the calendar (user, 12.12.2026): the
	// broadcasts now instead of with the next daily collection. Only here GoTV
	// asks Twitch for its schedules - on the click.
	import { t } from '#lib/i18n/index.svelte.ts';
	import { refreshTvData } from '#lib/model/tv.ts';
	import { loadTwitchAnswer } from '#lib/model/twitchSchedule.ts';
	import { formatLocaleDate, formatLocaleTime } from '#lib/util/date.ts';

	let { onRefreshed }: { onRefreshed: () => unknown } = $props();

	let busy = $state(false);
	let askedAt: number | null = $state(loadTwitchAnswer()?.at ?? null);
	let result: { added: number; twitch: boolean } | 'failed' | null = $state.raw(null);

	let text = $derived.by(() => {
		if (busy) return t('app.refresh.busy');
		if (result === 'failed') return t('app.refresh.failed');
		if (result && !result.twitch) return t('app.refresh.noTwitch');
		if (askedAt === null) return t('app.refresh.daily');
		const today = new Date().toDateString() === new Date(askedAt).toDateString();
		const state = t('app.refresh.state', {
			day: today ? t('app.refresh.today') : formatLocaleDate(askedAt),
			time: formatLocaleTime(askedAt)
		});
		if (!result) return state;
		return `${state} · ${result.added ? t('app.refresh.added', { count: result.added }) : t('app.refresh.nothingNew')}`;
	});

	async function refresh() {
		if (busy) return;
		busy = true;
		try {
			result = await refreshTvData();
			askedAt = loadTwitchAnswer()?.at ?? askedAt;
			onRefreshed();
		} catch (err) {
			console.warn('[tv] Refreshing the calendar failed:', err);
			result = 'failed';
		} finally {
			busy = false;
		}
	}
</script>

<div class="refresh">
	<button
		type="button"
		class="button"
		disabled={busy}
		title={t('app.refresh.hint')}
		onclick={refresh}
	>
		{t('app.refresh.button')}
	</button>
	<span class="muted" role="status">{text}</span>
</div>

<style>
	.refresh {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 12px;
	}
</style>
