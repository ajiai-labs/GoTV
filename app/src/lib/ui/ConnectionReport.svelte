<script lang="ts">
	// Verbindungsbericht (Einstellungen): how often KGS ended the session or
	// the connection broke, with the reason (model/connectionLog.ts) - so the
	// user sees himself whether GoTV runs steadily.
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import {
		CONNECTION_LOG_KEY,
		loadConnectionLog,
		summarize,
		type ConnectionEventKind
	} from '#lib/model/connectionLog.ts';
	import { formatLocaleDateTime } from '#lib/util/date.ts';

	const KIND_NAMES: Record<ConnectionEventKind, MessageKey> = {
		unknownChannel: 'settings.connection.kind.unknownChannel',
		internalError: 'settings.connection.kind.internalError',
		closed: 'settings.connection.kind.closed',
		elsewhere: 'settings.connection.kind.elsewhere',
		otherLogout: 'settings.connection.kind.otherLogout',
		network: 'settings.connection.kind.network'
	};

	let log = $state(loadConnectionLog());
	let summary = $derived(summarize(log, Date.now()));
	let kinds = $derived(
		(Object.keys(summary.byKind) as Array<ConnectionEventKind>).sort(
			(a, b) => (summary.byKind[b] ?? 0) - (summary.byKind[a] ?? 0)
		)
	);

	function clear() {
		try {
			localStorage.removeItem(CONNECTION_LOG_KEY);
		} catch {
			// storage disabled
		}
		log = [];
	}

	function seconds(ms: number | undefined): string {
		return ms ? t('settings.connection.seconds', { seconds: Math.round(ms / 1000) }) : '';
	}
</script>

<section class="ConnectionReport" aria-labelledby="connection-title">
	<h2 id="connection-title">{t('settings.connection.title')}</h2>
	<p class="ConnectionReport-counts">
		<strong>{t('settings.connection.today', { count: summary.today })}</strong>
		· {t('settings.connection.week', { count: summary.week })}
	</p>
	{#if kinds.length}
		<ul class="ConnectionReport-kinds">
			{#each kinds as kind (kind)}
				<li><span class="count">{summary.byKind[kind]}×</span> {t(KIND_NAMES[kind])}</li>
			{/each}
		</ul>
		<h3>{t('settings.connection.recent')}</h3>
		<ul class="ConnectionReport-recent">
			{#each summary.recent as item (item.at + item.kind)}
				<li>
					<span class="muted">{formatLocaleDateTime(new Date(item.at).toISOString())}</span>
					{t(KIND_NAMES[item.kind])}{seconds(item.ms)}
					{#if item.relogin}
						<span class="ConnectionReport-relogin">{t('settings.connection.relogin')}</span>
					{/if}
				</li>
			{/each}
		</ul>
		<button type="button" class="button" onclick={clear}>{t('settings.connection.clear')}</button>
	{:else}
		<p class="muted">{t('settings.connection.none')}</p>
	{/if}
	<p class="muted ConnectionReport-note">{t('settings.connection.note')}</p>
</section>

<style>
	.ConnectionReport {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.ConnectionReport h2,
	.ConnectionReport h3,
	.ConnectionReport p {
		margin: 0;
	}

	.ConnectionReport h3 {
		margin-top: 6px;
		font-size: 1rem;
	}

	.ConnectionReport ul {
		display: flex;
		flex-direction: column;
		gap: 3px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.ConnectionReport .count {
		display: inline-block;
		min-width: 2.5em;
		font-weight: 650;
		font-variant-numeric: tabular-nums;
	}

	.ConnectionReport-recent li {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 10px;
		font-size: 0.92em;
	}

	.ConnectionReport-relogin {
		color: var(--accent);
	}

	.ConnectionReport .button {
		align-self: flex-start;
	}

	.ConnectionReport-note {
		font-size: 0.86em;
	}
</style>
