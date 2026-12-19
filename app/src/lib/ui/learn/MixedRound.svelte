<script lang="ts">
	// "Alles gemischt" (docs/plan-go-lernen-ausbau.md): five positions of one
	// level from the pool, without saying the theme. Solved is the right answer
	// without "Zeig es mir" (a failed try or a hint is fine); missed is "Zeig es
	// mir" or leaving. Each position counts once, when it is left. The round
	// never counts for the course.
	import { onDestroy, untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { config } from '#lib/config.ts';
	import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import { POOL, poolItem } from '#lib/model/learn/pool.ts';
	import { loadResults, saveResult } from '#lib/model/learn/progress.ts';
	import { drawRound, type Level } from '#lib/model/learn/round.ts';
	import FillLesson from './FillLesson.svelte';
	import Mascot from './Mascot.svelte';
	import MoveLesson from './MoveLesson.svelte';

	let { level }: { level: Level } = $props();

	type Mark = { id: string; solved: boolean; tip: boolean };

	const draw = () => drawRound(level, loadResults(), Math.random, POOL);
	let ids = $state.raw<Array<string>>(untrack(draw));
	let index = $state(0);
	let marks = $state.raw<Array<Mark>>([]);
	// how the shown position went so far
	let solved = $state(false);
	let tip = $state(false);
	let shown = $state(false);
	// a missed one looked at again from the summary (counts nothing)
	let again = $state<string | null>(null);

	let item = $derived(poolItem(again ?? ids[index] ?? null));
	let finished = $derived(index >= ids.length);

	// The shown position counts - once: when solved, else when it is left.
	function count() {
		const id = ids[index];
		if (!id || marks.some((mark) => mark.id === id)) return;
		const mark = { id, solved: solved && !shown, tip };
		marks = [...marks, mark];
		saveResult(id, { solved: mark.solved, tip, at: Date.now() });
	}

	function next() {
		if (again) {
			again = null;
			return;
		}
		count();
		index++;
		solved = tip = shown = false;
	}

	function newRound() {
		ids = draw();
		index = 0;
		marks = [];
		solved = tip = shown = false;
	}

	// leaving in the middle: the open position is missed - also when the tab is
	// closed or reloaded, where onDestroy does not run
	const leave = () => {
		if (!again && !finished) count();
	};
	onDestroy(leave);

	let lesson = $derived({
		number: index + 1,
		total: ids.length,
		// solved counts at once: a reload before "Weiter" must not lose it (Codex)
		onDone: () => {
			if (again) return;
			solved = true;
			count();
		},
		onNext: next,
		onTip: () => (tip = true),
		onShowMe: () => (shown = true)
	});
	let clean = $derived(marks.filter((mark) => mark.solved && !mark.tip).length);
</script>

<svelte:window onpagehide={leave} />

{#if item && (!finished || again)}
	{#key `${again ?? ''}${index}`}
		<div data-pool={item.id}>
			{#if item.task.kind === 'move'}
				<MoveLesson task={item.task} {...lesson} />
			{:else}
				<FillLesson task={item.task} {...lesson} />
			{/if}
		</div>
	{/key}
{:else}
	<div class="summary">
		<div class="mascot"><Mascot mood={clean === marks.length ? 'happy' : 'calm'} /></div>
		<div>
			<h1>{t('learn.round.title')}</h1>
			<p class="result" role="status">
				{t('learn.round.summary', {
					solved: marks.filter((mark) => mark.solved).length,
					total: marks.length,
					clean
				})}
			</p>
			{#if marks.some((mark) => !mark.solved)}
				<p>{t('learn.round.missed')}</p>
				<ul class="missed">
					{#each marks.filter((mark) => !mark.solved) as mark (mark.id)}
						{@const missed = poolItem(mark.id)}
						<li>
							<span>
								{missed ? t(`learn.${missed.task.text ?? missed.id}.ask` as MessageKey) : mark.id}
							</span>
							<button type="button" class="button" onclick={() => (again = mark.id)}>
								{t('learn.round.again')}
							</button>
						</li>
					{/each}
				</ul>
			{/if}
			<p class="buttons">
				<button type="button" class="button button-primary" onclick={newRound}>
					{t('learn.round.more')}
				</button>
			</p>
			<p class="muted">{t('learn.round.goOn')}</p>
			<p class="buttons">
				<a class="button" href={resolve('/nachspielen')}>{t('learn.goReplay')}</a>
				{#if !config.guestOnly}
					<a class="button" href={resolve('/spielen')}>{t('learn.goPlay')}</a>
				{/if}
			</p>
		</div>
	</div>
{/if}

<style>
	.summary {
		display: grid;
		grid-template-columns: clamp(80px, 12vw, 130px) minmax(0, 1fr);
		gap: clamp(12px, 2vw, 24px);
		align-items: start;
		max-width: 760px;
	}

	.result {
		font-size: 1.2em;
		font-weight: 600;
	}

	.missed {
		display: grid;
		gap: 6px;
		padding: 0;
		list-style: none;
	}

	.missed li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}

	.buttons a {
		text-decoration: none;
	}
</style>
