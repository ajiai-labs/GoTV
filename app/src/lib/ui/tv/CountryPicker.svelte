<script lang="ts">
	// Pick your country (or several) for the calendar (Nutzer 19.12.2026):
	// its tournaments - on site and online - and everything without a country
	// (broadcasts, online for all). Nothing ticked: all countries.
	import { locale, t } from '#lib/i18n/index.svelte.ts';
	import { countryName } from '#lib/model/countries.ts';
	import { countries } from './countries.svelte.ts';

	let { codes }: { codes: ReadonlyArray<string> } = $props();

	// a chosen country without tournaments now stays in the list to untick
	let shown = $derived.by(() => {
		const all = [...new Set([...codes, ...countries.chosen])];
		return all.sort((a, b) =>
			countryName(a, locale()).localeCompare(countryName(b, locale()), locale())
		);
	});
	let summary = $derived(
		countries.chosen.length
			? countries.chosen.map((code) => countryName(code, locale())).join(', ')
			: t('app.calendar.countries.all')
	);
</script>

<div class="countries">
	<details>
		<summary class="pick">
			<span class="globe" aria-hidden="true"></span>
			{t('app.calendar.countries.label', { countries: summary })}
		</summary>
		<div class="list">
			{#each shown as code (code)}
				<label class="chip">
					<input
						type="checkbox"
						checked={countries.chosen.includes(code)}
						onchange={() => countries.toggle(code)}
					/>
					{countryName(code, locale())}
				</label>
			{/each}
		</div>
		{#if countries.chosen.length}
			<button type="button" class="button" onclick={() => countries.set([])}>
				{t('app.calendar.countries.reset')}
			</button>
		{/if}
	</details>
	{#if !countries.chosen.length}
		<p class="muted hint">{t('app.calendar.countries.hint')}</p>
	{/if}
</div>

<style>
	/* The KataGo sign varied (user, 19.12.2026): amber like "Mit KataGo
	   analysieren", but the white stone is a globe - so the country choice is
	   found at a glance and still looks like GoTV. */
	.countries {
		--globe-stones: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 14'%3E%3Cdefs%3E%3CradialGradient id='b' cx='.35' cy='.3' r='.8'%3E%3Cstop offset='0' stop-color='%23666'/%3E%3Cstop offset='1' stop-color='%23000'/%3E%3C/radialGradient%3E%3CradialGradient id='w' cx='.35' cy='.3' r='.85'%3E%3Cstop offset='0' stop-color='%23fff'/%3E%3Cstop offset='1' stop-color='%23d9d2c3'/%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='6.8' cy='7' r='6.2' fill='url(%23b)'/%3E%3Ccircle cx='13' cy='7' r='6.2' fill='url(%23w)' stroke='%23574a2c' stroke-width='.7'/%3E%3Cg fill='none' stroke='%23574a2c' stroke-width='.55'%3E%3Cellipse cx='13' cy='7' rx='2.7' ry='6.1'/%3E%3Cpath d='M6.9 7h12.2M7.9 3.9h10.2M7.9 10.1h10.2'/%3E%3C/g%3E%3C/svg%3E");
		margin: 0 0 14px;
	}

	.pick {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 4px 12px 4px 8px;
		border: 1px solid var(--katago-edge);
		border-radius: 999px;
		background: var(--katago);
		color: var(--katago-ink);
		font-weight: 600;
		cursor: pointer;
		list-style: none;
	}

	.pick::-webkit-details-marker {
		display: none;
	}

	.pick:hover {
		background: var(--katago-hover);
	}

	.pick:focus-visible {
		outline: 2px solid var(--katago-edge);
		outline-offset: 2px;
	}

	.pick::after {
		content: '▸';
		font-size: 0.8em;
		transition: transform 0.15s;
	}

	details[open] > .pick::after {
		transform: rotate(90deg);
	}

	.globe {
		flex: none;
		width: 26px;
		height: 18px;
		background: var(--globe-stones) center / contain no-repeat;
	}

	:root[data-design='oldschool'] .pick {
		border: 2px outset var(--katago-light);
		border-radius: 0;
		padding: 2px 10px 2px 6px;
	}

	:root[data-design='oldschool'] .pick:active {
		border-style: inset;
	}

	.list {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 10px 0 8px;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 3px 10px 3px 6px;
		border: var(--button-border);
		border-radius: 999px;
		cursor: pointer;
	}

	.chip:has(input:checked) {
		border-color: var(--katago-edge);
		background: var(--katago-light);
		color: var(--katago-ink);
		font-weight: 600;
	}

	.chip input {
		margin: 0;
		accent-color: var(--katago-edge);
	}

	:root[data-design='oldschool'] .chip {
		border-radius: 0;
	}

	.hint {
		margin: 6px 0 0;
		font-size: 0.9rem;
	}
</style>
