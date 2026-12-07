<script lang="ts">
	// Who is ahead (06.12.2026): the numbers outside the coloured parts, the
	// lead beside them; the row stays while KataGo is on (a waiting bar until
	// it answers), so the board does not jump (Codex, 06.12.2026).
	import { locale, t } from '#lib/i18n/index.svelte.ts';
	import type { WinBar } from './replayView.ts';

	let { winBar }: { winBar: WinBar | null } = $props();
</script>

<div class="winrow">
	{#if winBar}
		{@const lead = Math.abs(winBar.lead).toLocaleString(locale(), {
			minimumFractionDigits: 1,
			maximumFractionDigits: 1
		})}
		{@const leader = winBar.lead >= 0 ? t('replay.winBar.black') : t('replay.winBar.white')}
		<span class="winrow-label">{t('replay.winBar.black')} {winBar.black} %</span>
		<div
			class="winbar"
			role="img"
			aria-label={t('replay.winBar.label', {
				black: winBar.black,
				white: winBar.white,
				leader,
				points: lead
			})}
		>
			<div class="winbar-black" style:width="{winBar.black}%"></div>
		</div>
		<span class="winrow-label">{winBar.white} % {t('replay.winBar.white')}</span>
		<span class="winrow-lead">{t('replay.winBar.lead', { leader, points: lead })}</span>
	{:else}
		<span class="winrow-label muted">{t('replay.winBar.black')} – %</span>
		<div class="winbar winbar-waiting"></div>
		<span class="winrow-label muted">– % {t('replay.winBar.white')}</span>
		<span class="winrow-lead muted">…</span>
	{/if}
</div>

<style>
	.winrow {
		display: grid;
		grid-template-columns: auto minmax(60px, 1fr) auto auto;
		align-items: center;
		gap: 8px;
		height: 24px;
		margin-bottom: 6px;
		font-size: 0.82em;
		font-weight: 650;
		font-variant-numeric: tabular-nums;
	}

	.winrow-label {
		white-space: nowrap;
	}

	.winrow-lead {
		padding: 1px 8px;
		border-radius: var(--radius-pill);
		background: var(--accent-soft, #dfe9e3);
		color: var(--ink);
		white-space: nowrap;
	}

	.winbar {
		height: 10px;
		overflow: hidden;
		border: 1px solid #1d2421;
		border-radius: var(--radius-pill);
		background: #f6f3ec;
	}

	.winbar-black {
		height: 100%;
		background: #1d2421;
		transition: width 0.4s ease;
	}

	.winbar-waiting {
		border-color: var(--rule);
		background: repeating-linear-gradient(90deg, var(--rule) 0 6px, transparent 6px 12px);
	}

	:global([data-design='oldschool']) .winbar,
	:global([data-design='oldschool']) .winrow-lead {
		border-radius: 0;
	}
</style>
