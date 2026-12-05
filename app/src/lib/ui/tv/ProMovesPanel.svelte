<script lang="ts">
	// "Finde den Profizug" (05.12.2026): find the positions of a finished game
	// where the game move was best by far, then find that move yourself. The
	// replay view does the searching and the board clicks.
	import { formatPoint } from '#lib/model/KataGoEngine.ts';
	import { proScore, type ProTask, type ProVerdict } from '#lib/model/proMoves.ts';
	import { locale, t } from '#lib/i18n/index.svelte.ts';
	import type { GamePhase } from '#lib/model/myGames.ts';

	const PHASES: Array<
		[
			GamePhase | null,
			(
				| 'replay.pro.phase.all'
				| 'replay.pro.phase.opening'
				| 'replay.pro.phase.middle'
				| 'replay.pro.phase.endgame'
			)
		]
	> = [
		[null, 'replay.pro.phase.all'],
		['opening', 'replay.pro.phase.opening'],
		['middle', 'replay.pro.phase.middle'],
		['endgame', 'replay.pro.phase.endgame']
	];

	let {
		status,
		tasks,
		index,
		answered,
		last,
		verdicts,
		done,
		total,
		blocked,
		paused,
		size,
		phase,
		onPhase,
		onSearch,
		onPractice,
		onStop
	}: {
		// idle: not started; searching / done: the search; stopped: by the user
		status: 'idle' | 'searching' | 'done';
		tasks: Array<ProTask>;
		// the task practised now, or null
		index: number | null;
		answered: boolean;
		last: ProVerdict | null;
		verdicts: Array<ProVerdict>;
		done: number;
		total: number;
		// KataGo not allowed here (a running game's copy)
		blocked: boolean;
		// your own game began: training ended
		paused: boolean;
		size: number;
		// the part of the game to train; null: all of it
		phase: GamePhase | null;
		onPhase: (phase: GamePhase | null) => unknown;
		onSearch: () => unknown;
		onPractice: (index: number) => unknown;
		onStop: () => unknown;
	} = $props();

	const uid = $props.id();
	let task = $derived(index === null ? null : (tasks[index] ?? null));
	let score = $derived(proScore(verdicts));
	const point = (p: { x: number; y: number }) => formatPoint(p.x, p.y, size);
	const points = (value: number) =>
		value.toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
	const colorName = (color: 'black' | 'white') =>
		t(color === 'black' ? 'replay.black' : 'replay.white');
	let nextIndex = $derived(index === null ? 0 : index + 1);
</script>

<section class="pro panel" aria-labelledby="{uid}-title">
	<h2 id="{uid}-title" class="panel-title">{t('replay.pro.title')}</h2>
	<div class="body">
		{#if paused}
			<p class="notice" role="status">{t('replay.pro.paused')}</p>
		{:else if blocked}
			<p class="muted">{t('replay.pro.blocked')}</p>
		{:else if status === 'idle'}
			<p class="muted">{t('replay.pro.intro')}</p>
			<p class="row" role="group" aria-label={t('replay.pro.phase.label')}>
				<span>{t('replay.pro.phase.label')}</span>
				{#each PHASES as [option, label] (label)}
					<button
						type="button"
						class="small-button"
						aria-pressed={phase === option}
						onclick={() => onPhase(option)}
					>
						{t(label)}
					</button>
				{/each}
			</p>
			<p class="row">
				<button type="button" class="small-button primary" onclick={onSearch}>
					{t('replay.pro.search')}
				</button>
			</p>
		{:else}
			{#if status === 'searching'}
				<p class="muted" role="status">
					{t('replay.pro.searching', { done, total, found: tasks.length })}
				</p>
			{:else if !tasks.length}
				<p class="muted">{t('replay.pro.none')}</p>
			{/if}

			{#if task}
				<p class="title">
					<strong>
						{t('replay.pro.taskTitle', { number: (index ?? 0) + 1, count: tasks.length })}
					</strong>
				</p>
				{#if !answered}
					<p>
						{t('replay.pro.ask', { move: task.move, color: colorName(task.color) })}
					</p>
				{:else if last}
					<p
						class:found={last.kind === 'found'}
						class:good={last.kind === 'good'}
						class:miss={last.kind === 'worse' || last.kind === 'unlisted'}
						role="status"
					>
						{#if last.kind === 'found'}
							{t('replay.pro.found', { point: point(task.point) })}
						{:else if last.kind === 'good'}
							{t('replay.pro.good', { point: point(task.point), points: points(last.behind) })}
						{:else if last.kind === 'worse'}
							{t('replay.pro.worse', { point: point(task.point), points: points(last.behind) })}
						{:else}
							{t('replay.pro.unlisted', { point: point(task.point), gap: points(task.gap) })}
						{/if}
					</p>
				{/if}
			{/if}

			{#if verdicts.length}
				<p class="score">
					{t('replay.pro.score', { found: score.found, good: score.good, total: score.total })}
				</p>
			{/if}

			<p class="row">
				{#if tasks.length && (task === null || answered) && nextIndex < tasks.length}
					<button type="button" class="small-button primary" onclick={() => onPractice(nextIndex)}>
						{task === null ? t('replay.pro.start', { count: tasks.length }) : t('replay.pro.next')}
					</button>
				{:else if task && answered && status === 'searching'}
					<span class="muted">{t('replay.pro.waitMore')}</span>
				{:else if task && answered}
					<strong>{t('replay.pro.done')}</strong>
				{/if}
				<button type="button" class="link" onclick={onStop}>{t('replay.pro.stop')}</button>
			</p>
		{/if}
	</div>
</section>

<style>
	.body {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 10px 16px 14px;
	}

	.body p {
		margin: 0;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.small-button {
		padding: 4px 12px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.9em;
		cursor: pointer;
	}

	.small-button[aria-pressed='true'],
	.small-button.primary {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	.link {
		padding: 0;
		border: none;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
	}

	.found {
		color: var(--tone-good, #2e8b57);
		font-weight: 650;
	}

	.good {
		color: var(--tone-good, #2e8b57);
	}

	.miss {
		color: var(--tone-poor, #c0462f);
	}

	.notice {
		font-weight: 650;
	}

	.score {
		font-weight: 600;
	}

	:global([data-design='oldschool']) .small-button {
		padding: 2px 8px;
		border-radius: 0;
	}
</style>
