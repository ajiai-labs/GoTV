// "Werte auf dem Brett" (KataGo panel, user 05.12.2026): KataGo's win rate
// and score lead in the candidate circles, or the ranks 1-5 as before.
// On by default, remembered in this browser (gotv.katagoValues).
const KEY = 'gotv.katagoValues';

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
