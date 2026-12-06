<script lang="ts">
	// "Automatische Gegnerwahl" (KGS automatch) on the Spielen page: a switch
	// that starts or stops the search, and the "Autowahleinstellungen" dialog
	// with the groups of CGoban (Gegnerwahl, Spielart, Spielgeschwindigkeit).
	// When KGS finds an opponent, the game opens on its own (AppActions).
	import { config } from '#lib/config.ts';
	import { app } from '#lib/app.svelte.ts';
	import {
		DEFAULT_AUTOMATCH_PREFS,
		MAX_HANDICAP_MAX,
		MAX_HANDICAP_MIN
	} from '#lib/model/automatch.ts';
	import type { AutomatchPrefs } from '#lib/model/types.ts';
	import Modal from '#lib/ui/Modal.svelte';
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';

	type Flag = keyof Omit<AutomatchPrefs, 'maxHandicap' | 'estimatedRank'>;

	// Titles and labels are text keys (src/lib/i18n), shown with t().
	const GROUPS: Array<{ title: MessageKey; flags: Array<[Flag, MessageKey]> }> = [
		{
			title: 'play.automatch.opponents',
			flags: [
				['humanOk', 'play.automatch.human'],
				['robotOk', 'play.automatch.robot'],
				['unrankedOk', 'play.automatch.unranked']
			]
		},
		{
			title: 'play.automatch.gameType',
			flags: [
				['rankedOk', 'play.automatch.ranked'],
				['freeOk', 'play.automatch.free']
			]
		},
		{
			title: 'play.automatch.speed',
			flags: [
				['mediumOk', 'play.automatch.medium'],
				['fastOk', 'play.automatch.fast'],
				['blitzOk', 'play.automatch.blitz']
			]
		}
	];

	let searching = $derived(app.state.automatchEnabled);
	// The bundled final of the European Championship 2026 (works offline).
	const TRAINING_SGF = config.basePath + '/tv/em-finale-2026.sgf';
	let prefs = $derived(app.state.automatchPrefs ?? DEFAULT_AUTOMATCH_PREFS);
	let editing = $state(false);
	let draft = $state<AutomatchPrefs>({ ...DEFAULT_AUTOMATCH_PREFS });

	// Without one of each group KGS cannot find any game.
	let missing = $derived(
		GROUPS.filter((group) => !group.flags.some(([flag]) => draft[flag])).map((g) => g.title)
	);

	function openSettings() {
		draft = { ...prefs };
		editing = true;
	}

	function changeHandicap(delta: number) {
		draft.maxHandicap = Math.max(
			MAX_HANDICAP_MIN,
			Math.min(MAX_HANDICAP_MAX, (draft.maxHandicap ?? 0) + delta)
		);
	}

	function save(event: SubmitEvent) {
		event.preventDefault();
		if (missing.length) return;
		app.actions.onSetAutomatchPrefs({ ...draft });
		editing = false;
	}

	function toggle() {
		if (searching) app.actions.onCancelAutomatch();
		else app.actions.onStartAutomatch();
	}
</script>

<section class="automatch panel" class:searching aria-labelledby="automatch-title">
	<h2 id="automatch-title" class="panel-title">{t('play.automatch.title')}</h2>
	<div class="body">
		<label class="switch">
			<input type="checkbox" checked={searching} onchange={toggle} />
			<span>
				{searching ? t('play.automatch.searching') : t('play.automatch.start')}
			</span>
		</label>
		<p class="summary muted">
			{GROUPS.map((group) =>
				group.flags
					.filter(([flag]) => prefs[flag])
					.map(([, label]) => t(label))
					.join(', ')
			)
				.filter(Boolean)
				.join(' · ')} · {t('play.automatch.summaryMax', { max: prefs.maxHandicap })}
		</p>
		<!-- Move training with a bundled game (user 05.12.2026: while waiting for
		     an opponent; 06.12.2026: always there, the search settings stay as
		     they are). It ends by itself when your game begins. -->
		<p class="wait-training">
			{#if searching}
				<span class="muted">{t('play.automatch.trainHint')}</span>
			{/if}
			<button
				type="button"
				class="button"
				onclick={() => app.openReplay(TRAINING_SGF, undefined, { training: 'zuege' })}
			>
				{t('play.automatch.train')}
			</button>
		</p>
		<button type="button" class="button" onclick={openSettings}>
			{t('play.automatch.settings')}
		</button>
	</div>
</section>

{#if editing}
	<Modal title={t('play.automatch.settings')} onclose={() => (editing = false)}>
		<form class="settings" onsubmit={save}>
			{#each GROUPS as group (group.title)}
				<fieldset>
					<legend>{t(group.title)}</legend>
					{#each group.flags as [flag, label] (flag)}
						<label>
							<input type="checkbox" bind:checked={draft[flag]} />
							{t(label)}
						</label>
					{/each}
					{#if group.title === 'play.automatch.opponents'}
						<div class="handicap">
							<button
								type="button"
								class="button"
								aria-label={t('play.automatch.decrease')}
								disabled={draft.maxHandicap <= MAX_HANDICAP_MIN}
								onclick={() => changeHandicap(-1)}
							>
								−
							</button>
							<output aria-live="polite">{draft.maxHandicap}</output>
							<button
								type="button"
								class="button"
								aria-label={t('play.automatch.increase')}
								disabled={draft.maxHandicap >= MAX_HANDICAP_MAX}
								onclick={() => changeHandicap(1)}
							>
								+
							</button>
							<span>{t('play.automatch.maxDifference')}</span>
						</div>
					{/if}
				</fieldset>
			{/each}
			{#if missing.length}
				<p class="error" role="alert">
					{t('play.automatch.missing', {
						groups: missing.map((title) => t(title)).join(t('play.automatch.and'))
					})}
				</p>
			{/if}
			<div class="actions">
				<button type="submit" class="button button-primary" disabled={missing.length > 0}>
					{t('play.automatch.ok')}
				</button>
				<button type="button" class="button" onclick={() => (editing = false)}>
					{t('play.automatch.cancel')}
				</button>
			</div>
		</form>
	</Modal>
{/if}

<style>
	.wait-training {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin: 0;
	}

	.automatch.searching {
		border-color: var(--accent);
	}

	.body {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 16px;
		padding: 8px 16px 14px;
	}

	.switch {
		display: flex;
		align-items: center;
		gap: 10px;
		font-weight: 600;
		min-height: 44px;
		cursor: pointer;
	}

	.switch input {
		width: 20px;
		height: 20px;
		accent-color: var(--accent);
	}

	.searching .switch span {
		color: var(--accent);
	}

	.summary {
		flex: 1 1 260px;
		margin: 0;
		font-size: 0.9em;
	}

	.settings {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding-top: 8px;
	}

	fieldset {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin: 0;
		padding: 8px 12px 12px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
	}

	legend {
		padding: 0 4px;
		color: var(--ink-soft);
		font-size: 0.9em;
	}

	fieldset label {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 32px;
	}

	fieldset input {
		width: 18px;
		height: 18px;
		accent-color: var(--accent);
	}

	.handicap {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.handicap .button {
		min-width: 36px;
		justify-content: center;
		padding: 4px 10px;
	}

	.handicap output {
		min-width: 2ch;
		text-align: center;
		font-variant-numeric: tabular-nums;
		font-weight: 700;
	}

	.error {
		margin: 0;
		color: var(--danger-ink, #7a1d14);
	}

	.actions {
		display: flex;
		gap: 8px;
	}

	:global([data-design='oldschool']) fieldset {
		border: 2px groove var(--bevel-face, #ece9e2);
		border-radius: 0;
	}
</style>
