<script lang="ts">
	// KataGo on request while replaying: off by default, so no evaluation
	// shows unless the viewer asks ("ohne ständig eingeblendete Bewertung").
	import { isKgsRecordUrl } from '#lib/model/game/fairPlay.ts';
	import { loadEvaluation, saveEvaluation } from '#lib/model/savedEvaluations.ts';
	import { positionSgf } from '#lib/model/positionSgf.ts';
	import { onDestroy, untrack } from 'svelte';
	import type { Snippet } from 'svelte';
	import {
		DEFAULT_VISITS,
		formatPoint,
		findMistakes,
		getGameNextMove,
		getKataGoEngine,
		positionKeyOf,
		getPvPoints,
		VERIFY_CANDIDATES
	} from '#lib/model/KataGoEngine.ts';
	import type {
		GameMistake,
		KataGoAnalysis,
		KataGoMove,
		KataGoRegion
	} from '#lib/model/KataGoEngine.ts';
	import {
		getBranchPoint,
		getColorToPlay,
		getMainLine,
		playVariationMove
	} from '#lib/model/ReplayVariation.ts';
	import { errorMessage } from '#lib/util/error.ts';
	import type { GameTree, PlayerColor } from '#lib/model/types.ts';
	import { t } from '#lib/i18n/index.svelte.ts';
	import { kataGoContinue, kataGoSwing } from './kataGoBoardValues.svelte.ts';
	import { swingSquares, type SwingSquare } from '#lib/model/swing.ts';
	import { kataGoNet, restoreKataGoNet } from './kataGoNet.svelte.ts';
	import { kataGoLineComment } from './kataGoLine.ts';
	import { loadFold, saveFold } from '#lib/ui/media.svelte.ts';
	import { isMomentKept, pickMoments, type MomentSide } from '#lib/model/learningMoments.ts';
	import { keptMoments } from './keptMoments.svelte.ts';
	import { analysisKey, kataGoCache } from '#lib/model/kataGoCache.ts';
	import GameGraph from './GameGraph.svelte';
	import Splitter from '#lib/ui/Splitter.svelte';
	import { judgeDrillMove, nodeMove } from '#lib/model/mistakeDrill.ts';
	import {
		clampShare,
		gameLinePoints,
		getBoardSize,
		getCompareText,
		mergeOwnMoves,
		ownMoveText,
		type OwnMove,
		LIST_SHARE_MAX,
		LIST_SHARE_MIN,
		LIST_SHARE_STEP,
		loadShare,
		NO_GAME,
		saveShare,
		type Drill,
		type GameState
	} from './kataGoPanel.ts';
	import KataGoMoveList from './KataGoMoveList.svelte';
	import KataGoNetTip from './KataGoNetTip.svelte';
	import KataGoDrill from './KataGoDrill.svelte';
	import KataGoToolRow from './KataGoToolRow.svelte';
	import KataGoSettings from './KataGoSettings.svelte';
	import KataGoSwingNote from './KataGoSwingNote.svelte';
	import KataGoGameReport from './KataGoGameReport.svelte';

	type KataGoTool = 'play' | 'rate' | 'region';

	let {
		tree,
		nodeId,
		onMoves,
		onOwnership,
		onSwing,
		rated = [],
		own = [],
		previousOwn = null,
		ratingPending = false,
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
		wanted = false,
		partOnly = false,
		blocked = false,
		ownGame = false,
		layout
	}: {
		tree: GameTree;
		nodeId: number;
		// On from the start for this game only (review of an own KGS game after
		// it ended); the stored default (gotv.katago) is left as it is.
		startEnabled?: boolean;
		// Asked for while open ("Analyse" in an exercise): on, the stored
		// default stays as it is.
		wanted?: boolean;
		// An exercise holds the game up to its mistake only: no evaluation of
		// the "whole game" there.
		partOnly?: boolean;
		// A local copy of a game still running on KGS: no KataGo at all (no
		// help for a running game - decision of 24.11.2026), only a note.
		blocked?: boolean;
		// Your own KGS game runs (in its window): Weiterrechnen waits for its
		// end, and KataGo does not stay loaded.
		ownGame?: boolean;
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
		// Your own moves in this position, framed in the list.
		own?: Array<OwnMove>;
		// Your move that led here, named above the list.
		previousOwn?: { own: OwnMove; all: Array<OwnMove>; toMove: PlayerColor } | null;
		// A rating of an own move is still to do: Weiterrechnen waits.
		ratingPending?: boolean;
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
		// "Wo gehen die Punkte verloren?": the squares for the board, or null.
		onSwing?: (nodeId: number, squares: Array<SwingSquare> | null) => unknown;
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

	const ENABLED_KEY = 'gotv.katago';
	// The mistake list: losses from this size, at most this many.
	const MIN_MISTAKE_POINTS = 2;
	const SHOWN_MISTAKES = 5;
	const SWING_GROUP = 'swing';
	// "Weiterrechnen": the visits double step by step up to this many (on the
	// small net in WASM a few minutes); the worker keeps its search tree.
	const CONTINUE_MAX_VISITS = 12800;
	// Wait for the viewer to stop clicking through moves before analysing.
	const DEBOUNCE_MS = 250;

	// Win rate and lead for the player to move (KataGoMoveList).
	let toMove = $derived(getColorToPlay(tree, nodeId));

	function loadEnabled(): boolean {
		try {
			return window.localStorage.getItem(ENABLED_KEY) === '1';
		} catch {
			return false;
		}
	}

	let enabled = $state(!untrack(() => blocked) && (untrack(() => startEnabled) || loadEnabled()));
	let status = $state<'idle' | 'running' | 'ready' | 'error'>('idle');
	let analysis = $state.raw<KataGoAnalysis | null>(null);
	let analysedNode = $state<number | null>(null);
	// The region the answer shown was searched in: another region shows no
	// old list meanwhile (Codex, 07.12.2026: O16 outside the new frame).
	let analysedRegion = $state.raw<KataGoRegion | null>(null);
	let error = $state<string | null>(null);
	let visits = $state(DEFAULT_VISITS);
	let game = $state.raw<GameState>(NO_GAME);

	// Fehler-Drill (model/mistakeDrill.ts, the type in kataGoPanel.ts).
	let drill = $state.raw<Drill | null>(null);
	// Share of the box for the list next to the tree (user, 06.12.2026: drag
	// the line between them), remembered in this browser.
	let listShare = $state(loadShare());
	let boxGrid: HTMLDivElement | undefined = $state();
	function setShare(value: number) {
		listShare = clampShare(value);
		saveShare(listShare);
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
		pausedSearch = null;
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
				waitsForOwnGame = ownGame;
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
		// Weiterrechnen after a pause: KataGo was ended meanwhile and searches
		// from the start - the deeper answer stays until it gets past it
		// (Codex review, 14.12.2026).
		if (continuing !== null && analysis && analysis.visits > result.visits) {
			continueSearch(asked, target, goOn, result.visits);
			return;
		}
		analysis = result;
		analysedNode = asked;
		analysedRegion = region;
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
	let lastEnd = 0;
	function continueSearch(asked: number, target: number, goOn: boolean, reached: number) {
		const next = reached < target ? target : Math.min(CONTINUE_MAX_VISITS, target * 2);
		const growing = reached > lastReached;
		lastReached = reached;
		lastEnd = getKataGoEngine().getEndCount();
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
			pausedSearch = null;
			return;
		}
		continuing = next;
		// GoTV in the background (another tab, minimised): no more steps -
		// they would keep the computer busy for nobody (DeepSeek, 07.12.2026).
		// It goes on when GoTV is seen again.
		if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
			pausedSearch = { asked, target: next, reason: 'hidden' };
			return;
		}
		if (ownGame) {
			pausedSearch = { asked, target: next, reason: 'ownGame' };
			return;
		}
		// "Wo gehen die Punkte verloren?" is comparing: it goes first - the
		// ever longer steps would keep it waiting in the worker (user video,
		// 07.12.2026: "vergleicht die Gebiete …" for minutes).
		if (swingPending()) {
			pausedSearch = { asked, target: next, reason: 'swing' };
			return;
		}
		// So does the rating of your own move (01.01.2027).
		if (ratingPending) {
			pausedSearch = { asked, target: next, reason: 'rating' };
			return;
		}
		analyze(next);
	}

	// Weiterrechnen paused while GoTV was hidden: the next step, once shown.
	let pausedSearch = $state.raw<{
		asked: number;
		target: number;
		reason: 'hidden' | 'swing' | 'rating' | 'ownGame';
	} | null>(null);
	// Asked while your own game runs (KataGo answers nothing then): afterwards.
	let waitsForOwnGame = false;
	// Your own game begins: a step of Weiterrechnen stops at once - the
	// graphics card is not busy with an old game meanwhile. It goes on after.
	$effect(() => {
		const playing = ownGame;
		untrack(() => {
			if (!playing) {
				if (waitsForOwnGame) schedule();
				else resumeSearch();
				waitsForOwnGame = false;
				return;
			}
			stopGame = true;
			// A first search ends with it: said, and asked again afterwards.
			if (enabled && continuing === null && status === 'running') {
				status = 'error';
				error = t('replay.training.ownGame');
				waitsForOwnGame = true;
			}
			if (continuing === null) return;
			if (!pausedSearch) getKataGoEngine().cancel();
			if (analysis) status = 'ready';
			pausedSearch = { asked: nodeId, target: continuing, reason: 'ownGame' };
		});
	});
	// Why Weiterrechnen waits, for the headline.
	let pausedNote = $derived(
		pausedSearch &&
			pausedSearch.asked === nodeId &&
			pausedSearch.reason !== 'swing' &&
			pausedSearch.reason !== 'rating'
			? pausedSearch.reason
			: null
	);
	function onVisibility() {
		resumeSearch();
	}
	// Goes on with a paused Weiterrechnen once nothing holds it any more.
	function resumeSearch() {
		const paused = pausedSearch;
		if (!paused || ownGame || document.visibilityState === 'hidden') return;
		if (swingPending() || ratingPending) return;
		pausedSearch = null;
		// After a pause KataGo may start over, for sure when it was ended
		// meanwhile. Not after a mere comparison: a search that no longer grows
		// must end there.
		const ended = getKataGoEngine().getEndCount() !== lastEnd;
		if ((paused.reason !== 'swing' && paused.reason !== 'rating') || ended) lastReached = 0;
		if (paused.asked !== nodeId || !kataGoContinue.on || !enabled || !mounted) {
			continuing = null;
			return;
		}
		analyze(paused.target);
	}

	$effect(() => {
		if (!ratingPending) untrack(resumeSearch);
	});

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

	// The evaluation kept from an earlier visit of this game: shown at once
	// (Codex, 07.12.2026). Also after a net change, which empties the report:
	// the kept one says with which net it was made. Never for a game still
	// being played.
	$effect(() => {
		void kataGoNet.revision;
		const key = reviewKey;
		const shown = tree;
		if (!key || blocked || game.status !== 'idle') return;
		untrack(() => {
			const saved = loadEvaluation(key, shown);
			if (!saved) return;
			game = {
				...NO_GAME,
				status: 'ready',
				evals: saved.evals,
				confirmed: saved.confirmed,
				mistakes: saved.confirmed.slice(0, SHOWN_MISTAKES),
				checked: saved.checked,
				saved: { at: saved.savedAt, net: saved.net }
			};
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

	// KataGo stays loaded while its analysis is open here (KataGoEngine.open).
	$effect(() => {
		if (!enabled || blocked || ownGame) return;
		return getKataGoEngine().open();
	});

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
		getKataGoEngine().cancelGroup(SWING_GROUP);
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
		if (wanted && !blocked) untrack(() => (enabled = true));
	});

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
			// Kept for the next visit of this game (07.12.2026).
			if (reviewKey && mounted && !blocked) {
				saveEvaluation(reviewKey, evaluated, kataGoNet.name, {
					evals,
					confirmed,
					checked: verified.length
				});
			}
		} catch (err) {
			// Ended on purpose (your own game began): no error.
			if (mounted) {
				game = stop() ? NO_GAME : { ...NO_GAME, status: 'error', error: errorMessage(err) };
			}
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
	let momentCounts = $derived({
		black: pickMoments(game.confirmed, 'black').length,
		white: pickMoments(game.confirmed, 'white').length,
		both: pickMoments(game.confirmed, 'both').length
	});
	function startMoments(side: MomentSide) {
		const list = pickMoments(game.confirmed, side);
		if (list.length) startDrill(0, list, true);
	}

	let comparisonLines = $derived.by(() => {
		if (!drill?.moments || drill.phase !== 'done' || !drillMistake) return null;
		const before = drillMistake.beforeNodeId;
		const size = getBoardSize(tree, before);
		const best = drill.before?.moves[0];
		const game = gameLinePoints(tree, before);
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
				savedAt: Date.now(),
				sgf: positionSgf(tree, momentMove),
				// KataGo answered, so the record shown was a finished one.
				finished: isKgsRecordUrl(reviewUrl) || undefined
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

	let currentMove = $derived.by(() => {
		const branch = getBranchPoint(tree, nodeId);
		return Math.max(0, getMainLine(tree).indexOf(typeof branch === 'number' ? branch : nodeId));
	});

	let size = $derived(getBoardSize(tree, nodeId));
	let gameMove = $derived(
		analysis && analysedNode === nodeId ? getGameNextMove(tree, nodeId) : null
	);
	// Moves rated with "Zug bewerten" (not the game's move, which the
	// comparison names).
	let ratedByViewer = $derived(
		analysis && analysedNode === nodeId && analysis.moves.length
			? rated.filter((move) => !gameMove || move.x !== gameMove.x || move.y !== gameMove.y)
			: []
	);
	let regionText = $derived(
		region
			? t('replay.katago.region', {
					from: formatPoint(region.xMin, region.yMax, size),
					to: formatPoint(region.xMax, region.yMin, size)
				})
			: null
	);

	let compareText = $derived(
		analysis && gameMove ? getCompareText(analysis, gameMove, rated, size, toMove) : null
	);

	// "Wo gehen die Punkte verloren?" (Codex and DeepSeek, 07.12.2026): from
	// the shown position, KataGo's ownership after its best move against the
	// ownership after the game's move - where the move cost its points. Each
	// in its own worker group (in one group the newer request cancels the
	// older). Not while an exercise or a training question waits, not for a
	// picked region, never when KataGo is blocked.
	type SwingState = {
		nodeId: number;
		status: 'running' | 'ready' | 'failed';
		best: string;
		game: string;
		count: number;
		// a deeper search found another best move: the map shown stays until
		// the new one is there (no blinking while Weiterrechnen goes on)
		updating?: boolean;
	};
	let swing = $state.raw<SwingState | null>(null);
	// The comparison answered last (ready or failed), by its key.
	let swingDoneKey: string | null = null;
	// A comparison is wanted for the shown answer and has not answered yet
	// (read right after a new answer: swingKey is derived, so up to date).
	function swingPending(): boolean {
		return !!swingKey && swingKey !== swingDoneKey;
	}
	let swingRun = 0;
	let swingBest = $derived(analysis?.moves.find((move) => !move.pass) ?? null);
	let swingHidden = $derived(
		concealed || (drill?.phase === 'guess' && nodeId === drillMistake?.beforeNodeId)
	);
	// The move compared with KataGo's best (user video, 07.12.2026): the
	// game's move, or a move you rated ("Zug bewerten") - a new rating
	// becomes the compared move, the buttons in the note switch.
	type SwingOption = { x: number; y: number; label: string; game: boolean };
	let swingOptions = $derived.by((): Array<SwingOption> => {
		const best = swingBest;
		if (!best || !analysis || analysedNode !== nodeId) return [];
		const at = (a: { x: number; y: number }, b: { x: number; y: number }) =>
			a.x === b.x && a.y === b.y;
		const list: Array<SwingOption> = [];
		if (gameMove && !at(gameMove, best)) {
			const point = formatPoint(gameMove.x, gameMove.y, size);
			list.push({ ...gameMove, label: t('replay.swing.optionGame', { point }), game: true });
		}
		for (const move of ratedByViewer) {
			if (move.pass || at(move, best) || list.some((option) => at(option, move))) continue;
			list.push({ x: move.x, y: move.y, label: formatPoint(move.x, move.y, size), game: false });
		}
		return list;
	});
	let swingChoice = $state.raw<{ nodeId: number; x: number; y: number } | null>(null);
	let swingCompared = $derived.by((): SwingOption | null => {
		const choice = swingChoice;
		const chosen =
			choice && choice.nodeId === nodeId
				? swingOptions.find((option) => option.x === choice.x && option.y === choice.y)
				: undefined;
		return chosen ?? swingOptions.find((option) => option.game) ?? swingOptions.at(-1) ?? null;
	});
	// A move rated just now (the list of this position grew) is compared.
	let ratedSeen = { nodeId: -1, count: 0 };
	$effect(() => {
		const list = rated;
		const node = nodeId;
		untrack(() => {
			if (ratedSeen.nodeId === node && list.length > ratedSeen.count) {
				const move = list[list.length - 1];
				if (!move.pass) swingChoice = { nodeId: node, x: move.x, y: move.y };
			}
			ratedSeen = { nodeId: node, count: list.length };
		});
	});
	// What the comparison needs, as text: a deeper search of the same
	// position (Weiterrechnen) does not start it again.
	let swingKey = $derived.by(() => {
		const best = swingBest;
		const played = swingCompared;
		if (
			!kataGoSwing.on ||
			!enabled ||
			blocked ||
			swingHidden ||
			region ||
			!analysis ||
			analysedNode !== nodeId ||
			!best ||
			!played ||
			(best.x === played.x && best.y === played.y)
		)
			return null;
		return [nodeId, best.x, best.y, played.x, played.y].join(',');
	});
	$effect(() => {
		const key = swingKey;
		const run = ++swingRun;
		untrack(() => {
			const asked = nodeId;
			const best = swingBest;
			const played = swingCompared;
			const engine = getKataGoEngine();
			engine.cancelGroup(SWING_GROUP);
			if (!key || !best || !played) {
				swing = null;
				onSwing?.(asked, null);
				resumeSearch();
				return;
			}
			const color = toMove;
			const boardSize = size;
			const names = {
				best: formatPoint(best.x, best.y, boardSize),
				game: formatPoint(played.x, played.y, boardSize)
			};
			// The same move compared, only KataGo's best changed: the map stays.
			if (swing?.status === 'ready' && swing.nodeId === asked && swing.game === names.game) {
				swing = { ...swing, updating: true };
			} else {
				swing = { nodeId: asked, status: 'running', ...names, count: 0 };
				onSwing?.(asked, null);
			}
			// The position after each move (KataGo's ownership of a search that
			// may only start with one move is still the root's - tried 07.12.2026).
			const afterBest = playVariationMove(tree, asked, { x: best.x, y: best.y });
			const afterPlayed = playVariationMove(tree, asked, { x: played.x, y: played.y });
			if (!afterBest || !afterPlayed) {
				swing = { nodeId: asked, status: 'failed', ...names, count: 0 };
				swingDoneKey = key;
				resumeSearch();
				return;
			}
			const ask = (game: typeof tree, node: number, part: string) =>
				engine.analyze(game, node, DEFAULT_VISITS, true, { group: `${SWING_GROUP}-${part}` });
			Promise.all([
				ask(afterBest.tree, afterBest.nodeId, 'best'),
				ask(afterPlayed.tree, afterPlayed.nodeId, 'game')
			])
				.then(([after, afterGame]) => {
					if (run !== swingRun || !mounted) return;
					const squares = swingSquares(after.ownership, afterGame.ownership, boardSize, color);
					swing = {
						nodeId: asked,
						status: 'ready',
						...names,
						count: squares.length
					};
					onSwing?.(asked, squares);
					swingDoneKey = key;
					resumeSearch();
				})
				.catch(() => {
					if (run !== swingRun || !mounted) return;
					swing = { nodeId: asked, status: 'failed', ...names, count: 0 };
					swingDoneKey = key;
					resumeSearch();
				});
		});
	});
</script>

<svelte:document onvisibilitychange={onVisibility} />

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
								<KataGoDrill
									{drill}
									mistake={drillMistake}
									{tree}
									{nodeId}
									{comparisonLines}
									canKeep={!!reviewKey}
									{momentKept}
									{momentsKept}
									onBack={() => onJump?.(drillMistake.beforeNodeId)}
									onReveal={revealDrill}
									onStart={(index: number) => startDrill(index)}
									onCompare={showComparison}
									onKeep={toggleKeep}
									onEnd={endDrill}
								/>
							{/if}

							{#if previousOwn && !concealed && !drill}
								<p class="own-head">
									{ownMoveText(previousOwn.own, size, previousOwn.toMove, previousOwn.all)}
								</p>
							{/if}

							{#if concealed}
								<p class="muted">{t('replay.train.concealed')}</p>
							{:else if drill && drill.phase !== 'done'}
								<!-- No evaluation of the position before the answer. -->
							{:else if status === 'error'}
								<p class="error" role="alert">
									{t('replay.katago.failed', { error: error || t('replay.katago.unknownError') })}
								</p>
							{:else if !analysis || analysedNode !== nodeId || !sameRegion(analysedRegion, region)}
								<p class="muted running" role="status">
									{t(region ? 'replay.katago.regionRunning' : 'replay.katago.running')}
								</p>
							{:else}
								<KataGoMoveList
									{analysis}
									{size}
									{toMove}
									continuing={!!continuing && status === 'running' && !pausedSearch}
									continuePaused={pausedNote}
									{compareText}
									rows={mergeOwnMoves(analysis.moves, drill ? [] : own, toMove, !region)}
									ownHint={!drill && !previousOwn && !own.length && !region}
									canLay={!!onLayLine}
									onLay={layLine}
									{onPreview}
								/>
								{#if (compareText || ratedByViewer.length) && !region}
									<KataGoSwingNote
										on={kataGoSwing.on}
										same={!swingOptions.length}
										state={swing && swing.nodeId === nodeId ? swing : null}
										options={swingOptions}
										compared={swingCompared}
										onCompare={(option: { x: number; y: number }) =>
											(swingChoice = { nodeId, x: option.x, y: option.y })}
										onToggle={(on: boolean) => kataGoSwing.set(on)}
									/>
								{/if}
							{/if}
							{#if analysis && !concealed && !drill}
								<KataGoNetTip backend={analysis.backend} />
							{/if}
							{#if onTool}
								<KataGoToolRow {tool} {onTool} {regionText} {onClearRegion} />
							{/if}
							<!-- KataGo's answer first, the settings folded (Codex, 06.12.2026). -->
							<KataGoSettings
								{visits}
								onVisits={(value: number) => (visits = value)}
								open={optionsOpen}
								onToggle={setOptionsOpen}
							/>
							{#if !partOnly}
								<KataGoGameReport
									{game}
									canJump={!!onJump}
									graph={layout ? null : graph}
									drillActive={!!drill}
									{momentCounts}
									kept={keptHere}
									onEvaluate={evaluateGame}
									onStop={() => (stopGame = true)}
									onStartDrill={() => startDrill(0, game.mistakes, false)}
									onStartMoments={startMoments}
									onJumpToKept={jumpToKept}
									onForget={(move: number) => {
										if (reviewKey) keptMoments.forget(reviewKey, move);
									}}
								/>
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
	/* Your move that led here: framed, as its row in the list. */
	.own-head {
		margin: 10px 0 0;
		padding: 6px 10px;
		border: 2px solid var(--accent);
		border-radius: var(--radius-s);
		font-weight: 650;
		font-variant-numeric: tabular-nums;
	}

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

	.hint {
		font-size: 0.9em;
	}

	.body p {
		margin: 10px 0 0;
	}

	.error {
		color: var(--danger, #b3261e);
	}

	:global([data-design='oldschool']) .katago {
		padding: 6px;
	}
</style>
