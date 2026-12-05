import { describe, expect, it } from 'vitest';
import { preparedTasks } from './trainingPresets.ts';

describe('prepared key moves', () => {
	it('has the EM final ready at once, by its file name with any path', () => {
		const tasks = preparedTasks('/GoTV/tv/em-finale-2026.sgf');
		expect(tasks.length).toBeGreaterThan(5);
		expect(tasks.every((task) => task.gap >= 3)).toBe(true);
		expect(preparedTasks('https://example.org/other.sgf')).toEqual([]);
		expect(preparedTasks(null)).toEqual([]);
	});
});
