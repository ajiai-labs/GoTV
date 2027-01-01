// "Werte auf dem Brett" (KataGo panel, user 05.12.2026): KataGo's win rate
// and score lead in the candidate circles, or the ranks 1-5 as before.
// On by default, remembered in this browser. New key on 05.12.2026 (user:
// on by default): a "0" saved under the old key gotv.katagoValues while
// trying the switch out is not taken over.
const KEY = 'gotv.katagoBoardValues';

function load(): boolean {
	try {
		return localStorage.getItem(KEY) !== '0';
	} catch {
		return true; // storage disabled
	}
}

class KataGoBoardValues {
	on: boolean = $state(typeof localStorage === 'undefined' ? true : load());

	set(on: boolean) {
		this.on = on;
		try {
			localStorage.setItem(KEY, on ? '1' : '0');
		} catch {
			// not remembered without storage
		}
	}
}

export const kataGoBoardValues = new KataGoBoardValues();

// "Gebietskarte" (KataGo panel, user 05.12.2026): KataGo's ownership as
// squares on the board. Off by default, remembered in this browser.
const OWNERSHIP_KEY = 'gotv.katagoOwnership';

class KataGoOwnershipMap {
	on: boolean = $state(
		typeof localStorage === 'undefined' ? false : readFlag(OWNERSHIP_KEY, false)
	);

	set(on: boolean) {
		this.on = on;
		try {
			localStorage.setItem(OWNERSHIP_KEY, on ? '1' : '0');
		} catch {
			// not remembered without storage
		}
	}
}

function readFlag(key: string, fallback: boolean): boolean {
	try {
		const value = localStorage.getItem(key);
		return value === null ? fallback : value === '1';
	} catch {
		return fallback;
	}
}

export const kataGoOwnershipMap = new KataGoOwnershipMap();

// "Weiterrechnen" (KataGo panel, user 05.12.2026): KataGo keeps searching
// the shown position in growing steps, the values get more exact. Off by
// default (it keeps the computer busy), remembered in this browser.
const CONTINUE_KEY = 'gotv.katagoContinue';

class KataGoContinue {
	on: boolean = $state(typeof localStorage === 'undefined' ? false : readFlag(CONTINUE_KEY, false));

	set(on: boolean) {
		this.on = on;
		try {
			localStorage.setItem(CONTINUE_KEY, on ? '1' : '0');
		} catch {
			// not remembered without storage
		}
	}
}

export const kataGoContinue = new KataGoContinue();

// "Wo gehen die Punkte verloren?" (07.12.2026): the difference of KataGo's
// ownership after its best move and after the game's move. Off by default.
const SWING_KEY = 'gotv.katagoSwing';

class KataGoSwing {
	on: boolean = $state(typeof localStorage === 'undefined' ? false : readFlag(SWING_KEY, false));

	set(on: boolean) {
		this.on = on;
		try {
			localStorage.setItem(SWING_KEY, on ? '1' : '0');
		} catch {
			// not remembered without storage
		}
	}
}

export const kataGoSwing = new KataGoSwing();

// "KataGo-Analyse" beside the small board of KataGo-Training (user,
// 01.01.2027): KataGo's moves after every answer. Off by default.
const TRAINING_KEY = 'gotv.trainingKataGo';

class TrainingKataGoSwitch {
	on: boolean = $state(typeof localStorage === 'undefined' ? false : readFlag(TRAINING_KEY, false));

	set(on: boolean) {
		this.on = on;
		try {
			localStorage.setItem(TRAINING_KEY, on ? '1' : '0');
		} catch {
			// not remembered without storage
		}
	}

	// The browser's storage changed underneath (tests).
	reload() {
		this.on = readFlag(TRAINING_KEY, false);
	}
}

export const trainingKataGo = new TrainingKataGoSwitch();
