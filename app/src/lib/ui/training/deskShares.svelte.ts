// How "Meine Partien" on KataGo-Training is divided (user, 29.12.2026: drag the
// small board bigger, as the normal one): the list's share of the box, and the
// board's share of what is left beside its text. Shares, not pixels, so both
// grow with the window; remembered in this browser.
class Share {
	current: number = $state(0);
	readonly #key: string;
	readonly min: number;
	readonly max: number;

	constructor(key: string, standard: number, min: number, max: number) {
		this.#key = key;
		this.min = min;
		this.max = max;
		this.current = standard;
		try {
			const kept = Number(localStorage.getItem(key));
			if (kept >= min && kept <= max) this.current = kept;
		} catch {
			// not remembered without storage
		}
	}

	// `min`/`max`: what fits now, so the grip never runs ahead of its line.
	set(value: number, min = this.min, max = this.max) {
		const low = Math.max(this.min, min);
		const high = Math.max(low, Math.min(this.max, max));
		this.current = Math.round(Math.min(high, Math.max(low, value)) * 1000) / 1000;
		try {
			localStorage.setItem(this.#key, String(this.current));
		} catch {
			// not remembered without storage
		}
	}

	step(step: -1 | 1 | 'min' | 'max', min = this.min, max = this.max) {
		if (step === 'min') this.set(this.min, min, max);
		else if (step === 'max') this.set(this.max, min, max);
		else this.set(this.current + step * 0.04, min, max);
	}
}

export const listShare = new Share('gotv.trainingListShare', 0.36, 0.15, 0.6);
// The list's smallest width and what the line beside it takes (TrainingToday).
export const LIST_MIN = 300;
export const LIST_LINE = 26;
// The box list and board share, in pixels; 0: the list is not beside the board.
export const desk = { width: 0 };

export const boardShare = new Share('gotv.trainingBoardShare', 0.62, 0.3, 0.85);
