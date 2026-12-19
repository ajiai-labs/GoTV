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
		<summary>{t('app.calendar.countries.label', { countries: summary })}</summary>
		<div class="list">
			{#each shown as code (code)}
				<label>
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
	.countries {
		margin: 0 0 14px;
	}

	summary {
		cursor: pointer;
		font-weight: 600;
	}

	.list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(11em, 1fr));
		gap: 4px 16px;
		margin: 8px 0;
	}

	label {
		display: flex;
		align-items: center;
		gap: 6px;
		cursor: pointer;
	}

	.hint {
		margin: 4px 0 0;
		font-size: 0.9rem;
	}
</style>
