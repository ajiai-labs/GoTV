// "Turniere in der Nähe": your town and the period, remembered in this
// browser only, and the list of towns - 1 MB, loaded when it is first needed.
import {
	NEARBY_KEY,
	parseNearby,
	parseTowns,
	type Nearby,
	type NearbyMonths,
	type Town,
	type TownList
} from '#lib/model/towns.ts';
import { config } from '#lib/config.ts';

const TOWNS_URL = config.basePath + '/tv/towns.tsv';
const TOWNS_TIMEOUT_MS = 30_000;

function load(): Nearby {
	try {
		return parseNearby(localStorage.getItem(NEARBY_KEY));
	} catch {
		return parseNearby(null); // storage disabled
	}
}

class NearbyState {
	#chosen: Nearby = $state.raw(typeof localStorage === 'undefined' ? parseNearby(null) : load());
	towns: TownList | null = $state.raw(null);
	failed = $state(false);
	#loading = false;

	get town(): Town | null {
		return this.#chosen.town;
	}

	get months(): NearbyMonths {
		return this.#chosen.months;
	}

	setTown(town: Town | null) {
		this.#save({ ...this.#chosen, town });
	}

	setMonths(months: NearbyMonths) {
		this.#save({ ...this.#chosen, months });
	}

	// read again (Meine Daten restored, tests)
	reload() {
		this.#chosen = load();
	}

	async loadTowns() {
		if (this.towns || this.#loading) return;
		this.#loading = true;
		this.failed = false;
		try {
			const response = await fetch(TOWNS_URL, { signal: AbortSignal.timeout(TOWNS_TIMEOUT_MS) });
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			const list = parseTowns(await response.text());
			// a server that answers with the start page instead of the file
			if (!list.entries.length) throw new Error('no towns in the list');
			this.towns = list;
		} catch (err) {
			console.warn('[tv] Failed to load the list of towns:', err);
			this.failed = true;
		} finally {
			this.#loading = false;
		}
	}

	#save(next: Nearby) {
		this.#chosen = next;
		try {
			localStorage.setItem(NEARBY_KEY, JSON.stringify(next));
		} catch {
			// not remembered without storage
		}
	}
}

export const nearby = new NearbyState();
