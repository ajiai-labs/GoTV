import { describe, expect, it } from 'vitest';
import { exerciseGames } from './exerciseGames.ts';
import type { KeptMoment } from './learningMoments.ts';
import type { TrainedGame } from './trainingGames.ts';

const URL_1 = '/kgs-sgf/games/2026/12/1/kim-me.sgf';
const URL_2 = '/kgs-sgf/games/2026/12/2/kim-me.sgf';
const moment = (move: number, extra: Partial<KeptMoment> = {}): KeptMoment => ({
	game: 'url:' + URL_1,
	url: URL_1,
	title: 'me – kim',
	move,
	color: 'black',
	pointsLost: 4,
	savedAt: 1,
	...extra
});
const trained = (url: string, day: number, extra: Partial<TrainedGame> = {}): TrainedGame => ({
	url,
	me: 'me',
	timestamp: `2026-12-0${day}T10:00:00.000Z`,
	opponent: 'kim',
	color: 'black',
	size: 19,
	net: null,
	evaluatedAt: day,
	mistakes: [
		{ move: 21, points: 3 },
		{ move: 91, points: 12 }
	],
	...extra
});
const ALL = { phase: null, status: null, source: null };

describe('exerciseGames', () => {
	it('lists games newest first, with their exercises in order and how many sit', () => {
		const own = [trained(URL_2, 2), trained(URL_1, 1)];
		const games = exerciseGames([moment(90), moment(20, { box: 1 })], own, own, ALL);
		expect(games.map((game) => game.url)).toEqual([URL_2, URL_1]);
		// Without an exercise: still there, for the analysis.
		expect(games[0]).toMatchObject({ total: 0, known: 0, points: 15 });
		expect(games[1]).toMatchObject({ total: 2, known: 1, points: 15 });
		expect(games[1].moments.map((item) => item.move)).toEqual([20, 90]);
	});

	it('a part of the game: its exercises and points, games without a mistake there left out', () => {
		const own = [trained(URL_2, 2, { mistakes: [{ move: 91, points: 5 }] }), trained(URL_1, 1)];
		const games = exerciseGames([moment(90), moment(20)], own, own, { ...ALL, phase: 'opening' });
		expect(games).toHaveLength(1);
		expect(games[0]).toMatchObject({ url: URL_1, total: 1, points: 3 });
	});

	it('a learning state chosen: only its exercises, the progress stays that of the game', () => {
		const own = [trained(URL_2, 2), trained(URL_1, 1)];
		const list = [moment(20, { tried: 9 }), moment(90, { box: 1 }), moment(95)];
		const games = exerciseGames(list, own, own, { ...ALL, status: 'tried' });
		expect(games).toHaveLength(1);
		expect(games[0]).toMatchObject({ known: 1, total: 3 });
		expect(games[0].moments.map((item) => item.move)).toEqual([20]);
	});

	it('imported study material by its title, never counted as yours', () => {
		const file = trained('text:abc', 3, {
			material: true,
			imported: { black: 'Uli', white: 'Vera' }
		});
		const theirs = moment(20, {
			game: 'text:abc',
			url: null,
			title: 'Uli – Vera',
			material: true
		});
		const games = exerciseGames([moment(20), theirs], [file, trained(URL_1, 1)], [], ALL);
		expect(games.map((game) => game.title)).toEqual(['Uli – Vera', 'me – kim']);
		expect(games[0]).toMatchObject({ own: null, imported: true, points: null });
		expect(exerciseGames([moment(20), theirs], [file], [], { ...ALL, source: 'own' })).toHaveLength(
			1
		);
	});

	it('narrows to one kind of mistake (01.01.2027)', () => {
		const own = [trained(URL_2, 2), trained(URL_1, 1)];
		const games = exerciseGames([moment(20, { kind: 'cut' }), moment(90)], own, own, {
			...ALL,
			kind: 'cut'
		});
		expect(games.map((game) => game.moments.map((item) => item.move))).toEqual([[20]]);
	});
});
