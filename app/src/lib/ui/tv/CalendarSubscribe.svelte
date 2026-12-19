<script lang="ts">
	// All tournaments in your own calendar (Nutzer 19.12.2026): subscribe once
	// to public/tv/turniere.ics on GitHub (the daily import writes it, see
	// tools/calendar_feed.py), new and changed tournaments come by themselves.
	import { t } from '#lib/i18n/index.svelte.ts';
	import { subscribeUrls } from '#lib/model/calendarExport.ts';

	const urls = subscribeUrls();
	let copied = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(urls.feed);
			copied = true;
		} catch {
			// no clipboard here: the address stands in the field to copy by hand
			copied = false;
		}
	}
</script>

<section class="subscribe panel" aria-labelledby="calendar-subscribe">
	<h2 id="calendar-subscribe" class="panel-title">{t('app.calendar.subscribe.title')}</h2>
	<div class="body">
		<p>{t('app.calendar.subscribe.text')}</p>
		<p class="links">
			<!-- eslint-disable svelte/no-navigation-without-resolve -- Google Calendar and the calendar app -->
			<a class="button" href={urls.google} target="_blank" rel="noopener noreferrer">
				{t('app.calendar.subscribe.google')}
			</a>
			<a class="button" href={urls.webcal}>{t('app.calendar.subscribe.app')}</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</p>
		<p class="address">
			<label for="calendar-feed">{t('app.calendar.subscribe.address')}</label>
			<input
				id="calendar-feed"
				type="text"
				readonly
				value={urls.feed}
				onfocus={(e) => e.currentTarget.select()}
			/>
			<button type="button" class="button" onclick={copy}>
				{t(copied ? 'app.calendar.subscribe.copied' : 'app.calendar.subscribe.copy')}
			</button>
		</p>
		<p class="muted">{t('app.calendar.subscribe.byHand')}</p>
	</div>
</section>

<style>
	.subscribe {
		margin-top: 24px;
	}

	.body {
		padding: 8px 16px 14px;
	}

	p {
		margin: 0 0 10px;
	}

	p:last-child {
		margin-bottom: 0;
	}

	.links,
	.address {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.links .button {
		text-decoration: none;
	}

	.address input {
		flex: 1 1 22em;
		min-width: 0;
		font-family: inherit;
	}

	.address label {
		flex-basis: 100%;
	}
</style>
