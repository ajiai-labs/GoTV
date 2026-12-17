<script lang="ts">
	// Settings: the interface language and the design.
	import { DESIGNS, design, isClassic } from '#lib/ui/design.svelte.ts';
	import { FONTS, designFont, font } from '#lib/ui/font.svelte.ts';
	import { TONES, tone } from '#lib/ui/tone.svelte.ts';
	import { loadGameWindows, saveGameWindows } from '#lib/gameWindows.ts';
	import { loadStreamOnLeave, saveStreamOnLeave } from '#lib/ui/tv/liveStream.svelte.ts';
	import {
		DEFAULT_SOUND_PREFS,
		loadSoundPrefs,
		saveSoundPrefs,
		playCountdown,
		playGameStart,
		playMessage,
		playStoneClick,
		loadSoundVariant,
		saveSoundVariant,
		SOUND_VARIANTS
	} from '#lib/sound/gameSounds.ts';
	import type { GameSoundKind, GameSoundPrefs } from '#lib/sound/gameSounds.ts';
	import { navOrder } from '#lib/ui/navOrder.svelte.ts';
	import { learnMenu } from '#lib/ui/learnMenu.svelte.ts';
	import {
		LANGUAGES,
		isMachineTranslated,
		language,
		t,
		type LanguageChoice,
		type MessageKey
	} from '#lib/i18n/index.svelte.ts';
	import BackupPanel from '#lib/ui/tv/BackupPanel.svelte';
	import DesktopDownloads from '#lib/ui/DesktopDownloads.svelte';
	import AboutGoTv from '#lib/ui/update/AboutGoTv.svelte';
	import ConnectionReport from '#lib/ui/ConnectionReport.svelte';
	import MyTeamSettings from '#lib/ui/user/MyTeamSettings.svelte';
	import { config } from '#lib/config.ts';

	// Fixed colours per option, so each card shows its own design whatever
	// is chosen right now.
	const SWATCH = {
		modern: { bg: '#eef1ec', ink: '#1d2421', board: '#ddb77a', accent: '#1f7a5c' },
		'modern-dark': { bg: '#121816', ink: '#e4ebe7', board: '#cfa86c', accent: '#3fb68b' },
		oldschool: { bg: '#d4d0c8', ink: '#000000', board: '#d9a54a', accent: '#1c3f7a' },
		'oldschool-dark': { bg: '#3a3833', ink: '#e8e4dc', board: '#c8962b', accent: '#3d6bb3' }
	} as const;

	// What the menu shows, in both orders.
	const KGS_ITEMS = ['app.nav.watch', 'app.nav.play', 'app.nav.chat', 'app.nav.search'] as const;
	let tvItems = $derived([
		'app.nav.live',
		'app.nav.calendar',
		'app.nav.channels',
		'app.nav.replay',
		'app.nav.training',
		...(learnMenu.shown ? (['app.nav.learn'] as const) : [])
	] as const);
	let orders = $derived([
		{ id: 'gotv', groups: [tvItems, KGS_ITEMS] },
		{ id: 'kgs', groups: [KGS_ITEMS, tvItems] }
	] as const);

	// KGS games in their own windows (gameWindows.ts).
	let gameWindows = $state(typeof localStorage === 'undefined' ? true : loadGameWindows());
	// A livestream when leaving its page (liveStream.svelte.ts).
	let streamOnLeave = $state(loadStreamOnLeave());

	// Sounds of an own game (gameSounds.ts), each with a short sample.
	const SOUND_KINDS: Array<GameSoundKind> = ['stones', 'gameStart', 'countdown', 'messages'];
	let soundPrefs: GameSoundPrefs = $state(
		typeof localStorage === 'undefined' ? { ...DEFAULT_SOUND_PREFS } : loadSoundPrefs()
	);
	function setSound(kind: GameSoundKind, on: boolean) {
		soundPrefs = { ...soundPrefs, [kind]: on };
		saveSoundPrefs(soundPrefs);
	}
	// Four variants of each sound (28.11.2026); choosing one plays it.
	const VARIANT_NAMES: Record<string, MessageKey> = {
		kaya: 'settings.sounds.variant.kaya',
		thick: 'settings.sounds.variant.thick',
		table: 'settings.sounds.variant.table',
		room: 'settings.sounds.variant.room',
		gongChord: 'settings.sounds.variant.gongChord',
		deepGong: 'settings.sounds.variant.deepGong',
		bowl: 'settings.sounds.variant.bowl',
		bassPulse: 'settings.sounds.variant.bassPulse',
		ebowl: 'settings.sounds.variant.ebowl',
		pulse: 'settings.sounds.variant.pulse',
		katrain: 'settings.sounds.variant.katrain',
		dingDong: 'settings.sounds.variant.dingDong',
		smallBowl: 'settings.sounds.variant.smallBowl',
		twoBowls: 'settings.sounds.variant.twoBowls',
		drop: 'settings.sounds.variant.drop'
	};
	let variants: Record<GameSoundKind, string> = $state(
		Object.fromEntries(
			SOUND_KINDS.map((kind) => [
				kind,
				typeof localStorage === 'undefined' ? SOUND_VARIANTS[kind][0] : loadSoundVariant(kind)
			])
		) as Record<GameSoundKind, string>
	);
	function setVariant(kind: GameSoundKind, variant: string) {
		variants = { ...variants, [kind]: variant };
		saveSoundVariant(kind, variant as never);
		sample(kind);
	}
	function sample(kind: GameSoundKind) {
		if (kind === 'stones') playStoneClick();
		else if (kind === 'gameStart') playGameStart();
		else if (kind === 'messages') playMessage();
		else [3, 2, 1].forEach((n, i) => setTimeout(() => playCountdown(n), i * 1000));
	}
</script>

<svelte:head>
	<title>{t('settings.pageTitle')}</title>
</svelte:head>

<h1>{t('settings.title')}</h1>

<fieldset class="language">
	<legend>{t('settings.language')}</legend>
	<p class="muted">{t('settings.languageHint')}</p>
	<!-- As in CGoban: one list, "Systemstandard" first (user, 01.12.2026). -->
	<select
		class="language-select"
		aria-label={t('settings.language')}
		value={language.choice}
		onchange={(event) => language.set(event.currentTarget.value as LanguageChoice)}
	>
		<option value="system">
			{t('settings.languageSystem', {
				name: LANGUAGES.find((option) => option.id === language.system)?.name ?? ''
			})}
		</option>
		{#each LANGUAGES as option (option.id)}
			<option value={option.id} lang={option.id}>{option.name}</option>
		{/each}
	</select>
	{#if isMachineTranslated(language.current)}
		<p class="muted machine">{t('settings.machineTranslated')}</p>
	{/if}
</fieldset>

<fieldset class="nav-order">
	<legend>{t('settings.navOrder')}</legend>
	<p class="muted">{t('settings.navOrderHint')}</p>
	<div class="choices">
		{#each orders as option (option.id)}
			<label class="choice" class:chosen={navOrder.current === option.id}>
				<input
					type="radio"
					name="nav-order"
					value={option.id}
					checked={navOrder.current === option.id}
					onchange={() => navOrder.set(option.id)}
				/>
				<span class="name">{t(`settings.navOrder.${option.id}.name`)}</span>
				<span class="order" aria-hidden="true">
					{#each option.groups as group, index (index)}
						{#if index}<span class="sep">|</span>{/if}
						{group.map((key) => t(key)).join(' · ')}
					{/each}
				</span>
				<span class="muted">{t(`settings.navOrder.${option.id}.description`)}</span>
			</label>
		{/each}
	</div>
	<label class="sound-switch learn-menu">
		<input
			type="checkbox"
			checked={learnMenu.shown}
			onchange={(event) => learnMenu.set(event.currentTarget.checked)}
		/>
		<span>
			<span class="name">{t('settings.learnMenu.name')}</span>
			<span class="muted">{t('settings.learnMenu.description')}</span>
		</span>
	</label>
</fieldset>

{#if !config.guestOnly}
	<fieldset class="sounds">
		<legend>{t('settings.sounds')}</legend>
		<p class="muted">{t('settings.soundsHint')}</p>
		{#each SOUND_KINDS as kind (kind)}
			<div class="sound">
				<label class="sound-switch">
					<input
						type="checkbox"
						checked={soundPrefs[kind]}
						onchange={(event) => setSound(kind, event.currentTarget.checked)}
					/>
					<span>
						<span class="name">{t(`settings.sounds.${kind}.name`)}</span>
						<span class="muted">{t(`settings.sounds.${kind}.description`)}</span>
					</span>
				</label>
				<span class="sound-actions">
					<select
						aria-label={t('settings.sounds.variant', { sound: t(`settings.sounds.${kind}.name`) })}
						disabled={!soundPrefs[kind]}
						value={variants[kind]}
						onchange={(event) => setVariant(kind, event.currentTarget.value)}
					>
						{#each SOUND_VARIANTS[kind] as variant (variant)}
							<option value={variant}>{t(VARIANT_NAMES[variant])}</option>
						{/each}
					</select>
					<button
						type="button"
						class="button"
						disabled={!soundPrefs[kind]}
						onclick={() => sample(kind)}
					>
						{t('settings.sounds.sample')}
					</button>
				</span>
			</div>
		{/each}
	</fieldset>

	<fieldset class="my-team">
		<legend>{t('app.myTeam.title')}</legend>
		<MyTeamSettings />
	</fieldset>

	<fieldset class="windows">
		<legend>{t('settings.gameWindows')}</legend>
		<label class="sound-switch">
			<input
				type="checkbox"
				checked={gameWindows}
				onchange={(event) => {
					gameWindows = event.currentTarget.checked;
					saveGameWindows(gameWindows);
				}}
			/>
			<span>
				<span class="name">{t('settings.gameWindows.name')}</span>
				<span class="muted">{t('settings.gameWindows.description')}</span>
			</span>
		</label>
	</fieldset>
{/if}

<fieldset class="windows">
	<legend>{t('settings.streamOnLeave')}</legend>
	<p class="muted">{t('settings.streamOnLeave.hint')}</p>
	{#each ['window', 'mini'] as const as choice (choice)}
		<label class="sound-switch">
			<input
				type="radio"
				name="stream-on-leave"
				checked={streamOnLeave === choice}
				onchange={() => {
					streamOnLeave = choice;
					saveStreamOnLeave(choice);
				}}
			/>
			<span>
				<span class="name">{t(`settings.streamOnLeave.${choice}`)}</span>
				<span class="muted">{t(`settings.streamOnLeave.${choice}.description`)}</span>
			</span>
		</label>
	{/each}
</fieldset>

<fieldset>
	<legend>{t('settings.design')}</legend>
	<p class="muted">{t('settings.designHint')}</p>
	<div class="choices">
		{#each DESIGNS as option (option.id)}
			{@const c = SWATCH[option.id]}
			<label class="choice" class:chosen={design.current === option.id}>
				<input
					type="radio"
					name="design"
					value={option.id}
					checked={design.current === option.id}
					onchange={() => design.set(option.id)}
				/>
				<span
					class="preview"
					style:background={option.id === 'modern'
						? (TONES.find((item) => item.id === tone.current)?.swatch ?? c.bg)
						: c.bg}
					aria-hidden="true"
				>
					<span class="mini-board" style:background={c.board}>
						<span class="mini-stone black" style:left="30%" style:top="34%"></span>
						<span class="mini-stone white" style:left="58%" style:top="58%"></span>
					</span>
					<span class="mini-bar" style:background={c.ink}></span>
					<span class="mini-button" style:background={c.accent}></span>
				</span>
				<span class="name">{t(option.name)}</span>
				<span class="muted">{t(option.description)}</span>
			</label>
		{/each}
	</div>
	<div class="tones" role="radiogroup" aria-label={t('settings.tone')}>
		<span class="tones-label">{t('settings.tone')}</span>
		{#each TONES as option (option.id)}
			<label class="tone" class:chosen={tone.current === option.id}>
				<input
					type="radio"
					name="tone"
					value={option.id}
					checked={tone.current === option.id}
					onchange={() => tone.set(option.id)}
				/>
				<span class="tone-swatch" style:background={option.swatch} aria-hidden="true"></span>
				{t(option.name)}
			</label>
		{/each}
	</div>
	<div class="tones" role="radiogroup" aria-label={t('settings.font')}>
		<span class="tones-label">{t('settings.font')}</span>
		{#each FONTS as option (option.id)}
			{@const shown = font.chosen ?? designFont(isClassic(design.current))}
			<label class="tone font-choice" class:chosen={shown === option.id}>
				<input
					type="radio"
					name="font"
					value={option.id}
					checked={shown === option.id}
					onchange={() => font.set(option.id)}
				/>
				<!-- Each name in its own font, so the choice shows what it does. -->
				<span style:font-family={option.family}>{t(option.name)}</span>
			</label>
		{/each}
	</div>
</fieldset>

{#if config.guestOnly}
	<div class="desktop">
		<DesktopDownloads />
	</div>
{/if}

{#if !config.guestOnly}
	<div class="about">
		<ConnectionReport />
	</div>
{/if}

<section class="data" aria-label={t('settings.myData')}>
	<BackupPanel />
</section>

<div class="about">
	<AboutGoTv />
</div>

<style>
	.sound {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 8px 0;
		border-top: 1px solid var(--rule);
	}

	.sound-actions {
		display: flex;
		flex: none;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 6px;
	}

	.sound-actions select {
		min-height: 36px;
		padding: 4px 10px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font: inherit;
	}

	.sound-switch {
		display: flex;
		align-items: flex-start;
		gap: 10px;
	}

	.learn-menu {
		margin-top: 14px;
	}

	.sound-switch input {
		/* Fixed size: a long description must not squeeze the box. */
		flex: none;
		width: 18px;
		height: 18px;
		margin-top: 2px;
	}

	.sound-switch > span {
		display: flex;
		flex-direction: column;
	}

	h1 {
		margin: 8px 0 20px;
		font-size: clamp(1.5rem, 2.6vw, 2.1rem);
		letter-spacing: -0.015em;
	}

	fieldset {
		border: 0;
		padding: 0;
		margin: 0;
		max-width: 760px;
	}

	legend {
		font-weight: 650;
		font-size: 1.15rem;
		padding: 0;
	}

	/* The same space between all sections (sounds and design sat right
	   under the section above). */
	fieldset + fieldset {
		margin-top: calc(var(--gap) * 1.6);
	}

	.language-select {
		min-width: 240px;
		min-height: 34px;
		margin-top: 12px;
		padding: 4px 8px;
		font: inherit;
	}

	.machine {
		margin-top: 8px;
	}

	.choices {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: var(--gap);
		margin-top: 12px;
	}

	.choice {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 12px;
		border: 2px solid var(--rule);
		border-radius: var(--radius-m);
		background: var(--surface);
		cursor: pointer;
	}

	.tones {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 14px;
		margin-top: 14px;
	}

	.tones-label {
		font-weight: 650;
	}

	.tone {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 6px 12px 6px 6px;
		border: 2px solid var(--rule);
		border-radius: var(--radius-pill);
		background: var(--surface);
		cursor: pointer;
	}

	.tone.chosen {
		border-color: var(--accent);
	}

	.tone input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}

	.tone:focus-within {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	.font-choice {
		padding-left: 12px;
	}

	.tone-swatch {
		width: 22px;
		height: 22px;
		border: 1px solid rgba(0, 0, 0, 0.15);
		border-radius: 50%;
	}

	.choice.chosen {
		border-color: var(--accent);
	}

	.choice input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}

	.choice:focus-within {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	.name {
		font-weight: 650;
	}

	.preview {
		position: relative;
		display: block;
		height: 120px;
		border-radius: var(--radius-s);
		overflow: hidden;
	}

	.mini-board {
		position: absolute;
		right: 12px;
		top: 12px;
		bottom: 12px;
		aspect-ratio: 1;
		border-radius: 3px;
		background-image:
			linear-gradient(rgba(60, 40, 10, 0.55) 1px, transparent 1px),
			linear-gradient(90deg, rgba(60, 40, 10, 0.55) 1px, transparent 1px);
		background-size: 16px 16px;
		background-position: 7px 7px;
	}

	.mini-stone {
		position: absolute;
		width: 14px;
		height: 14px;
		border-radius: 50%;
	}

	.mini-stone.black {
		background: radial-gradient(circle at 35% 30%, #555, #000 70%);
	}

	.mini-stone.white {
		background: radial-gradient(circle at 35% 30%, #fff, #cfcabb 80%);
	}

	.mini-bar {
		position: absolute;
		left: 12px;
		top: 16px;
		width: 34%;
		height: 10px;
		border-radius: 2px;
	}

	.mini-button {
		position: absolute;
		left: 12px;
		bottom: 16px;
		width: 22%;
		height: 18px;
		border-radius: 9px;
	}

	.nav-order,
	.order {
		font-size: 0.85em;
		line-height: 1.5;
	}

	.sep {
		margin: 0 6px;
		color: var(--ink-soft);
	}

	.desktop {
		max-width: 760px;
		margin-top: calc(var(--gap) * 1.6);
	}

	.data,
	.about {
		max-width: 760px;
		margin-top: calc(var(--gap) * 1.6);
	}

	:global([data-design='oldschool']) h1 {
		font-size: 16px;
		letter-spacing: 0;
	}

	:global([data-design='oldschool']) .choice {
		border-radius: 0;
	}
</style>
