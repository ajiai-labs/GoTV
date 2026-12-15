// "Go lernen" in the main menu, chosen in Einstellungen (gotv.learnMenu): on
// unless switched off - who knows the rules does not need it (user,
// 15.12.2026). Only the menu item: address, progress and course stay.
const STORAGE_KEY = 'gotv.learnMenu';

function load(): boolean {
	try {
		return localStorage.getItem(STORAGE_KEY) !== '0';
	} catch {
		return true; // storage disabled
	}
}

class LearnMenuState {
	shown: boolean = $state(typeof localStorage === 'undefined' ? true : load());

	set(shown: boolean) {
		this.shown = shown;
		try {
			localStorage.setItem(STORAGE_KEY, shown ? '1' : '0');
		} catch {
			// not remembered without storage
		}
	}
}

export const learnMenu = new LearnMenuState();
