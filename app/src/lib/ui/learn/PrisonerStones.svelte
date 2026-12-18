<script lang="ts">
	// The prisoners beside the board as small stones, like in the game window
	// (GamePlayersInfo). Black's prisoners are white stones and the other way
	// round. Stones look the same in every design, like the board.
	import { t } from '#lib/i18n/index.svelte.ts';

	let { black, white }: { black: number; white: number } = $props();

	const rows = $derived([
		{ side: 'black', stone: 'white', count: black },
		{ side: 'white', stone: 'black', count: white }
	] as const);
</script>

<div class="prisoners">
	{#each rows as row (row.side)}
		<p>
			<span>{t(`learn.prisoners.${row.side}`, { count: row.count })}</span>
			<span class="stones" aria-hidden="true">
				{#each { length: row.count }, i (i)}
					<span class="stone {row.stone}"></span>
				{/each}
			</span>
		</p>
	{/each}
</div>

<style>
	.prisoners p {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin: 2px 0;
	}

	.stones {
		display: inline-flex;
		flex-wrap: wrap;
		gap: 3px;
	}

	.stone {
		width: 14px;
		height: 14px;
		border-radius: 50%;
	}

	.stone.black {
		background: radial-gradient(circle at 35% 30%, #4a524e, #0c0e0d 70%);
	}

	.stone.white {
		background: radial-gradient(circle at 35% 30%, #ffffff, #d5dbd4 80%);
		box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.2);
	}
</style>
