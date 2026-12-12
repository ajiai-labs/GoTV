<script lang="ts">
	// Picks a KataGo net from disk (e.g. the b18 net of KaTrain). It stays in
	// this browser, nothing is uploaded; kept for the next start
	// (kataGoNet.svelte.ts).
	import { chooseKataGoNet } from './kataGoNet.svelte.ts';

	let { label }: { label: string } = $props();

	function onChoose(event: Event) {
		const file = (event.currentTarget as HTMLInputElement).files?.[0];
		if (file) void chooseKataGoNet(file);
	}
</script>

<label class="file-button">
	{label}
	<input type="file" accept=".gz,.bin" onchange={onChoose} />
</label>

<style>
	/* The native file field stays usable (keyboard, screen readers) but
	   invisible inside its button. */
	.file-button {
		position: relative;
		display: inline-flex;
		align-items: center;
		overflow: hidden;
		padding: 4px 12px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.9em;
		cursor: pointer;
		white-space: nowrap;
	}

	.file-button:focus-within {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}

	:global([data-design='oldschool']) .file-button {
		padding: 2px 8px;
	}
</style>
