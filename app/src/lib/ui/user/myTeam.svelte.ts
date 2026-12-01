// "Meine Mannschaft" as reactive state (model/myTeam.ts): the switch from the
// settings, the four names, the match-day switch, and the games waiting for
// the Brettübersicht because it was closed when they began (MyTeamWatcher,
// MyTeamBanner).
import {
	MY_TEAM_KEY,
	MY_TEAM_MAX,
	addPlayer,
	cleanPlayers,
	isInTeam,
	isMatchDay,
	loadMyTeam,
	removePlayer,
	saveMyTeam,
	today,
	type MyTeam
} from '#lib/model/myTeam.ts';

class MyTeamState {
	enabled: boolean = $state(false);
	players: Array<string> = $state([]);
	matchDay: string | null = $state(null);
	// Games of the mates waiting for the overview (it was closed).
	pending: Array<number> = $state([]);
	// Games already brought (or waiting) this match day: never again, also
	// not after taking a board off with ×.
	readonly handled = new Set<number>();

	constructor() {
		if (typeof localStorage === 'undefined') return;
		this.reload();
		// Changed in another GoTV window (a profile in a game window, the
		// settings in a tab): the main window's watcher follows (review
		// 01.12.2026).
		if (typeof window !== 'undefined') {
			window.addEventListener('storage', (event) => {
				if (event.key === MY_TEAM_KEY || event.key === null) this.reload();
			});
		}
	}

	reload() {
		const team = loadMyTeam();
		this.enabled = team.enabled;
		this.players = team.players;
		this.matchDay = team.matchDay;
	}

	private get team(): MyTeam {
		return { enabled: this.enabled, players: this.players, matchDay: this.matchDay };
	}

	get full(): boolean {
		return this.players.length >= MY_TEAM_MAX;
	}

	has(name: string | null | undefined): boolean {
		return isInTeam(this.players, name);
	}

	isMatchDay(now: Date = new Date()): boolean {
		return isMatchDay(this.team, now);
	}

	// Games come in by themselves only for one of the four accounts.
	bringsGamesFor(me: string | null | undefined, now: Date = new Date()): boolean {
		return this.enabled && this.isMatchDay(now) && this.has(me);
	}

	setEnabled(on: boolean) {
		this.enabled = on;
		saveMyTeam(this.team);
		if (!on) this.setMatchDay(false);
	}

	setPlayers(names: Array<string>) {
		this.players = cleanPlayers(names);
		saveMyTeam(this.team);
	}

	add(name: string) {
		this.players = addPlayer(this.players, name);
		saveMyTeam(this.team);
	}

	remove(name: string) {
		this.players = removePlayer(this.players, name);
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
