import type { AppState, KgsMessage } from './types';
// TV viewers share channel subscriptions without changing Watch/Play navigation.
export class TvGameSubscriptions {
	_getState: () => AppState;
	_send: (arg0: KgsMessage) => any;
	_entries: Record<
		number,
		{
			count: number;
			owned: boolean;
		}
	> = {};
	_released: Record<number, boolean> = {};
	_pendingUnjoins: Record<number, boolean> = {};

	// Shown in another window as well (AppActions onViewGame, e.g. the stream
	// window's board): a TV board letting go must not unjoin it (Codex review,
	// 13.12.2026).
	_viewed: (gameId: number) => boolean;

	constructor(
		getState: () => AppState,
		send: (arg0: KgsMessage) => any,
		viewed: (gameId: number) => boolean = () => false
	) {
		this._getState = getState;
		this._send = send;
		this._viewed = viewed;
	}

	// A TV board observes it (the other way round: windows ask before leaving).
	observes(gameId: number): boolean {
		return !!this._entries[gameId];
	}

	_online(): boolean {
		const state = this._getState();

		return !!(
			state.currentUser &&
			state.clientState.status === 'loggedIn' &&
			state.clientState.network === 'online'
		);
	}

	_inUse(gameId: number): boolean {
		const state = this._getState();

		return (
			state.watchGameId === gameId ||
			state.playGameId === gameId ||
			state.reviewGameId === gameId ||
			this._viewed(gameId)
		);
	}

	sync() {
		if (!this._online()) {
			return;
		}

		for (const key of Object.keys(this._pendingUnjoins)) {
			const gameId = Number(key);
			delete this._pendingUnjoins[gameId];

			if (!this._entries[gameId] && !this._inUse(gameId)) {
				this._send({
					type: 'UNJOIN_REQUEST',
					channelId: gameId
				});
			}
		}
	}

	observe(gameId: number): () => void {
		if (!this._online()) {
			return () => {};
		}

		let entry = this._entries[gameId];

		if (!entry) {
			const membership = this._getState().channelMembership[gameId];

			const owned =
				!this._inUse(gameId) && (!membership || membership.stale || !!this._released[gameId]);
			entry = {
				count: 0,
				owned
			};
			this._entries[gameId] = entry;
			delete this._released[gameId];
			delete this._pendingUnjoins[gameId];

			if (owned) {
				this._send({
					type: 'JOIN_REQUEST',
					channelId: gameId
				});
			}
		}

		entry.count++;
		let released = false;
		return () => {
			if (released) {
				return;
			}

			released = true;
			entry.count--;

			if (entry.count === 0) {
				delete this._entries[gameId];

				if (entry.owned && !this._inUse(gameId)) {
					// A quick reopen must JOIN even before the old UNJOIN is received.
					this._released[gameId] = true;

					if (this._online()) {
						this._send({
							type: 'UNJOIN_REQUEST',
							channelId: gameId
						});
					} else {
						this._pendingUnjoins[gameId] = true;
					}
				}
			}
		};
	}
}
