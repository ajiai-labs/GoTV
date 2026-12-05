// Every test starts without KataGo answers kept from an earlier test
// (kataGoCache is one per page, and a test file is one page).
import { beforeEach } from 'vitest';
import { kataGoCache } from './kataGoCache.ts';

beforeEach(() => {
	kataGoCache.clear();
});
