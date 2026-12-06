import type { AppState, GameSummary } from '#lib/model/types.ts';
import { isGamePlayer, isGamePlaying } from './tree.ts';

// Your own running KGS game (joined, you are a player, not over): while it
// runs, nothing may cut the KGS connection - no update of the script
// installation, no restart, no reload (user, 28.11.2026: he plays in GoTV
// while it updates, and tests its stability that way).
export function hasOwnRunningGame(state: AppState): boolean {
	const me = state.currentUser?.name;
	if (!me) return false;
	return Object.values(state.gamesById).some(
		(game) =>
			!!game &&
			!!state.channelMembership[game.id] &&
			!!game.players &&
			isGamePlayer(me, game.players) &&
			isGamePlaying(game)
	);
}

// Is this game your own running one? (A game window with it stays open when
// the main window closes - windowFamily.ts.)
export function isOwnRunningGame(state: AppState, gameId: number): boolean {
	const me = state.currentUser?.name;
	const game = state.gamesById[gameId];
	return !!me && !!game?.players && isGamePlayer(me, game.players) && isGamePlaying(game);
}

// The channel of an archive entry that runs right now (user, 06.12.2026: a
// click on "Läuft gerade" in the profile did nothing - the archive only knows
// a game by its time stamp, and joining by time stamp a game GoTV already
// shows changes nothing). The running game with the same two players, your
// own game first; null if GoTV does not have it.
export function runningChannelOf(state: AppState, summary: GameSummary): number | null {
	const white = summary.players.white?.name.toLowerCase();
	const black = summary.players.black?.name.toLowerCase();
	if (!white || !black) return null;
	const found = Object.values(state.gamesById).filter(
		(game) =>
			!!game &&
			isGamePlaying(game) &&
			game.players?.white?.name.toLowerCase() === white &&
			game.players?.black?.name.toLowerCase() === black
	);
	const own = found.find((game) => game.id === state.playGameId);
	return (own ?? found[0])?.id ?? null;
}
