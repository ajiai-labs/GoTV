<script lang="ts">
	// One tournament into your own calendar (Nutzer 19.12.2026): Google
	// Calendar with the event filled in, or an .ics file for any other app.
	// The calendar app then reminds you, also while GoTV is closed.
	import { t } from '#lib/i18n/index.svelte.ts';
	import { calendarFile, calendarFileName, googleCalendarUrl } from '#lib/model/calendarExport.ts';
	import type { TvEvent } from '#lib/model/tv.ts';

	let { event }: { event: TvEvent } = $props();

	let google = $derived(googleCalendarUrl(event));

	function saveFile() {
		const text = calendarFile(event);
		if (!text) return;
		const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = calendarFileName(event);
		document.body.appendChild(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}
</script>

{#if google}
	<p class="add">
		<span class="muted">{t('app.calendarCard.addLabel')}</span>
		<!-- eslint-disable svelte/no-navigation-without-resolve -- Google Calendar -->
		<a href={google} target="_blank" rel="noopener noreferrer">
			{t('app.calendarCard.addGoogle')}
		</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
		<button type="button" class="link" onclick={saveFile}>
			{t('app.calendarCard.addFile')}
		</button>
	</p>
{/if}

<style>
	.add {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 14px;
		margin: 6px 0 0;
		font-size: 0.9rem;
	}

	.link {
		padding: 0;
		border: 0;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
		font: inherit;
	}
</style>
