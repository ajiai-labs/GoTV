<script lang="ts">
	// Tournaments in your own calendar (Nutzer 19.12.2026): subscribe once to
	// a calendar on GitHub (the daily import writes them, tools/calendar_feed.py)
	// - one per chosen country, one for online tournaments and broadcasts, and
	// all of them. New and changed tournaments come by themselves. One line
	// each; the ways to subscribe unfold (28.12.2026).
	import { locale, t } from '#lib/i18n/index.svelte.ts';
	import { subscribeUrls, type Feed } from '#lib/model/calendarExport.ts';
	import { countryName } from '#lib/model/countries.ts';
	import { countries } from './countries.svelte.ts';

	// false: there is no country choice above ("In der Nähe")
	let { countryChoice = true }: { countryChoice?: boolean } = $props();

	const uid = $props.id();
	let feeds = $derived<Array<{ feed: Feed; name: string }>>([
		...countries.chosen.map((code) => ({ feed: code, name: countryName(code, locale()) })),
		...(countries.chosen.length
			? [{ feed: 'online', name: t('app.calendar.subscribe.online') }]
			: []),
		{ feed: 'all', name: t('app.calendar.subscribe.all') }
	]);
	let open = $state<Feed | null>(null);
	let copied = $state<Feed | null>(null);

	async function copy(feed: Feed) {
		try {
			await navigator.clipboard.writeText(subscribeUrls(feed).feed);
			copied = feed;
		} catch {
			// no clipboard here: the address stands below to copy by hand
			copied = null;
		}
	}
</script>

<section class="subscribe panel" aria-labelledby="calendar-subscribe">
	<h2 id="calendar-subscribe" class="panel-title">{t('app.calendar.subscribe.title')}</h2>
	<div class="body">
		<p>{t('app.calendar.subscribe.text')}</p>
		{#if countryChoice && !countries.chosen.length}
			<p class="muted">{t('app.calendar.subscribe.choose')}</p>
		{/if}
		{#each feeds as { feed, name } (feed)}
			{@const urls = subscribeUrls(feed)}
			<div class="feed" role="group" aria-label={name}>
				<div class="line">
					<strong>{name}</strong>
					<button
						type="button"
						class="button"
						aria-expanded={open === feed}
						aria-controls="{uid}-{feed}"
						onclick={() => (open = open === feed ? null : feed)}
					>
						{t('app.calendar.subscribe.open')}
						<span class="arrow" aria-hidden="true">{open === feed ? '▾' : '▸'}</span>
					</button>
				</div>
				<div id="{uid}-{feed}" hidden={open !== feed}>
					{#if open === feed}
						<p class="links">
							<!-- eslint-disable svelte/no-navigation-without-resolve -- Google Calendar and the calendar app -->
							<a class="button" href={urls.google} target="_blank" rel="noopener noreferrer">
								{t('app.calendar.subscribe.google')}
							</a>
							<a class="button" href={urls.webcal}>{t('app.calendar.subscribe.app')}</a>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
							<button type="button" class="button" onclick={() => copy(feed)}>
								{t(
									copied === feed ? 'app.calendar.subscribe.copied' : 'app.calendar.subscribe.copy'
								)}
							</button>
						</p>
						<p class="address muted">
							{urls.feed}
						</p>
						<p class="muted by-hand">{t('app.calendar.subscribe.byHand')}</p>
					{/if}
				</div>
			</div>
		{/each}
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

	.feed {
		padding: 8px 0;
		border-top: 1px solid var(--rule);
	}

	.feed:last-child {
		padding-bottom: 0;
	}

	.line {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 6px 12px;
		max-width: 520px;
	}

	.arrow {
		font-size: 0.8em;
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin: 10px 0 0;
	}

	.by-hand {
		margin: 6px 0 4px;
	}

	.links .button {
		text-decoration: none;
	}

	.address {
		margin: 6px 0 0;
		font-size: 0.85rem;
		overflow-wrap: anywhere;
		user-select: all;
	}
</style>
