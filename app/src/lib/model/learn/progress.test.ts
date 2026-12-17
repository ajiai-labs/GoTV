import { afterEach, describe, expect, it, vi } from 'vitest';
import { restoreBackup, type Backup } from '../Backup.ts';
import { loadLearned, markLearned } from './progress.ts';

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
});
