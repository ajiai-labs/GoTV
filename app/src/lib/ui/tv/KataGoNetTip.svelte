<script lang="ts">
	// KataGo runs on the graphics card, but with the small net (12.12.2026):
	// there the strong b18 net is fast enough - 100 visits in about 4 s on an
	// RX 7600, 35 s and more on the processor, so it is only offered here.
	// The file comes from the KataGo project itself; a page cannot fetch it
	// from there (no CORS), so: download once, then pick it.
	import { t } from '#lib/i18n/index.svelte.ts';
	import { loadFold, saveFold } from '#lib/ui/media.svelte.ts';
	import { kataGoNet } from './kataGoNet.svelte.ts';
	import NetFileButton from './NetFileButton.svelte';

	let { backend }: { backend: string | null | undefined } = $props();

	const CLOSED_KEY = 'gotv.netTipClosed';
	const NET_URL =
		'https://media.katagotraining.org/uploaded/networks/models/kata1/kata1-b18c384nbt-s9996604416-d4316597426.bin.gz';
	let closed = $state(loadFold(CLOSED_KEY));

	function close() {
		closed = true;
		saveFold(CLOSED_KEY, true);
	}
</script>

{#if backend === 'webgpu' && !kataGoNet.name && !closed}
	<aside class="tip" aria-label={t('replay.katago.netTipTitle')}>
		<p>
			<strong>{t('replay.katago.netTipTitle')}</strong>
			{t('replay.katago.netTip')}
		</p>
		<p class="steps">
			<a href={NET_URL} target="_blank" rel="noopener noreferrer">
				{t('replay.katago.netTipDownload')}
			</a>
			<NetFileButton label={t('replay.katago.netTipChoose')} />
			<button type="button" class="later" onclick={close}>{t('replay.katago.netTipClose')}</button>
		</p>
	</aside>
{/if}

<style>
	.tip {
		margin: 8px 0;
		padding: 8px 12px;
		border: 1px solid var(--katago-edge);
		border-radius: var(--radius-s);
		background: color-mix(in srgb, var(--katago) 14%, var(--surface));
		font-size: 0.92em;
	}

	p {
		margin: 0;
	}

	.steps {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 12px;
		margin-top: 6px;
	}

	.later {
		padding: 4px;
		border: none;
		background: none;
		color: var(--ink-soft);
		text-decoration: underline;
		cursor: pointer;
	}
</style>
