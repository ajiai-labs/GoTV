<script lang="ts">
	// KataGo on request while replaying: off by default, so no evaluation
	// shows unless the viewer asks ("ohne ständig eingeblendete Bewertung").
	import { onDestroy, untrack } from 'svelte';
	import type { Snippet } from 'svelte';
	import {
		compareGameMove,
		DEFAULT_VISITS,
		formatPoint,
		findMistakes,
		getGameNextMove,
		getKataGoEngine,
		positionKeyOf,
		getPvPoints,
		MAX_PV_MOVES,
		VERIFY_CANDIDATES
	} from '#lib/model/KataGoEngine.ts';
	import type {
		GameMistake,
		KataGoAnalysis,
		KataGoMove,
		PositionEval
	} from '#lib/model/KataGoEngine.ts';
	import { getBranchPoint, getColorToPlay, getMainLine } from '#lib/model/ReplayVariation.ts';
	import { errorMessage } from '#lib/util/error.ts';
	import type { GameTree } from '#lib/model/types.ts';
	import { locale, t } from '#lib/i18n/index.svelte.ts';
	import {
		kataGoBoardValues,
		kataGoContinue,
		kataGoOwnershipMap
	} from './kataGoBoardValues.svelte.ts';
	import {
		chooseKataGoNet,
		kataGoNet,
		restoreKataGoNet,
		useSmallKataGoNet
	} from './kataGoNet.svelte.ts';
	import { moveTone, pointsBehind, type MoveTone } from '#lib/model/kataGoLabels.ts';
	import type { KataGoRegion } from '#lib/model/KataGoEngine.ts';

	type KataGoTool = 'play' | 'rate' | 'region';
	import { kataGoLineComment } from './kataGoLine.ts';
	import { loadFold, saveFold } from '#lib/ui/media.svelte.ts';
	import { isMomentKept, pickMoments, type MomentSide } from '#lib/model/learningMoments.ts';
	import { keptMoments } from './keptMoments.svelte.ts';
	import { analysisKey, kataGoCache } from '#lib/model/kataGoCache.ts';
	import GameGraph from './GameGraph.svelte';
	import Splitter from '#lib/ui/Splitter.svelte';
	import { judgeDrillMove, nodeMove, type DrillResult } from '#lib/model/mistakeDrill.ts';

	let {
		tree,
		nodeId,
		onMoves,
		onOwnership,
		rated = [],
		onPreview,
		tool = 'play',
		onTool,
		region = null,
		onClearRegion,
		onJump,
		onMistakes,
		concealed = false,
		hideGraph = false,
		treeView,
		onDrillOpen,
		onEnabled,
		onCompare,
		reviewKey = null,
		reviewUrl = null,
		reviewTitle = '',
		onLayLine,
		startEnabled = false,
		blocked = false,
		layout
	}: {
		tree: GameTree;
		nodeId: number;
		// On from the start for this game only (review of an own KGS game after
		// it ended); the stored default (gotv.katago) is left as it is.
		startEnabled?: boolean;
		// A local copy of a game still running on KGS: no KataGo at all (no
		// help for a running game - decision of 24.11.2026), only a note.
		blocked?: boolean;
		// Top moves for the board labels (null: none to show).
		// `root`: KataGo's value of the position itself, black's view (the
		// percentage bar above the board shows the same as the headline here).
		onMoves: (
			nodeId: number,
			moves: Array<KataGoMove> | null,
			root?: { winRate: number; scoreLead: number } | null
		) => unknown;
		// Moves rated on request at this position (the game's move, Zug
		// bewerten): the comparison uses the game's move from here when it
		// was no suggestion.
		rated?: Array<KataGoMove>;
		// Pointing at a suggestion in the list: its expected line on the board.
		onPreview?: (move: KataGoMove | null) => unknown;
		// What a click on the board does (05.12.2026): play a move (variation),
		// rate that move, or pick a region to search in.
		tool?: KataGoTool;
		onTool?: (tool: KataGoTool) => unknown;
		region?: KataGoRegion | null;
		onClearRegion?: () => unknown;
		// KataGo's ownership of the shown position (Gebietskarte), or null.
		onOwnership?: (nodeId: number, ownership: Array<number> | null) => unknown;
		// Shows a position of the game (curve and mistake list).
		onJump?: (nodeId: number) => unknown;
		// The moves KataGo confirmed as mistakes (node ids), for the game tree.
		onMistakes?: (nodeIds: Array<number>) => unknown;
		// "Nächsten Zug raten": KataGo keeps analysing (to compare a guess
		// with its best moves) but shows nothing that gives the move away.
		concealed?: boolean;
		// A training round: the whole-game curve would show where the good
		// and bad moves are (Codex, 06.12.2026).
		hideGraph?: boolean;
		// The game tree inside the box, next to the suggestions (user,
		// 06.12.2026); below them when the box is narrow.
		treeView?: Snippet;
		onDrillOpen?: (open: boolean) => unknown;
		// Whether KataGo is on (the percentage bar keeps its row then).
		onEnabled?: (on: boolean) => unknown;
		// Lernmomente: the game's or KataGo's line at the position before a
		// mistake, shown on the board there (null: none).
		onCompare?: (
			view: { nodeId: number; points: Array<{ x: number; y: number }> } | null
		) => unknown;
		// The game for "Zum Wiederholen merken": its replay key, address, title.
		reviewKey?: string | null;
		reviewUrl?: string | null;
		reviewTitle?: string;
		// "Variante legen": KataGo's expected line into the game tree.
		onLayLine?: (points: Array<{ x: number; y: number }>, comment: string) => unknown;
		layout?: Snippet<[controls: Snippet, graph: Snippet]>;
	} = $props();

	type GameStatus = 'idle' | 'running' | 'ready' | 'error';
	type GameState = {
		status: GameStatus;
		// running: "curve" (network) or "check" (search on the candidates)
		step: 'curve' | 'check';
		done: number;
		total: number;
		evals: Array<PositionEval>;
		mistakes: Array<GameMistake>;
		// every mistake the search confirmed (the list shows the first few)
		confirmed: Array<GameMistake>;
		// how many suspicious moves the search checked (up to VERIFY_CANDIDATES)
		checked: number;
		error: string | null;
	};

	const NO_GAME: GameState = {
		status: 'idle',
		step: 'curve',
		done: 0,
		total: 0,
		evals: [],
		mistakes: [],
		confirmed: [],
		checked: 0,
		error: null
	};

	// How many moves of the expected line the list spells out.
	const PV_SHOWN = 6;
	const ENABLED_KEY = 'gotv.katago';
	// The mistake list: losses from this size, at most this many.
	const MIN_MISTAKE_POINTS = 2;
	const SHOWN_MISTAKES = 5;
	const VISIT_OPTIONS = [50, 100, 400, 1000];
	// "Weiterrechnen": the visits double step by step up to this many (on the
	// small net in WASM a few minutes); the worker keeps its search tree.
	const CONTINUE_MAX_VISITS = 12800;
	// Wait for the viewer to stop clicking through moves before analysing.
	const DEBOUNCE_MS = 250;

	function formatPercent(value: number): string {
		return t('replay.katago.percent', { value: Math.round(value * 100) });
	}

	function formatPoints(value: number): string {
		return Math.abs(value).toLocaleString(locale(), {
			minimumFractionDigits: 1,
			maximumFractionDigits: 1
		});
	}

	// Win rate and lead for the player to move (user, 05.12.2026: with white
	// to move, "Schwarz 41 %" for white's best move read like a bad move).
	let toMove = $derived(getColorToPlay(tree, nodeId));
	let toMoveName = $derived(t(toMove === 'black' ? 'replay.black' : 'replay.white'));
	function moverRate(winRate: number): number {
		return toMove === 'black' ? winRate : 1 - winRate;
	}
	function moverLead(lead: number): number {
		return toMove === 'black' ? lead : -lead;
	}

	function formatLead(lead: number): string {
		if (Math.abs(lead) < 0.05) return t('replay.katago.even');
		return t('replay.katago.lead', {
			color: t(lead > 0 ? 'replay.black' : 'replay.white'),
			points: formatPoints(lead)
		});
	}

	function loadEnabled(): boolean {
		try {
			return window.localStorage.getItem(ENABLED_KEY) === '1';
		} catch {
			return false;
		}
	}

	function getBoardSize(game: GameTree, id: number): number {
		return game.computedState[id]?.board.length ?? 19;
	}

	let enabled = $state(!untrack(() => blocked) && (untrack(() => startEnabled) || loadEnabled()));
	let status = $state<'idle' | 'running' | 'ready' | 'error'>('idle');
	let analysis = $state.raw<KataGoAnalysis | null>(null);
	let analysedNode = $state<number | null>(null);
	let error = $state<string | null>(null);
	let visits = $state(DEFAULT_VISITS);
	let game = $state.raw<GameState>(NO_GAME);

	// Fehler-Drill (model/mistakeDrill.ts): the decisive mistakes as
	// exercises - the position before one without KataGo's suggestions, a
	// move placed on the board, then KataGo's verdict.
	type Drill = {
		// the exercises: all decisive mistakes, or the Lernmomente
		list: Array<GameMistake>;
		moments: boolean;
		// Lernmomente: which line the board shows after the answer
		view: 'game' | 'katago' | null;
		index: number;
		phase: 'guess' | 'checking' | 'done';
		before: KataGoAnalysis | null;
		after: KataGoAnalysis | null;
		moveNode: number | null;
		result: DrillResult | null;
	};
	let drill = $state.raw<Drill | null>(null);
	// Share of the box for the list next to the tree (user, 06.12.2026: drag
	// the line between them), remembered in this browser.
	const SPLIT_KEY = 'gotv.katagoSplit';
	const LIST_SHARE_MIN = 0.3;
	const LIST_SHARE_MAX = 0.75;
	const LIST_SHARE_STEP = 0.05;
	function clampShare(value: number): number {
		return Math.round(Math.max(LIST_SHARE_MIN, Math.min(LIST_SHARE_MAX, value)) * 1000) / 1000;
	}
	function loadShare(): number {
		try {
			const saved = Number(localStorage.getItem(SPLIT_KEY));
			return saved ? clampShare(saved) : 0.5;
		} catch {
			return 0.5;
		}
	}
	let listShare = $state(loadShare());
	let boxGrid: HTMLDivElement | undefined = $state();
	function setShare(value: number) {
		listShare = clampShare(value);
		try {
			localStorage.setItem(SPLIT_KEY, String(listShare));
		} catch {
			// not remembered without storage
		}
	}
	function onSplitPointer(clientX: number) {
		const rect = boxGrid?.getBoundingClientRect();
		if (rect && rect.width > 0) setShare((clientX - rect.left) / rect.width);
	}
	function onSplitKey(step: -1 | 1 | 'min' | 'max') {
		if (step === 'min') setShare(LIST_SHARE_MIN);
		else if (step === 'max') setShare(LIST_SHARE_MAX);
		else setShare(listShare + step * LIST_SHARE_STEP);
	}
	// A drill question is open: no tree, no "Weiter mit" - they would show
	// the answer (Codex, 06.12.2026).
	let drillOpen = $derived(!!drill && (drill.phase === 'guess' || drill.phase === 'checking'));
	$effect(() => {
		onDrillOpen?.(drillOpen);
	});
	let drillMistake = $derived(drill ? (drill.list[drill.index] ?? null) : null);
	let askingBefore = false;

	let timer: ReturnType<typeof setTimeout> | null = null;
	let mounted = true;
	let stopGame = false;

	function schedule() {
		if (timer) clearTimeout(timer);
		continuing = null;
		lastReached = 0;
		onMoves(nodeId, null);
		onOwnership?.(nodeId, null);
		// Kept from before (same position, net, search): shown at once, no wait.
		if (tree.computedState?.[nodeId] && keptAnalysis()) {
			analyze();
			return;
		}
		// A net kept from an earlier visit is loaded first (once per page).
		timer = setTimeout(() => void restoreKataGoNet().then(() => analyze()), DEBOUNCE_MS);
	}

	// Searching on (Weiterrechnen), at `target` visits so far.
	let continuing = $state<number | null>(null);

	function analyze(target: number = visits) {
		const asked = nodeId;
		const goOn = kataGoContinue.on;
		// Closed, or a position without a computed board yet (the tree changed
		// since the timer started): nothing to ask - analyze() would throw
		// before its promise could catch it.
		// Switched off meanwhile (e.g. while a kept net was read): nothing.
		if (!mounted || !enabled || !tree.computedState?.[asked]) return;
		const engine = getKataGoEngine();
		// Same position, net and search as before: the kept answer, at once.
		const position = positionKeyOf(tree, asked);
		const model = engine.getModelUrl();
		const epoch = engine.getModelEpoch();
		const askedRegion = region;
		const key = analysisKey(position, model, target, region);
		const kept = kataGoCache.get(key);
		if (kept) {
			showAnalysis(asked, target, goOn, kept);
			return;
		}
		status = 'running';
		error = null;
		engine
			.analyze(tree, asked, target, false, { region, reuse: goOn })
			.then((result) => {
				if (!mounted || asked !== nodeId) return;
				// A late answer of another net, or for a position that is no
				// longer shown (another game at the same node): thrown away.
				if (engine.getModelEpoch() !== epoch || positionKeyOf(tree, asked) !== position) return;
				// Only a finished search counts as the answer to this search; a step
				// cut by the time limit is asked again (Weiterrechnen).
				if (result.visits >= target) kataGoCache.set(key, result);
				// Kept, but shown only if it still answers the search on screen: a
				// region lifted meanwhile must not cover the whole-board answer
				// (Codex review, 05.12.2026).
				if (!enabled || !sameRegion(region, askedRegion)) return;
				showAnalysis(asked, target, goOn, result);
			})
			.catch((err: unknown) => {
				const message = errorMessage(err);
				if (!mounted || message === 'canceled') return;
				// Only for the search on screen: a replaced one's error (other
				// region, other net) must not cover the analysis shown (Codex, 05.12.2026).
				if (
					!enabled ||
					asked !== nodeId ||
					!sameRegion(region, askedRegion) ||
					engine.getModelEpoch() !== epoch
				) {
					return;
				}
				status = 'error';
				error = message;
			});
	}

	function sameRegion(a: KataGoRegion | null, b: KataGoRegion | null): boolean {
		if (!a || !b) return a === b;
		return a.xMin === b.xMin && a.xMax === b.xMax && a.yMin === b.yMin && a.yMax === b.yMax;
	}

	function keptAnalysis(): KataGoAnalysis | undefined {
		const engine = getKataGoEngine();
		return kataGoCache.peek(
			analysisKey(positionKeyOf(tree, nodeId), engine.getModelUrl(), visits, region)
		);
	}

	function showAnalysis(asked: number, target: number, goOn: boolean, result: KataGoAnalysis) {
		status = 'ready';
		analysis = result;
		analysedNode = asked;
		noteDrillAnalysis(asked, result);
		// The exercise: no suggestions on the board before the answer.
		const hide = drill?.phase === 'guess' && asked === drillMistake?.beforeNodeId;
		onMoves(asked, hide ? null : result.moves, hide ? null : result);
		// The exercise shows no ownership either (it would give the answer away).
		onOwnership?.(asked, hide ? null : (result.ownership ?? null));
		continueSearch(asked, target, goOn, result.visits);
	}

	// Weiterrechnen: the same position again with twice the visits - the
	// worker goes on with its tree. Between two steps other requests (rate a
	// move, the whole game) get their turn in the worker.
	// A step that ran out of time (MAX_ANALYSIS_MS) asks for the same target
	// again; it stops when the visits no longer grow.
	let lastReached = 0;
	function continueSearch(asked: number, target: number, goOn: boolean, reached: number) {
		const next = reached < target ? target : Math.min(CONTINUE_MAX_VISITS, target * 2);
		const growing = reached > lastReached;
		lastReached = reached;
		if (
			!goOn ||
			!kataGoContinue.on ||
			!enabled ||
			!mounted ||
			asked !== nodeId ||
			reached >= CONTINUE_MAX_VISITS ||
			!growing
		) {
			continuing = null;
			return;
		}
		continuing = next;
		analyze(next);
	}

	// Another net: the whole-game report (curve, mistakes, moments) was made
	// with the old one - it goes, an exercise ends (Codex, 05.12.2026).
	let reportNet = untrack(() => kataGoNet.revision);
	$effect(() => {
		const net = kataGoNet.revision;
		if (net === reportNet) return;
		reportNet = net;
		untrack(() => {
			stopGame = true;
			if (drill) endDrill();
			game = NO_GAME;
		});
	});

	// The confirmed mistakes to the game tree (red rings), none while off.
	$effect(() => {
		const ids = enabled ? game.confirmed.map((mistake) => mistake.nodeId) : [];
		untrack(() => onMistakes?.(ids));
	});

	// Tablet: the settings folded on a narrow screen, remembered.
	const OPTIONS_FOLD_KEY = 'gotv.foldKataGoOptions';
	let optionsOpen = $state(loadFold(OPTIONS_FOLD_KEY));
	function setOptionsOpen(open: boolean) {
		optionsOpen = open;
		saveFold(OPTIONS_FOLD_KEY, open);
	}

	// Analyse whenever the shown position (or the settings) change while on.
	let rootNode = $derived(tree.rootNode);
	$effect(() => {
		if (!enabled) return;
		void nodeId;
		void rootNode;
		void visits;
		void kataGoNet.revision;
		void kataGoContinue.on;
		void region;
		untrack(schedule);
	});

	onDestroy(() => {
		mounted = false;
		stopGame = true;
		if (timer) clearTimeout(timer);
		getKataGoEngine().cancel();
	});

	function onToggle() {
		const next = !enabled;
		try {
			window.localStorage.setItem(ENABLED_KEY, next ? '1' : '0');
		} catch {
			// not remembered
		}
		enabled = next;
		analysis = null;
		status = 'idle';
		if (!next) {
			if (timer) clearTimeout(timer);
			// A whole-game evaluation stops too (Codex follow-up, 05.12.2026).
			stopGame = true;
			// Rating and regions need KataGo: clicks place moves again.
			onTool?.('play');
			getKataGoEngine().cancel();
			onMoves(nodeId, null);
			onOwnership?.(nodeId, null);
		}
	}

	$effect(() => {
		onEnabled?.(enabled && !blocked);
	});

	// Blocked while open (the game turned out to be still running): stop at
	// once - no more searching, nothing left on the board (Codex, 06.12.2026).
	$effect(() => {
		if (!blocked) return;
		untrack(() => {
			if (!enabled && !analysis) return;
			enabled = false;
			analysis = null;
			status = 'idle';
			if (timer) clearTimeout(timer);
			stopGame = true;
			drill = null;
			onTool?.('play');
			getKataGoEngine().cancel();
			onMoves(nodeId, null);
			onOwnership?.(nodeId, null);
		});
	});

	function onChangeVisits(event: Event) {
		visits = Number((event.currentTarget as HTMLSelectElement).value) || DEFAULT_VISITS;
	}

	// A stronger KataGo net from disk (e.g. the b18 net of KaTrain). It stays
	// in this browser tab; nothing is uploaded anywhere.
	// Kept in this browser for the next start (kataGoNet.svelte.ts).
	function onChooseModel(event: Event) {
		const file = (event.currentTarget as HTMLInputElement).files?.[0];
		if (file) void chooseKataGoNet(file);
	}

	function layLine(move: KataGoMove) {
		if (!onLayLine) return;
		const size = getBoardSize(tree, nodeId);
		onLayLine(getPvPoints(move, size), kataGoLineComment(move, size));
	}

	// 1. every position from the network alone (seconds), 2. the most
	// suspicious moves again with a real search, because the network alone
	// swings in ko fights - only losses that hold up are listed.
	async function evaluateGame() {
		const evaluated = tree;
		const engine = getKataGoEngine();
		// One net for the whole evaluation: another net loaded meanwhile ends
		// it - a curve of two nets would look like one (Codex review, 05.12.2026).
		const epoch = engine.getModelEpoch();
		const stop = () => stopGame || !mounted || engine.getModelEpoch() !== epoch;
		const progress = (step: 'curve' | 'check') => (done: number, total: number) => {
			if (mounted) game = { ...game, step, done, total };
		};
		stopGame = false;
		game = { ...NO_GAME, status: 'running', step: 'curve' };
		try {
			const evals = await engine.evaluateGame(evaluated, progress('curve'), stop);
			if (!evals) {
				if (mounted) game = NO_GAME;
				return;
			}
			game = { ...game, evals, step: 'check', done: 0 };
			const candidates = findMistakes(evals, evaluated, VERIFY_CANDIDATES);
			const verified = await engine.verifyMistakes(evaluated, candidates, progress('check'), stop);
			// stop(): also switched off meanwhile (the last candidate's search
			// could still finish) - Codex, 05.12.2026.
			if (!verified || stop()) {
				if (mounted) game = NO_GAME;
				return;
			}
			const confirmed = verified.filter((mistake) => mistake.pointsLost >= MIN_MISTAKE_POINTS);
			const mistakes = confirmed.slice(0, SHOWN_MISTAKES); // keeps the win-chance order
			game = {
				...NO_GAME,
				status: 'ready',
				evals,
				mistakes,
				confirmed,
				// only what really got its search
				checked: verified.length
			};
		} catch (err) {
			if (mounted) game = { ...NO_GAME, status: 'error', error: errorMessage(err) };
		}
	}

	function startDrill(
		index: number,
		list: Array<GameMistake> = drill?.list ?? game.mistakes,
		moments: boolean = drill?.moments ?? false
	) {
		const mistake = list[index];
		if (!mistake || !onJump) return;
		onCompare?.(null);
		// The answer is a move on the board (not a rating or a region).
		onTool?.('play');
		// Already at the position before the mistake, analysed: no new analysis
		// comes, so the exercise takes this one (Codex review, 05.12.2026).
		const known = analysis && analysedNode === mistake.beforeNodeId ? analysis : null;
		drill = {
			list,
			moments,
			view: null,
			index,
			phase: 'guess',
			before: known,
			after: null,
			moveNode: null,
			result: null
		};
		onMoves(nodeId, null);
		onOwnership?.(nodeId, null);
		onJump(mistake.beforeNodeId);
	}

	// Drei Lernmomente (05.12.2026): the drill over the costliest confirmed
	// mistakes of one side, then both lines side by side, then keep it.
	const MOMENT_SIDES: Array<MomentSide> = ['black', 'white', 'both'];
	let momentCounts = $derived({
		black: pickMoments(game.confirmed, 'black').length,
		white: pickMoments(game.confirmed, 'white').length,
		both: pickMoments(game.confirmed, 'both').length
	});
	function startMoments(side: MomentSide) {
		const list = pickMoments(game.confirmed, side);
		if (list.length) startDrill(0, list, true);
	}

	// The game's moves after a position, as far as KataGo's lines go.
	function gameLinePoints(before: number): Array<{ x: number; y: number }> {
		const main = getMainLine(tree);
		const points = [];
		for (const id of main.slice(main.indexOf(before) + 1).slice(0, MAX_PV_MOVES)) {
			const move = nodeMove(tree, id);
			if (!move) break;
			points.push({ x: move.x, y: move.y });
		}
		return points;
	}
	let comparisonLines = $derived.by(() => {
		if (!drill?.moments || drill.phase !== 'done' || !drillMistake) return null;
		const before = drillMistake.beforeNodeId;
		const size = getBoardSize(tree, before);
		const best = drill.before?.moves[0];
		const game = gameLinePoints(before);
		const kataGo = best && !best.pass ? getPvPoints(best, size) : [];
		const text = (points: Array<{ x: number; y: number }>) =>
			points.map((point) => formatPoint(point.x, point.y, size)).join(' ');
		return { game, kataGo, gameText: text(game), kataGoText: text(kataGo) };
	});
	// Shows a line at the position before the mistake (going back there).
	function showComparison(view: 'game' | 'katago') {
		const lines = comparisonLines;
		if (!drill || !drillMistake || !lines) return;
		const before = drillMistake.beforeNodeId;
		drill = { ...drill, view };
		if (nodeId !== before) onJump?.(before);
		onCompare?.({ nodeId: before, points: view === 'game' ? lines.game : lines.kataGo });
	}

	let kept = $derived(keptMoments.list);
	let keptHere = $derived(reviewKey ? kept.filter((moment) => moment.game === reviewKey) : []);
	// The position before the mistake, as a move number of the game's line.
	let momentMove = $derived(drillMistake ? drillMistake.move - 1 : -1);
	let momentKept = $derived(!!reviewKey && isMomentKept(kept, reviewKey, momentMove));
	function toggleKeep() {
		if (!reviewKey || !drillMistake) return;
		if (momentKept) keptMoments.forget(reviewKey, momentMove);
		else
			keptMoments.keep({
				game: reviewKey,
				url: reviewUrl,
				title: reviewTitle,
				move: momentMove,
				color: drillMistake.color,
				pointsLost: drillMistake.pointsLost,
				savedAt: Date.now()
			});
	}
	function jumpToKept(move: number) {
		const id = getMainLine(tree)[move];
		if (typeof id === 'number') onJump?.(id);
	}
	let momentsKept = $derived(
		drill?.moments && reviewKey
			? drill.list.filter((mistake) => isMomentKept(kept, reviewKey, mistake.move - 1)).length
			: 0
	);

	function endDrill() {
		drill = null;
		onCompare?.(null);
		if (analysis && analysedNode === nodeId) {
			onMoves(nodeId, analysis.moves, analysis);
			onOwnership?.(nodeId, analysis.ownership ?? null);
		}
	}

	function revealDrill() {
		if (drill) drill = { ...drill, phase: 'done' };
	}

	function noteDrillAnalysis(asked: number, result: KataGoAnalysis) {
		if (!drill || !drillMistake) return;
		if (asked === drillMistake.beforeNodeId) drill = { ...drill, before: result };
		else if (asked === drill.moveNode) drill = { ...drill, after: result };
		judgeDrill();
	}

	// The verdict once KataGo knows enough: the position before the mistake
	// always, the position after the move only for a move not among its
	// candidates. Placed before KataGo finished the position before: asked
	// for it afterwards (one analysis at a time).
	function judgeDrill() {
		const current = drill;
		const mistake = drillMistake;
		if (!current || !mistake || current.phase !== 'checking' || current.moveNode === null) return;
		const move = nodeMove(tree, current.moveNode);
		if (!move) return;
		if (!current.before) {
			if (current.after && !askingBefore) {
				askingBefore = true;
				getKataGoEngine()
					.analyze(tree, mistake.beforeNodeId, visits)
					.then((result) => {
						if (mounted && drill === current) drill = { ...current, before: result };
						judgeDrill();
					})
					.catch(() => {})
					.finally(() => (askingBefore = false));
			}
			return;
		}
		const result = judgeDrillMove(mistake, current.moveNode, move, current.before, current.after);
		if (result) drill = { ...current, phase: 'done', result };
	}

	// A move placed in the position before the mistake: check it.
	$effect(() => {
		const id = nodeId;
		untrack(() => {
			const current = drill;
			const mistake = drillMistake;
			if (!current || !mistake || current.phase !== 'guess') return;
			if (tree.nodes[id]?.parent !== mistake.beforeNodeId || !nodeMove(tree, id)) return;
			drill = { ...current, phase: 'checking', moveNode: id };
			judgeDrill();
		});
	});

	let drillText = $derived.by(() => {
		if (!drill || !drillMistake) return '';
		const lost = formatPoints(drillMistake.pointsLost);
		const result = drill.result;
		if (!result) return '';
		const points = formatPoints(result.pointsLost);
		return t(`replay.drill.verdict.${result.verdict}`, { points, lost });
	});
	let drillReveal = $derived.by(() => {
		if (!drill || !drillMistake) return '';
		const played = getGameNextMove(tree, drillMistake.beforeNodeId);
		const best = drill.before?.moves[0];
		// The size of the exercise position (a placed variation may not be
		// computed yet).
		const boardSize = getBoardSize(tree, drillMistake.beforeNodeId);
		const playedText = played ? formatPoint(played.x, played.y, boardSize) : '?';
		return best
			? t('replay.drill.reveal', {
					played: playedText,
					best: formatPoint(best.x, best.y, boardSize)
				})
			: t('replay.drill.revealPlayed', { played: playedText });
	});

	let currentMove = $derived.by(() => {
		const branch = getBranchPoint(tree, nodeId);
		return Math.max(0, getMainLine(tree).indexOf(typeof branch === 'number' ? branch : nodeId));
	});

	let size = $derived(getBoardSize(tree, nodeId));
	let gameMove = $derived(
		analysis && analysedNode === nodeId ? getGameNextMove(tree, nodeId) : null
	);
	let comparison = $derived(analysis && gameMove ? compareGameMove(analysis, gameMove) : null);
	// The quality colour of a suggestion, as on the board (kataGoLabels.ts).
	function toneOf(move: KataGoMove, index: number): MoveTone {
		const best = analysis?.moves[0];
		return moveTone(index, best ? pointsBehind(best, move, toMove) : 0);
	}

	// Moves the viewer rated by clicking (not the game's move, which the
	// comparison above names), with how far they are behind the best one.
	let ratedByViewer = $derived.by(() => {
		if (!analysis || analysedNode !== nodeId || !analysis.moves.length) return [];
		const best = analysis.moves[0];
		return rated
			.filter((move) => !gameMove || move.x !== gameMove.x || move.y !== gameMove.y)
			.map((move) => ({
				move,
				text: t('replay.katago.rated', {
					point: formatPoint(move.x, move.y, size),
					color: toMoveName,
					winRate: formatPercent(moverRate(move.winRate)),
					points: formatPoints(pointsBehind(best, move, toMove)),
					best: formatPoint(best.x, best.y, size)
				})
			}));
	});
	let regionText = $derived(
		region
			? t('replay.katago.region', {
					from: formatPoint(region.xMin, region.yMax, size),
					to: formatPoint(region.xMax, region.yMin, size)
				})
			: null
	);

	let compareText = $derived.by(() => {
		if (!analysis || !gameMove) return null;
		const played = formatPoint(gameMove.x, gameMove.y, size);
		if (!comparison) return t('replay.katago.compareSame', { played });
		const best = formatPoint(comparison.best.x, comparison.best.y, size);
		// The game's move rated on its own when KataGo did not suggest it.
		const playedMove =
			comparison.played ??
			rated.find((move) => move.x === gameMove.x && move.y === gameMove.y) ??
			null;
		if (playedMove) {
			// Against the best move named, for the side to move (not KataGo's
			// pointsLost, which measures against the position's value).
			return t('replay.katago.compareWorse', {
				played,
				points: formatPoints(pointsBehind(comparison.best, playedMove, toMove)),
				best
			});
		}
		return t('replay.katago.compareNotListed', {
			played,
			count: analysis.moves.length,
			best
		});
	});
</script>

{#snippet graph()}
	{#if enabled && game.status === 'ready' && onJump && !hideGraph}
		<div class:panel={!!layout} class:graph-panel={!!layout}>
			<GameGraph
				{tree}
				evals={game.evals}
				mistakes={game.mistakes}
				confirmed={game.confirmed}
				checked={game.checked}
				{currentMove}
				{onJump}
			/>
		</div>
	{/if}
{/snippet}

{#snippet toolRow()}
	{#if onTool}
		<span class="tools" role="group" aria-label={t('replay.katago.tool')}>
			<span class="muted">{t('replay.katago.tool')}</span>
			{#each [['play', 'replay.katago.toolPlay'], ['rate', 'replay.katago.toolRate'], ['region', 'replay.katago.toolRegion']] as const as [id, label] (id)}
				<button
					type="button"
					class="small-button"
					class:active={tool === id}
					aria-pressed={tool === id}
					onclick={() => onTool?.(id)}
				>
					{t(label)}
				</button>
			{/each}
			{#if regionText}
				<span class="region">{regionText}</span>
				<button type="button" class="small-button" onclick={() => onClearRegion?.()}>
					{t('replay.katago.regionClear')}
				</button>
			{/if}
		</span>
		{#if tool !== 'play'}
			<span class="muted hint tool-hint">
				{tool === 'rate' ? t('replay.katago.toolRateHint') : t('replay.katago.toolRegionHint')}
			</span>
		{/if}
	{/if}
{/snippet}

{#snippet optionRows()}
	<span class="options">
		<label>
			{t('replay.katago.visits')}
			<select value={visits} onchange={onChangeVisits} disabled={kataGoContinue.on}>
				{#each VISIT_OPTIONS as option (option)}
					<option value={option}>{option}</option>
				{/each}
			</select>
		</label>
		<label title={t('replay.katago.continueHint')}>
			<input
				type="checkbox"
				checked={kataGoContinue.on}
				onchange={(event) => kataGoContinue.set(event.currentTarget.checked)}
			/>
			{t('replay.katago.continue')}
		</label>
		<label title={t('replay.katago.boardValuesHint')}>
			<input
				type="checkbox"
				checked={kataGoBoardValues.on}
				onchange={(event) => kataGoBoardValues.set(event.currentTarget.checked)}
			/>
			{t('replay.katago.boardValues')}
		</label>
		<label title={t('replay.katago.ownershipHint')}>
			<input
				type="checkbox"
				checked={kataGoOwnershipMap.on}
				onchange={(event) => kataGoOwnershipMap.set(event.currentTarget.checked)}
			/>
			{t('replay.katago.ownership')}
		</label>
		<span class="model">
			{t('replay.katago.network', {
				name: kataGoNet.name || t('replay.katago.smallNetwork')
			})}
			{#if kataGoNet.saved}
				<span class="muted">{t('replay.katago.networkKept')}</span>
			{:else if kataGoNet.notSaved}
				<span class="muted">{t('replay.katago.networkNotKept')}</span>
			{/if}
			<label class="small-button file-button">
				{t('replay.katago.loadNetwork')}
				<input type="file" accept=".gz,.bin" class="file-input" onchange={onChooseModel} />
			</label>
			{#if kataGoNet.name}
				<button type="button" class="small-button" onclick={() => void useSmallKataGoNet()}>
					{t('replay.katago.useSmallNetwork')}
				</button>
			{/if}
		</span>
	</span>
{/snippet}

{#snippet controls()}
	{#if blocked}
		<section class="katago panel" aria-label={t('replay.katago.title')}>
			<p class="blocked-note">{t('replay.katago.blockedRunning')}</p>
			{#if treeView}
				<div class="box-tree">{@render treeView()}</div>
			{/if}
		</section>
	{:else}
		<section class="katago panel" aria-label={t('replay.katago.title')}>
			<div class="header">
				<label class="switch">
					<input type="checkbox" checked={enabled} onchange={onToggle} />
					<strong>{t('replay.katago.title')}</strong>
				</label>
				{#if !enabled}
					<span class="muted hint">
						{t('replay.katago.offHint')}
					</span>
				{/if}
			</div>

			{#if enabled}
				<div class="body">
					<!-- KataGo's answer and its tools left, the tree right down to the
					     board's lower edge (user, 06.12.2026). -->
					<div
						class="box-grid"
						class:with-tree={!!treeView && !drillOpen}
						bind:this={boxGrid}
						style:--list-fr="{Math.round(listShare * 1000)}fr"
						style:--tree-fr="{1000 - Math.round(listShare * 1000)}fr"
					>
						<div class="box-main">
							{#if drill && drillMistake}
								<div class="drill" role="status">
									<p class="drill-title">
										{t(drill.moments ? 'replay.moments.title' : 'replay.drill.title', {
											number: drill.index + 1,
											count: drill.list.length
										})}
									</p>
									{#if drill.phase === 'guess'}
										<p>
											{t('replay.drill.task', {
												color: t(drillMistake.color === 'black' ? 'replay.black' : 'replay.white'),
												move: drillMistake.move,
												lost: formatPoints(drillMistake.pointsLost)
											})}
										</p>
										{#if nodeId !== drillMistake.beforeNodeId}
											<button
												type="button"
												class="small-button"
												onclick={() => onJump?.(drillMistake.beforeNodeId)}
											>
												{t('replay.drill.back')}
											</button>
										{/if}
										<button type="button" class="link" onclick={revealDrill}>
											{t('replay.drill.revealButton')}
										</button>
									{:else if drill.phase === 'checking'}
										<p class="muted">{t('replay.drill.checking')}</p>
										<!-- A search cancelled by moving on would leave the check hanging:
								     try again or show the answer (Codex, 05.12.2026). -->
										<p class="drill-actions">
											<button
												type="button"
												class="small-button"
												onclick={() => startDrill(drill!.index)}
											>
												{t('replay.drill.again')}
											</button>
											<button type="button" class="link" onclick={revealDrill}>
												{t('replay.drill.revealButton')}
											</button>
										</p>
									{:else}
										{#if drillText}<p><strong>{drillText}</strong></p>{/if}
										<p>{drillReveal}</p>
										{#if drill.moments && comparisonLines}
											<p
												class="compare-lines"
												role="group"
												aria-label={t('replay.moments.compare')}
											>
												<span>{t('replay.moments.compare')}</span>
												<button
													type="button"
													class="small-button"
													class:active={drill.view === 'game'}
													aria-pressed={drill.view === 'game'}
													disabled={!comparisonLines.game.length}
													onclick={() => showComparison('game')}
												>
													{t('replay.moments.showGame')}
												</button>
												<button
													type="button"
													class="small-button"
													class:active={drill.view === 'katago'}
													aria-pressed={drill.view === 'katago'}
													disabled={!comparisonLines.kataGo.length}
													onclick={() => showComparison('katago')}
												>
													{t('replay.moments.showKataGo')}
												</button>
											</p>
											{#if drill.view}
												<p class="muted">
													{drill.view === 'game'
														? t('replay.moments.gameLine', { moves: comparisonLines.gameText })
														: t('replay.moments.kataGoLine', { moves: comparisonLines.kataGoText })}
												</p>
											{/if}
											{#if reviewKey}
												<p>
													<button
														type="button"
														class="small-button"
														aria-pressed={momentKept}
														onclick={toggleKeep}
													>
														{momentKept ? t('replay.moments.kept') : t('replay.moments.keep')}
													</button>
												</p>
											{/if}
											{#if drill.index + 1 >= drill.list.length}
												<p>
													<strong>
														{t('replay.moments.done', {
															count: drill.list.length,
															kept: momentsKept
														})}
													</strong>
												</p>
											{/if}
										{/if}
									{/if}
									<p class="drill-actions">
										{#if drill.phase === 'done'}
											<button
												type="button"
												class="small-button"
												onclick={() => startDrill(drill!.index)}
											>
												{t('replay.drill.again')}
											</button>
											{#if drill.index + 1 < drill.list.length}
												<button
													type="button"
													class="small-button"
													onclick={() => startDrill(drill!.index + 1)}
												>
													{t(drill.moments ? 'replay.moments.next' : 'replay.drill.next')}
												</button>
											{/if}
										{/if}
										<button type="button" class="link" onclick={endDrill}>
											{t(drill.moments ? 'replay.moments.end' : 'replay.drill.end')}
										</button>
									</p>
								</div>
							{/if}

							{#if concealed}
								<p class="muted">{t('replay.train.concealed')}</p>
							{:else if drill && drill.phase !== 'done'}
								<!-- No evaluation of the position before the answer. -->
							{:else if status === 'error'}
								<p class="error" role="alert">
									{t('replay.katago.failed', { error: error || t('replay.katago.unknownError') })}
								</p>
							{:else if !analysis || analysedNode !== nodeId}
								<p class="muted running" role="status">
									{t('replay.katago.running')}
								</p>
							{:else}
								<div class="position">
									<p class="summary">
										{t('replay.katago.winRateFor', {
											color: toMoveName,
											winRate: formatPercent(moverRate(analysis.winRate))
										})} · {formatLead(analysis.scoreLead)}
										<span class="muted meta">
											({t('replay.katago.visitCount', { visits: analysis.visits })}{analysis.backend
												? ', ' + analysis.backend.toUpperCase()
												: ''}{continuing && status === 'running'
												? ' · ' + t('replay.katago.continuing')
												: ''})
										</span>
									</p>
									<ol class="moves">
										{#each analysis.moves as move, index (move.x + '-' + move.y)}
											<li
												onpointerenter={() => onPreview?.(move)}
												onpointerleave={() => onPreview?.(null)}
											>
												<!-- Number and point lay KataGo's line (user, 06.12.2026: "Variante
											     legen" on every row took the room); the rest of the row only
											     reads and previews, so reading never lays a line (Codex). -->
												<button
													type="button"
													class="row-lay"
													disabled={!onLayLine || move.pass}
													title={t('replay.katago.layLine')}
													aria-label={t('replay.katago.layLineAt', {
														rank: index + 1,
														point: formatPoint(move.x, move.y, size)
													})}
													onfocus={() => onPreview?.(move)}
													onblur={() => onPreview?.(null)}
													onclick={() => layLine(move)}
												>
													<!-- Coloured like its circle on the board (user, 05.12.2026). -->
													<span
														class="badge"
														class:tone={kataGoBoardValues.on}
														class:tone-best={kataGoBoardValues.on && toneOf(move, index) === 'best'}
														class:tone-good={kataGoBoardValues.on && toneOf(move, index) === 'good'}
														class:tone-fair={kataGoBoardValues.on && toneOf(move, index) === 'fair'}
														class:tone-poor={kataGoBoardValues.on && toneOf(move, index) === 'poor'}
														aria-hidden="true"
													>
														{index + 1}
													</span>
													<strong class="m-point">{formatPoint(move.x, move.y, size)}</strong>
												</button>
												<!-- Columns: move, win chance, lead, visits (Codex, 06.12.2026);
											     the expected line below. -->
												<span class="move-cols">
													<span class="m-win">{formatPercent(moverRate(move.winRate))}</span>
													<span class="m-lead">
														{moverLead(move.scoreLead) >= 0 ? '+' : '−'}{formatPoints(
															moverLead(move.scoreLead)
														)}
													</span>
													<span class="m-visits muted">
														{t('replay.katago.visitCount', { visits: move.visits })}
													</span>
													{#if move.pv.length > 1}
														<span class="muted pv">
															{t('replay.katago.expected', {
																line:
																	move.pv.slice(0, PV_SHOWN).join(' ') +
																	(move.pv.length > PV_SHOWN ? ' …' : '')
															})}
														</span>
													{/if}
												</span>
											</li>
										{/each}
									</ol>
									{#if compareText}
										<p class="compare">{compareText}</p>
									{/if}
									{#each ratedByViewer as item (item.move.x + '-' + item.move.y)}
										<p class="rated">{item.text}</p>
									{/each}
								</div>
							{/if}
							{@render toolRow()}
							<!-- KataGo's answer first, the settings folded (Codex, 06.12.2026). -->
							<details
								class="options-fold"
								open={optionsOpen}
								ontoggle={(event) => setOptionsOpen(event.currentTarget.open)}
							>
								<summary>{t('replay.katago.settings')}</summary>
								{@render optionRows()}
							</details>
							{#if game.status === 'running'}
								<p class="game" role="status">
									{t(
										game.step === 'curve' ? 'replay.katago.evaluating' : 'replay.katago.checking',
										{
											done: game.done,
											total: game.total || '?'
										}
									)}
									<button type="button" class="link" onclick={() => (stopGame = true)}>
										{t('replay.cancel')}
									</button>
								</p>
							{:else if game.status !== 'ready' || !onJump}
								<p class="game">
									<button type="button" class="small-button" onclick={evaluateGame}>
										{t('replay.katago.evaluateGame')}
									</button>
									<span class="muted">
										{game.status === 'error'
											? t('replay.katago.evaluationFailed', { error: game.error || '' })
											: t('replay.katago.evaluateHint')}
									</span>
								</p>
							{:else if !layout}
								{@render graph()}
							{/if}

							{#if game.status === 'ready' && game.mistakes.length && onJump && !drill}
								<p class="game">
									<button
										type="button"
										class="small-button"
										onclick={() => startDrill(0, game.mistakes, false)}
									>
										{t('replay.drill.start', { count: game.mistakes.length })}
									</button>
									<span class="muted">{t('replay.drill.startHint')}</span>
								</p>
							{/if}
							{#if game.status === 'ready' && game.confirmed.length && onJump && !drill}
								<p class="game moments-start">
									<span>{t('replay.moments.start')}</span>
									{#each MOMENT_SIDES as side (side)}
										<button
											type="button"
											class="small-button"
											disabled={!momentCounts[side]}
											onclick={() => startMoments(side)}
										>
											{t(`replay.moments.side.${side}`, { count: momentCounts[side] })}
										</button>
									{/each}
									<span class="muted">{t('replay.moments.startHint')}</span>
								</p>
							{/if}
							{#if enabled && keptHere.length && onJump && !drill}
								<p class="game kept-moments">
									<span>{t('replay.moments.keptTitle')}</span>
									{#each keptHere as moment (moment.move)}
										<span class="kept-moment">
											<button
												type="button"
												class="small-button"
												onclick={() => jumpToKept(moment.move)}
											>
												{t('replay.moments.keptEntry', {
													move: moment.move + 1,
													color: t(moment.color === 'black' ? 'replay.black' : 'replay.white'),
													points: formatPoints(moment.pointsLost)
												})}
											</button>
											<button
												type="button"
												class="link"
												aria-label={t('replay.moments.forget', { move: moment.move + 1 })}
												title={t('replay.moments.forget', { move: moment.move + 1 })}
												onclick={() => {
													if (reviewKey) keptMoments.forget(reviewKey, moment.move);
												}}
											>
												×
											</button>
										</span>
									{/each}
								</p>
							{/if}
						</div>
						{#if treeView && !drillOpen}
							<!-- List and tree side by side, the line between them can be
							     dragged (user, 06.12.2026). -->
							<div class="box-split">
								<Splitter
									label={t('replay.katago.split')}
									valuenow={Math.round(listShare * 100)}
									valuemin={Math.round(LIST_SHARE_MIN * 100)}
									valuemax={Math.round(LIST_SHARE_MAX * 100)}
									valuetext={t('replay.katago.splitValue', {
										percent: Math.round(listShare * 100)
									})}
									onpointer={onSplitPointer}
									onkey={onSplitKey}
								/>
							</div>
							<div class="box-tree">{@render treeView()}</div>
						{/if}
					</div>
				</div>
			{:else if treeView}
				<!-- KataGo off: the tree over the whole width. -->
				<div class="box-tree">{@render treeView()}</div>
			{/if}
		</section>
	{/if}
{/snippet}

{#if layout}
	{@render layout(controls, graph)}
{:else}
	{@render controls()}
{/if}

<style>
	/* The tree in the box (06.12.2026): suggestions left, tree right; one
	   column when the box is narrow. */
	.katago {
		container-type: inline-size;
	}

	.box-grid.with-tree {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 12px;
	}

	.box-split {
		display: none;
	}

	@container (min-width: 820px) {
		.box-grid.with-tree {
			grid-template-columns:
				minmax(320px, var(--list-fr, 1fr)) 18px
				minmax(220px, var(--tree-fr, 1fr));
			column-gap: 4px;
			align-items: start;
		}

		.box-split {
			display: flex;
			align-self: stretch;
			justify-content: center;
		}

		.box-split > :global(.splitter) {
			height: 100%;
		}
	}

	.box-tree {
		min-width: 0;
	}

	.options-fold {
		flex-basis: 100%;
	}

	.options-fold > summary {
		padding: 4px 0;
		cursor: pointer;
	}

	.options-fold[open] {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 12px;
	}

	.options-fold[open] > summary {
		flex-basis: 100%;
	}

	.tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
		flex-basis: 100%;
	}

	.tools .active {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	.tools .region {
		font-weight: 600;
	}

	.tool-hint {
		flex-basis: 100%;
	}

	.rated {
		margin: 4px 0 0;
	}

	.drill {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin: 8px 0;
		padding: 10px 12px;
		border: 1px solid var(--accent);
		border-radius: var(--radius-s);
		background: var(--accent-soft);
	}

	.drill p {
		margin: 0;
	}

	.drill-title {
		font-weight: 650;
	}

	.drill-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
	}

	.blocked-note {
		margin: 0;
		color: var(--ink-soft);
	}

	.graph-panel {
		padding: 4px 14px;
	}

	.katago {
		padding: 12px 16px;
	}

	.header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 14px;
	}

	.switch {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-size: 1.05em;
		cursor: pointer;
	}

	.switch input {
		width: 18px;
		height: 18px;
		margin: 0;
		accent-color: var(--accent);
	}

	.options {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 14px;
	}

	.model {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}

	.hint {
		font-size: 0.9em;
	}

	.compare-lines,
	.moments-start,
	.kept-moments {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}

	.compare-lines .active {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	.kept-moment {
		display: inline-flex;
		align-items: center;
		gap: 2px;
	}

	.small-button {
		display: inline-flex;
		align-items: center;
		padding: 4px 12px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.9em;
		cursor: pointer;
		white-space: nowrap;
	}

	/* The native file field stays usable (keyboard, screen readers) but
	   invisible inside its button. */
	.file-button {
		position: relative;
		overflow: hidden;
	}

	.file-button:focus-within {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	.file-input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}

	.body p {
		margin: 10px 0 0;
	}

	.game {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 10px;
	}

	.link {
		padding: 0;
		border: none;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
	}

	.error {
		color: var(--danger, #b3261e);
	}

	.summary {
		font-weight: 650;
	}

	.meta {
		font-weight: normal;
	}

	.moves {
		list-style: none;
		margin: 8px 0 0;
		padding: 0;
	}

	.moves li {
		display: grid;
		grid-template-columns: 5.6em minmax(0, 1fr);
		align-items: center;
		gap: 10px;
		padding: 6px 0;
		border-top: 1px solid var(--rule);
	}

	/* [1 R16]: a button that lays the line. */
	.row-lay {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 2px 8px 2px 2px;
		border: 1px solid var(--rule);
		border-radius: 999px;
		background: var(--surface);
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	.row-lay:hover:not(:disabled),
	.row-lay:focus-visible {
		border-color: var(--accent);
		background: var(--accent-soft, var(--surface-2, rgba(0, 0, 0, 0.05)));
	}

	.row-lay:disabled {
		cursor: default;
	}

	.move-cols {
		display: grid;
		grid-template-columns: 4em 4.2em minmax(0, 1fr);
		align-items: baseline;
		column-gap: 8px;
		font-variant-numeric: tabular-nums;
	}

	.move-cols .m-win,
	.move-cols .m-lead {
		text-align: right;
	}

	.move-cols .m-visits {
		font-size: 0.85em;
	}

	.move-cols .pv {
		grid-column: 1 / -1;
		font-size: 0.85em;
		overflow-wrap: anywhere;
	}

	.badge {
		width: 24px;
		height: 24px;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: var(--accent);
		color: var(--accent-ink);
		font-weight: 700;
		font-size: 0.85em;
	}

	.compare {
		padding: 10px 12px;
		border-radius: var(--radius-s);
		background: var(--accent-soft);
	}

	:global([data-design='oldschool']) .katago {
		padding: 6px;
	}

	.badge.tone {
		color: #ffffff;
	}

	.badge.tone-best {
		background: var(--tone-best);
	}

	.badge.tone-good {
		background: var(--tone-good);
	}

	.badge.tone-fair {
		background: var(--tone-fair);
	}

	.badge.tone-poor {
		background: var(--tone-poor);
	}

	:global([data-design='oldschool']) .badge {
		border-radius: 0;
	}

	:global([data-design='oldschool']) .row-lay {
		border: 1px solid var(--bevel-dark, #808080);
		border-radius: 0;
		background: var(--bevel-face, #ece9e2);
	}

	:global([data-design='oldschool']) .moves li {
		padding: 3px 0;
		border-top-color: #b9b3a5;
	}

	:global([data-design='oldschool']) .compare {
		border: 1px solid var(--bevel-dark, #808080);
		background: var(--warn-bg, #ffffe1);
	}

	:global([data-design='oldschool']) .small-button {
		padding: 2px 8px;
	}
</style>
