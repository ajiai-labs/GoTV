<script lang="ts">
	// Where a game to replay comes from: an SGF file or pasted SGF text.
	import { t } from '#lib/i18n/index.svelte.ts';

	let {
		ready,
		input = $bindable(''),
		onLoad
	}: {
		// A game is shown: "Andere Partie laden".
		ready: boolean;
		// The pasted text (kept while the loader is closed).
		input?: string;
		// `name`: the file's name (none for pasted text)
		onLoad: (text: string, name?: string) => unknown;
	} = $props();

	const uid = $props.id();

	function onFileChange(event: Event) {
		const field = event.currentTarget as HTMLInputElement;
		const file = field.files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			onLoad(typeof reader.result === 'string' ? reader.result : '', file.name);
		};
		reader.readAsText(file);
		// Reset so selecting the same file again triggers onchange again
		field.value = '';
	}
</script>

<section class="sources panel" aria-labelledby="{uid}-sources">
	<h2 id="{uid}-sources" class="panel-title">
		{ready ? t('replay.view.loadOther') : t('replay.view.load')}
	</h2>
	<div class="sources-body">
		<label class="source">
			<span class="source-label">{t('replay.view.sgfFile')}</span>
			<input
				type="file"
				accept=".sgf,.SGF,text/plain,application/x-go-sgf"
				onchange={onFileChange}
			/>
		</label>
		<div class="source">
			<label class="source-label" for="{uid}-paste">{t('replay.view.pasteSgf')}</label>
			<textarea id="{uid}-paste" bind:value={input} placeholder="(;GM[1]SZ[19]...)" rows="3"
			></textarea>
			<div>
				<button
					type="button"
					class="small-button"
					disabled={!input.trim()}
					onclick={() => onLoad(input)}
				>
					{t('replay.view.loadButton')}
				</button>
			</div>
		</div>
	</div>
</section>

<style>
	.sources-body {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 8px 16px 16px;
	}

	.source {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.source-label {
		font-weight: 650;
	}

	.source input[type='file'] {
		max-width: 100%;
	}

	textarea {
		width: 100%;
		min-height: 4.5em;
		padding: 6px 8px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
		background: var(--surface);
		color: var(--ink);
		font-family: ui-monospace, monospace;
		font-size: 0.9em;
		resize: vertical;
	}

	.small-button {
		display: inline-flex;
		align-items: center;
		padding: 5px 12px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.92em;
		cursor: pointer;
		white-space: nowrap;
	}

	.small-button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	:global([data-design='oldschool']) .small-button {
		padding: 2px 8px;
	}

	:global([data-design='oldschool']) .sources-body {
		padding: 6px;
	}

	:global([data-design='oldschool']) textarea {
		border: 2px inset var(--bevel-face, #ece9e2);
		border-radius: 0;
		background: var(--paper, #ffffff);
	}
</style>
