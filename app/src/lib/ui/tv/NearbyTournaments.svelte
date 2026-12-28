<script lang="ts">
	// "In der Nähe" (Nutzer 28.12.2026): enter your town, and the tournaments
	// on site come by distance, for 3 or 6 months or the whole year. The way
	// there is a link to Google Maps on the card, no map built in.
	import { onMount, tick } from 'svelte';
	import type { Snippet } from 'svelte';
	import { locale, t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { countryName } from '#lib/model/countries.ts';
	import {
		findTowns,
		NEARBY_PERIODS,
		nearbyTournaments,
		type NearbyMonths,
		type NearbyPlace,
		type Town
	} from '#lib/model/towns.ts';
	import type { TvEvent } from '#lib/model/tv.ts';
	import Spinner from '#lib/ui/Spinner.svelte';
	import CalendarEventCard from './CalendarEventCard.svelte';
	import { nearby } from './nearby.svelte.ts';

	let {
		events,
		now,
		onOpenReplay,
		renderEvent,
		favoriteEventIds = [],
		onToggleFavorite
	}: {
		events: ReadonlyArray<TvEvent>;
		now: number;
		onOpenReplay?: (sgfUrl: string) => unknown;
		renderEvent?: Snippet<[TvEvent, { openGames: boolean }]>;
		favoriteEventIds?: ReadonlyArray<string>;
		onToggleFavorite?: (eventId: string) => unknown;
	} = $props();

	const PERIOD_LABELS: Record<NearbyMonths, MessageKey> = {
		3: 'app.calendar.nearby.m3',
		6: 'app.calendar.nearby.m6',
		12: 'app.calendar.nearby.m12'
	};
	const MIN_QUERY = 2;

	let query = $state('');
	// the old town stays until another one is chosen
	let editing = $state(false);
	let input: HTMLInputElement | undefined = $state();
	let changeButton: HTMLButtonElement | undefined = $state();

	onMount(() => void nearby.loadTowns());

	let suggestions = $derived(nearby.towns ? findTowns(nearby.towns, query) : []);
	let found = $derived(
		nearby.towns && nearby.town
			? nearbyTournaments(nearby.towns, events, nearby.town, nearby.months, new Date(now))
			: null
	);
	let count = $derived(
		found ? found.places.reduce((sum, place) => sum + place.events.length, found.unknown.length) : 0
	);

	const whereOf = (town: Town) =>
		[town.region, countryName(town.country, locale())].filter((part) => !!part).join(', ');

	function headingOf(place: NearbyPlace): string {
		const km = Math.round(place.km);
		return km < 1
			? t('app.calendar.nearby.here', { city: place.city })
			: t('app.calendar.nearby.km', { city: place.city, km: km.toLocaleString(locale()) });
	}

	async function choose(town: Town) {
		nearby.setTown(town);
		editing = false;
		query = '';
		await tick();
		changeButton?.focus();
	}

	async function change() {
		editing = true;
		await tick();
		input?.focus();
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (suggestions.length) void choose(suggestions[0]);
	}
</script>

{#snippet item(heading: string, event: TvEvent)}
	<section>
		<h2>{heading}</h2>
		{#if renderEvent}
			{@render renderEvent(event, { openGames: false })}
		{:else}
			<CalendarEventCard
				{event}
				{onOpenReplay}
				{now}
				favorite={favoriteEventIds.includes(event.id)}
				{onToggleFavorite}
			/>
		{/if}
	</section>
{/snippet}

<div class="nearby">
	<div class="choice panel">
		{#if nearby.town && !editing}
			<p class="town">
				<span class="muted">{t('app.calendar.nearby.town')}:</span>
				<strong>{nearby.town.name}</strong>
				<button type="button" class="button" bind:this={changeButton} onclick={change}>
					{t('app.calendar.nearby.change')}
				</button>
			</p>
			<div class="periods" role="group" aria-label={t('app.calendar.nearby.period')}>
				{#each NEARBY_PERIODS as months (months)}
					<button
						type="button"
						class="button"
						class:active={nearby.months === months}
						aria-pressed={nearby.months === months}
						onclick={() => nearby.setMonths(months)}
					>
						{t(PERIOD_LABELS[months])}
					</button>
				{/each}
			</div>
		{:else}
			<form onsubmit={submit}>
				<label>
					{t('app.calendar.nearby.town')}
					<input
						type="text"
						autocomplete="off"
						spellcheck="false"
						maxlength="80"
						placeholder={t('app.calendar.nearby.placeholder')}
						bind:this={input}
						bind:value={query}
					/>
				</label>
			</form>
			{#if suggestions.length}
				<ul class="suggestions">
					{#each suggestions as town (`${town.name} ${town.lat} ${town.lon}`)}
						<li>
							<button type="button" class="button" onclick={() => choose(town)}>
								{town.name} <span class="muted">{whereOf(town)}</span>
							</button>
						</li>
					{/each}
				</ul>
			{:else if nearby.towns && query.trim().length >= MIN_QUERY}
				<p class="muted" role="status">{t('app.calendar.nearby.noTown')}</p>
			{/if}
			<p class="muted hint">{t('app.calendar.nearby.privacy')}</p>
		{/if}
	</div>

	{#if nearby.failed}
		<div class="panel error" role="alert">
			<p>{t('app.calendar.nearby.error')}</p>
			<button type="button" class="button" onclick={() => nearby.loadTowns()}>
				{t('app.calendar.retry')}
			</button>
		</div>
	{:else if !nearby.towns}
		<Spinner label={t('app.calendar.nearby.loading')} />
	{:else if found}
		<p class="muted" role="status">
			{count
				? t('app.calendar.nearby.count', { count, months: nearby.months })
				: t('app.calendar.nearby.none')}
		</p>
		<div class="cards">
			{#each found.places as place (place.events[0].id)}
				{#each place.events as event (event.id)}
					{@render item(headingOf(place), event)}
				{/each}
			{/each}
			{#each found.unknown as event (event.id)}
				{@render item(t('app.calendar.nearby.unknown'), event)}
			{/each}
		</div>
	{/if}
</div>

<style>
	.choice,
	.error {
		margin: 0 0 14px;
		padding: 12px 14px;
	}

	.choice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 24px;
	}

	.town,
	.hint {
		margin: 0;
	}

	.town {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	label {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		font-weight: 600;
	}

	input {
		width: min(100%, 260px);
		min-height: 36px;
		padding: 5px 10px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		font-weight: 400;
	}

	.periods,
	.suggestions {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.suggestions {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.suggestions li {
		max-width: 100%;
	}

	.suggestions .button {
		max-width: 100%;
		height: auto;
		text-align: left;
		white-space: normal;
	}

	.active {
		background: var(--accent);
		color: var(--accent-ink);
	}

	:global([data-design='oldschool']) .active {
		border-style: inset;
		background: var(--accent-soft);
		color: var(--ink);
		font-weight: 700;
	}

	section {
		min-width: 0;
	}

	/* a running broadcast with its board takes the whole row */
	section:has(> :global(.live-broadcast)) {
		grid-column: 1 / -1;
	}

	h2 {
		margin: 0 0 6px;
		font-size: var(--title-size);
		font-weight: var(--title-weight);
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr));
		gap: 18px 12px;
		align-items: start;
	}
</style>
