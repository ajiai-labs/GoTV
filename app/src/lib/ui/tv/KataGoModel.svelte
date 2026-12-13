<script lang="ts">
	// "KataGo-Modell" (user, 13.12.2026), the same in the training and on
	// Nachspielen: the small net, the strong b18, or a file of your own - which
	// one is used, what it computes on, what is kept on this device.
	import { onMount } from 'svelte';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { hasGraphicsCard } from '#lib/model/gpu.ts';
	import type { NetChoice, NetSlot } from '#lib/model/kataGoNet.ts';
	import {
		kataGoNet,
		removeKataGoNet,
		restoreKataGoNet,
		useKeptKataGoNet,
		useSmallKataGoNet
	} from './kataGoNet.svelte.ts';
	import KataGoModelStatus from './KataGoModelStatus.svelte';
	import NetFileButton from './NetFileButton.svelte';
	import StrongNetGet from './StrongNetGet.svelte';

	// an evaluation of several games is under way: not another net now
	let { disabled = false }: { disabled?: boolean } = $props();

	const uid = $props.id();
	let graphicsCard: boolean | null = $state(null);
	onMount(() => {
		void restoreKataGoNet();
		void hasGraphicsCard().then((found) => (graphicsCard = found));
	});

	let kept = $derived<Record<NetChoice, boolean>>({
		small: true,
		// without storage: the one in use
		strong: kataGoNet.strong || kataGoNet.choice === 'strong',
		own: !!kataGoNet.own || kataGoNet.choice === 'own'
	});
	let ownName = $derived(kataGoNet.choice === 'own' ? kataGoNet.name : kataGoNet.own);

	function choose(choice: NetChoice) {
		if (choice === 'small') useSmallKataGoNet();
		else void useKeptKataGoNet(choice);
	}
</script>

{#snippet option(choice: NetChoice, name: string, hint: string)}
	<label class:off={!kept[choice]}>
		<input
			type="radio"
			name="{uid}-model"
			checked={kataGoNet.choice === choice}
			disabled={disabled || !kept[choice]}
			onchange={() => choose(choice)}
		/>
		<strong>{name}</strong>
		<span class="muted">{hint}</span>
	</label>
{/snippet}

{#snippet remove(slot: NetSlot, name: string)}
	{#if slot === 'strong' ? kataGoNet.strong : kataGoNet.own}
		<button
			type="button"
			class="link"
			{disabled}
			aria-label={t('replay.model.removeThis', { name })}
			onclick={() => void removeKataGoNet(slot)}
		>
			{t('replay.model.remove')}
		</button>
	{/if}
{/snippet}

<div class="model" role="radiogroup" aria-label={t('replay.model.title')}>
	<div class="row">
		{@render option('small', t('replay.model.small'), t('replay.model.smallHint'))}
	</div>
	<div class="row">
		{@render option(
			'strong',
			t('replay.model.strong'),
			graphicsCard === false ? t('replay.model.strongSlow') : t('replay.model.strongHint')
		)}
		{#if kept.strong}
			{@render remove('strong', t('replay.model.strong'))}
		{:else if !disabled}
			<StrongNetGet />
		{/if}
	</div>
	<div class="row">
		{@render option('own', t('replay.model.own'), ownName ?? t('replay.model.ownHint'))}
		{#if !disabled}<NetFileButton label={t('replay.model.chooseOwn')} />{/if}
		{@render remove('own', t('replay.model.own'))}
	</div>
	<KataGoModelStatus />
</div>

<style>
	.model {
		display: flex;
		flex-direction: column;
		gap: 8px;
		width: 100%;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 12px;
	}

	label {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 2px 6px;
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.off {
		cursor: default;
	}

	.link {
		padding: 0;
		border: 0;
		background: none;
		color: var(--accent);
		font: inherit;
		font-size: 0.94em;
		text-decoration: underline;
		cursor: pointer;
	}

	.link:disabled {
		opacity: 0.5;
		cursor: default;
	}
</style>
