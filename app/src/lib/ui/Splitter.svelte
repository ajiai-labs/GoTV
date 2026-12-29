<script lang="ts">
	// A vertical handle between two columns that the user drags (mouse, touch,
	// pen) or moves with the arrow keys. It only reports; the parent turns the
	// pointer position or key step into its own value (percent, pixels, ...).
	// role="slider" (not "separator"): a draggable separator with a value is
	// announced as a slider, and keyboard users can operate it.
	let {
		label,
		valuenow,
		valuemin,
		valuemax,
		valuetext,
		onstart,
		onpointer,
		onkey
	}: {
		label: string;
		valuenow: number;
		valuemin: number;
		valuemax: number;
		valuetext?: string;
		// Where the pointer took hold (clientX), for whoever counts from there.
		onstart?: (clientX: number) => void;
		// Pointer position while dragging (clientX).
		onpointer: (clientX: number) => void;
		// Arrow keys: -1 / +1, Home/End: 'min' / 'max'.
		onkey: (step: -1 | 1 | 'min' | 'max') => void;
	} = $props();

	let dragging = $state(false);
	// The pointer that took hold: a second finger changes nothing.
	let held: number | null = null;

	function down(event: PointerEvent) {
		event.preventDefault();
		if (dragging) return;
		dragging = true;
		held = event.pointerId;
		onstart?.(event.clientX);
		const target = event.currentTarget as HTMLElement;
		// Keeps the drag when the pointer passes over an iframe or the board.
		target.setPointerCapture?.(event.pointerId);
	}

	function move(event: PointerEvent) {
		if (dragging && event.pointerId === held) onpointer(event.clientX);
	}

	function up(event: PointerEvent) {
		if (event.pointerId !== held) return;
		dragging = false;
		held = null;
		(event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);
	}

	function key(event: KeyboardEvent) {
		const steps: Record<string, -1 | 1 | 'min' | 'max'> = {
			ArrowLeft: -1,
			ArrowRight: 1,
			Home: 'min',
			End: 'max'
		};
		const step = steps[event.key];
		if (step === undefined) return;
		event.preventDefault();
		// The move bar of the game listens to the arrow keys too.
		event.stopPropagation();
		onkey(step);
	}
</script>

<div
	class="splitter"
	class:dragging
	role="slider"
	tabindex="0"
	aria-label={label}
	title={label}
	aria-orientation="horizontal"
	aria-valuenow={valuenow}
	aria-valuemin={valuemin}
	aria-valuemax={valuemax}
	aria-valuetext={valuetext}
	onpointerdown={down}
	onpointermove={move}
	onpointerup={up}
	onpointercancel={up}
	onkeydown={key}
>
	<!-- A capsule with ↔ (user, 06.12.2026: one must see it can be dragged). -->
	<span class="grip" aria-hidden="true"><span class="arrows">↔</span></span>
</div>

<style>
	.splitter {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 18px;
		cursor: col-resize;
		touch-action: none;
		border-radius: var(--radius-pill);
		outline: none;
	}

	.grip {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 14px;
		height: 56px;
		border-radius: 999px;
		background: var(--rule);
		color: var(--muted, #555);
	}

	.arrows {
		font-size: 11px;
		line-height: 1;
		transform: rotate(0deg);
		writing-mode: horizontal-tb;
		letter-spacing: -1px;
	}

	.splitter:hover .grip,
	.splitter:focus-visible .grip,
	.dragging .grip {
		background: var(--accent);
		color: var(--accent-ink, #fff);
	}

	.splitter:focus-visible .grip {
		box-shadow: 0 0 0 2px var(--focus, var(--accent));
	}

	/* Classic: a raised grip, pressed while dragging. */
	:global([data-design='oldschool']) .grip {
		border-radius: 0;
		border: 1px solid;
		border-color: var(--bevel-light, #fff) var(--bevel-dark, #808080) var(--bevel-dark, #808080)
			var(--bevel-light, #fff);
		background: var(--bevel-face, #ece9e2);
		color: #000;
	}

	:global([data-design='oldschool']) .dragging .grip {
		border-color: var(--bevel-dark, #808080) var(--bevel-light, #fff) var(--bevel-light, #fff)
			var(--bevel-dark, #808080);
	}
</style>
