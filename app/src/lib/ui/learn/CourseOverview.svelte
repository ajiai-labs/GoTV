<script lang="ts">
	// The chapters of "Go lernen": what is done, and every task to open - no
	// order to keep to. Chapters still to come are named, not hidden.
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { CHAPTERS, TASKS } from '#lib/model/learn/tasks.ts';

	let {
		done,
		finished,
		hrefOf
	}: {
		done: ReadonlyArray<string>;
		// just came from the last task
		finished: boolean;
		hrefOf: (id: string) => string;
	} = $props();

	const COMING: ReadonlyArray<{ id: number; size: string }> = [
		{ id: 2, size: '7×7' },
		{ id: 3, size: '7×7, 9×9' },
		{ id: 4, size: '9×9' },
		{ id: 5, size: '13×13' }
	];
	const chapterName = (id: number) => t(`learn.chapter.${id}` as MessageKey);

	let solved = $derived(TASKS.filter((task) => done.includes(task.id)).length);
	let next = $derived(TASKS.find((task) => !done.includes(task.id)) ?? TASKS[0]);
</script>

<h1>{t('learn.title')}</h1>
<p class="intro">{t('learn.intro')}</p>

<div class="go">
	<!-- The address comes from resolve() (routes/lernen). -->
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a class="button button-primary start" href={hrefOf(next.id)}>
		{t(solved === 0 ? 'learn.start' : solved === TASKS.length ? 'learn.again' : 'learn.continue')}
	</a>
	<span class="muted">{t('learn.progress', { done: solved, total: TASKS.length })}</span>
</div>
{#if finished}
	<p class="finished" role="status">{t('learn.finished')}</p>
{/if}

<ol class="chapters">
	{#each CHAPTERS as chapter (chapter.id)}
		<li class="panel">
			<h2>{chapter.id} {chapterName(chapter.id)} <span class="muted">{chapter.size}</span></h2>
			<ul class="tasks">
				{#each chapter.tasks as task, i (task.id)}
					{@const ready = done.includes(task.id)}
					<li>
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a href={hrefOf(task.id)} class:ready>
							<span class="dot" aria-hidden="true">{ready ? '✓' : i + 1}</span>
							<span>{t(`learn.${task.id}.ask` as MessageKey)}</span>
							<span class="visually-hidden">
								– {t(ready ? 'learn.taskDone' : 'learn.taskOpen')}
							</span>
						</a>
					</li>
				{/each}
			</ul>
		</li>
	{/each}
	{#each COMING as chapter (chapter.id)}
		<li class="panel coming">
			<h2>{chapter.id} {chapterName(chapter.id)} <span class="muted">{chapter.size}</span></h2>
			<span class="muted">{t('learn.soon')}</span>
		</li>
	{/each}
</ol>

<style>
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

	.coming {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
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
