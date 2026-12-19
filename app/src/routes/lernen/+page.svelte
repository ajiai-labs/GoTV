<script lang="ts">
	// Go lernen (docs/plan-go-lernen.md): how Go works, by placing stones.
	// ?a=1-3 opens a task; anything unknown there shows the overview.
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { isLearnKey, loadLearned, markLearned } from '#lib/model/learn/progress.ts';
	import { CHAPTERS, nextTask, prevTask, taskById } from '#lib/model/learn/tasks.ts';
	import HomeLink from '#lib/ui/HomeLink.svelte';
	import CourseOverview from '#lib/ui/learn/CourseOverview.svelte';
	import LessonTask from '#lib/ui/learn/LessonTask.svelte';
	import MixedRound from '#lib/ui/learn/MixedRound.svelte';
	import type { Level } from '#lib/model/learn/round.ts';

	let done = $state.raw(loadLearned());

	let task = $derived(taskById(page.url.searchParams.get('a')));
	// ?runde=easy|medium|hard: a round of "Alles gemischt"
	let round = $derived.by((): Level | null => {
		const level = page.url.searchParams.get('runde');
		return level === 'easy' || level === 'medium' || level === 'hard' ? level : null;
	});
	const roundHrefOf = (level: Level) => `${resolve('/lernen')}?runde=${level}`;
	let chapter = $derived(CHAPTERS.find((item) => !!task && item.tasks.includes(task)));
	// to the task before or after without solving (Nutzer 19.12.2026)
	let before = $derived(task && prevTask(task.id));
	let after = $derived(task && nextTask(task.id));

	const hrefOf = (id: string) => `${resolve('/lernen')}?a=${id}`;

	function onstorage(event: StorageEvent) {
		if (isLearnKey(event.key)) done = loadLearned();
	}

	function onNext() {
		if (!task) return;
		const next = nextTask(task.id);
		// The path comes from resolve(); only the query is added.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(next ? hrefOf(next.id) : resolve('/lernen')).catch(() => {});
	}
</script>

<!-- Solved in another tab, or a backup restored there. -->
<svelte:window {onstorage} />

<svelte:head>
	<title>{t('learn.pageTitle')}</title>
</svelte:head>

{#if round}
	<div class="top">
		<HomeLink />
		<span>{t('learn.title')} · {t('learn.round.title')}</span>
		<a class="button" href={resolve('/lernen')}>
			{t('learn.overview')}
		</a>
	</div>
	{#key round}
		<MixedRound level={round} />
	{/key}
{:else if task && chapter}
	<div class="top">
		<HomeLink />
		<span>{t('learn.title')} · {t(`learn.chapter.${chapter.id}`)}</span>
		<!-- The addresses come from resolve() (hrefOf). -->
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<nav class="steps" aria-label={t('learn.steps')}>
			{#if before}
				<a class="button" href={hrefOf(before.id)} aria-label={t('learn.prevTask')}>
					‹ {t('learn.prev')}
				</a>
			{/if}
			{#if after}
				<a class="button" href={hrefOf(after.id)} aria-label={t('learn.nextTask')}>
					{t('learn.forward')} ›
				</a>
			{/if}
		</nav>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
		<a class="button" href={resolve('/lernen')}>
			{t('learn.overview')}
		</a>
	</div>
	{#key task.id}
		<LessonTask
			{task}
			learned={done}
			number={chapter.tasks.indexOf(task) + 1}
			total={chapter.tasks.length}
			onDone={() => task && (done = markLearned(done, task.id))}
			{onNext}
		/>
	{/key}
{:else}
	<CourseOverview {done} {hrefOf} {roundHrefOf} />
{/if}

<style>
	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
		margin-bottom: 12px;
	}

	/* phone: the title keeps its line, the buttons go below */
	.top > span {
		flex: 1 1 12em;
	}

	.top .button {
		text-decoration: none;
	}

	.steps {
		display: flex;
		gap: 8px;
		margin-left: auto;
	}
</style>
