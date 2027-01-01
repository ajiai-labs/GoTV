<script lang="ts">
	// Your games and their exercises, beside the small board (user, 28.12.2026:
	// choose on the left, solve on the right). A game: its first open position
	// comes on the board; an exercise: exactly this one. Each shows what you
	// tried and what sits. Under "Zählen" a game is the one to count in. Before,
	// games ("Partie für Partie") and exercises ("Alle Aufgaben") were two lists,
	// and both led away from the page.
	import { tick, untrack } from 'svelte';
	import { app } from '#lib/app.svelte.ts';
	import { isDesktop } from '#lib/config.ts';
	import { locale, t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { exerciseGames, type ExerciseGame } from '#lib/model/exerciseGames.ts';
	import { isKgsRecordUrl } from '#lib/model/game/fairPlay.ts';
	import {
		attemptsOf,
		canRepeat,
		MISTAKE_KINDS,
		momentStatus,
		phaseOfMoment,
		type KeptMoment,
		type MistakeKind,
		type MomentStatus
	} from '#lib/model/learningMoments.ts';
	import type { GamePhase } from '#lib/model/myGames.ts';
	import { media } from '#lib/ui/media.svelte.ts';
	import { keptMoments } from '#lib/ui/tv/keptMoments.svelte.ts';
	import { repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';
	import { evaluatedGames } from './ownGames.svelte.ts';
	import { trainingRun } from './trainingRun.svelte.ts';

	const PHASE_NAMES: Record<GamePhase, MessageKey> = {
		opening: 'chat.myGames.opening',
		middle: 'chat.myGames.middle',
		endgame: 'chat.myGames.endgame'
	};
	const STATUSES: Array<MomentStatus | null> = [null, 'new', 'tried', 'repeat', 'known'];
	const uid = $props.id();

	let status = $state<MomentStatus | null>(null);
	// Own games or study material from imported games (13.12.2026).
	let source = $state<'own' | 'material' | null>(null);
	// One kind of mistake (01.01.2027); offered once one is noted.
	let kind = $state<MistakeKind | null>(null);
	let kinds = $derived(
		MISTAKE_KINDS.filter((option) => keptMoments.list.some((item) => item.kind === option))
	);
	// The last exercise of the chosen kind is gone: all of them again.
	$effect(() => {
		if (kind && !kinds.includes(kind)) kind = null;
	});
	let hasMaterial = $derived(keptMoments.list.some((item) => item.material));
	let counting = $derived(repeatSession.counting);
	let games = $derived(
		exerciseGames(
			keptMoments.list,
			trainingRun.games,
			evaluatedGames(),
			// Counting goes through the whole game.
			counting
				? { phase: null, status: null, source: null }
				: { phase: repeatSession.phase, status, source, kind }
		)
	);
	let inPart = $derived(
		keptMoments.list.filter(
			(item) =>
				(!repeatSession.phase || phaseOfMoment(item) === repeatSession.phase) &&
				(!source || !!item.material === (source === 'material'))
		)
	);
	let offered = $derived(kind ? inPart.filter((item) => item.kind === kind) : inPart);
	let selection = $derived(games.flatMap((game) => game.moments).filter(canRepeat));

	// The list follows the board; a game without an exercise only opens here.
	let open = $state<string | null>(untrack(() => repeatSession.picked));
	let onBoard = $derived(repeatSession.current?.game ?? null);
	let shownGame = $derived(counting ? repeatSession.countShown : open);
	$effect(() => {
		if (onBoard) open = onBoard;
	});

	// On a phone or an upright tablet the board comes right below the chosen
	// game; the others wait behind a button.
	let all = $state(false);
	let folded = $derived(
		media.narrow && !all && games.length > 1 && games.some((game) => game.key === shownGame)
	);
	let rows = $derived(folded ? games.filter((game) => game.key === shownGame) : games);

	let root: HTMLElement | undefined = $state();
	let list: HTMLElement | undefined = $state();
	// Only the list scrolls to its game, never the page.
	$effect(() => {
		if (!shownGame || !list) return;
		const box = list;
		void tick().then(() => {
			const row = box.querySelector<HTMLElement>('.game.shown');
			if (!row) return;
			const top = row.offsetTop;
			if (top < box.scrollTop) box.scrollTop = top;
			else if (top + row.offsetHeight > box.scrollTop + box.clientHeight) {
				box.scrollTop = Math.min(top, top + row.offsetHeight - box.clientHeight);
			}
		});
	});

	function picked() {
		all = false;
		if (media.narrow) void tick().then(() => root?.scrollIntoView({ block: 'start' }));
	}

	function pickGame(game: ExerciseGame) {
		if (counting) {
			repeatSession.countIn(game.key);
			picked();
			return;
		}
		if (open === game.key && (onBoard === game.key || !game.moments.some(canRepeat))) {
			open = null;
			return;
		}
		open = game.key;
		const playable = game.moments.filter(canRepeat);
		const first = playable.find((item) => momentStatus(item) !== 'known') ?? playable[0];
		if (first) repeatSession.open(playable, first);
		repeatSession.picked = game.key;
		picked();
	}

	function pickExercise(game: ExerciseGame, moment: KeptMoment) {
		repeatSession.open(game.moments.filter(canRepeat), moment);
		repeatSession.picked = game.key;
		picked();
	}

	const canAnalyse = (url: string | null): url is string =>
		!!url && (isDesktop() || !isKgsRecordUrl(url));

	const points = (value: number) =>
		value.toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });

	function nameOf({ own, title, imported }: ExerciseGame): string {
		const name = own
			? t('replay.training.gameRow', {
					date: new Date(own.timestamp).toLocaleDateString(locale(), {
						day: 'numeric',
						month: 'short'
					}),
					name: own.opponent
				})
			: title;
		return name + (imported ? ' · ' + t('replay.import.source') : '');
	}

	function recordOf(moment: KeptMoment): string {
		const { practised, hits, unrated } = attemptsOf(moment);
		if (!practised) return '';
		return (
			t('replay.training.record', { practised, hits }) +
			(unrated ? ' · ' + t('replay.training.unrated', { count: unrated }) : '')
		);
	}
</script>

<section bind:this={root} class="picker" class:folded aria-labelledby="{uid}-title">
	<h3 id="{uid}-title">{t(counting ? 'replay.count.pickGame' : 'replay.training.pickTitle')}</h3>
	{#if !counting && !folded}
		{#if hasMaterial}
			<div class="states" role="group" aria-label={t('replay.import.sourceLabel')}>
				{#each [null, 'own', 'material'] as const as option (option)}
					<button
						type="button"
						class="state"
						aria-pressed={source === option}
						onclick={() => (source = option)}
					>
						{t(option ? `replay.import.source.${option}` : 'replay.training.state.all')}
					</button>
				{/each}
			</div>
		{/if}
		<div class="states" role="group" aria-label={t('replay.training.stateLabel')}>
			{#each STATUSES as option (option)}
				<button
					type="button"
					class="state"
					aria-pressed={status === option}
					onclick={() => (status = option)}
				>
					{t(option ? `replay.training.state.${option}` : 'replay.training.state.all')}
					<span class="count">
						{option
							? offered.filter((item) => momentStatus(item) === option).length
							: offered.length}
					</span>
				</button>
			{/each}
		</div>
		{#if kinds.length}
			<select
				aria-label={t('replay.training.kindLabel')}
				value={kind ?? ''}
				onchange={(event) => (kind = (event.currentTarget.value || null) as MistakeKind | null)}
			>
				<option value="">{t('replay.training.kindAll')}</option>
				{#each kinds as option (option)}
					<option value={option}>
						{t(`replay.training.kind.${option}`)} ({inPart.filter((item) => item.kind === option)
							.length})
					</option>
				{/each}
			</select>
		{/if}
		{#if (status || source || kind) && selection.length}
			<button
				type="button"
				class="button"
				onclick={() => {
					repeatSession.start(selection);
					picked();
				}}
			>
				{t('replay.training.practiseSelection', { count: selection.length })}
			</button>
		{/if}
	{/if}

	<div class="frame">
		<ul bind:this={list} class="games">
			{#each rows as game (game.key)}
				{@const expanded = !counting && open === game.key}
				<li class="game" class:shown={shownGame === game.key}>
					<button
						type="button"
						class="row"
						aria-expanded={counting ? undefined : expanded}
						aria-current={shownGame === game.key || undefined}
						onclick={() => pickGame(game)}
					>
						<span class="name">
							{#if !counting}<span class="arrow" aria-hidden="true">
									{expanded ? '▾' : '▸'}
								</span>{/if}
							{nameOf(game)}
						</span>
						{#if game.points && !counting}<span class="muted points">
								−{points(game.points)}
							</span>{/if}
						{#if !counting}
							<span class="progress" class:done={game.total > 0 && game.known === game.total}>
								{game.total
									? t('replay.training.gameProgress', { known: game.known, total: game.total })
									: t('replay.training.noExercise')}
							</span>
						{/if}
					</button>
					{#if expanded}
						<ul class="exercises">
							{#each game.moments as moment (moment.move)}
								{@const state = momentStatus(moment)}
								{@const record = recordOf(moment)}
								<li>
									<button
										type="button"
										class="exercise"
										aria-current={(onBoard === game.key &&
											repeatSession.current?.move === moment.move) ||
											undefined}
										disabled={!canRepeat(moment)}
										title={canRepeat(moment) ? undefined : t('replay.moments.noAddress')}
										onclick={() => pickExercise(game, moment)}
									>
										<span>
											{t('replay.training.exerciseRow', {
												move: moment.move + 1,
												phase: t(PHASE_NAMES[phaseOfMoment(moment)]),
												points: points(moment.pointsLost)
											})}
										</span>
										<span class="badge badge-{state}">{t(`replay.training.state.${state}`)}</span>
										{#if record}<span class="muted record">{record}</span>{/if}
										{#if moment.kind}
											<span class="muted record">{t(`replay.training.kind.${moment.kind}`)}</span>
										{/if}
									</button>
									<button
										type="button"
										class="forget"
										aria-label={t('replay.moments.forget', { move: moment.move + 1 })}
										title={t('replay.moments.forget', { move: moment.move + 1 })}
										onclick={() => repeatSession.forget(moment.game, moment.move)}
									>
										×
									</button>
								</li>
							{/each}
						</ul>
						{#if !game.moments.length && canAnalyse(game.url)}
							{@const url = game.url}
							<p class="analyse">
								<button
									type="button"
									class="button"
									onclick={() => app.openReplay(url, undefined, { kataGo: true })}
								>
									{t('replay.training.analyseGame')}
								</button>
							</p>
						{/if}
					{/if}
				</li>
			{:else}
				<li class="muted none">{t('replay.training.noneHere')}</li>
			{/each}
		</ul>
	</div>
	{#if folded}
		<button type="button" class="button" onclick={() => (all = true)}>
			{t('replay.training.otherGames', { count: games.length - 1 })}
		</button>
	{/if}
</section>

<style>
	.picker {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
		min-width: 0;
		height: 100%;
		scroll-margin-top: 8px;
	}

	h3 {
		margin: 0;
		font-size: 1.05em;
	}

	/* As high as the board beside it: the list scrolls in itself, so there is
	   neither an empty half nor a long page. */
	.frame {
		position: relative;
		flex: 1;
		align-self: stretch;
		min-height: 260px;
	}

	.games {
		position: absolute;
		inset: 0;
		overflow-y: auto;
		border: 1px solid var(--rule);
	}

	@media (max-width: 900px) {
		.picker {
			height: auto;
		}

		.frame {
			flex: none;
			min-height: 0;
		}

		.games {
			position: relative;
			max-height: 50vh;
		}

		.folded .games {
			max-height: none;
		}
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.game + .game {
		border-top: 1px solid var(--rule);
	}

	.shown {
		background: color-mix(in srgb, var(--katago) 14%, var(--surface));
	}

	.row,
	.exercise {
		display: flex;
		flex: 1;
		align-items: baseline;
		gap: 2px 10px;
		width: 100%;
		min-width: 0;
		border: none;
		background: none;
		color: var(--ink);
		text-align: left;
		cursor: pointer;
	}

	.row {
		padding: 7px 10px;
	}

	.exercise {
		flex-wrap: wrap;
		padding: 6px 4px 6px 28px;
	}

	.exercise:disabled {
		opacity: 0.6;
		cursor: default;
	}

	.row:hover,
	.row:focus-visible,
	.exercise:hover:not(:disabled),
	.exercise:focus-visible {
		background: var(--surface-sunk, rgba(0, 0, 0, 0.06));
	}

	.exercise[aria-current] {
		box-shadow: inset 4px 0 var(--katago-edge, var(--accent));
		font-weight: 650;
	}

	.name {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		font-weight: 600;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.arrow {
		display: inline-block;
		width: 1em;
	}

	.points,
	.progress {
		font-size: 0.9em;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.progress.done,
	.badge-known {
		color: var(--tone-good, #2e8b57);
		font-weight: 650;
	}

	.exercises li {
		display: flex;
	}

	.badge {
		margin-left: auto;
		padding: 0 8px;
		border-radius: var(--radius-pill);
		background: var(--surface-sunk, rgba(0, 0, 0, 0.06));
		font-size: 0.85em;
		white-space: nowrap;
	}

	.badge-repeat {
		color: var(--tone-poor, #c0462f);
	}

	.record {
		flex-basis: 100%;
		font-size: 0.85em;
		font-weight: 400;
	}

	.analyse,
	.none {
		margin: 0;
		padding: 4px 10px 10px 28px;
	}

	.none {
		padding: 10px;
	}

	.forget {
		padding: 0 12px;
		border: none;
		background: none;
		color: var(--ink-soft);
		font-size: 1.1em;
		cursor: pointer;
	}

	.forget:hover {
		color: var(--ink);
	}

	.states {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}

	.state {
		padding: 2px 9px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.88em;
		cursor: pointer;
	}

	.state[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	.state .count {
		color: var(--ink-soft);
		font-variant-numeric: tabular-nums;
	}

	:global([data-design='oldschool']) .state,
	:global([data-design='oldschool']) .badge {
		border-radius: 0;
	}

	:global([data-design='oldschool']) .state {
		padding: 1px 6px;
	}
</style>
