<script lang="ts">
	// The clock that runs down to the start of a broadcast (user, 12.12.2026):
	// "noch 4:32". At zero the page is told, so "Läuft gerade" is there at once.
	import { onMount } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';

	let { start, onBegin }: { start: string; onBegin: () => unknown } = $props();

	let now = $state(Date.now());
	let seconds = $derived(Math.max(0, Math.ceil((Date.parse(start) - now) / 1000)));
	let clock = $derived(`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`);

	onMount(() => {
		const timer = setInterval(() => {
			now = Date.now();
			if (now < Date.parse(start)) return;
			clearInterval(timer);
			onBegin();
		}, 1000);
		return () => clearInterval(timer);
	});
</script>

<!-- role="timer": not read out every second -->
<span class="countdown" role="timer">{t('app.live.countdown', { clock })}</span>

<style>
	.countdown {
		padding: 2px 10px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--ink);
		font-size: 0.85em;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	:global([data-design='oldschool']) .countdown {
		border-radius: 0;
	}
</style>
