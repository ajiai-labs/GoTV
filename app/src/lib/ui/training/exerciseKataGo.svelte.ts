// The exercise on the small board, for KataGo's box below it (user,
// 01.01.2027: no room beside the board - a box of its own, as wide as the
// page, between the board and "Wo deine Punkte bleiben"). The board tells the
// box what it shows, the box tells the board which line to draw.
import type { KataGoMove } from '#lib/model/KataGoEngine.ts';
import type { PlayerColor } from '#lib/model/types.ts';
import { trainingKataGo } from '#lib/ui/tv/kataGoBoardValues.svelte.ts';
import type { Training } from '#lib/ui/tv/training.svelte.ts';

class ExerciseKataGo {
	// null: no exercise on the small board
	training = $state.raw<Training | null>(null);
	// whose move it is
	color = $state<PlayerColor>('black');
	// which kept position it is
	exercise = $state.raw<{ game: string; move: number } | null>(null);
	// KataGo's line of a row: pointed at, or clicked
	pointed = $state.raw<KataGoMove | null>(null);
	clicked = $state.raw<KataGoMove | null>(null);

	// KataGo's answer, once it may show: you found the best move, asked for the
	// solution, or switched KataGo on for every answer.
	get analysis() {
		const training = this.training;
		if (!training?.answer?.rating) return null;
		return trainingKataGo.on || training.solutionShown ? training.analysis : null;
	}

	open(training: Training, exercise: { game: string; move: number; color: PlayerColor }) {
		this.training = training;
		this.color = exercise.color;
		this.exercise = { game: exercise.game, move: exercise.move };
		this.pointed = null;
		this.clicked = null;
	}

	// The next exercise may be open already.
	close(training: Training) {
		if (this.training !== training) return;
		this.training = null;
		this.pointed = null;
		this.clicked = null;
	}

	show(move: KataGoMove) {
		this.training?.showLine(null);
		this.clicked = this.clicked === move ? null : move;
	}
}

export const exerciseKataGo = new ExerciseKataGo();
