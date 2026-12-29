// The positions kept to repeat (Lernmomente), shared by the KataGo panel and
// the list on the Nachspielen page - both see a change at once.
import {
	confirmFinished,
	forgetMoment,
	keepMadeMoments,
	keepMoment,
	loadKeptMoments,
	markTried,
	updateMoment,
	type KeptMoment
} from '#lib/model/learningMoments.ts';

class KeptMoments {
	list: Array<KeptMoment> = $state.raw(
		typeof localStorage === 'undefined' ? [] : loadKeptMoments()
	);

	constructor() {
		// Kept or answered in another window.
		globalThis.window?.addEventListener('storage', (event) => {
			if (event.key === null || event.key === 'gotv.reviewMoments') this.reload();
		});
	}

	keep(moment: KeptMoment) {
		this.list = keepMoment(moment);
	}

	// Exercises made from an own game (KataGo-Training).
	addMade(moments: Array<KeptMoment>) {
		this.list = keepMadeMoments(moments);
	}

	forget(game: string, move: number) {
		this.list = forgetMoment(game, move);
	}

	update(moment: KeptMoment) {
		this.list = updateMoment(moment);
	}

	markTried(game: string, move: number) {
		this.list = markTried(game, move, Date.now());
	}

	confirmFinished(game: string) {
		this.list = confirmFinished(game);
	}

	// Reads the storage again.
	reload() {
		this.list = loadKeptMoments();
	}
}

export const keptMoments = new KeptMoments();
