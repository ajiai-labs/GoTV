<script lang="ts" module>
	import type { KataGoAnalysis } from '#lib/model/KataGoEngine.ts';
	import type { PlayerColor } from '#lib/model/types.ts';
	import type { CountGame } from './countGames.ts';

	// Between the small board on KataGo-Training and the big one: the round goes
	// on there. Read once.
	let handedOver: {
		game: CountGame;
		off: Array<number>;
		index: number;
		color: PlayerColor | null;
		points: number | null;
		guess: number | null;
		analysis: KataGoAnalysis | null;
	} | null = null;
</script>

<script lang="ts">
	// "Zählen üben" (user, 28.12.2026): three places of one finished game. You
	// say who is ahead by how many points; only then KataGo's value and its
	// territory show. KataGo starts counting when the place appears, so the
	// answer is mostly there at once. Not while your own game runs.
	import { onMount, tick, untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { app } from '#lib/app.svelte.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import {
		averageOff,
		pointsOff,
		saveCountRound,
		signedLead,
		verdictOf
	} from '#lib/model/countPractice.ts';
	import { hasOwnRunningGame } from '#lib/model/game/ownGame.ts';
	import { getKataGoEngine, getKataGoPosition } from '#lib/model/KataGoEngine.ts';
	import { ownershipSquares } from '#lib/model/ownership.ts';
	import Board from '#lib/ui/Board.svelte';
	import { restoreKataGoNet } from '#lib/ui/tv/kataGoNet.svelte.ts';
	import { repeatSession } from '#lib/ui/tv/repeatSession.svelte.ts';
	import ReplayInfo from '#lib/ui/tv/ReplayInfo.svelte';
	import { chosenCountGame, nextCountGame } from './countGames.ts';
	import { formatLead, formatPoints } from './countText.ts';
	import { showBigCount } from './practise.ts';
	import SmallBoard from './SmallBoard.svelte';

	let {
		small = false,
		chosen = null,
		onround,
		ongame
	}: {
		// under "2. Üben" on KataGo-Training, without a page of its own
		small?: boolean;
		// the game picked in the list, a new object for every click; null: any
		chosen?: { key: string } | null;
		// a round is done and stored
		onround?: () => unknown;
		// the game its positions come from (null: none now)
		ongame?: (key: string | null) => unknown;
	} = $props();

	const GROUP = 'count-practice';
	// More than the analysis' default: the lead is the whole answer here.
	const VISITS = 400;
	const MAX_POINTS = 361;
	const STEPS = [-5, -1, 1, 5];
	const COLORS: Array<PlayerColor> = ['black', 'white'];
	const COLOR_LABEL = { black: 'replay.black', white: 'replay.white' } as const;
	const uid = $props.id();

	let playing = $derived(hasOwnRunningGame(app.state));
	let status = $state<'loading' | 'none' | 'unusable' | 'ready'>('loading');
	let game = $state.raw<CountGame | null>(null);
	let index = $state(0);
	let analysis = $state.raw<KataGoAnalysis | null>(null);
	let error = $state<string | null>(null);
	let color = $state<PlayerColor | null>(null);
	let points = $state<number | null>(0);
	// Your answer, Black's lead; null while the question is open.
	let guess = $state<number | null>(null);
	let off = $state.raw<Array<number>>([]);
	let nextButton: HTMLButtonElement | undefined = $state();

	let place = $derived(game?.places[index] ?? null);
	let position = $derived(game && place ? game.tree.computedState[place.nodeId] : null);
	let komi = $derived(game && place ? getKataGoPosition(game.tree, place.nodeId).komi : 0);
	let shown = $derived(guess !== null && analysis ? { guess, lead: analysis.scoreLead } : null);
	let finished = $derived(!!game && off.length === game.places.length);
	let squares = $derived(
		shown && position ? ownershipSquares(analysis?.ownership, position.board) : []
	);
	let validPoints = $derived(
		typeof points === 'number' && Number.isFinite(points) && points >= 0 && points <= MAX_POINTS
	);

	// Each game and each search has its own controller: a late answer never
	// touches the next one.
	let loading: AbortController | null = null;
	let searching: AbortController | null = null;

	onMount(() => getKataGoEngine().open());

	// Your own game comes first: everything stops, afterwards a new game.
	$effect(() => {
		const pick = chosen;
		if (playing) return;
		untrack(() => void begin(pick));
		return stop;
	});

	function stop() {
		loading?.abort();
		searching?.abort();
		getKataGoEngine().cancelGroup(GROUP);
	}

	async function begin(pick: { key: string } | null = null) {
		stop();
		const mine = (loading = new AbortController());
		const last = game?.source.key ?? null;
		status = 'loading';
		game = null;
		off = [];
		const kept = handedOver;
		handedOver = null;
		if (kept) {
			game = kept.game;
			off = kept.off;
			status = 'ready';
			tell();
			// Exactly where it stood, a given answer included (Sol's review,
			// 29.12.2026: it was asked again).
			({ index, color, points, guess } = kept);
			if (kept.analysis) analysis = kept.analysis;
			else void count();
			return;
		}
		const next = pick
			? await chosenCountGame(pick.key, mine.signal)
			: await nextCountGame(last, mine.signal);
		if (mine.signal.aborted) return;
		game = next;
		status = next ? 'ready' : pick ? 'unusable' : 'none';
		if (next) tell();
		else ongame?.(pick?.key ?? null);
		if (next) ask(0);
	}

	function tell() {
		const key = game?.source.key ?? null;
		ongame?.(key?.startsWith('/') ? `url:${key}` : key);
	}

	function handOver() {
		// The big board opened by its address: the page shows the exercises then
		// (MiniMax' review, 29.12.2026: the round waited for the next "Zählen").
		if (game && !finished) repeatSession.counting = true;
		handedOver = game && !finished ? { game, off, index, color, points, guess, analysis } : null;
	}

	function ask(at: number) {
		index = at;
		color = null;
		points = 0;
		guess = null;
		void count();
	}

	async function count() {
		if (!game) return;
		searching?.abort();
		const mine = (searching = new AbortController());
		const { tree, places } = game;
		analysis = null;
		error = null;
		try {
			await restoreKataGoNet();
			if (mine.signal.aborted) return;
			const result = await getKataGoEngine().analyze(tree, places[index].nodeId, VISITS, true, {
				group: GROUP
			});
			if (mine.signal.aborted) return;
			analysis = result;
			settle();
		} catch (err) {
			if (!mine.signal.aborted) error = err instanceof Error ? err.message : String(err);
		}
	}

	function answer(event: SubmitEvent) {
		event.preventDefault();
		if (!color || !validPoints || guess !== null) return;
		guess = signedLead(color, points ?? 0);
		settle();
	}

	// Both are there, your answer and KataGo's.
	function settle() {
		if (guess === null || !analysis || off.length > index) return;
		off = [...off, pointsOff(guess, analysis.scoreLead)];
		if (finished) {
			saveCountRound({ at: Date.now(), off });
			onround?.();
		}
		void tick().then(() => {
			if (document.activeElement === document.body) nextButton?.focus();
		});
	}

	function step(by: number) {
		points = Math.min(MAX_POINTS, Math.max(0, (points ?? 0) + by));
	}

	function openGame() {
		if (!game || !place) return;
		const { source } = game;
		if (source.url) app.openReplay(source.url, place.move, { kataGo: true });
		else if (source.text) app.openSgfText(source.text, place.move);
	}
</script>

{#if !small}
	<div class="top">
		<a class="button" href={resolve('/training')} onclick={handOver}>
			{t(status === 'ready' && !finished ? 'replay.repeat.shrink' : 'replay.repeat.end')}
		</a>
		{@render other()}
	</div>
{/if}

{#snippet other()}
	{#if status === 'ready' && !playing && !finished}
		<button type="button" class="button" onclick={() => begin()}>{t('replay.count.other')}</button>
	{/if}
{/snippet}

{#if playing}
	<p role="status">{t('replay.training.ownGame')}</p>
{:else if status === 'loading'}
	<p class="muted" role="status">{t('replay.count.loading')}</p>
{:else if status === 'none'}
	<p role="alert">{t('replay.count.noGame')}</p>
	<button type="button" class="button" onclick={() => begin()}>{t('replay.count.retry')}</button>
{:else if status === 'unusable'}
	<p role="alert">{t('replay.count.unusable')}</p>
	<button type="button" class="button" onclick={() => begin()}>{t('replay.count.other')}</button>
{:else if game && place && position}
	{@const current = game}
	{#snippet boardPart()}
		<Board
			board={position.board}
			markup={position.markup}
			ownership={squares}
			label={t('replay.count.boardLabel', { move: place.move })}
			zoomable
		/>
	{/snippet}
	{#snippet sidePart()}
		{#if small}
			<p class="muted">{current.black} – {current.white}</p>
		{:else}
			<ReplayInfo
				black={current.black}
				white={current.white}
				boardSize={String(current.size)}
				large
			/>
		{/if}
		<section class={small ? '' : 'panel panel-katago'} aria-label={t('replay.count.title')}>
			{#if !small}<h2 class="panel-title">{t('replay.count.title')}</h2>{/if}
			<div class="body" class:small>
				<p>
					<strong>
						{t('replay.count.progress', {
							number: index + 1,
							total: current.places.length,
							move: place.move
						})}
					</strong><br />
					<span class="muted">
						{t('replay.count.facts', {
							black: position.blackCaptures,
							white: position.whiteCaptures,
							komi: formatPoints(komi)
						})}
					</span>
				</p>

				{#if guess === null}
					<form onsubmit={answer}>
						<fieldset>
							<legend>{t('replay.count.question')}</legend>
							<div class="choices">
								{#each COLORS as side (side)}
									<label class="choice" class:chosen={color === side}>
										<input type="radio" name="{uid}-color" value={side} bind:group={color} />
										<span class="stone {side}" aria-hidden="true"></span>
										{t(COLOR_LABEL[side])}
									</label>
								{/each}
							</div>
						</fieldset>
						<div class="field">
							<label for="{uid}-points">{t('replay.count.points')}</label>
							<div class="points">
								{#each STEPS as by (by)}
									{#if by === 1}
										<input
											id="{uid}-points"
											type="number"
											inputmode="decimal"
											min="0"
											max={MAX_POINTS}
											step="any"
											aria-describedby="{uid}-hint"
											bind:value={points}
										/>
									{/if}
									<button
										type="button"
										class="button"
										aria-label={t(by < 0 ? 'replay.count.less' : 'replay.count.more', {
											points: Math.abs(by)
										})}
										onclick={() => step(by)}
									>
										{by < 0 ? '−' : '+'}{Math.abs(by)}
									</button>
								{/each}
							</div>
							<p id="{uid}-hint" class="muted">{t('replay.count.pointsHint')}</p>
						</div>
						<button type="submit" class="button button-katago" disabled={!color || !validPoints}>
							{t('replay.count.check')}
						</button>
					</form>
				{:else}
					<div class="result" role="status">
						{#if shown}
							<p class="verdict">
								{t(`replay.count.verdict.${verdictOf(shown.guess, shown.lead)}`)}
							</p>
							<dl>
								<dt>{t('replay.count.yours')}</dt>
								<dd>{formatLead(shown.guess)}</dd>
								<dt>{t('replay.count.katago')}</dt>
								<dd>{formatLead(shown.lead)}</dd>
							</dl>
							<p>
								{t('replay.count.off', {
									points: formatPoints(pointsOff(shown.guess, shown.lead))
								})}
							</p>
						{:else if !error}
							<p>{t('replay.count.thinking')}</p>
						{/if}
					</div>
					{#if squares.length}
						<p class="muted">{t('replay.count.map')}</p>
					{/if}
					{#if shown && !finished}
						<button
							type="button"
							class="button button-katago"
							bind:this={nextButton}
							onclick={() => ask(index + 1)}
						>
							{t('replay.count.next')}
						</button>
					{/if}
				{/if}

				{#if error}
					<p class="error" role="alert">{t('replay.count.failed', { error })}</p>
					<button type="button" class="button" onclick={count}>{t('replay.count.retry')}</button>
				{/if}

				{#if finished}
					<div class="done">
						<p>
							<strong>
								{t('replay.count.done', {
									points: formatPoints(averageOff([{ at: 0, off }]) ?? 0)
								})}
							</strong>
						</p>
						<ul>
							{#each current.places as asked, at (asked.move)}
								<li>
									{t('replay.count.row', { move: asked.move, points: formatPoints(off[at]) })}
								</li>
							{/each}
						</ul>
						<div class="choices">
							<button
								type="button"
								class="button button-katago"
								bind:this={nextButton}
								onclick={() => begin()}
							>
								{t('replay.count.again')}
							</button>
							<button type="button" class="button" onclick={openGame}>
								{t('replay.count.openGame')}
							</button>
						</div>
					</div>
				{/if}
			</div>
		</section>
	{/snippet}
	{#if small}
		<div class="count-small"><SmallBoard board={boardPart} side={sidePart} /></div>
	{:else}
		<div class="count">
			<div class="board">{@render boardPart()}</div>
			<div class="side">{@render sidePart()}</div>
		</div>
	{/if}
	{#if small}
		<div class="choices">
			{@render other()}
			{#if !finished}
				<button
					type="button"
					class="button"
					title={t('replay.training.bigHint')}
					onclick={() => {
						handOver();
						showBigCount();
					}}
				>
					{t('replay.training.big')}
				</button>
			{/if}
		</div>
	{/if}
{/if}

<style>
	.top {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: var(--gap);
	}

	.top a {
		text-decoration: none;
	}

	.count {
		display: grid;
		grid-template-columns: minmax(0, calc(100dvh - 150px)) minmax(300px, 460px);
		gap: var(--gap);
		align-items: start;
	}

	.side,
	.body,
	form,
	.done {
		display: flex;
		flex-direction: column;
		gap: 12px;
		min-width: 0;
	}

	.body {
		align-items: flex-start;
		padding: 12px 16px 14px;
	}

	form,
	.done {
		align-items: flex-start;
	}

	.done {
		align-self: stretch;
		padding-top: 12px;
		border-top: 1px solid var(--rule);
	}

	p,
	ul,
	dl,
	dd {
		margin: 0;
	}

	ul {
		padding-left: 20px;
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: none;
	}

	legend,
	.field > label {
		display: block;
		margin-bottom: 6px;
		padding: 0;
		font-weight: 600;
	}

	.choices,
	.points {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.choice {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 7px 14px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		cursor: pointer;
	}

	.choice.chosen {
		border-color: var(--katago-edge);
		background: color-mix(in srgb, var(--katago) 30%, var(--surface));
		font-weight: 600;
	}

	.stone {
		width: 14px;
		height: 14px;
		border: 1px solid #555;
		border-radius: 50%;
	}

	.stone.black {
		background: #1b1b1b;
	}

	.stone.white {
		background: #fdfcf7;
	}

	.points input {
		width: 5.5em;
		padding: 7px 8px;
		font: inherit;
		font-variant-numeric: tabular-nums;
		text-align: center;
	}

	.field .muted {
		margin-top: 6px;
	}

	.verdict {
		font-size: 1.15em;
		font-weight: 650;
	}

	dl {
		display: grid;
		grid-template-columns: auto auto;
		justify-content: start;
		gap: 2px 14px;
		margin: 6px 0;
		font-variant-numeric: tabular-nums;
	}

	dd {
		font-weight: 600;
	}

	@media (max-width: 900px) {
		.count {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	.body.small {
		padding: 0;
	}
</style>
