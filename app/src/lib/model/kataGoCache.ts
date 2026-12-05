// KataGo's answers kept for this page (05.12.2026): going back to a position
// shows its analysis at once instead of asking the worker again. An answer
// counts only for the same position, the same net and the same search
// (visits, region) - after a net change nothing old is shown.
import type { KataGoAnalysis, KataGoRegion } from './KataGoEngine.ts';

const MAX_ENTRIES = 300;

export function analysisKey(
	position: string,
	model: string,
	visits: number,
	region: KataGoRegion | null | undefined
): string {
	const area = region ? [region.xMin, region.xMax, region.yMin, region.yMax].join(',') : '';
	return [model, visits, area, position].join('|');
}

export class AnalysisCache {
	_entries = new Map<string, KataGoAnalysis>();

	get(key: string): KataGoAnalysis | undefined {
		const value = this._entries.get(key);
		if (value) {
			// most recently used last
			this._entries.delete(key);
			this._entries.set(key, value);
		}
		return value;
	}

	// Without counting as used.
	peek(key: string): KataGoAnalysis | undefined {
		return this._entries.get(key);
	}

	set(key: string, value: KataGoAnalysis) {
		this._entries.delete(key);
		this._entries.set(key, value);
		while (this._entries.size > MAX_ENTRIES) {
			const oldest = this._entries.keys().next().value;
			if (oldest === undefined) break;
			this._entries.delete(oldest);
		}
	}

	clear() {
		this._entries.clear();
	}
}

export const kataGoCache = new AnalysisCache();
