// The positions kept to repeat (Lernmomente), shared by the KataGo panel and
// the list on the Nachspielen page - both see a change at once.
import {
	forgetMoment,
	keepMoment,
	loadKeptMoments,
	type KeptMoment
} from '#lib/model/learningMoments.ts';

class KeptMoments {
	list: Array<KeptMoment> = $state.raw(
		typeof localStorage === 'undefined' ? [] : loadKeptMoments()
	);

	keep(moment: KeptMoment) {
		this.list = keepMoment(moment);
	}

	forget(game: string, move: number) {
		this.list = forgetMoment(game, move);
	}

	// Tests: read the storage again.
	reload() {
		this.list = loadKeptMoments();
	}
}

export const keptMoments = new KeptMoments();
