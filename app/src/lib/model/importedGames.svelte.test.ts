// The web version's copies (IndexedDB) and taking a game out of the training
// per account (Codex review, 13.12.2026).
import { clear } from 'idb-keyval';
import { beforeEach, expect, it } from 'vitest';
import {
	addImportFile,
	deleteImportFile,
	listImports,
	readImportFile,
	removeFromTraining
} from './importedGames';
import { loadTrainedGames } from './trainingGames';

beforeEach(async () => {
	await clear();
	window.localStorage.clear();
});

it('two imports at once never share a name or lose a copy', async () => {
	const [a, b] = await Promise.all([
		addImportFile('Partie.sgf', '(;PB[a])'),
		addImportFile('Partie.sgf', '(;PB[b])')
	]);
	expect(new Set([a, b])).toEqual(new Set(['Partie.sgf', 'Partie (2).sgf']));
	expect((await listImports()).map((file) => file.name).sort()).toEqual([
		'Partie (2).sgf',
		'Partie.sgf'
	]);
	const texts = await Promise.all([readImportFile(a!), readImportFile(b!)]);
	expect(new Set(texts)).toEqual(new Set(['(;PB[a])', '(;PB[b])']));
	const listed = (await listImports())!;
	// An older list entry (another id) never deletes the copy of that name.
	expect(await deleteImportFile({ ...listed[0], id: 'stale' })).toBe(false);
	await Promise.all(listed.map((file) => deleteImportFile(file)));
	expect(await listImports()).toEqual([]);
});

it('takes a game out for one account; exercises and evaluation go with the last', () => {
	const game = (me: string) => ({
		url: 'sgf:x',
		me,
		timestamp: '2026-12-06',
		opponent: 'Kylie',
		color: 'black',
		size: 19,
		net: null,
		evaluatedAt: 1,
		mistakes: [],
		imported: { black: 'a', white: 'b' }
	});
	window.localStorage.setItem('gotv.trainingGames', JSON.stringify([game('andy'), game('kim')]));
	window.localStorage.setItem(
		'gotv.reviewMoments',
		JSON.stringify([
			{
				game: 'sgf:x',
				url: null,
				title: 't',
				move: 3,
				color: 'black',
				pointsLost: 4,
				savedAt: 1,
				made: true
			}
		])
	);
	removeFromTraining('sgf:x', 'andy');
	expect(loadTrainedGames().map((item) => item.me)).toEqual(['kim']);
	expect(window.localStorage.getItem('gotv.reviewMoments')).toContain('sgf:x');
	removeFromTraining('sgf:x', 'kim');
	expect(loadTrainedGames()).toEqual([]);
	expect(window.localStorage.getItem('gotv.reviewMoments')).not.toContain('sgf:x');
});
