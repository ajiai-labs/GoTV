import { afterEach, describe, expect, it, vi } from 'vitest';
import { restoreBackup, type Backup } from '../Backup.ts';
import { loadLearned, loadResults, markLearned, mergeLearned, saveResult } from './progress.ts';

describe('learn: progress', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		localStorage.clear();
	});

	it('remembers solved tasks once each', () => {
		expect(loadLearned()).toEqual([]);
		markLearned(markLearned([], '1-1'), '1-1');
		expect(loadLearned()).toEqual(['1-1']);
	});

	it('two tabs: neither loses what the other one stored', () => {
		const [a, b] = [loadLearned(), loadLearned()];
		markLearned(a, '1-1');
		expect(markLearned(b, '1-2')).toEqual(['1-1', '1-2']);
		expect(loadLearned()).toEqual(['1-1', '1-2']);
	});

	it('a broken entry is no progress, full storage no error', () => {
		for (const broken of ['{', '[]', '{"done":7}', 'null']) {
			localStorage.setItem('gotv.learn', broken);
			expect(loadLearned()).toEqual([]);
		}
		localStorage.setItem('gotv.learn', '{"done":["1-1",3]}');
		expect(loadLearned()).toEqual(['1-1']);
		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new Error('full');
		});
		expect(markLearned(['1-1'], '1-2')).toEqual(['1-1', '1-2']);
	});

	it('a backup adds what was solved elsewhere', () => {
		markLearned([], '1-1');
		const backup: Backup = {
			format: 'gotv-backup',
			version: 1,
			createdAt: '2026-12-15T00:00:00.000Z',
			data: { 'gotv.learn': '{"done":["1-2","1-1"]}' }
		};
		restoreBackup(localStorage, backup);
		expect(loadLearned()).toEqual(['1-1', '1-2']);
	});

	it('reads an old entry without round results, and keeps both kinds when either is saved', () => {
		localStorage.setItem('gotv.learn', '{"done":["1-1"]}');
		expect(loadResults()).toEqual({});
		saveResult('pool-capture-1', { solved: true, tip: false, at: 10 });
		expect(loadLearned()).toEqual(['1-1']);
		markLearned(loadLearned(), '1-2');
		expect(loadResults()).toEqual({ 'pool-capture-1': { solved: true, tip: false, at: 10 } });
		expect(loadLearned()).toEqual(['1-1', '1-2']);
	});

	it('drops broken round results', () => {
		localStorage.setItem(
			'gotv.learn',
			JSON.stringify({
				done: [],
				results: {
					a: { solved: true, tip: false, at: 5 },
					b: { solved: 'yes', tip: false, at: 5 },
					c: { solved: true, at: 5 },
					d: 7,
					e: { solved: false, tip: true, at: Number.NaN }
				}
			})
		);
		expect(loadResults()).toEqual({ a: { solved: true, tip: false, at: 5 } });
	});

	it('merges per position the newer valid result', () => {
		const own = {
			done: ['1-1'],
			results: { a: { solved: false, tip: false, at: 20 }, b: { solved: true, tip: true, at: 5 } }
		};
		const incoming = {
			done: ['1-2'],
			results: {
				a: { solved: true, tip: false, at: 10 },
				b: { solved: false, tip: false, at: 30 },
				c: { solved: true, tip: false, at: 1 },
				d: { solved: 'x' }
			}
		};
		expect(mergeLearned(own, incoming)).toEqual({
			done: ['1-1', '1-2'],
			results: {
				a: { solved: false, tip: false, at: 20 },
				b: { solved: false, tip: false, at: 30 },
				c: { solved: true, tip: false, at: 1 }
			}
		});
	});

	it('a backup with results, then a solved task: nothing is lost', () => {
		saveResult('a', { solved: false, tip: false, at: 1 });
		const backup: Backup = {
			format: 'gotv-backup',
			version: 1,
			createdAt: '2026-12-18T00:00:00.000Z',
			data: {
				'gotv.learn': JSON.stringify({
					done: ['1-2'],
					results: { a: { solved: true, tip: true, at: 9 } }
				})
			}
		};
		restoreBackup(localStorage, backup);
		markLearned(loadLearned(), '1-3');
		expect(loadResults()).toEqual({ a: { solved: true, tip: true, at: 9 } });
		expect(loadLearned()).toEqual(['1-2', '1-3']);
	});
});
