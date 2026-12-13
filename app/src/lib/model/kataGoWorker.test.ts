// The built KataGo worker must carry GoTV's two changes for the graphics
// memory: without them b18 filled an 8 GB card within a game and the whole
// desktop session ended (13.12.2026). Built by tools/katago-worker/build.sh.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const worker = readFileSync(resolve(process.cwd(), '../public/katago/katago-worker.js'), 'utf8');

describe('the built KataGo worker', () => {
	it('gives unused graphics buffers back past its budget', () => {
		expect(worker).toMatch(/numFreeBuffers>0&&this\.numBytesAllocated\+\w+>/);
	});

	it('frees the intermediate results block by block', () => {
		expect(worker).toMatch(/applyBlock\(/);
	});
});
