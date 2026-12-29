import {
	IDLE_RELEASE_MS,
	KataGoEngine,
	OPEN_RELEASE_MS,
	findMistakes,
	getPvPoints,
	parseGtpMove,
	compareGameMove,
	getGameNextMove,
	getKataGoPosition,
	positionKeyOf,
	toAnalysis
} from './KataGoEngine';
import { computeGameNodeStates } from './game/tree';
import { parseSgf } from './sgf';
import { getMainLine, playVariationMove } from './ReplayVariation';
describe('KataGo position', () => {
	it('passes board, player to move, moves, komi and rules', () => {
		const tree = parseSgf('(;GM[1]SZ[9]KM[7.5]RU[Chinese];B[cc];W[gg];B[])');
		const line = getMainLine(tree);
		const position = getKataGoPosition(tree, line[2]);
		expect(position.currentPlayer).toBe('black');
		expect(position.moveHistory).toEqual([
			{
				x: 2,
				y: 2,
				player: 'black'
			},
			{
				x: 6,
				y: 6,
				player: 'white'
			}
		]);
		expect(position.board[2][2]).toBe('black');
		expect(position.board).toHaveLength(9);
		expect(position.komi).toBe(7.5);
		expect(position.rules).toBe('chinese');
		// A pass is sent as -1/-1.
		expect(getKataGoPosition(tree, line[3]).moveHistory[2]).toEqual({
			x: -1,
			y: -1,
			player: 'black'
		});
	});
	it('follows an own variation', () => {
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const line = getMainLine(tree);
		const played = playVariationMove(tree, line[1], {
			x: 4,
			y: 4
		});
		const position = getKataGoPosition(played.tree, played.nodeId);
		expect(position.moveHistory[1]).toEqual({
			x: 4,
			y: 4,
			player: 'white'
		});
		expect(getGameNextMove(played.tree, played.nodeId)).toBe(null);
	});
});
describe('KataGo lines', () => {
	it('reads GTP moves like the board labels', () => {
		expect(parseGtpMove('Q16', 19)).toEqual({
			x: 15,
			y: 3
		});
		expect(parseGtpMove('j1', 19)).toEqual({
			x: 8,
			y: 18
		});
		expect(parseGtpMove('pass', 19)).toBe(null);
		expect(parseGtpMove('T20', 19)).toBe(null);
		expect(parseGtpMove('I5', 19)).toBe(null);
	});
	it('turns the expected line into points up to a pass', () => {
		const move = {
			x: 15,
			y: 3,
			pv: ['Q16', 'D4', 'pass', 'Q4']
		};
		expect(getPvPoints(move, 19)).toEqual([
			{
				x: 15,
				y: 3
			},
			{
				x: 3,
				y: 15
			}
		]);
		expect(
			getPvPoints(
				{
					x: 2,
					y: 2,
					pv: []
				},
				9
			)
		).toEqual([
			{
				x: 2,
				y: 2
			}
		]);
	});
});
describe('KataGo results', () => {
	const analysis = toAnalysis(
		{
			rootWinRate: 0.62,
			rootScoreLead: 3.4,
			rootVisits: 100,
			moves: [
				{
					x: 3,
					y: 3,
					winRate: 0.63,
					scoreLead: 3.6,
					visits: 60,
					pointsLost: 0,
					order: 0
				},
				{
					x: -1,
					y: -1,
					winRate: 0.4,
					scoreLead: 0,
					visits: 1,
					pointsLost: 9,
					order: 9
				},
				{
					x: 15,
					y: 15,
					winRate: 0.58,
					scoreLead: 2.1,
					visits: 30,
					pointsLost: 1.5,
					order: 1
				}
			]
		},
		'black',
		'wasm'
	);
	it("keeps the top moves in KataGo's order, a pass too, black's view", () => {
		expect(analysis.winRate).toBe(0.62);
		expect(analysis.moves.map((move) => [move.x, move.y, !!move.pass])).toEqual([
			[3, 3, false],
			[15, 15, false],
			[-1, -1, true]
		]);
		expect(analysis.backend).toBe('wasm');
	});
	it('keeps a pass ranked first as the reference, and sorts by rank (05.12.2026)', () => {
		const endgame = toAnalysis(
			{
				rootWinRate: 0.9,
				rootScoreLead: 5,
				rootVisits: 100,
				moves: [
					{ x: 2, y: 2, winRate: 0.88, scoreLead: 4.5, visits: 10, pointsLost: 0.5, order: 1 },
					{ x: -1, y: -1, winRate: 0.9, scoreLead: 5, visits: 80, pointsLost: 0, order: 0 }
				]
			},
			'black',
			'wasm'
		);
		expect(endgame.moves[0].pass).toBe(true);
		expect(endgame.moves[1]).toMatchObject({ x: 2, y: 2 });
	});
	it("compares the game's move with KataGo's best", () => {
		expect(
			compareGameMove(analysis, {
				x: 3,
				y: 3
			})
		).toBe(null);
		expect(
			compareGameMove(analysis, {
				x: 15,
				y: 15
			})
		).toEqual({
			best: analysis.moves[0],
			played: analysis.moves[1]
		});
		expect(
			compareGameMove(analysis, {
				x: 9,
				y: 9
			})
		).toEqual({
			best: analysis.moves[0],
			played: null
		});
		expect(compareGameMove(analysis, null)).toBe(null);
	});
	it("finds the game's next move on the main line", () => {
		const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
		const line = getMainLine(tree);
		expect(getGameNextMove(tree, line[1])).toEqual({
			x: 6,
			y: 6,
			color: 'white'
		});
		expect(getGameNextMove(tree, line[2])).toBe(null);
	});
});
describe('findMistakes', () => {
	it('ranks moves by the win chance their player gave away', () => {
		const tree = parseSgf('(;SZ[9];B[cc];W[gg];B[cg];W[gc])');
		const line = getMainLine(tree);
		const leads = [0.5, 1.0, 4.0, -3.5, -3.0]; // black's view

		const wins = [0.5, 0.52, 0.7, 0.3, 0.32];
		const evals = line.map((nodeId, move) => ({
			nodeId,
			move,
			winRate: wins[move],
			scoreLead: leads[move]
		}));
		const mistakes = findMistakes(evals, tree);
		// B C3 (move 3) gave away 40 %, W G3 (move 2) 18 %.
		expect(
			mistakes.map((m) => [
				m.move,
				m.color,
				m.beforeNodeId,
				m.pointsLost,
				Math.round(m.winRateLost * 100)
			])
		).toEqual([
			[3, 'black', line[2], 7.5, 40],
			[2, 'white', line[1], 3, 18]
		]);
		expect(findMistakes(evals, tree, 1)).toHaveLength(1);
		expect(findMistakes(evals, tree, 5, 10)).toEqual([]);
	});
	it('puts a game-deciding loss before a bigger one in a decided game', () => {
		const tree = parseSgf('(;SZ[9];B[cc];W[gg];B[cg])');
		const line = getMainLine(tree);
		const evals = [
			{
				nodeId: line[0],
				move: 0,
				winRate: 0.5,
				scoreLead: 0
			},
			{
				nodeId: line[1],
				move: 1,
				winRate: 0.2,
				scoreLead: -4
			}, // B: -30 %
			{
				nodeId: line[2],
				move: 2,
				winRate: 0.2,
				scoreLead: -4
			},
			{
				nodeId: line[3],
				move: 3,
				winRate: 0.19,
				scoreLead: -24
			} // B: -20 pts
		];
		expect(findMistakes(evals, tree).map((m) => m.move)).toEqual([1, 3]);
	});
});
describe('verifyMistakes', () => {
	// Game: B C7 (cc), W G3 (gg), B C3 (cg).
	const tree = parseSgf('(;SZ[9];B[cc];W[gg];B[cg])');
	const line = getMainLine(tree);

	const candidate = (move) => ({
		move,
		nodeId: line[move],
		beforeNodeId: line[move - 1],
		color: move % 2 ? 'black' : 'white',
		pointsLost: 9
	});

	const move = (x, y, scoreLead, pointsLost) => ({
		x,
		y,
		scoreLead,
		pointsLost,
		winRate: 0.5,
		visits: 10,
		order: 0,
		pv: []
	});

	it("measures the played move against KataGo's best with a search", async () => {
		const engine = new KataGoEngine();
		const analyses = {
			// Before W G3: G3 listed, 3.5 points worse than E5.
			[line[1]]: {
				scoreLead: 1,
				moves: [move(4, 4, 1, 0), move(6, 6, 4.5, 3.5)]
			},
			// Before B C3: the game's move is KataGo's best.
			[line[2]]: {
				scoreLead: 0,
				moves: [move(2, 6, 0, 0)]
			}
		};
		engine.analyze = vi.fn((t, nodeId) => Promise.resolve(analyses[nodeId]));
		const onProgress = vi.fn();
		const verified = await engine.verifyMistakes(
			tree,
			[candidate(2), candidate(3)],
			onProgress,
			() => false
		);
		expect(verified.map((m) => [m.move, m.pointsLost])).toEqual([
			[2, 3.5],
			[3, 0]
		]);
		expect(onProgress).toHaveBeenLastCalledWith(2, 2);
	});
	it('compares the position after an unlisted move', async () => {
		const engine = new KataGoEngine();
		engine.analyze = vi.fn((t, nodeId) =>
			Promise.resolve(
				nodeId === line[1]
					? {
							scoreLead: 1,
							moves: [move(4, 4, 1, 0)]
						}
					: {
							scoreLead: 7,
							moves: []
						} // after W G3: black leads by 7
			)
		);
		const verified = await engine.verifyMistakes(
			tree,
			[candidate(2)],
			() => {},
			() => false
		);
		// White gave up 6 points (black's lead 1 -> 7).
		expect(verified[0].pointsLost).toBe(6);
		expect(
			await engine.verifyMistakes(
				tree,
				[candidate(2)],
				() => {},
				() => true
			)
		).toBe(null);
	});
});

describe('ending the evaluation of many games (Codex review, 12.12.2026)', () => {
	it('gives up a batch at once, also when the worker never answers', async () => {
		const engine = new KataGoEngine();
		engine._worker = { postMessage: () => {} } as unknown as Worker;
		const tree = parseSgf('(;SZ[9];B[cc];W[gg])');
		let stopped = false;
		const own = engine.evaluateGame(
			tree,
			() => {},
			() => stopped,
			'own-games'
		);
		const other = engine.evaluateGame(
			tree,
			() => {},
			() => false
		);
		stopped = true;
		engine.cancelGroup('own-games');
		expect(await own).toBeNull();
		// The one of the open game goes on.
		const still = await Promise.race([other, Promise.resolve('waiting')]);
		expect(still).toBe('waiting');
	});
});

describe('a stopped evaluation and the next one (Codex review, 12.12.2026)', () => {
	it('ends the worker that still computes a batch nobody waits for', async () => {
		const engine = new KataGoEngine();
		const terminate = vi.fn();
		engine._worker = { postMessage: () => {}, terminate } as unknown as Worker;
		const tree = parseSgf('(;SZ[9];B[cc])');
		const run = engine.evaluateGame(
			tree,
			() => {},
			() => true,
			'own-games'
		);
		expect(await run).toBeNull(); // nothing asked: stopped before the first batch
		const asked = engine._evalBatch([], 'japanese', 'own-games');
		engine.cancelGroup('own-games');
		await expect(asked).rejects.toThrow('canceled');
		expect(terminate).toHaveBeenCalledOnce();
		expect(engine._worker).toBeNull();
	});
});

// User, 14.12.2026: KataGo stayed in the graphics memory (1.1 GB with b18) the
// whole time, also through his own KGS games. It belongs there only while
// games are analysed or evaluated.
describe('the graphics memory is given back (14.12.2026)', () => {
	beforeEach(() => void vi.useFakeTimers());
	afterEach(() => void vi.useRealTimers());

	function loadedEngine() {
		const engine = new KataGoEngine();
		const terminate = vi.fn();
		engine._worker = { postMessage: () => {}, terminate } as unknown as Worker;
		return { engine, terminate };
	}
	const answer = (engine: KataGoEngine, id: number) =>
		engine._onMessage({ data: { type: 'katago:eval_batch_result', id, ok: true, evals: [] } });

	it('ends KataGo soon after the last answer when no analysis is open', async () => {
		const { engine, terminate } = loadedEngine();
		const asked = engine._evalBatch([], 'japanese');
		// A long computation is never cut off.
		vi.advanceTimersByTime(OPEN_RELEASE_MS * 5);
		expect(terminate).not.toHaveBeenCalled();
		answer(engine, 1);
		await asked;
		vi.advanceTimersByTime(IDLE_RELEASE_MS - 1);
		expect(terminate).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(terminate).toHaveBeenCalledOnce();
		expect(engine._worker).toBeNull();
	});

	it('keeps it between two games of one run', async () => {
		const { engine, terminate } = loadedEngine();
		for (let id = 1; id <= 5; id++) {
			const asked = engine._evalBatch([], 'japanese');
			vi.advanceTimersByTime(IDLE_RELEASE_MS - 1);
			answer(engine, id);
			await asked;
			vi.advanceTimersByTime(IDLE_RELEASE_MS - 1);
		}
		expect(terminate).not.toHaveBeenCalled();
	});

	it('waits longer while an analysis is open, then ends it too', async () => {
		const { engine, terminate } = loadedEngine();
		const close = engine.open();
		const asked = engine._evalBatch([], 'japanese');
		answer(engine, 1);
		await asked;
		vi.advanceTimersByTime(OPEN_RELEASE_MS - 1);
		expect(terminate).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(terminate).toHaveBeenCalledOnce();
		close();
	});

	it('ends it soon once the last open analysis is closed', async () => {
		const { engine, terminate } = loadedEngine();
		const closeOne = engine.open();
		const closeTwo = engine.open();
		closeOne();
		closeOne(); // twice counts once
		vi.advanceTimersByTime(IDLE_RELEASE_MS);
		expect(terminate).not.toHaveBeenCalled();
		closeTwo();
		vi.advanceTimersByTime(IDLE_RELEASE_MS);
		expect(terminate).toHaveBeenCalledOnce();
	});

	it('starts a new worker after one that failed to start (Codex, 14.12.2026)', async () => {
		const made: Array<{ onerror?: (e: unknown) => void; terminate: () => void }> = [];
		vi.stubGlobal('window', { location: { href: 'http://localhost/' } });
		vi.stubGlobal(
			'Worker',
			class {
				terminate = vi.fn();
				postMessage() {}
				constructor() {
					made.push(this);
				}
			}
		);
		try {
			const engine = new KataGoEngine();
			const first = engine._evalBatch([], 'japanese');
			made[0].onerror?.({ message: 'broken' });
			await expect(first).rejects.toThrow('broken');
			expect(made[0].terminate).toHaveBeenCalledOnce();
			const second = engine._evalBatch([], 'japanese');
			expect(made).toHaveLength(2);
			answer(engine, 2);
			await expect(second).resolves.toEqual([]);
			// A late error of the old one does not touch the new one.
			const third = engine._evalBatch([], 'japanese');
			made[0].onerror?.({ message: 'late' });
			answer(engine, 3);
			await expect(third).resolves.toEqual([]);
		} finally {
			vi.unstubAllGlobals();
		}
	});

	it('ends it after a canceled analysis', async () => {
		const { engine, terminate } = loadedEngine();
		const tree = parseSgf('(;SZ[9];B[cc])');
		const asked = engine.analyze(tree, getMainLine(tree)[1], 50);
		engine.cancel();
		await expect(asked).rejects.toThrow('canceled');
		vi.advanceTimersByTime(IDLE_RELEASE_MS);
		expect(terminate).toHaveBeenCalledOnce();
	});
});

describe('your own KGS game runs (Sol, 29.12.2026)', () => {
	it('answers nothing, ends what it was computing, and goes on afterwards', async () => {
		const posted: Array<Record<string, unknown>> = [];
		const terminate = vi.fn();
		vi.stubGlobal('window', { location: { href: 'http://localhost/' } });
		vi.stubGlobal(
			'Worker',
			class {
				postMessage = (msg: Record<string, unknown>) => posted.push(msg);
				terminate = terminate;
			}
		);
		try {
			const engine = new KataGoEngine();
			const tree = parseSgf('(;GM[1]SZ[9];B[cc])');
			const running = engine.analyze(tree, tree.rootNode, 10, true);
			engine.setLocked(true);
			await expect(running).rejects.toThrow('canceled');
			expect(terminate).toHaveBeenCalledOnce();
			const asked = posted.length;
			await expect(engine.analyze(tree, tree.rootNode)).rejects.toThrow(/eigenen Partie/);
			await expect(
				engine.evaluateGame(
					tree,
					() => {},
					() => false
				)
			).rejects.toThrow(/eigenen Partie/);
			expect(posted).toHaveLength(asked);
			engine.setLocked(false);
			void engine.analyze(tree, tree.rootNode, 10, true).catch(() => {});
			expect(posted).toHaveLength(asked + 1);
		} finally {
			vi.unstubAllGlobals();
		}
	});
});

describe('rating one move and searching one region (05.12.2026)', () => {
	// A worker that keeps what it was sent and answers with one move.
	function fakeEngine(answerMove: { x: number; y: number }) {
		const engine = new KataGoEngine();
		const sent: Array<Record<string, any>> = [];
		engine._worker = {
			postMessage: (msg: Record<string, any>) => {
				// Like a real worker: what cannot be cloned throws.
				structuredClone(msg);
				sent.push(msg);
				queueMicrotask(() =>
					engine._onMessage({
						data: {
							type: 'katago:analyze_result',
							id: msg.id,
							ok: true,
							analysis: {
								rootWinRate: 0.5,
								rootScoreLead: 0,
								rootVisits: 10,
								moves: [{ ...answerMove, winRate: 0.4, scoreLead: -2, visits: 10, pv: [] }]
							}
						}
					} as MessageEvent)
				);
			}
		} as unknown as Worker;
		return { engine, sent };
	}

	it('rates a move KataGo did not suggest: the search may only start with it', async () => {
		const { engine, sent } = fakeEngine({ x: 3, y: 4 });
		const tree = parseSgf('(;SZ[9];B[cc])');
		const rated = await engine.evaluateMove(tree, getMainLine(tree)[1], { x: 3, y: 4 }, 50);
		expect(rated).toMatchObject({ x: 3, y: 4, winRate: 0.4, scoreLead: -2 });
		expect(sent[0]).toMatchObject({
			analysisGroup: 'background',
			allowMoves: [{ player: 'white', moves: [{ x: 3, y: 4 }], untilDepth: 1 }]
		});
	});

	it('sends the two boards before, so the worker knows a ko (Codex, 05.12.2026)', async () => {
		const { engine, sent } = fakeEngine({ x: 1, y: 1 });
		// A ko on 9x9: white takes at b2 (bb) ... the boards before tell the
		// worker that black may not take back at once.
		const tree = parseSgf('(;SZ[9]AB[ba][ab][cb]AW[ca][bc][db];W[bb])');
		const line = getMainLine(tree);
		const node = line[line.length - 1];
		const states = computeGameNodeStates(tree, node);
		const shown = { ...tree, computedState: states };
		await engine.analyze(shown, node, 10);
		expect(sent[0].previousBoard).toEqual(states[line[line.length - 2]].board);
		expect(sent[0].board).toEqual(states[node].board);
		const position = getKataGoPosition(shown, node);
		expect(position.previousBoard).toEqual(states[line[line.length - 2]].board);
	});

	it('sends the region to search in', async () => {
		const { engine, sent } = fakeEngine({ x: 1, y: 1 });
		const tree = parseSgf('(;SZ[9];B[cc])');
		const region = { xMin: 0, xMax: 3, yMin: 0, yMax: 3 };
		await engine.analyze(tree, getMainLine(tree)[1], 50, false, { region });
		expect(sent[0].regionOfInterest).toEqual(region);
		expect(sent[0].allowMoves).toBeUndefined();
	});

	it('sends a region from Svelte state (a proxy) as a plain copy (user video, 07.12.2026)', async () => {
		const { engine, sent } = fakeEngine({ x: 1, y: 1 });
		const tree = parseSgf('(;SZ[9];B[cc])');
		const region = new Proxy({ xMin: 0, xMax: 3, yMin: 0, yMax: 3 }, {});
		await engine.analyze(tree, getMainLine(tree)[1], 50, false, { region });
		expect(sent[0].regionOfInterest).toEqual({ xMin: 0, xMax: 3, yMin: 0, yMax: 3 });
	});
});

describe('verifyMistakes when a search is cancelled (05.12.2026)', () => {
	const tree = parseSgf('(;GM[1]SZ[9];B[cc];W[gg])');
	const line = getMainLine(tree);
	const candidate = {
		move: 2,
		nodeId: line[2],
		beforeNodeId: line[1],
		color: 'white' as const,
		pointsLost: 5,
		winRateLost: 0.3
	};
	const analysis = {
		winRate: 0.5,
		scoreLead: 0,
		visits: 60,
		toPlay: 'white' as const,
		backend: 'wasm',
		moves: [{ x: 6, y: 6, winRate: 0.5, scoreLead: 0, visits: 50, pointsLost: 0, order: 0, pv: [] }]
	};

	it('tries a cancelled search again', async () => {
		const engine = new KataGoEngine();
		const analyze = vi
			.spyOn(engine, 'analyze')
			.mockRejectedValueOnce(new Error('canceled'))
			.mockResolvedValue(analysis);
		const verified = await engine.verifyMistakes(
			tree,
			[candidate],
			() => {},
			() => false
		);
		expect(verified).toHaveLength(1);
		expect(analyze).toHaveBeenCalledTimes(2);
	});

	it('leaves out a candidate that never got its search', async () => {
		const engine = new KataGoEngine();
		vi.spyOn(engine, 'analyze').mockRejectedValue(new Error('canceled'));
		const verified = await engine.verifyMistakes(
			tree,
			[candidate],
			() => {},
			() => false
		);
		expect(verified).toEqual([]);
	});
});

describe('the position key (05.12.2026)', () => {
	it('differs for the same stones under other rules', () => {
		const japanese = parseSgf('(;GM[1]SZ[9]RU[Japanese];B[cc])');
		const chinese = parseSgf('(;GM[1]SZ[9]RU[Chinese];B[cc])');
		const at = (tree: ReturnType<typeof parseSgf>) => {
			const node = getMainLine(tree)[1];
			return positionKeyOf({ ...tree, computedState: computeGameNodeStates(tree, node) }, node);
		};
		expect(at(japanese)).not.toBe(at(chinese));
	});
});

describe('finding strong game moves (05.12.2026)', () => {
	it('reports the positions where the game move was best by far', async () => {
		// The game: B aa, W bb, B cc, W dd. KataGo agrees strongly only with B cc.
		const tree = parseSgf('(;SZ[9];B[aa];W[bb];B[cc];W[dd])');
		const engine = new KataGoEngine();
		const lead = (x: number, y: number, scoreLead: number) => ({
			x,
			y,
			winRate: 0.5,
			scoreLead,
			visits: 20,
			pointsLost: 0,
			order: 0,
			pv: []
		});
		vi.spyOn(engine, 'analyze').mockImplementation((_t, nodeId) => {
			const moves =
				nodeId === getMainLine(tree)[2]
					? [lead(2, 2, 6), lead(8, 8, 1)] // before B cc: cc 5 points better
					: [lead(4, 4, 0), lead(5, 5, -0.2)];
			return Promise.resolve({
				winRate: 0.5,
				scoreLead: 0,
				visits: 60,
				toPlay: 'black',
				backend: 'wasm',
				moves
			});
		});
		const tasks: Array<{ move: number; gap: number }> = [];
		const found = await engine.findStrongMoves(tree, {
			onTask: (task) => tasks.push({ move: task.move, gap: task.gap }),
			onProgress: () => {},
			shouldStop: () => false,
			startMove: 0
		});
		expect(found).toBe(1);
		expect(tasks).toEqual([{ move: 3, gap: 5 }]);
	});

	it('looks only at the chosen part of the game', async () => {
		const tree = parseSgf('(;SZ[9];B[aa];W[bb];B[cc];W[dd])');
		const engine = new KataGoEngine();
		const analyze = vi.spyOn(engine, 'analyze').mockResolvedValue({
			winRate: 0.5,
			scoreLead: 0,
			visits: 60,
			toPlay: 'black',
			backend: 'wasm',
			moves: []
		});
		const options = {
			onTask: () => {},
			onProgress: () => {},
			shouldStop: () => false,
			startMove: 0
		};
		// A short 9x9 game is all opening: no endgame positions to look at.
		await engine.findStrongMoves(tree, { ...options, phase: 'endgame' });
		expect(analyze).not.toHaveBeenCalled();
		await engine.findStrongMoves(tree, { ...options, phase: 'opening' });
		expect(analyze).toHaveBeenCalledTimes(4);
	});
});
