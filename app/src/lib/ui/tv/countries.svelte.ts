// The countries chosen for the calendar (model/countries.ts): one state for
// the calendar page, its subscription buttons and the cards.
import { COUNTRIES_KEY, parseCountries } from '#lib/model/countries.ts';

function load(): Array<string> {
	try {
		return parseCountries(localStorage.getItem(COUNTRIES_KEY));
	} catch {
		return []; // storage disabled
	}
}

class CountriesState {
	chosen: Array<string> = $state.raw(typeof localStorage === 'undefined' ? [] : load());

	set(codes: ReadonlyArray<string>) {
		this.chosen = [...new Set(codes)];
		try {
			localStorage.setItem(COUNTRIES_KEY, JSON.stringify(this.chosen));
		} catch {
			// not remembered without storage
		}
	}

	toggle(code: string) {
		this.set(
			this.chosen.includes(code)
				? this.chosen.filter((item) => item !== code)
				: [...this.chosen, code]
		);
	}

	// read again (Meine Daten restored, another window chose)
	reload() {
		this.chosen = load();
	}
}

export const countries = new CountriesState();
