<script module lang="ts">
	// OGS writes chat lines it cannot serialise as "name: [object Object]" into
	// its SGF export; those lines carry no text and are left out.
	const BROKEN_CHAT_LINE_RE = /\[object Object\]\s*$/;

	export function getReadableComment(text: unknown): string | null {
		if (typeof text !== 'string') return null;
		const lines = text
			.split(/\r?\n/)
			.filter((line) => line.trim() && !BROKEN_CHAT_LINE_RE.test(line));
		return lines.length ? lines.join('\n') : null;
	}
</script>

<script lang="ts">
	// Replays a game: from an address, a file, pasted SGF text or a game
	// already in memory (a KGS game watched to the end). Own moves become side
	// branches, KataGo helps on request, the place, bookmarks and variations
	// are remembered per game. `compact`: board and navigation only (Live).
	// "Link kopieren" shares a game from an address at the current move.
	import { onDestroy, tick, untrack } from 'svelte';
	import type { Snippet } from 'svelte';
	import Board from '#lib/ui/Board.svelte';
	import BoardNav from '#lib/ui/BoardNav.svelte';
	import Splitter from '#lib/ui/Splitter.svelte';
	import { config } from '#lib/config.ts';
	import { parseSgf, SgfParseError, getSgfPlayerNames, getSgfRootProp } from '#lib/model/sgf.ts';
	import { computeGameNodeStates, getGameLine } from '#lib/model/game/tree.ts';
	import {
		applyVariationEntries,
		getBranchPoint,
		getColorToPlay,
		getContinuations,
		getMainLine,
		getMoveError,
		getNodeMove,
		getVariationEntries,
		playVariationLine,
		followLine,
		playVariationMove,
		removeVariation,
		returnToGame,
		showContinuation
	} from '#lib/model/ReplayVariation.ts';
	import {
		formatPoint,
		getGameNextMove,
		getKataGoEngine,
		getPvPoints,
		positionKeyOf
	} from '#lib/model/KataGoEngine.ts';
	import type { KataGoMove, KataGoRegion } from '#lib/model/KataGoEngine.ts';
	import {
		addReplayBookmark,
		getSgfTextKey,
		loadReplayProgress,
		removeReplayBookmark,
		saveReplayMove,
		saveReplayVariations
	} from '#lib/model/ReplayProgress.ts';
	import type { ReplayBookmark } from '#lib/model/ReplayProgress.ts';
	import { getSgfFileName, writeSgf } from '#lib/model/SgfWriter.ts';
	import { getReplayShareLink } from '#lib/model/ReplayLink.ts';
	import type { GameTree, PlayerColor, Point, SgfProp } from '#lib/model/types.ts';
	import { locale, t, type MessageKey } from '#lib/i18n/index.svelte.ts';
	import {
		formatLead,
		kataGoLabels,
		moveTone,
		pointsBehind,
		type MoveLabel
	} from '#lib/model/kataGoLabels.ts';
	import { kataGoLineComment } from './kataGoLine.ts';
	import { kataGoBoardValues, kataGoOwnershipMap } from './kataGoBoardValues.svelte.ts';
	import { ownershipSquares } from '#lib/model/ownership.ts';
	import KataGoPanel from './KataGoPanel.svelte';
	import GameTreeView from './GameTreeView.svelte';
	import TrainingPanel from './TrainingPanel.svelte';
	import { Training } from './training.svelte.ts';
	import { keptMoments } from './keptMoments.svelte.ts';
	import { isMomentKept } from '#lib/model/learningMoments.ts';
	import { preparedTasks } from '#lib/model/trainingPresets.ts';
	import { loadFold, media, saveFold } from '#lib/ui/media.svelte.ts';
	import { kataGoNet } from './kataGoNet.svelte.ts';
	import ScoreEstimateDialog from '#lib/ui/game/ScoreEstimateDialog.svelte';

	let {
		initialUrl = null,
		initialTree = null,
		replayKey = null,
		initialMove = null,
		kataGo = false,
		kataGoBlocked = false,
		compact = false,
		embedded = false,
		onmove,
		ownGameRunning = false,
		trainOnOpen = false
	}: {
		initialUrl?: string | null;
		initialTree?: GameTree | null;
		// Remembers progress and bookmarks of an initialTree game (e.g. a KGS
		// game id); an URL or pasted text names itself.
		replayKey?: string | null;
		// Move of the main line to open initialUrl at (a shared link's "zug");
		// wins over "Weiter bei Zug N". Out of range: ignored.
		initialMove?: number | null;
		// KataGo switched on for the first game shown (a KGS game of the
		// viewer, after it ended) - the stored default stays as it is.
		kataGo?: boolean;
		// A local copy of a game still running on KGS: KataGo stays off.
		kataGoBlocked?: boolean;
		compact?: boolean;
		// Inside a broadcast card (Live, 05.12.2026): no "Andere Partie laden".
		embedded?: boolean;
		// The shown move of the line, e.g. to open the same move elsewhere.
		onmove?: (move: number) => unknown;
		// Your own KGS game runs: "Finde den Profizug" ends (focus on the game).
		ownGameRunning?: boolean;
		// Open with "Finde den Profizug" searching (waiting for an opponent).
		trainOnOpen?: boolean;
	} = $props();

	const MOVE_NOTICE: Record<string, MessageKey | null> = {
		ko: 'replay.view.koNotice',
		suicide: 'replay.view.suicideNotice',
		occupied: null // a click on a stone just does nothing
	};

	const COLOR_LABEL = { black: 'replay.black', white: 'replay.white' } as const;

	// How long "Link kopiert" stays.
	const COPIED_MS = 3000;
	const BOARD_WIDTH_KEY = 'gotv.replayBoardWidth';
	const BOARD_MIN_WIDTH = 320;
	const BOARD_WIDTH_STEP = 24;
	const SIDE_MIN_WIDTH = 300;
	const SPLITTER_WIDTH = 24;

	function loadBoardWidth(): number | null {
		try {
			const width = Number(window.localStorage.getItem(BOARD_WIDTH_KEY));
			return Number.isFinite(width) && width >= BOARD_MIN_WIDTH ? width : null;
		} catch {
			return null;
		}
	}

	let gameEl: HTMLDivElement | undefined = $state();
	// A drill question of KataGo's box is open (KataGoPanel onDrillOpen).
	let drillOpen = $state(false);
	// The tree box ends level with the board's lower edge (user, 06.12.2026):
	// the height from the top of the tree box to there, measured whenever the
	// layout changes; null when the tree is not beside the board.
	let treeFit = $state<number | null>(null);
	function measureTreeFit() {
		const game = gameEl;
		const board = game?.querySelector('.board-column > .board-side');
		const box = game?.querySelector('.side .tree');
		const bar = game?.querySelector('.side .tree-bar');
		if (!game || !board || !box || !bar || media.narrow) {
			treeFit = null;
			return;
		}
		const boardRect = board.getBoundingClientRect();
		const boxRect = box.getBoundingClientRect();
		// Only a tree beside the board (not stacked below it).
		const beside = boxRect.left >= boardRect.right && boxRect.top < boardRect.bottom;
		const fit = Math.round(boardRect.bottom - boxRect.top - bar.getBoundingClientRect().height);
		treeFit = beside && fit > 0 ? fit : null;
	}
	$effect(() => {
		const game = gameEl;
		if (!game || typeof ResizeObserver === 'undefined') return;
		let frame = 0;
		const later = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(measureTreeFit);
		};
		const observer = new ResizeObserver(later);
		observer.observe(game);
		for (const part of game.querySelectorAll('.board-column, .side > *')) observer.observe(part);
		window.addEventListener('resize', later);
		later();
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			window.removeEventListener('resize', later);
		};
	});
	let gameWidth = $state(0);
	let windowHeight = $state(0);
	let preferredBoardWidth = $state(untrack(() => (compact ? null : loadBoardWidth())));
	let boardMaxWidth = $derived(
		Math.max(BOARD_MIN_WIDTH, gameWidth - SIDE_MIN_WIDTH - SPLITTER_WIDTH)
	);
	let boardWidth = $derived(
		Math.min(boardMaxWidth, preferredBoardWidth ?? Math.max(BOARD_MIN_WIDTH, windowHeight - 230))
	);

	function setBoardWidth(width: number) {
		preferredBoardWidth = Math.max(BOARD_MIN_WIDTH, Math.min(boardMaxWidth, Math.round(width)));
		try {
			window.localStorage.setItem(BOARD_WIDTH_KEY, String(preferredBoardWidth));
		} catch {
			// not remembered without storage
		}
	}

	function onSplitterPointer(clientX: number) {
		if (gameEl) setBoardWidth(clientX - gameEl.getBoundingClientRect().left - SPLITTER_WIDTH / 2);
	}

	function onSplitterKey(step: -1 | 1 | 'min' | 'max') {
		if (step === 'min') setBoardWidth(BOARD_MIN_WIDTH);
		else if (step === 'max') setBoardWidth(boardMaxWidth);
		else setBoardWidth(boardWidth + step * BOARD_WIDTH_STEP);
	}

	let status = $state<'empty' | 'ready' | 'error'>('empty');
	// The error text, built when shown (it follows a language switch).
	let error = $state<(() => string) | null>(null);
	let tree = $state.raw<GameTree | null>(null);
	let currentNode = $state(0);
	let input = $state('');
	// "Nachspielen fortsetzen" (not in compact views).
	let progressKey = $state<string | null>(null);
	let progressUrl = $state<string | null>(null);
	let resumedFrom = $state<number | null>(null);
	let bookmarks = $state.raw<Array<ReplayBookmark>>([]);
	// Text of a bookmark being written; null while the field is closed.
	let bookmarkDraft = $state<string | null>(null);
	// KataGo's top moves for the shown position, as board labels 1-5.
	let kataGoMoves = $state.raw<{
		nodeId: number;
		moves: Array<KataGoMove>;
		root: { winRate: number; scoreLead: number } | null;
	} | null>(null);
	// "Ergebnis schätzen" (as CGoban) for the position shown.
	let estimateShowing = $state(false);
	// Why the last click on the board was not played (ko, suicide).
	let moveNotice = $state<MessageKey | null>(null);
	// Where the shown game came from: only games from an address can be shared.
	let source = $state<'url' | 'text' | 'game' | null>(null);
	// "Link kopieren": copied, or shown in a field to copy by hand.
	let shareState = $state<'idle' | 'copied' | 'manual'>('idle');
	let shareField: HTMLInputElement | undefined = $state();
	// KataGo on for the first game shown (prop kataGo), not for later ones.
	let kataGoStart = $state(false);

	const uid = $props.id();
	let loadCount = 0;
	let prevTree: GameTree | null | undefined;
	let prevUrl: string | null | undefined;
	let initialMoveUsed = false;
	let kataGoUsed = false;
	let copiedTimer: ReturnType<typeof setTimeout> | null = null;

	onDestroy(() => {
		training.stop();
		if (copiedTimer) clearTimeout(copiedTimer);
	});

	// Opens initialTree / initialUrl at the start and whenever one changes.
	$effect(() => {
		const nextTree = initialTree;
		const nextUrl = initialUrl;
		untrack(() => {
			if (nextTree && nextTree !== prevTree) {
				applyTree(nextTree);
			} else if (nextUrl && nextUrl !== prevUrl) {
				loadUrl(nextUrl);
			}
			prevTree = nextTree;
			prevUrl = nextUrl;
		});
	});

	// Root-relative addresses of bundled files ("/tv/demo.sgf") live under
	// the base path of the app (GitHub Pages: /GoTV).
	function resolveSgfUrl(url: string): string {
		const base = config.basePath;
		if (!base || !url.startsWith('/') || url.startsWith('//') || url.startsWith(base + '/')) {
			return url;
		}
		return base + url;
	}

	function getTitle(game: GameTree): string {
		const names = getSgfPlayerNames(game);
		return names.black && names.white
			? names.black + ' – ' + names.white
			: t('replay.view.untitled');
	}

	// A tree that's already in memory (e.g. a game just watched to the end) -
	// no fetch, no SGF (re-)parsing. Always starts the replay at the root,
	// regardless of where the live view's currentNode happened to be.
	function applyTree(game: GameTree) {
		loadCount++;
		showTree(game, replayKey ? 'game:' + replayKey : null, null, true);
	}

	// The move of a shared link, once, for the game of initialUrl only.
	function takeLinkedMove(url: string | null, moves: number): number | null {
		// Compact views get initialMove only from a broadcast card switching
		// between its compact board and the analysis (same game, same move).
		if (initialMoveUsed) return null;
		// A shared link (initialUrl) or a local copy (initialTree) only.
		if (url ? url !== initialUrl : !initialTree) return null;
		initialMoveUsed = true;
		const move = initialMove;
		return typeof move === 'number' && Number.isInteger(move) && move >= 0 && move < moves
			? move
			: null;
	}

	// Opens a parsed game, at the move of a shared link or where the viewer
	// stopped last time.
	function showTree(parsed: GameTree, key: string | null, url: string | null, fromGame = false) {
		const progress = key && !compact ? loadReplayProgress(key) : null;
		let opened = parsed;
		if (progress?.variations?.length) {
			// Own and KataGo variations from last time.
			opened = applyVariationEntries(opened, progress.variations);
		}
		const mainLine = getMainLine(opened);
		const linkedMove = takeLinkedMove(url, mainLine.length);
		const resumeMove =
			linkedMove === null && progress && progress.move > 0 && progress.move < mainLine.length
				? progress.move
				: null;
		const startMove = linkedMove ?? resumeMove;
		let node = opened.rootNode;
		let shown = { ...opened, currentNode: node, currentLine: getGameLine(opened, node) };
		if (startMove) {
			node = mainLine[startMove];
			shown = {
				...opened,
				computedState: computeGameNodeStates(opened, node),
				currentLine: mainLine,
				currentNode: node
			};
		} else if (!shown.computedState[node]) {
			shown.computedState = computeGameNodeStates(shown, node);
		}
		status = 'ready';
		error = null;
		tree = shown;
		currentNode = node;
		progressKey = compact ? null : key;
		progressUrl = url;
		resumedFrom = resumeMove;
		bookmarks = progress ? progress.bookmarks : [];
		bookmarkDraft = null;
		kataGoMoves = null;
		// Another game: no ratings or guessing round of the one before
		// (Codex review, 05.12.2026).
		ratedMoves = {};
		training.stop();
		moveNotice = null;
		source = url ? 'url' : fromGame ? 'game' : 'text';
		shareState = 'idle';
		kataGoStart = kataGo && !compact && !kataGoUsed;
		kataGoUsed = true;
		// A game from an address goes straight into "Zuletzt nachgespielt",
		// so it can be found again (also offline) before a move was played.
		if (key && url && !compact) {
			saveReplayMove(key, startMove || 0, getTitle(shown), url);
		}
	}

	function loadUrl(url: string) {
		const count = ++loadCount;
		status = 'empty';
		error = null;
		fetch(resolveSgfUrl(url))
			.then((res) => {
				if (!res.ok) throw new Error('HTTP ' + String(res.status));
				return res.text();
			})
			.then((text) => {
				if (count === loadCount) loadSgf(text, url);
			})
			.catch((err: unknown) => {
				console.warn('[tv] Failed to load SGF from ' + url + ':', err);
				if (count !== loadCount) return;
				status = 'error';
				error = compact ? () => t('replay.view.exampleError') : () => t('replay.view.corsError');
			});
	}

	function loadSgf(text: string, url?: string | null) {
		let parsed: GameTree;
		try {
			parsed = parseSgf(text);
		} catch (err) {
			if (err instanceof SgfParseError) {
				status = 'error';
				const reason = err.message;
				error = () => t('replay.view.parseError', { error: reason });
				tree = null;
				return;
			}
			throw err;
		}
		showTree(parsed, url ? 'url:' + url : getSgfTextKey(text), url ?? null);
	}

	// Remembers the move on the game itself (inside a variation: where the
	// variation left the game).
	function saveProgress(game: GameTree, nodeId: number) {
		if (!progressKey) return;
		const mainLine = getMainLine(game);
		const branch = getBranchPoint(game, nodeId);
		const move = mainLine.indexOf(typeof branch === 'number' ? branch : nodeId);
		saveReplayMove(progressKey, Math.max(0, move), getTitle(game), progressUrl);
	}

	function saveVariations(game: GameTree) {
		if (progressKey) saveReplayVariations(progressKey, getVariationEntries(game));
	}

	// Another tab saved variations of the same game (the storage event comes
	// only to other tabs): take them in, else this tab's next save would drop
	// them (Codex, 05.12.2026). Not before an own save - a variation just
	// deleted here would come back.
	function onStorage(event: StorageEvent) {
		if (event.key !== null && event.key !== 'gotv.replays') return;
		const game = tree;
		if (!game || !progressKey) return;
		const stored = loadReplayProgress(progressKey)?.variations;
		if (!stored?.length) return;
		const merged = applyVariationEntries(game, stored);
		if (Object.keys(merged.nodes).length !== Object.keys(game.nodes).length) tree = merged;
	}

	function changeCurrentNode(nodeId: number) {
		if (!tree) return;
		const next: GameTree = { ...tree };
		if (!next.computedState[nodeId]) {
			next.computedState = computeGameNodeStates(next, nodeId);
		}
		if (!next.currentLine.includes(nodeId)) {
			next.currentLine = getGameLine(next, nodeId);
		}
		next.currentNode = nodeId;
		tree = next;
		currentNode = nodeId;
		moveNotice = null;
		saveProgress(next, nodeId);
	}

	// A click on an empty point plays an own move (a side branch).
	// What a click on the board does (KataGo panel, 05.12.2026): play a move
	// (a variation), rate exactly that move, or pick a region to search in.
	let kataGoTool = $state<'play' | 'rate' | 'region'>('play');
	let regionCorner = $state<Point | null>(null);
	let kataGoRegion = $state<KataGoRegion | null>(null);
	let regionShown = $derived(
		kataGoRegion ??
			(regionCorner
				? {
						xMin: regionCorner.x,
						xMax: regionCorner.x,
						yMin: regionCorner.y,
						yMax: regionCorner.y
					}
				: null)
	);
	function onKataGoTool(tool: 'play' | 'rate' | 'region') {
		kataGoTool = tool;
		regionCorner = null;
	}

	function rateMove(loc: Point) {
		const game = tree;
		if (!game || !kataGoMoves || kataGoMoves.nodeId !== currentNode) return;
		const nodeId = currentNode;
		const key = positionKeyOf(game, nodeId);
		const engine = getKataGoEngine();
		const model = engine.getModelEpoch();
		engine
			.evaluateMove(game, nodeId, loc)
			.then((move) => {
				if (move) addRated(key, move, model);
			})
			.catch(() => {
				// not rated (canceled, illegal point): nothing to show
			});
	}

	function pickRegion(loc: Point) {
		if (!regionCorner) {
			regionCorner = loc;
			return;
		}
		kataGoRegion = {
			xMin: Math.min(regionCorner.x, loc.x),
			xMax: Math.max(regionCorner.x, loc.x),
			yMin: Math.min(regionCorner.y, loc.y),
			yMax: Math.max(regionCorner.y, loc.y)
		};
		regionCorner = null;
		kataGoTool = 'play';
	}

	// Tablet: the tree folded on narrow screens; on a touch screen a first
	// tap on a KataGo suggestion shows its line, a second tap plays it
	// (there is no pointing without a click).
	const TREE_FOLD_KEY = 'gotv.foldTree';
	let treeOpen = $state(loadFold(TREE_FOLD_KEY));
	function setTreeOpen(open: boolean) {
		treeOpen = open;
		saveFold(TREE_FOLD_KEY, open);
	}
	let tappedPreview = $state.raw<KataGoMove | null>(null);
	$effect(() => {
		void currentNode;
		tappedPreview = null;
	});
	// KataGo switched off: its line goes from the board too.
	$effect(() => {
		if (kataGoMoves) return;
		untrack(() => {
			if (tappedPreview) {
				tappedPreview = null;
				listPreview = null;
			}
		});
	});
	function tapPreview(loc: Point): boolean {
		if (
			!media.coarse ||
			kataGoTool !== 'play' ||
			!kataGoMoves ||
			kataGoMoves.nodeId !== currentNode
		)
			return false;
		const move = kataGoMoves.moves.find((m) => m.x === loc.x && m.y === loc.y);
		// The same point again (compared by place: a new analysis may have
		// replaced the move object meanwhile) plays the move.
		if (!move || (tappedPreview && tappedPreview.x === loc.x && tappedPreview.y === loc.y)) {
			return false;
		}
		tappedPreview = move;
		listPreview = move;
		return true;
	}

	// "Züge finden" (user, 05.12.2026): one training tool below KataGo -
	// every move or the key moves, rated by KataGo (ui/tv/training.svelte.ts).
	const training = new Training({
		tree: () => tree,
		node: () => currentNode,
		jump: (nodeId: number) => changeCurrentNode(nodeId),
		blocked: () => kataGoBlocked || ownGameRunning,
		shownMoves: (nodeId: number) =>
			kataGoMoves && kataGoMoves.nodeId === nodeId && !kataGoRegion ? kataGoMoves.moves : null,
		size: () => (tree ? (tree.computedState[tree.rootNode]?.board.length ?? 19) : 19),
		prepared: () => preparedTasks(progressUrl),
		gameKey: () => progressKey
	});

	// Your own game began (e.g. the automatic opponent search found one): the
	// training ends at once, KataGo stops working for it (user, 05.12.2026).
	$effect(() => {
		if (!ownGameRunning) return;
		untrack(() => training.pause());
	});

	// Opened to train (?training=zuege, while waiting for an opponent): key
	// moves of this game, the prepared ones at once, once.
	let trainStarted = false;
	$effect(() => {
		if (!trainOnOpen || trainStarted || status !== 'ready' || !tree) return;
		trainStarted = true;
		untrack(() => {
			training.set({ source: 'key', target: 'game' });
			training.searchKeys();
		});
	});

	// KataGo blocked while open (the game turned out to be still running):
	// the training ends too (Codex, 06.12.2026).
	$effect(() => {
		if (kataGoBlocked) untrack(() => training.stop());
	});

	// Moving by hand: not while a question waits or the other side plays.
	function userJump(nodeId: number) {
		if (training.open || training.waiting) return;
		changeCurrentNode(nodeId);
	}

	// "Zum Wiederholen merken" in the training: the position of the question.
	let trainingKept = $derived(
		!!progressKey &&
			!!training.question &&
			isMomentKept(keptMoments.list, progressKey, training.question.move - 1)
	);
	function keepTraining() {
		const question = training.question;
		if (!question || !progressKey || !tree) return;
		const move = question.move - 1;
		if (trainingKept) keptMoments.forget(progressKey, move);
		else
			keptMoments.keep({
				game: progressKey,
				url: progressUrl,
				title: getTitle(tree),
				move,
				color: question.color,
				pointsLost: training.answer?.rating?.behindBest ?? 0,
				savedAt: Date.now()
			});
	}

	// The answer on the board: your move shaded with its values, the game's
	// move ringed, KataGo's best in blue - at the question's position.
	let trainingLabels = $derived.by((): Array<MoveLabel> => {
		const question = training.question;
		const answer = training.answer;
		if (!question || !answer || currentNode !== question.nodeId) return [];
		const same = (a: Point | null, b: Point | null) => !!a && !!b && a.x === b.x && a.y === b.y;
		const black = question.color === 'black';
		const value = (move: KataGoMove) => ({
			text: String(Math.round((black ? move.winRate : 1 - move.winRate) * 100)),
			sub: formatLead(black ? move.scoreLead : -move.scoreLead, locale())
		});
		const own = (label: MoveLabel): MoveLabel =>
			same(label, answer.guess) ? { ...label, own: question.color } : label;
		const rating = answer.rating;
		const out: Array<MoveLabel> = [];
		if (rating) {
			const { best, game, own: mine } = rating.moves;
			out.push({
				...rating.best,
				...value(best),
				tone: 'best',
				ring: same(rating.best, question.gamePoint)
			});
			if (game && question.gamePoint && !same(rating.best, question.gamePoint)) {
				const behind = pointsBehind(best, game, question.color);
				out.push({ ...question.gamePoint, ...value(game), tone: moveTone(1, behind), ring: true });
			}
			if (!same(rating.point, rating.best) && !same(rating.point, question.gamePoint)) {
				out.push({ ...rating.point, ...value(mine), tone: moveTone(1, rating.behindBest) });
			}
		} else {
			if (question.gamePoint) out.push({ ...question.gamePoint, text: '•', ring: true });
			if (answer.guess && !same(answer.guess, question.gamePoint)) {
				out.push({ ...answer.guess, text: answer.ratingStatus === 'pending' ? '…' : '' });
			}
		}
		return out.map(own);
	});

	function onClickPoint(loc: Point, color: PlayerColor | null) {
		if (training.running) {
			// A round: a click answers the open question, nothing else - and
			// says why nothing happens otherwise (user's video, 06.12.2026).
			if (training.open) {
				moveNotice = null;
				if (!color) training.guess(loc);
			} else if (training.answer) moveNotice = 'replay.train.pressNext';
			else if (!training.waiting && !training.finished) moveNotice = 'replay.train.noQuestion';
			return;
		}
		if (!color && tapPreview(loc)) return;
		if (kataGoTool === 'region') {
			pickRegion(loc);
			return;
		}
		if (kataGoTool === 'rate') {
			if (!color) rateMove(loc);
			return;
		}
		if (!tree || color) return;
		const played = playVariationMove(tree, currentNode, loc);
		if (played) {
			tree = played.tree;
			currentNode = played.nodeId;
			moveNotice = null;
			saveProgress(played.tree, played.nodeId);
			saveVariations(played.tree);
		} else {
			const moveError = getMoveError(tree, currentNode, loc);
			moveNotice = moveError ? MOVE_NOTICE[moveError] : null;
		}
	}

	function onReturnToGame() {
		if (!tree) return;
		const back = returnToGame(tree, currentNode);
		if (!back.computedState[back.currentNode]) {
			back.computedState = computeGameNodeStates(back, back.currentNode);
		}
		tree = back;
		currentNode = back.currentNode;
	}

	function onRemoveVariation() {
		if (!tree) return;
		const next = removeVariation(tree, currentNode);
		if (!next.computedState[next.currentNode]) {
			next.computedState = computeGameNodeStates(next, next.currentNode);
		}
		tree = next;
		currentNode = next.currentNode;
		kataGoMoves = null;
		saveVariations(next);
	}

	function onShowContinuation(nodeId: number) {
		if (!tree) return;
		const next = showContinuation(tree, nodeId);
		tree = next;
		currentNode = next.currentNode;
		saveProgress(next, next.currentNode);
	}

	// KataGo's expected line as a variation, shown from its first move: the
	// normal move buttons then step through it.
	function onLayLine(points: Array<{ x: number; y: number }>, comment: string) {
		if (!tree) return;
		const laid = playVariationLine(tree, currentNode, points, comment);
		if (laid) {
			tree = laid.tree;
			currentNode = laid.firstNodeId;
			saveProgress(laid.tree, laid.firstNodeId);
			saveVariations(laid.tree);
		}
	}

	// KataGo's suggestions as branches of the game tree, coloured as on the
	// board (05.12.2026); a click lays the line up to that move.
	let treeSuggestions = $derived.by(() => {
		if (!tree || !computed || kataGoMoves?.nodeId !== currentNode || !kataGoMoves.moves.length) {
			return [];
		}
		const first = getColorToPlay(tree, currentNode);
		const best = kataGoMoves.moves[0];
		const size = computed.board.length;
		// A pass has no stones to show as a branch (it stays in the list).
		// Rank and values as in KataGo's list, for the side to move (user,
		// 06.12.2026: which branch is which suggestion).
		const mover = (value: number, black: number) => (first === 'black' ? black : value);
		const label = (move: KataGoMove) => {
			const rate = mover(1 - move.winRate, move.winRate);
			const lead = mover(-move.scoreLead, move.scoreLead);
			return [
				formatPoint(move.x, move.y, size),
				t('replay.katago.percent', { value: Math.round(rate * 100) }),
				(lead >= 0 ? '+' : '−') +
					Math.abs(lead).toLocaleString(locale(), {
						minimumFractionDigits: 1,
						maximumFractionDigits: 1
					})
			].join(' · ');
		};
		return kataGoMoves.moves
			.map((move, index) => ({
				move,
				rank: index + 1,
				label: label(move),
				tone: moveTone(index, pointsBehind(best, move, first)),
				points: getPvPoints(move, size),
				first
			}))
			.filter((suggestion) => !suggestion.move.pass && suggestion.points.length > 0);
	});
	function laySuggestion(move: KataGoMove, moves: number) {
		if (!tree || !computed) return;
		const size = computed.board.length;
		const points = getPvPoints(move, size);
		const laid = playVariationLine(tree, currentNode, points, kataGoLineComment(move, size));
		if (!laid) return;
		tree = laid.tree;
		saveVariations(laid.tree);
		listPreview = null;
		changeCurrentNode(followLine(laid.tree, currentNode, points, moves));
	}

	function onKataGoMoves(
		nodeId: number,
		moves: Array<KataGoMove> | null,
		root?: { winRate: number; scoreLead: number } | null
	) {
		kataGoMoves = moves
			? {
					nodeId,
					moves,
					root: root ? { winRate: root.winRate, scoreLead: root.scoreLead } : null
				}
			: null;
	}

	// Moves KataGo rated on request at a position: the game's move when it
	// was no suggestion, and points the viewer asked about (Zug bewerten).
	// Keyed by the position (stones, side to move, rules, history), not the
	// node: a deleted variation's node id comes back for another position
	// (Codex review, 05.12.2026).
	let ratedMoves = $state.raw<Record<string, Array<KataGoMove>>>({});
	let shownKey = $derived.by(() =>
		tree && tree.computedState[currentNode] ? positionKeyOf(tree, currentNode) : ''
	);
	// Mistakes KataGo confirmed in the whole-game check, marked in the tree.
	let mistakeNodes = $state.raw<Array<number>>([]);
	let gameMove = $derived(tree ? getGameNextMove(tree, currentNode) : null);
	// Ratings belong to the net that made them: a net change forgets them, a
	// late answer of the old net is thrown away (05.12.2026).
	function addRated(key: string, move: KataGoMove, model: number) {
		if (getKataGoEngine().getModelEpoch() !== model) return;
		const list = (ratedMoves[key] ?? []).filter((m) => m.x !== move.x || m.y !== move.y);
		ratedMoves = { ...ratedMoves, [key]: [...list, move] };
	}
	// The game's move not among the suggestions: rate it, once per position.
	let ratingGameMove: string | null = null;
	let ratedNet: number | undefined;
	$effect(() => {
		const net = kataGoNet.revision;
		if (ratedNet !== undefined && net !== ratedNet) {
			ratedMoves = {};
			ratingGameMove = null;
		}
		ratedNet = net;
	});
	$effect(() => {
		const shown = kataGoMoves;
		const played = gameMove;
		const game = tree;
		if (!shown || !played || !game || shown.nodeId !== currentNode) return;
		if (shown.moves.some((m) => m.x === played.x && m.y === played.y)) return;
		const nodeId = currentNode;
		const ratedKey = positionKeyOf(game, nodeId);
		if (ratedMoves[ratedKey]?.some((m) => m.x === played.x && m.y === played.y)) return;
		// By position: another game at the same node id is another question.
		const key = `${ratedKey}:${played.x},${played.y}`;
		if (ratingGameMove === key) return;
		ratingGameMove = key;
		const engine = getKataGoEngine();
		const model = engine.getModelEpoch();
		engine
			.evaluateMove(game, nodeId, played)
			.then((move) => {
				if (move) addRated(ratedKey, move, model);
			})
			.catch(() => {
				// not rated (canceled, worker gone): the panel says "not listed"
			});
	});

	// KataGo's ownership of the shown position (Gebietskarte).
	let kataGoOwnership = $state.raw<{ nodeId: number; values: Array<number> } | null>(null);
	function onKataGoOwnership(nodeId: number, values: Array<number> | null) {
		kataGoOwnership = values ? { nodeId, values } : null;
	}

	// The game with all variations and comments as a file to keep or to open
	// in another Go program.
	function onExportSgf() {
		if (!tree) return;
		const blob = new Blob([writeSgf(tree)], { type: 'application/x-go-sgf' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = getSgfFileName(tree);
		document.body.appendChild(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}

	function onRestart() {
		if (!tree) return;
		resumedFrom = null;
		changeCurrentNode(tree.rootNode);
	}

	function onJumpToBookmark(move: number) {
		const nodeId = tree ? getMainLine(tree)[move] : undefined;
		if (typeof nodeId === 'number') userJump(nodeId);
	}

	function onRemoveBookmark(move: number) {
		if (progressKey) bookmarks = removeReplayBookmark(progressKey, move);
	}

	function onSaveBookmark(event: SubmitEvent) {
		event.preventDefault();
		if (!tree || !progressKey) return;
		const mainLine = getMainLine(tree);
		const branch = getBranchPoint(tree, currentNode);
		const move = mainLine.indexOf(typeof branch === 'number' ? branch : currentNode);
		saveProgress(tree, currentNode);
		bookmarks = addReplayBookmark(progressKey, move, bookmarkDraft || '');
		bookmarkDraft = null;
	}

	// Copies the link; without the Clipboard API (or when it is refused) the
	// link appears selected in a read-only field to copy by hand.
	async function onCopyLink() {
		const link = shareLink;
		if (!link) return;
		if (copiedTimer) clearTimeout(copiedTimer);
		try {
			if (typeof navigator.clipboard?.writeText !== 'function') throw new Error('no clipboard');
			await navigator.clipboard.writeText(link);
			shareState = 'copied';
			copiedTimer = setTimeout(() => {
				if (shareState === 'copied') shareState = 'idle';
			}, COPIED_MS);
		} catch {
			shareState = 'manual';
			await tick();
			shareField?.focus();
			shareField?.select();
		}
	}

	function onFileChange(event: Event) {
		const field = event.currentTarget as HTMLInputElement;
		const file = field.files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			loadSgf(typeof reader.result === 'string' ? reader.result : '');
		};
		reader.readAsText(file);
		// Reset so selecting the same file again triggers onchange again
		field.value = '';
	}

	let line = $derived(tree ? tree.currentLine : []);
	let moveNum = $derived(line.indexOf(currentNode));
	// The move of the game's line: in a variation the move where it left the
	// game - a compact view opens it on the game's line (the broadcast card's
	// "Video zuschalten" lost the variation's place, Codex review 05.12.2026).
	$effect(() => {
		if (!tree || !onmove) return;
		const main = getMainLine(tree);
		let id: number | null | undefined = currentNode;
		while (typeof id === 'number' && !main.includes(id)) id = tree.nodes[id]?.parent;
		const index = typeof id === 'number' ? main.indexOf(id) : -1;
		if (index >= 0) untrack(() => onmove?.(index));
	});
	let computed = $derived(tree ? tree.computedState[currentNode] : null);
	let playerNames = $derived(tree ? getSgfPlayerNames(tree) : { black: null, white: null });
	let result = $derived(tree ? getSgfRootProp(tree, 'RE') : null);
	let boardSize = $derived.by(() => {
		// The RULES prop carries board size beyond the SgfProp type
		const rules: (SgfProp & { size?: unknown }) | undefined = tree?.nodes[tree.rootNode].props.find(
			(p) => p.name === 'RULES'
		);
		return rules && typeof rules.size === 'number' ? String(rules.size) : '?';
	});
	let mainLine = $derived(tree ? getMainLine(tree) : []);
	let branchPoint = $derived(tree ? getBranchPoint(tree, currentNode) : null);
	let comment = $derived.by(() => {
		const prop = tree?.nodes[currentNode]?.props.find((p) => p.name === 'COMMENT');
		return prop ? getReadableComment(prop.text) : null;
	});
	// The whole game chat along the game's line (user, 06.12.2026: a local
	// copy showed only the comment at the shown move) - click jumps there.
	let chatLog = $derived.by(() => {
		if (!tree) return [];
		const game = tree;
		return mainLine.flatMap((nodeId, move) => {
			const prop = game.nodes[nodeId]?.props.find((p) => p.name === 'COMMENT');
			const text = prop ? getReadableComment(prop.text) : null;
			return text ? [{ nodeId, move, text }] : [];
		});
	});
	// Who is ahead, in percent for both colours (user, 06.12.2026): KataGo's
	// best move of the shown position, black's view. Not while practising
	// (it would give answers away) and not for a picked region.
	let winBar = $derived.by(() => {
		if (!kataGoMoves || kataGoMoves.nodeId !== currentNode || kataGoRegion) return null;
		if (training.running && !training.answer) return null;
		// The position's value (as the KataGo headline), else its best move.
		const best =
			kataGoMoves.root ?? kataGoMoves.moves.find((move) => !move.pass) ?? kataGoMoves.moves[0];
		if (!best) return null;
		const black = Math.round(best.winRate * 100);
		return { black, white: 100 - black, lead: best.scoreLead };
	});
	// Codex, 06.12.2026: one switch at the board between the analysis and the
	// training; KataGo's branches in the tree (switch, on by default); the other game's
	// loader behind a button in the head.
	const MODE_KEY = 'gotv.replayMode';
	const TREE_KATAGO_KEY = 'gotv.treeKataGo';
	function loadFlag(key: string, on: string): boolean {
		try {
			return localStorage.getItem(key) === on;
		} catch {
			return false;
		}
	}
	function saveFlag(key: string, value: string) {
		try {
			localStorage.setItem(key, value);
		} catch {
			// not remembered without storage
		}
	}
	let sideMode = $state<'analysis' | 'training'>(
		// Embedded (the example under Live, "mit KataGo analysieren"): always
		// the analysis first (Codex, 06.12.2026).
		untrack(() =>
			trainOnOpen || (!embedded && loadFlag(MODE_KEY, 'training')) ? 'training' : 'analysis'
		)
	);
	let mode = $derived(training.running ? 'training' : sideMode);
	function setMode(next: 'analysis' | 'training') {
		sideMode = next;
		saveFlag(MODE_KEY, next);
	}
	// On unless switched off (user 06.12.2026: ticked by default).
	let treeKataGo = $state(!loadFlag(TREE_KATAGO_KEY, '0'));
	function setTreeKataGo(on: boolean) {
		treeKataGo = on;
		saveFlag(TREE_KATAGO_KEY, on ? '1' : '0');
	}
	let sourcesOpen = $state(false);

	// KataGo on (KataGoPanel onEnabled): the percentage row keeps its place.
	let kataGoOn = $state(false);
	let showWinRow = $derived(
		!compact && kataGoOn && !kataGoBlocked && !(training.running && !training.answer)
	);
	let showChatLog = $derived(
		!training.running &&
			(chatLog.length > 1 || (chatLog.length === 1 && chatLog[0].nodeId !== currentNode))
	);
	// The result only at the game's last move - replaying must not be
	// spoiled, and an own variation's end is no game end.
	let showResult = $derived(!!result && currentNode === mainLine[mainLine.length - 1]);
	// KataGo's candidates on empty points (the tree itself keeps its own
	// markup): win rate and lead for the player to move, or the ranks 1-5
	// ("Werte auf dem Brett", kataGoLabels.ts).
	let labels = $derived.by(() => {
		if (!computed || !tree || !kataGoMoves || kataGoMoves.nodeId !== currentNode) return [];
		return kataGoLabels(kataGoMoves.moves, computed.board, {
			values: kataGoBoardValues.on,
			toMove: getColorToPlay(tree, currentNode),
			locale: locale(),
			rated: ratedMoves[shownKey],
			gameMove
		});
	});
	// KataGo's expected line while pointing at a suggestion, on the board or
	// in the list (05.12.2026): numbered see-through stones, the labels
	// make room meanwhile.
	let hoverPoint = $state<Point | null>(null);
	let listPreview = $state.raw<KataGoMove | null>(null);
	let previewMove = $derived.by(() => {
		if (listPreview) return listPreview;
		const point = hoverPoint;
		if (!point || !kataGoMoves || kataGoMoves.nodeId !== currentNode) return null;
		const at = (m: KataGoMove) => m.x === point.x && m.y === point.y;
		return kataGoMoves.moves.find(at) ?? ratedMoves[shownKey]?.find(at) ?? null;
	});
	// Lernmomente: the game's line or KataGo's line at the position before a
	// mistake, side by side (KataGoPanel onCompare) - shown while that
	// position is on the board.
	let comparison = $state.raw<{ nodeId: number; points: Array<Point> } | null>(null);
	let preview = $derived.by(() => {
		if (!tree || !computed) return [];
		const first = getColorToPlay(tree, currentNode);
		const other = first === 'black' ? 'white' : 'black';
		const trainPoints =
			training.compare && training.question?.nodeId === currentNode
				? training.comparePoints()
				: null;
		const points = trainPoints
			? trainPoints
			: previewMove && previewMove.pv.length
				? getPvPoints(previewMove, computed.board.length)
				: comparison?.nodeId === currentNode
					? comparison.points
					: [];
		return points.map((point, index) => ({
			...point,
			color: index % 2 === 0 ? first : other,
			n: index + 1
		}));
	});
	// A new position ends the preview.
	$effect(() => {
		void currentNode;
		listPreview = null;
	});

	let ownership = $derived(
		kataGoOwnershipMap.on && computed && kataGoOwnership?.nodeId === currentNode
			? ownershipSquares(kataGoOwnership.values, computed.board)
			: []
	);
	let continuations = $derived.by(() => {
		if (!tree) return [];
		const game = tree;
		const size = game.computedState[currentNode]?.board.length ?? 19;
		const shownNext = game.currentLine[game.currentLine.indexOf(currentNode) + 1];
		const all = getContinuations(game, currentNode);
		// KataGo blocked (a game still being played): no laid KataGo line
		// either (Codex, 06.12.2026, Fair Play).
		const shown = kataGoBlocked
			? all.filter((continuation) => !continuation.comment?.startsWith('KataGo'))
			: all;
		return shown.map((continuation) => {
			const move = getNodeMove(game, continuation.nodeId);
			const point = move ? formatPoint(move.x, move.y, size) : t('replay.pass');
			// KataGo's lines carry a comment starting with "KataGo" in both languages.
			const label = continuation.isGame
				? t('replay.view.continuationGame', { point })
				: continuation.comment?.startsWith('KataGo')
					? t('replay.view.continuationKataGo', { point })
					: t('replay.view.continuationVariation', { point });
			return { nodeId: continuation.nodeId, label, shown: continuation.nodeId === shownNext };
		});
	});
	// The move of the main line shown (inside a variation: where it left the
	// game) - a shared link opens the game there.
	let linkMove = $derived(
		Math.max(0, mainLine.indexOf(typeof branchPoint === 'number' ? branchPoint : currentNode))
	);
	let shareLink = $derived(
		source === 'url' && progressUrl
			? getReplayShareLink(progressUrl, linkMove, config.basePath)
			: null
	);
	let shareReason = $derived.by((): MessageKey | null => {
		if (shareLink) return null;
		if (source === 'game') return 'replay.view.linkNoKgs';
		if (source === 'url') return 'replay.view.linkNotPublic';
		return 'replay.view.linkNoFile';
	});
	let boardLabel = $derived(
		playerNames.black && playerNames.white
			? t('replay.view.boardLabelPlayers', {
					black: playerNames.black,
					white: playerNames.white,
					move: moveNum
				})
			: t('replay.view.boardLabel', { move: moveNum })
	);
</script>

<svelte:window bind:innerHeight={windowHeight} onstorage={onStorage} />

{#snippet info()}
	<p class="info">
		{#if playerNames.black && playerNames.white}
			<span class="player">
				<span class="stone black" aria-hidden="true"></span>{playerNames.black}
				<span class="muted">{t('replay.view.colorInParens', { color: t('replay.black') })}</span>
			</span>
			<span>{t('replay.view.versus')}</span>
			<span class="player">
				<span class="stone white" aria-hidden="true"></span>{playerNames.white}
				<span class="muted">{t('replay.view.colorInParens', { color: t('replay.white') })}</span>
			</span>
		{/if}
		<span class="game-meta">
			{#if showResult}
				<span class="result">· {result}</span>
			{/if}
			<span class="muted">· {boardSize}×{boardSize}</span>
		</span>
	</p>
{/snippet}

{#snippet captures()}
	{#if computed}
		<p class="captures muted">
			{t('replay.view.captures', {
				move: moveNum,
				black: computed.blackCaptures,
				white: computed.whiteCaptures
			})}
		</p>
	{/if}
{/snippet}

{#snippet navigation()}
	{#if moveNotice}
		<p class="move-notice" role="status">{t(moveNotice)}</p>
	{/if}
	{#if tree && typeof branchPoint === 'number'}
		<div class="variation">
			<span>
				{t('replay.view.variation', {
					move: mainLine.indexOf(branchPoint),
					color: t(COLOR_LABEL[getColorToPlay(tree, currentNode)])
				})}
			</span>
			<button type="button" class="small-button" onclick={onReturnToGame}>
				{t('replay.view.backToGame')}
			</button>
			<button type="button" class="link" onclick={onRemoveVariation}>
				{t('replay.view.removeVariation')}
			</button>
		</div>
	{/if}
	{#if continuations.length && !training.running && !drillOpen}
		<div class="continuations">
			<span class="muted">{t('replay.view.continueWith')}</span>
			{#each continuations as continuation (continuation.nodeId)}
				<button
					type="button"
					class="chip"
					class:shown={continuation.shown}
					aria-pressed={continuation.shown}
					onclick={() => onShowContinuation(continuation.nodeId)}
				>
					{continuation.label}
				</button>
			{/each}
		</div>
	{/if}
{/snippet}

{#snippet commentBox()}
	<!-- A training round: comments of the game could tell the answer
	     (Codex, 06.12.2026) - the shown one after the answer, the chat never. -->
	{#if comment && !(training.running && !training.answer)}
		<div class="comment">
			<div class="comment-title">{t('replay.view.comment')}</div>
			<div class="comment-text">{comment}</div>
		</div>
	{/if}
	{#if showChatLog}
		<details class="chat-log">
			<summary>{t('replay.view.chatLog', { count: chatLog.length })}</summary>
			<ol>
				{#each chatLog as entry (entry.nodeId)}
					<li class:current={entry.nodeId === currentNode}>
						<button type="button" class="link" onclick={() => userJump(entry.nodeId)}>
							{t('replay.view.chatMove', { move: entry.move })}
						</button>
						<span class="chat-text">{entry.text}</span>
					</li>
				{/each}
			</ol>
		</details>
	{/if}
{/snippet}

{#snippet treeBox()}
	<!-- The tree INSIDE KataGo's box, next to the suggestions where "Variante
	     legen" took room (user, 06.12.2026); the curve stays under the board.
	     In "Züge finden" it follows the training, hidden while a question is
	     open (Codex: it shows the game's mistakes and moves). -->
	{#if tree && !(training.running && !training.answer)}
		<details
			class="fold fold-tree"
			open={!media.narrow || treeOpen}
			ontoggle={(event) => {
				if (media.narrow) setTreeOpen(event.currentTarget.open);
			}}
		>
			<summary>{t('replay.tablet.tree')}</summary>
			<label class="tree-katago">
				<input
					type="checkbox"
					checked={treeKataGo}
					onchange={(event) => setTreeKataGo(event.currentTarget.checked)}
				/>
				{t('replay.tree.kataGo')}
			</label>
			<GameTreeView
				{tree}
				{currentNode}
				onJump={userJump}
				suggestions={treeKataGo && !(training.running && !training.answer) ? treeSuggestions : []}
				onLaySuggestion={laySuggestion}
				onPreview={(move: KataGoMove | null) => (listPreview = move)}
				mistakes={mistakeNodes}
				bookmarkMoves={bookmarks.map((bookmark) => bookmark.move)}
				fitHeight={treeFit}
				hideKataGoLines={kataGoBlocked}
			/>
		</details>
	{/if}
{/snippet}

{#snippet toolbar()}
	<div class="progress-actions toolbar">
		<button type="button" class="small-button" onclick={() => (estimateShowing = true)}>
			{t('game.estimate.title')}
		</button>
		<!-- A copy of a game still running on KGS: no file or link that could
			     be opened elsewhere with KataGo (no help during a game). -->
		<button
			type="button"
			class="small-button"
			disabled={kataGoBlocked}
			title={kataGoBlocked ? t('replay.view.exportBlocked') : undefined}
			onclick={onExportSgf}
		>
			{t('replay.view.exportSgf')}
		</button>
		<button
			type="button"
			class="small-button"
			disabled={!shareLink || kataGoBlocked}
			title={kataGoBlocked ? t('replay.view.exportBlocked') : undefined}
			aria-describedby={shareReason ? `${uid}-share-reason` : undefined}
			onclick={onCopyLink}
		>
			{t('replay.view.copyLink')}
		</button>
		{#if progressKey && bookmarkDraft === null}
			<button
				type="button"
				class="small-button"
				disabled={moveNum < 1}
				onclick={() => (bookmarkDraft = '')}
			>
				{t('replay.view.addBookmark', { move: moveNum })}
			</button>
		{/if}
		{#if !embedded}
			<button
				type="button"
				class="small-button"
				aria-expanded={sourcesOpen}
				onclick={() => (sourcesOpen = !sourcesOpen)}
			>
				{t('replay.view.otherGame')}
			</button>
		{/if}
	</div>
{/snippet}

{#snippet progress()}
	<div class="progress">
		{#if resumedFrom}
			<p class="resumed muted">
				{t('replay.view.resumed', { move: resumedFrom })}
				<button type="button" class="link" onclick={onRestart}>{t('replay.view.restart')}</button>
			</p>
		{/if}
		{#if bookmarks.length}
			<ul class="bookmarks" aria-label={t('replay.view.bookmarks')}>
				{#each bookmarks as bookmark (bookmark.move)}
					<li class="bookmark">
						<button
							type="button"
							class="bookmark-jump"
							onclick={() => onJumpToBookmark(bookmark.move)}
						>
							{bookmark.note
								? t('replay.view.bookmarkNote', { move: bookmark.move, note: bookmark.note })
								: t('replay.move', { move: bookmark.move })}
						</button>
						<button
							type="button"
							class="bookmark-remove"
							aria-label={t('replay.view.removeBookmark', { move: bookmark.move })}
							onclick={() => onRemoveBookmark(bookmark.move)}
						>
							×
						</button>
					</li>
				{/each}
			</ul>
		{/if}
		{#if shareReason}
			<p id="{uid}-share-reason" class="share-note muted">{t(shareReason)}</p>
		{/if}
		{#if shareState === 'copied'}
			<p class="share-note share-copied" role="status">{t('replay.view.linkCopied')}</p>
		{/if}
		{#if shareState === 'manual' && shareLink}
			<div class="share-manual">
				<input
					bind:this={shareField}
					type="text"
					class="share-field"
					readonly
					value={shareLink}
					aria-label={t('replay.view.linkField', { move: linkMove })}
					onfocus={(e) => e.currentTarget.select()}
				/>
				<p class="muted">{t('replay.view.linkSelect')}</p>
			</div>
		{/if}
		{#if bookmarkDraft !== null}
			<form class="bookmark-form" onsubmit={onSaveBookmark}>
				<input
					type="text"
					class="bookmark-input"
					value={bookmarkDraft}
					maxlength={200}
					placeholder={t('replay.view.notePlaceholder')}
					aria-label={t('replay.view.noteLabel', { move: moveNum })}
					oninput={(e) => (bookmarkDraft = e.currentTarget.value)}
				/>
				<button type="submit" class="small-button">{t('replay.view.save')}</button>
				<button type="button" class="link" onclick={() => (bookmarkDraft = null)}>
					{t('replay.cancel')}
				</button>
			</form>
		{/if}
	</div>
{/snippet}

{#snippet sources()}
	<section class="sources panel" aria-labelledby="{uid}-sources">
		<h2 id="{uid}-sources" class="panel-title">
			{status === 'ready' ? t('replay.view.loadOther') : t('replay.view.load')}
		</h2>
		<div class="sources-body">
			<label class="source">
				<span class="source-label">{t('replay.view.sgfFile')}</span>
				<input
					type="file"
					accept=".sgf,.SGF,text/plain,application/x-go-sgf"
					onchange={onFileChange}
				/>
			</label>
			<div class="source">
				<label class="source-label" for="{uid}-paste">{t('replay.view.pasteSgf')}</label>
				<textarea id="{uid}-paste" bind:value={input} placeholder="(;GM[1]SZ[19]...)" rows="3"
				></textarea>
				<div>
					<button
						type="button"
						class="small-button"
						disabled={!input.trim()}
						onclick={() => loadSgf(input)}
					>
						{t('replay.view.loadButton')}
					</button>
				</div>
			</div>
		</div>
	</section>
{/snippet}

{#snippet board(position: NonNullable<typeof computed>)}
	<div class="board-side" class:panel={!compact}>
		{#if compact}
			{@render info()}
		{/if}
		<!-- Who is ahead (06.12.2026): the numbers outside the coloured parts,
		     the lead beside them; the row stays while KataGo is on, so the
		     board does not jump (Codex, 06.12.2026). -->
		{#if showWinRow}
			<div class="winrow">
				{#if winBar}
					{@const lead = Math.abs(winBar.lead).toLocaleString(locale(), {
						minimumFractionDigits: 1,
						maximumFractionDigits: 1
					})}
					{@const leader = winBar.lead >= 0 ? t('replay.winBar.black') : t('replay.winBar.white')}
					<span class="winrow-label">{t('replay.winBar.black')} {winBar.black} %</span>
					<div
						class="winbar"
						role="img"
						aria-label={t('replay.winBar.label', {
							black: winBar.black,
							white: winBar.white,
							leader,
							points: lead
						})}
					>
						<div class="winbar-black" style:width="{winBar.black}%"></div>
					</div>
					<span class="winrow-label">{winBar.white} % {t('replay.winBar.white')}</span>
					<span class="winrow-lead">{t('replay.winBar.lead', { leader, points: lead })}</span>
				{:else}
					<span class="winrow-label muted">{t('replay.winBar.black')} – %</span>
					<div class="winbar winbar-waiting"></div>
					<span class="winrow-label muted">– % {t('replay.winBar.white')}</span>
					<span class="winrow-lead muted">…</span>
				{/if}
			</div>
		{/if}
		<Board
			board={position.board}
			markup={position.markup}
			labels={training.running
				? training.compare
					? []
					: trainingLabels
				: preview.length
					? []
					: labels}
			ownership={training.running ? [] : ownership}
			preview={training.running && !training.compare ? [] : preview}
			region={regionShown}
			onhover={(point: Point | null) => (hoverPoint = point)}
			label={boardLabel}
			onpoint={onClickPoint}
		/>
		<BoardNav
			bind:move={() => moveNum, (move: number) => userJump(line[move])}
			total={Math.max(0, line.length - 1)}
		/>
		{#if tappedPreview && !compact}
			<p class="tap-hint muted" role="status">{t('replay.tablet.tapAgain')}</p>
		{/if}
		{#if compact}
			{@render captures()}
		{/if}
	</div>
{/snippet}

<div class="replay" class:compact>
	{#if (compact || embedded) && status === 'empty'}
		<p class="notice muted" role="status">{t('replay.view.loadingExample')}</p>
	{/if}
	{#if status === 'error'}
		<p class="error" role="alert">{error ? error() : t('replay.view.unknownError')}</p>
	{/if}

	{#if status === 'ready' && tree && computed}
		{@const position = computed}
		{#if compact}
			<div class="game">
				{@render board(position)}
				{@render navigation()}
				{@render commentBox()}
			</div>
		{:else}
			{#key progressKey || 'replay'}
				<KataGoPanel
					{tree}
					treeView={treeBox}
					nodeId={currentNode}
					startEnabled={kataGoStart && !kataGoBlocked}
					blocked={kataGoBlocked}
					onMoves={onKataGoMoves}
					onOwnership={onKataGoOwnership}
					rated={ratedMoves[shownKey] ?? []}
					onPreview={(move: KataGoMove | null) => (listPreview = move)}
					tool={kataGoTool}
					onTool={onKataGoTool}
					region={kataGoRegion}
					onClearRegion={() => (kataGoRegion = null)}
					{onLayLine}
					onJump={userJump}
					onMistakes={(ids: Array<number>) => (mistakeNodes = ids)}
					concealed={training.running && !training.answer}
					hideGraph={training.running}
					onEnabled={(on: boolean) => (kataGoOn = on)}
					onDrillOpen={(open: boolean) => (drillOpen = open)}
					onCompare={(view: { nodeId: number; points: Array<Point> } | null) => (comparison = view)}
					reviewKey={progressKey}
					reviewUrl={progressUrl}
					reviewTitle={getTitle(tree)}
				>
					{#snippet layout(controls: Snippet, graph: Snippet)}
						<div
							class="game"
							bind:this={gameEl}
							bind:clientWidth={gameWidth}
							style:--board-width="{boardWidth}px"
							style:--splitter-width="{SPLITTER_WIDTH}px"
						>
							<div class="board-column">
								{@render board(position)}
								<!-- Board, curve and tree as one block (Codex, 06.12.2026, after
								     a day with them on the right): both move through the same
								     game as the board. The board keeps its size; curve and
								     tree may go below the window's edge. Tablet: CSS order. -->
								{@render graph()}
							</div>
							<div class="board-splitter">
								<Splitter
									label={t('game.screen.splitter')}
									valuenow={boardWidth}
									valuemin={BOARD_MIN_WIDTH}
									valuemax={boardMaxWidth}
									valuetext={t('game.screen.splitterValue', { width: boardWidth })}
									onpointer={onSplitterPointer}
									onkey={onSplitterKey}
								/>
							</div>
							<div class="side">
								<header class="head">
									{@render info()}
									{@render captures()}
									{@render toolbar()}
								</header>
								{#if !embedded && sourcesOpen}
									{@render sources()}
								{/if}
								<div class="mode-tabs" role="tablist" aria-label={t('replay.mode.label')}>
									<button
										type="button"
										role="tab"
										aria-selected={mode === 'analysis'}
										disabled={training.running}
										onclick={() => setMode('analysis')}
									>
										{t('replay.mode.analysis')}
									</button>
									<button
										type="button"
										role="tab"
										aria-selected={mode === 'training'}
										onclick={() => setMode('training')}
									>
										{t('replay.mode.training')}
									</button>
								</div>
								{@render navigation()}
								{#if mode === 'analysis'}
									{@render controls()}
									{@render progress()}
								{:else}
									<!-- The training at the board (Codex, 06.12.2026). -->
									<TrainingPanel
										{training}
										size={position.board.length}
										blocked={kataGoBlocked}
										ownGame={ownGameRunning}
										kept={trainingKept}
										onKeep={progressKey ? keepTraining : null}
									/>
									{@render treeBox()}
								{/if}
								{@render commentBox()}
							</div>
						</div>
					{/snippet}
				</KataGoPanel>
			{/key}
		{/if}
	{:else if !compact && !embedded}
		{@render sources()}
	{/if}
	{#if estimateShowing && tree}
		<ScoreEstimateDialog
			game={{ tree: { ...tree, currentNode } }}
			onclose={() => (estimateShowing = false)}
		/>
	{/if}
</div>

<style>
	.replay {
		display: flex;
		flex-direction: column;
		gap: var(--gap);
	}

	.replay.compact {
		gap: 8px;
	}

	.game {
		display: grid;
		grid-template-columns: minmax(0, var(--board-width)) var(--splitter-width) minmax(0, 1fr);
		align-items: start;
	}

	.board-column {
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-width: 0;
	}

	.board-splitter {
		display: flex;
		justify-content: center;
		/* Keep the grip beside the board even when the analysis makes the page taller. */
		height: min(var(--board-width), 70dvh);
	}

	.compact .game {
		display: flex;
		flex-direction: column;
		/* The board takes the whole column (Kinomodus, splitter), not the
		   width of its content. */
		align-items: stretch;
		gap: 8px;
	}

	.board-side {
		min-width: 0;
	}

	.board-side.panel {
		padding: 10px 14px 14px;
	}

	.side {
		display: flex;
		flex-direction: column;
		gap: 12px;
		min-width: 0;
	}

	.head p {
		margin: 0;
	}

	.info {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2px 8px;
	}

	.side .info {
		font-size: clamp(1.1rem, 1.8vw, 1.45rem);
		font-weight: 650;
		line-height: 1.2;
	}

	.side .info .muted {
		font-weight: 400;
	}

	.player,
	.game-meta {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		white-space: nowrap;
	}

	.stone {
		display: inline-block;
		width: 0.8em;
		height: 0.8em;
		border-radius: 50%;
	}

	.stone.black {
		background: radial-gradient(circle at 35% 30%, #4a524e, #0c0e0d 70%);
	}

	.stone.white {
		background: radial-gradient(circle at 35% 30%, #ffffff, #d5dbd4 80%);
		box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.25);
	}

	.captures {
		margin: 4px 0 0;
		font-size: 0.9em;
	}

	.notice,
	.error {
		margin: 0;
	}

	.error {
		padding: 10px 12px;
		border-left: 4px solid #c4302b;
		border-radius: var(--radius-s);
		background: var(--danger-bg, #fdf0ef);
		color: var(--danger-ink, #5c1512);
	}

	.move-notice {
		margin: 0;
		padding: 8px 12px;
		border-left: 4px solid #c4302b;
		border-radius: var(--radius-s);
		background: var(--danger-bg, #fdf0ef);
		color: var(--danger-ink, #5c1512);
	}

	.variation {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
		padding: 8px 12px;
		border-left: 4px solid var(--accent);
		border-radius: var(--radius-s);
		background: var(--accent-soft);
	}

	.continuations {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}

	.chip {
		padding: 4px 12px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-pill);
		background: var(--surface);
		cursor: pointer;
	}

	.chip.shown {
		border-color: var(--accent);
		background: var(--accent-soft);
		font-weight: 650;
	}

	.small-button {
		display: inline-flex;
		align-items: center;
		padding: 5px 12px;
		border: var(--button-border);
		border-radius: var(--radius-pill);
		background: var(--button-bg);
		color: var(--ink);
		font-size: 0.92em;
		cursor: pointer;
		white-space: nowrap;
	}

	.small-button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	.link {
		padding: 0;
		border: none;
		background: none;
		color: var(--accent);
		text-decoration: underline;
		cursor: pointer;
	}

	.progress {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.resumed {
		margin: 0;
	}

	.bookmarks {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.bookmark {
		display: inline-flex;
		align-items: center;
		border: 1px solid var(--rule);
		border-radius: var(--radius-pill);
		background: var(--surface);
	}

	.bookmark-jump,
	.bookmark-remove {
		padding: 4px 10px;
		border: none;
		background: none;
		cursor: pointer;
		text-align: left;
	}

	.bookmark-remove {
		padding: 4px 10px 4px 2px;
		color: var(--ink-soft);
	}

	.progress-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.share-note,
	.share-manual p {
		margin: 0;
		font-size: 0.9em;
	}

	.share-copied {
		color: var(--accent);
		font-weight: 650;
	}

	.share-manual {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.share-field {
		width: 100%;
		min-width: 0;
		padding: 6px 8px;
		border: 1px solid var(--accent);
		border-radius: var(--radius-s);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		font-size: max(16px, 0.9em);
	}

	.bookmark-form {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.bookmark-input {
		flex: 1 1 220px;
		min-width: 0;
		padding: 6px 8px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
	}

	.comment {
		padding: 10px 12px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
		background: var(--surface);
	}

	.winrow {
		display: grid;
		grid-template-columns: auto minmax(60px, 1fr) auto auto;
		align-items: center;
		gap: 8px;
		height: 24px;
		margin-bottom: 6px;
		font-size: 0.82em;
		font-weight: 650;
		font-variant-numeric: tabular-nums;
	}

	.winrow-label {
		white-space: nowrap;
	}

	.winrow-lead {
		padding: 1px 8px;
		border-radius: var(--radius-pill);
		background: var(--accent-soft, #dfe9e3);
		color: var(--ink);
		white-space: nowrap;
	}

	.winbar {
		height: 10px;
		overflow: hidden;
		border: 1px solid #1d2421;
		border-radius: var(--radius-pill);
		background: #f6f3ec;
	}

	.winbar-black {
		height: 100%;
		background: #1d2421;
		transition: width 0.4s ease;
	}

	.winbar-waiting {
		border-color: var(--rule);
		background: repeating-linear-gradient(90deg, var(--rule) 0 6px, transparent 6px 12px);
	}

	:global([data-design='oldschool']) .winbar,
	:global([data-design='oldschool']) .winrow-lead {
		border-radius: 0;
	}

	.mode-tabs {
		display: flex;
		gap: 0;
		border-bottom: 2px solid var(--rule);
	}

	.mode-tabs button {
		padding: 8px 16px;
		border: none;
		border-bottom: 3px solid transparent;
		margin-bottom: -2px;
		background: none;
		color: var(--muted);
		font: inherit;
		font-weight: 650;
		cursor: pointer;
	}

	.mode-tabs button[aria-selected='true'] {
		border-bottom-color: var(--accent);
		color: var(--ink);
	}

	.mode-tabs button:disabled {
		cursor: default;
		opacity: 0.6;
	}

	:global([data-design='oldschool']) .mode-tabs button[aria-selected='true'] {
		background: var(--bevel-face, #ece9e2);
	}

	.head .toolbar {
		margin-top: 6px;
	}

	.tree-katago {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 4px 8px;
		font-size: 0.85em;
	}

	.chat-log {
		padding: 8px 12px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
		background: var(--surface);
	}

	.chat-log summary {
		cursor: pointer;
		font-weight: 650;
	}

	.chat-log ol {
		margin: 8px 0 0;
		padding: 0;
		list-style: none;
		max-height: 18em;
		overflow-y: auto;
	}

	.chat-log li {
		display: flex;
		gap: 8px;
		padding: 2px 0;
	}

	.chat-log li.current {
		font-weight: 650;
	}

	.chat-log .chat-text {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.comment-title {
		font-weight: 650;
		margin-bottom: 4px;
	}

	.comment-text {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		max-height: 16em;
		overflow-y: auto;
	}

	.sources-body {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 8px 16px 16px;
	}

	.source {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.source-label {
		font-weight: 650;
	}

	.source input[type='file'] {
		max-width: 100%;
	}

	textarea {
		width: 100%;
		min-height: 4.5em;
		padding: 6px 8px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-s);
		background: var(--surface);
		color: var(--ink);
		font-family: ui-monospace, monospace;
		font-size: 0.9em;
		resize: vertical;
	}

	:global([data-design='oldschool']) .board-side.panel {
		padding: 4px;
	}

	:global([data-design='oldschool']) .side .info {
		font-size: 16px;
	}

	:global([data-design='oldschool']) .side {
		gap: 8px;
	}

	:global([data-design='oldschool']) .variation,
	:global([data-design='oldschool']) .move-notice,
	:global([data-design='oldschool']) .error {
		border-radius: 0;
	}

	:global([data-design='oldschool']) .comment {
		border: 2px inset var(--bevel-face, #ece9e2);
		border-radius: 0;
		background: var(--paper, #ffffff);
	}

	:global([data-design='oldschool']) .chip,
	:global([data-design='oldschool']) .bookmark {
		border-radius: 2px;
	}

	:global([data-design='oldschool']) .chip.shown {
		border: 1px solid var(--accent);
	}

	:global([data-design='oldschool']) .small-button {
		padding: 2px 8px;
	}

	:global([data-design='oldschool']) .sources-body {
		padding: 6px;
	}

	:global([data-design='oldschool']) textarea,
	:global([data-design='oldschool']) .bookmark-input,
	:global([data-design='oldschool']) .share-field {
		border: 2px inset var(--bevel-face, #ece9e2);
		border-radius: 0;
		background: var(--paper, #ffffff);
	}

	/* The tree's fold header shows only on narrow screens. */
	.fold > summary {
		display: none;
	}

	.tap-hint {
		margin: 4px 0 0;
		font-size: 0.9em;
	}

	/* Tablet (05.12.2026): one column - title, board with its navigation,
	   "Weiter mit", then KataGo right away; the tree (folded), the curve,
	   guessing and the rest below. The columns dissolve (display: contents),
	   only the order changes - nothing is rendered twice. */
	@media (max-width: 900px) {
		.game {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: var(--gap);
		}

		/* The board as wide as the screen, but never taller than 3/4 of it. */
		.board-column > :global(.board-side) {
			box-sizing: border-box;
			width: min(100%, 75dvh);
			align-self: center;
		}

		.board-splitter {
			display: none;
		}

		.board-column,
		.side {
			display: contents;
		}

		/* Tablet (Codex, 06.12.2026): the switch and the training right below
		   the board (the curve, once there, between them), then KataGo, the rest. */
		.side > .head,
		.side > :global(.sources) {
			order: 1;
		}

		.board-column > :global(.board-side) {
			order: 2;
		}

		.side > .mode-tabs {
			order: 3;
		}

		.side > * {
			order: 4;
		}

		.side > :global(.katago),
		.side > :global(.training) {
			order: 5;
		}

		/* Right after the board, as in the page's order: the keyboard follows
		   what one sees (Codex, 06.12.2026). */
		.board-column > :global(.graph-panel) {
			order: 2;
		}

		.side > .fold-tree {
			order: 7;
		}

		.side > .progress {
			order: 8;
		}

		.side > :global(.comment),
		.side > :global(.chat-log) {
			order: 9;
		}

		.fold > summary {
			display: list-item;
			padding: 8px 4px;
			font-weight: 650;
			cursor: pointer;
		}
	}
</style>
