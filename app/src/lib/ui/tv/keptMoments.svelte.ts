// The positions kept to repeat (Lernmomente), shared by the KataGo panel and
// the list on the Nachspielen page - both see a change at once.
import {
	forgetMoment,
	keepMadeMoments,
	keepMoment,
	loadKeptMoments,
	updateMoment,
	type KeptMoment
} from '#lib/model/learningMoments.ts';

class KeptMoments {
	list: Array<KeptMoment> = $state.raw(
		typeof localStorage === 'undefined' ? [] : loadKeptMoments()
	);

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

	// Tests: read the storage again.
	reload() {
		this.list = loadKeptMoments();
	}
}

export const keptMoments = new KeptMoments();
