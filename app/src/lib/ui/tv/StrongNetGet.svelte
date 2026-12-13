<script lang="ts">
	// Getting the strong net: one button in the desktop apps; in the web version
	// (and if that fails) download the file, then pick it.
	import { isDesktop } from '#lib/config.ts';
	import { locale, t } from '#lib/i18n/index.svelte.ts';
	import { STRONG_NET } from '#lib/model/kataGoNet.ts';
	import NetFileButton from './NetFileButton.svelte';
	import { strongNet } from './strongNet.svelte.ts';

	const megabytes = (bytes: number) => Math.round(bytes / 1e6).toLocaleString(locale());
	const size = megabytes(STRONG_NET.size);
	let desktop = isDesktop();
</script>

<span class="get">
	{#if strongNet.running}
		<progress
			aria-label={t('replay.model.loading')}
			max={STRONG_NET.size}
			value={strongNet.received}
		></progress>
		<span class="muted">
			{t('replay.model.received', { done: megabytes(strongNet.received), total: size })}
		</span>
		<button type="button" class="button" onclick={() => strongNet.cancel()}>
			{t('replay.model.cancel')}
		</button>
	{:else}
		{#if desktop}
			<button type="button" class="button button-katago" onclick={() => void strongNet.start()}>
				{t('replay.model.get', { size })}
			</button>
		{/if}
		{#if strongNet.failed}
			<span class="failed" role="alert">{t('replay.model.failed')}</span>
		{/if}
		{#if !desktop || strongNet.failed}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- another site -->
			<a href={STRONG_NET.url} target="_blank" rel="noopener noreferrer">
				{t('replay.model.download', { size })}
			</a>
			<NetFileButton label={t('replay.model.choose')} />
		{/if}
	{/if}
</span>

<style>
	.get {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 12px;
	}

	progress {
		width: 160px;
		accent-color: var(--katago);
	}

	.failed {
		color: var(--danger, #b3261e);
	}
</style>
