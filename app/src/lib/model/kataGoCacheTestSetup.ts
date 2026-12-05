// Every test starts without KataGo answers kept from an earlier test
// (kataGoCache is one per page, and a test file is one page), and with the
// positions kept to repeat read fresh from the (cleared) storage.
import { beforeEach } from 'vitest';
import { kataGoCache } from './kataGoCache.ts';
import { keptMoments } from '../ui/tv/keptMoments.svelte.ts';

beforeEach(() => {
	kataGoCache.clear();
	keptMoments.reload();
});
