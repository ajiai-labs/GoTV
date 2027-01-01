import { innerHeight } from 'svelte/reactivity/window';

// How "Meine Partien" on KataGo-Training is divided (user, 29.12.2026: drag the
// small board to the side and down, as the normal one, up to its largest size).
// The board counts first: it may grow to the window's height; the page gets
// wider for it, then the list gives way. Remembered in this browser, as shares
// of the window's height and the page's width, so both grow with the window.
const BOARD_KEY = 'gotv.trainingBoardHeight';
const LIST_KEY = 'gotv.trainingListShare';

// What stays visible beside the board's height.
const AROUND = 60;
const BOARD_MIN = 240;
const LIST_MIN = 300;
const LIST_SHARE_MAX = 0.6;
// The line between list and board, with its gaps (TrainingToday.svelte).
const LIST_LINE = 26;
// The grip and the text beside the board: at least, and where there is room.
const SIDE_MIN = 210;
const SIDE = 280;
// The grip beside the board (SmallBoard.svelte).
const GRIP = 18;
// KataGo's box as a column beside the board: from this width on, and this wide
// where the window has the room.
const KATAGO_MIN = 360;
const KATAGO = 480;
// Without the list: from this width on the text is beside the board.
const SPLIT_MIN = 540;

function load(key: string): number | null {
	try {
		const kept = Number(localStorage.getItem(key));
		return kept > 0 && kept <= 1 ? kept : null;
	} catch {
		return null; // not remembered without storage
	}
}

function save(key: string, value: number) {
	try {
		localStorage.setItem(key, value.toFixed(3));
	} catch {
		// not remembered without storage
	}
}

class Desk {
	// The box of list and board: its width on a page of normal width, and on one
	// as wide as the window (TrainingToday measures them).
	base: number = $state(0);
	room: number = $state(0);
	// The list stands beside the board.
	beside: boolean = $state(false);
	// An exercise is on the small board: KataGo's box belongs to it.
	exercise: boolean = $state(false);

	#board: number | null = $state(load(BOARD_KEY));
	#list: number = $state(load(LIST_KEY) ?? 0.36);

	#height = $derived(Math.max(BOARD_MIN, (innerHeight.current ?? 800) - AROUND));
	#line = $derived(this.beside ? LIST_LINE : 0);
	#listMin = $derived(this.beside ? LIST_MIN : 0);
	#listWanted = $derived(
		this.beside ? Math.max(LIST_MIN, Math.min(LIST_SHARE_MAX, this.#list) * this.base) : 0
	);

	// Text beside the board, with the grips; else below it and no grips. Beside
	// the list always where all three fit (Sol's review, 29.12.2026: a wider
	// list made the board jump to the whole width).
	readonly split = $derived(
		this.room >= (this.beside ? LIST_MIN + LIST_LINE + SIDE_MIN + BOARD_MIN : SPLIT_MIN)
	);
	readonly boardMin = BOARD_MIN;
	readonly boardMax = $derived(
		Math.max(
			BOARD_MIN,
			Math.floor(Math.min(this.#height, this.room - this.#line - this.#listMin - SIDE_MIN))
		)
	);
	// Never dragged: what fits well on a page of normal width.
	#boardWanted = $derived(
		this.#board === null
			? Math.min(this.#height / 2, this.base - this.#line - this.#listWanted - SIDE)
			: this.#board * this.#height
	);
	readonly board = $derived(
		Math.round(Math.max(BOARD_MIN, Math.min(this.boardMax, this.#boardWanted)))
	);
	// The room for a column beside list and board as they are (user, 01.01.2027).
	// From the window, never from the page's width, which follows from it.
	#column = $derived(this.room - this.#line - this.#listWanted - this.board - GRIP);
	// KataGo's box right of the board; else below the whole of it.
	readonly kataGoBeside = $derived(
		this.beside && this.split && this.exercise && this.#column >= KATAGO_MIN
	);
	readonly width = $derived(
		Math.min(
			this.room,
			Math.max(
				this.base,
				this.board +
					(this.kataGoBeside ? GRIP + Math.min(KATAGO, this.#column) : SIDE) +
					this.#line +
					this.#listWanted
			)
		)
	);
	readonly listMin = LIST_MIN;
	readonly listMax = $derived(
		Math.max(
			LIST_MIN,
			Math.floor(
				Math.min(LIST_SHARE_MAX * this.base, this.room - this.#line - SIDE_MIN - BOARD_MIN)
			)
		)
	);
	readonly list = $derived(
		Math.round(
			Math.max(
				this.#listMin,
				Math.min(this.#listWanted, this.width - this.#line - SIDE_MIN - this.board)
			)
		)
	);

	setBoard(pixels: number) {
		// At its largest already: a bigger size from a wider window stays.
		if (pixels >= this.boardMax && this.#boardWanted >= this.boardMax) return;
		const size = Math.min(this.boardMax, Math.max(BOARD_MIN, pixels));
		this.#board = Math.min(1, size / this.#height);
		save(BOARD_KEY, this.#board);
	}

	// A wider list takes from the board only once the page cannot get wider.
	setList(pixels: number) {
		if (!this.base) return;
		if (pixels >= this.listMax && this.#listWanted >= this.listMax) return;
		const size = Math.min(this.listMax, Math.max(LIST_MIN, pixels));
		const left = this.room - this.#line - SIDE_MIN - size;
		if (this.board > left) this.setBoard(left);
		this.#list = size / this.base;
		save(LIST_KEY, this.#list);
	}

	// For tests: as if never dragged.
	reset() {
		this.#board = null;
		this.#list = 0.36;
	}
}

export const desk = new Desk();
