<script lang="ts">
	// The chapters of "Go lernen": what is done, and every task to open - no
	// order to keep to. Open is the chapter one is at.
	import { resolve } from '$app/paths';
	import { config } from '#lib/config.ts';
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { fromRows } from '#lib/model/learn/position.ts';
	import { CHAPTERS, NEW_TASKS, TASKS, type Task } from '#lib/model/learn/tasks.ts';
	import type { Level } from '#lib/model/learn/round.ts';
	import Board from '#lib/ui/Board.svelte';
	import Mascot from './Mascot.svelte';

	let {
		done,
		hrefOf,
		roundHrefOf
	}: {
		done: ReadonlyArray<string>;
		hrefOf: (id: string) => string;
		roundHrefOf: (level: Level) => string;
	} = $props();

	let solved = $derived(TASKS.filter((task) => done.includes(task.id)).length);
	let next = $derived(TASKS.find((task) => !done.includes(task.id)) ?? TASKS[0]);
	// "Neu" only for who has solved something - for a beginner all is new
	const isNew = (id: string) => done.length > 0 && !done.includes(id) && NEW_TASKS.includes(id);

	// the board a card shows
	const previewOf = (task: Task): ReadonlyArray<string> =>
		'rows' in task ? task.rows : task.kind === 'pick' ? task.boards[task.open] : [];
</script>

<div class="welcome">
	<div class="mascot"><Mascot mood="happy" /></div>
	<div>
		<h1>{t('learn.title')}</h1>
		<p class="intro">{t('learn.intro')}</p>
	</div>
</div>

<div class="go">
	<!-- The address comes from resolve() (routes/lernen). -->
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a class="button button-primary start" href={hrefOf(next.id)}>
		{t(solved === 0 ? 'learn.start' : solved === TASKS.length ? 'learn.again' : 'learn.continue')}
	</a>
	<span class="muted">{t('learn.progress', { done: solved, total: TASKS.length })}</span>
</div>
{#if solved === TASKS.length}
	<div class="finished" role="status">
		<p>{t('learn.finished')}</p>
		<p>
			<a class="button" href={resolve('/nachspielen')}>{t('learn.goReplay')}</a>
			{#if !config.guestOnly}
				<a class="button" href={resolve('/spielen')}>{t('learn.goPlay')}</a>
			{/if}
		</p>
	</div>
{/if}

<ol class="chapters">
	{#each CHAPTERS as chapter (chapter.id)}
		{@const ready = chapter.tasks.filter((task) => done.includes(task.id)).length}
		<li class="panel">
			<details open={chapter.tasks.includes(next)}>
				<summary>
					<h2>
						{chapter.id}
						{t(`learn.chapter.${chapter.id}`)} <span class="muted">{chapter.size}</span>
					</h2>
					<span class="muted">
						{t('learn.taskOf', { number: ready, total: chapter.tasks.length })}
					</span>
				</summary>
				{#if chapter.id === 6}
					<!-- On your own: cards with a little board (on a phone one below the other). -->
					<ul class="cards">
						{#each chapter.tasks as task (task.id)}
							{@const ready = done.includes(task.id)}
							<li class="card">
								<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
								<a href={hrefOf(task.id)} class:ready>
									<span class="mini" aria-hidden="true">
										<Board board={fromRows(previewOf(task)).board} coordinates={false} />
									</span>
									<span class="title">
										{t(`learn.${task.id}.ask` as MessageKey)}
										{#if isNew(task.id)}<span class="new">{t('learn.new')}</span>{/if}
									</span>
									<span class="state">{t(ready ? 'learn.cardSolved' : 'learn.cardOpen')}</span>
								</a>
							</li>
						{/each}
					</ul>
					<div class="round">
						<h3>{t('learn.round.title')}</h3>
						<p class="muted">{t('learn.round.intro')}</p>
						<p class="levels">
							{#each ['easy', 'medium', 'hard'] as const as level, i (level)}
								<!-- The address comes from resolve() (routes/lernen). -->
								<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
								<a class="button" class:button-primary={i === 0} href={roundHrefOf(level)}>
									{t(`learn.round.${level}`)}
								</a>
							{/each}
						</p>
					</div>
				{:else}
					<ul class="tasks">
						{#each chapter.tasks as task, i (task.id)}
							{@const ready = done.includes(task.id)}
							<li>
								<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
								<a href={hrefOf(task.id)} class:ready>
									<span class="dot" aria-hidden="true">{ready ? '✓' : i + 1}</span>
									<span>
										{t(`learn.${task.id}.ask` as MessageKey)}
										{#if isNew(task.id)}<span class="new">{t('learn.new')}</span>{/if}
									</span>
									<span class="visually-hidden">
										– {t(ready ? 'learn.taskDone' : 'learn.taskOpen')}
									</span>
								</a>
							</li>
						{/each}
					</ul>
				{/if}
			</details>
		</li>
	{/each}
</ol>

<style>
	.round {
		margin-top: 16px;
	}

	.levels {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.levels a {
		text-decoration: none;
	}

	.new {
		margin-left: 6px;
		padding: 0 6px;
		border-radius: var(--radius-pill, 999px);
		background: var(--accent-soft);
		color: var(--accent-ink);
		font-size: 0.8em;
		font-weight: 600;
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(200px, 100%), 1fr));
		gap: 12px;
		padding: 0;
		list-style: none;
	}

	.card a {
		display: grid;
		gap: 6px;
		height: 100%;
		padding: 10px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-m, 8px);
		color: inherit;
		text-decoration: none;
	}

	.card a:hover,
	.card a:focus-visible {
		border-color: var(--accent);
	}

	.card .mini {
		display: block;
		max-width: 160px;
		pointer-events: none;
	}

	.card .state {
		color: var(--ink-soft);
		font-size: 0.9em;
	}

	.card a.ready .state {
		color: var(--accent);
		font-weight: 600;
	}

	.welcome {
		display: grid;
		grid-template-columns: clamp(80px, 12vw, 130px) minmax(0, 1fr);
		gap: clamp(12px, 2vw, 24px);
		align-items: center;
		max-width: 760px;
	}

	.intro {
		max-width: 60ch;
		font-size: 1.1em;
	}

	.go {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 18px;
		margin: 18px 0;
	}

	.start {
		padding: 12px 28px;
		font-size: 1.2em;
		text-decoration: none;
	}

	.finished {
		font-size: 1.1em;
		font-weight: 650;
	}

	.chapters {
		display: grid;
		gap: 12px;
		max-width: 760px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.chapters > li {
		padding: 14px 18px;
	}

	summary {
		display: flex;
		align-items: baseline;
		gap: 12px;
		cursor: pointer;
	}

	summary > .muted {
		margin-left: auto;
	}

	h2 {
		margin: 0;
		font-size: 1.1em;
	}

	h2 .muted {
		font-weight: normal;
		font-size: 0.85em;
	}

	.tasks {
		display: grid;
		gap: 4px;
		margin: 10px 0 0;
		padding: 0;
		list-style: none;
	}

	.tasks a {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 40px;
		padding: 4px 8px;
		border-radius: var(--radius-s);
		color: var(--ink);
		text-decoration: none;
	}

	.tasks a:hover,
	.tasks a:focus-visible {
		background: var(--accent-soft);
	}

	.dot {
		display: inline-grid;
		flex: none;
		place-items: center;
		width: 28px;
		height: 28px;
		border: 2px solid var(--accent);
		border-radius: 50%;
		font-size: 0.9em;
		font-weight: 650;
	}

	.ready .dot {
		background: var(--accent);
		color: var(--accent-ink);
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
</style>
