<script lang="ts">
	import type { Mood } from './timers.ts';

	// The GoTV mascot (draft A, chosen by the user on 15.12.2026): the logo come
	// alive, a board as a TV with two stones as eyes. Only a picture - what it
	// feels is always said in words beside it.
	let { mood = 'calm' }: { mood?: Mood } = $props();

	const EYES = [116, 204];
	const GAZE: Record<Mood, [number, number]> = {
		happy: [4, 2],
		thinks: [11, -12],
		oops: [0, 5],
		calm: [-5, 1]
	};
	const ARMS: Record<Mood, string> = {
		happy: 'M58 200Q26 214 34 246M262 190Q300 176 296 132',
		thinks: 'M58 200Q26 214 34 246M262 208Q298 226 246 246',
		oops: 'M58 190Q18 190 16 158M262 190Q302 190 304 158',
		calm: 'M58 200Q26 214 34 246M262 200Q294 214 286 246'
	};
	const MOUTHS: Record<Mood, string> = {
		happy: 'M134 222Q160 252 186 222',
		thinks: 'M147 230Q164 222 178 226',
		oops: 'M160 227a4.5 6 0 1 0 .1 0',
		calm: 'M142 226Q160 240 178 226'
	};
	let [dx, dy] = $derived(GAZE[mood]);
</script>

<svg
	class="mascot"
	class:hop={mood === 'happy'}
	data-mood={mood}
	viewBox="0 0 320 340"
	aria-hidden="true"
>
	<ellipse class="shadow" cx="160" cy="322" rx="92" ry="9" />
	<g class="body">
		<g class="limbs">
			<path d="M124 276V310H106M196 276V310H214" />
			<path d={ARMS[mood]} />
			<path class="thin" d="M160 92L123 44M160 92L197 44" />
		</g>
		<circle class="knob" cx="123" cy="44" r="10" />
		<circle class="lamp" cx="197" cy="44" r="10" />
		<rect class="wood" x="52" y="88" width="216" height="190" rx="40" />
		<path class="grid" d="M106 94V272M160 94V272M214 94V272M58 140H262M58 184H262M58 228H262" />
		{#each EYES as x (x)}
			<circle class="eye" cx={x} cy="168" r="31" />
			<circle class="pupil" cx={x + dx} cy={168 + dy} r="15.5" />
			<circle class="glint" cx={x + dx + 5} cy={168 + dy - 5.5} r="4.6" />
		{/each}
		<path class="mouth" d={MOUTHS[mood]} />
		{#if mood === 'happy'}
			<circle class="stone" cx="297" cy="116" r="21" />
			<circle class="glint soft" cx="290" cy="109" r="5" />
		{/if}
	</g>
</svg>

<style>
	/* The logo's own colours in every design; only the outline turns light on
	   dark ground. */
	.mascot {
		--dark: #1b1d23;
		--cream: #f4f1ea;
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.shadow {
		fill: #000;
		opacity: 0.12;
	}

	.limbs,
	.mouth,
	.grid {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.limbs {
		stroke: var(--ink);
		stroke-width: 12;
	}

	.thin {
		stroke-width: 10;
	}

	.knob {
		fill: var(--ink);
	}

	.lamp {
		fill: #ff5a3c;
	}

	.wood {
		fill: #dda654;
		stroke: var(--ink);
		stroke-width: 11;
	}

	.grid {
		stroke: #3b2a14;
		stroke-opacity: 0.28;
		stroke-width: 4;
	}

	.eye {
		fill: var(--cream);
		stroke: var(--dark);
		stroke-width: 5;
	}

	.pupil {
		fill: var(--dark);
	}

	.glint {
		fill: var(--cream);
	}

	.soft {
		opacity: 0.35;
	}

	.mouth {
		stroke: var(--dark);
		stroke-width: 10;
	}

	.stone {
		fill: var(--dark);
		stroke: var(--ink);
		stroke-width: 4;
	}

	@media (prefers-reduced-motion: no-preference) {
		.hop .body {
			animation: hop 0.45s ease-out 2;
		}
	}

	@keyframes hop {
		40% {
			transform: translateY(-26px);
		}
	}
</style>
