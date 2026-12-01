// "Meine Mannschaft" as reactive state (model/myTeam.ts): the names, the
// match-day switch, and the games waiting for the Brettübersicht because it
// was closed when they began (MyTeamWatcher, MyTeamBanner).
import {
	cleanPlayers,
	isMatchDay,
	loadMyTeam,
	saveMyTeam,
	today,
	type MyTeam
} from '#lib/model/myTeam.ts';

class MyTeamState {
	players: Array<string> = $state([]);
	matchDay: string | null = $state(null);
	// Games of the mates waiting for the overview (it was closed).
	pending: Array<number> = $state([]);
	// Games already brought (or waiting) this match day: never again, also
	// not after taking a board off with ×.
	readonly handled = new Set<number>();

	constructor() {
		if (typeof localStorage === 'undefined') return;
		const team = loadMyTeam();
		this.players = team.players;
		this.matchDay = team.matchDay;
	}

	private get team(): MyTeam {
		return { players: this.players, matchDay: this.matchDay };
	}

	isMatchDay(now: Date = new Date()): boolean {
		return isMatchDay(this.team, now);
	}

	setPlayers(names: Array<string>) {
		this.players = cleanPlayers(names);
		saveMyTeam(this.team);
	}

	setMatchDay(on: boolean) {
		this.matchDay = on ? today() : null;
		saveMyTeam(this.team);
		if (!on) {
			this.pending = [];
			this.handled.clear();
		}
	}
}

export const myTeam = new MyTeamState();
