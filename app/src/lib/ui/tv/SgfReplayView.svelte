<script lang="ts">
	// Replays a game: from an address, a file, pasted SGF text or a game
	// already in memory (a KGS game watched to the end). Own moves become side
	// branches, KataGo helps on request, the place, bookmarks and variations
	// are remembered per game. `compact`: board and navigation only (Live).
	// "Link kopieren" shares a game from an address at the current move.
	import { positionSgf } from '#lib/model/positionSgf.ts';
	import { onDestroy, untrack } from 'svelte';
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
		getMainLine,
		getMoveError,
		getVariationEntries,
		playVariationLine,
		followLine,
		playVariationMove,
		removeNodes,
		removeVariation,
		returnToGame,
		showContinuation
	} from '#lib/model/ReplayVariation.ts';
	import {
		formatPoint,
		getGameNextMove,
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
	import { kataGoLabels, type MoveLabel } from '#lib/model/kataGoLabels.ts';
	import { kataGoLineComment } from './kataGoLine.ts';
	import {
		BOARD_MIN_WIDTH,
		getChatLog,
		getContinuationLabels,
		getNodeComment,
		getTrainingLabels,
		getTreeSuggestions,
		getWinBar,
		loadBoardWidth,
		loadFlag,
		resolveSgfUrl,
		saveBoardWidth,
		saveFlag
	} from './replayView.ts';
	import ReplayInfo from './ReplayInfo.svelte';
	import RepeatVerdict from './RepeatVerdict.svelte';
	import ReplayNavigation from './ReplayNavigation.svelte';
	import ReplayComments from './ReplayComments.svelte';
	import ReplayToolbar from './ReplayToolbar.svelte';
	import ReplayProgress from './ReplayProgress.svelte';
	import AdoptImport from '#lib/ui/training/AdoptImport.svelte';
	import ReplaySources from './ReplaySources.svelte';
	import ReplayWinRow from './ReplayWinRow.svelte';
	import { kataGoBoardValues, kataGoOwnershipMap } from './kataGoBoardValues.svelte.ts';
	import { ownershipSquares } from '#lib/model/ownership.ts';
	import type { SwingSquare } from '#lib/model/swing.ts';
	import KataGoPanel from './KataGoPanel.svelte';
	import ReplayTreeBox from './ReplayTreeBox.svelte';
	import ReplayModeTabs from './ReplayModeTabs.svelte';
	import { isFinishedRecord, isKgsRecordUrl } from '#lib/model/game/fairPlay.ts';
	import { moveGameData } from './moveGameData.ts';
	import type { RepeatTask } from './repeatSession.svelte.ts';
	import TrainingPanel from './TrainingPanel.svelte';
	import { Training, type TrainQuestion } from './training.svelte.ts';
	import { nodeMove } from '#lib/model/mistakeDrill.ts';
	import { RatedMoves } from './ratedMoves.svelte.ts';
	import { keptMoments } from './keptMoments.svelte.ts';
	import { isMomentKept } from '#lib/model/learningMoments.ts';
	import { preparedTasks } from '#lib/model/trainingPresets.ts';
	import { loadFold, media, saveFold } from '#lib/ui/media.svelte.ts';
	import { kataGoNet } from './kataGoNet.svelte.ts';
	import ScoreEstimateDialog from '#lib/ui/game/ScoreEstimateDialog.svelte';

	let {
		initialUrl = null,
		initialTree = null,
		initialText = null,
		replayKey = null,
		recordUrl = null,
		initialMove = null,
		kataGo = false,
		kataGoBlocked: blockedByCaller = false,
		compact = false,
		embedded = false,
		onmove,
		ownGameRunning = false,
		trainOnOpen = false,
		repeat = null,
		noChat = false,
		loading = $bindable(false)
	}: {
		initialUrl?: string | null;
		initialTree?: GameTree | null;
		// SGF text handed over (an imported game's kept copy): like pasted text.
		initialText?: string | null;
		// Remembers progress and bookmarks of an initialTree game (e.g. a KGS
		// game id); an URL or pasted text names itself.
		replayKey?: string | null;
		// The archive address of a finished KGS game (model/game/recordKey.ts):
		// remembered under it, also when it is opened from there later.
		recordUrl?: string | null;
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
		// "Meine Fehler wiederholen" (07.12.2026): a kept position (its move on
		// the game's line) as a question; "Nochmal" / "Sitzt" after the answer.
		repeat?: RepeatTask | null;
		// An own KGS game opened to analyse (/kgs-sgf/, user 09.12.2026): the
		// comments on the game's moves are the players' chat - not here, the
		// chat belongs to the review on KGS. Comments of variations still show.
		noChat?: boolean;
		// A game from an address is being fetched (the page hides its lists).
		loading?: boolean;
	} = $props();

	const MOVE_NOTICE: Record<string, MessageKey | null> = {
		ko: 'replay.view.koNotice',
		suicide: 'replay.view.suicideNotice',
		occupied: null // a click on a stone just does nothing
	};

	const COLOR_LABEL = { black: 'replay.black', white: 'replay.white' } as const;

	// How long "Link kopiert" stays.
	const COPIED_MS = 3000;
	const BOARD_WIDTH_STEP = 24;
	const SIDE_MIN_WIDTH = 300;
	const SPLITTER_WIDTH = 24;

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
		saveBoardWidth(preferredBoardWidth);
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
	// A KGS record without a final result, however it was opened (a link, the
	// list of recent games): that game can go on - no KataGo (Codex review).
	let unfinishedRecord = $state(false);
	let kataGoBlocked = $derived(blockedByCaller || unfinishedRecord);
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
	// Counts up when the link is shown to copy by hand (focus it).
	let shareFocus = $state(0);
	// KataGo on for the first game shown (prop kataGo), not for later ones.
	let kataGoStart = $state(false);

	let loadCount = 0;
	let prevTree: GameTree | null | undefined;
	let prevUrl: string | null | undefined;
	let prevText: string | null | undefined;
	// A game from a file or pasted text: "In importierte Partien übernehmen".
	let adoptable = $state<{ text: string; name: string } | null>(null);
	let initialMoveUsed = false;
	let kataGoUsed = false;
	let copiedTimer: ReturnType<typeof setTimeout> | null = null;

	onDestroy(() => {
		loading = false;
		training.stop();
		if (copiedTimer) clearTimeout(copiedTimer);
	});

	// Opens initialTree / initialUrl at the start and whenever one changes.
	$effect(() => {
		const nextTree = initialTree;
		const nextUrl = initialUrl;
		const nextText = initialText;
		untrack(() => {
			if (nextTree && nextTree !== prevTree) {
				applyTree(nextTree);
			} else if (nextUrl && nextUrl !== prevUrl) {
				loadUrl(nextUrl);
			} else if (nextText && nextText !== prevText) {
				loadSgf(nextText);
				adoptable = { text: nextText, name: '' };
			}
			prevTree = nextTree;
			prevUrl = nextUrl;
			prevText = nextText;
		});
	});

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
		adoptable = null;
		loadCount++;
		loading = false;
		// A finished KGS game known from the archive: the key and address of
		// its record, the same as when it is opened from there (12.12.2026).
		const record = recordUrl;
		// Opened before KGS's archive had the result: kept under the channel's
		// number until now - and further on, should not all of it fit.
		const oldKey = replayKey ? 'game:' + replayKey : null;
		const moved = !record || !oldKey || moveGameData(oldKey, 'url:' + record, record, game);
		showTree(game, record && moved ? 'url:' + record : oldKey, null, true);
		if (record && progressKey && tree) {
			progressUrl = record;
			saveProgress(tree, currentNode);
		}
	}

	// The move of a shared link, once, for the game of initialUrl only.
	function takeLinkedMove(url: string | null, moves: number): number | null {
		// Compact views get initialMove only from a broadcast card switching
		// between its compact board and the analysis (same game, same move).
		if (initialMoveUsed) return null;
		// A shared link (initialUrl) or a local copy (initialTree) only.
		if (url ? url !== initialUrl : !initialTree && !initialText) return null;
		initialMoveUsed = true;
		const move = initialMove;
		return typeof move === 'number' && Number.isInteger(move) && move >= 0 && move < moves
			? move
			: null;
	}

	// Opens a parsed game, at the move of a shared link or where the viewer
	// stopped last time.
	function showTree(parsed: GameTree, key: string | null, url: string | null, fromGame = false) {
		unfinishedRecord = isKgsRecordUrl(url) && !isFinishedRecord(parsed);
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
		ratedMoves.clear();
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
		adoptable = null;
		const count = ++loadCount;
		status = 'empty';
		error = null;
		loading = true;
		fetch(resolveSgfUrl(url, config.basePath))
			.then((res) => {
				if (!res.ok) throw new Error('HTTP ' + String(res.status));
				return res.text();
			})
			.then((text) => {
				if (count !== loadCount) return;
				loading = false;
				loadSgf(text, url);
			})
			.catch((err: unknown) => {
				console.warn('[tv] Failed to load SGF from ' + url + ':', err);
				if (count !== loadCount) return;
				loading = false;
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
		if (progressKey) saveReplayVariations(progressKey, getVariationEntries(withoutLab(game)));
	}

	// The training's lab moves are this view's only (Codex review): never in
	// stored variations or an exported file.
	function withoutLab(game: GameTree): GameTree {
		const made = training.labNodes();
		return made.length ? removeNodes(game, made, game.currentNode) : game;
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
	let kataGoRegion = $state.raw<KataGoRegion | null>(null);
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
		if (!tree || !kataGoMoves || kataGoMoves.nodeId !== currentNode) return;
		const moves = kataGoRegion ? null : kataGoMoves.moves;
		ratedMoves.noteOwn(tree, currentNode, loc, moves, true);
		void ratedMoves.flush();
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
		gameKey: () => progressKey,
		// The lab's moves: variations of this view only, never stored with
		// the game (no saveVariations).
		play: (from: number, point: Point) => {
			if (!tree) return null;
			const color = getColorToPlay(tree, from);
			const played = playVariationMove(tree, from, point);
			if (!played) return null;
			const created = !tree.nodes[played.nodeId];
			tree = played.tree;
			return { nodeId: played.nodeId, color, created };
		},
		remove: (nodeIds: Array<number>) => {
			if (!tree) return;
			const next = removeNodes(tree, nodeIds, currentNode);
			if (!next.computedState[next.currentNode]) {
				next.computedState = computeGameNodeStates(next, next.currentNode);
			}
			tree = next;
			currentNode = next.currentNode;
		}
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

	// A kept mistake to repeat: its position as the only question, once.
	let repeatStarted = false;
	$effect(() => {
		if (!repeat || repeatStarted || status !== 'ready' || !tree) return;
		repeatStarted = true;
		const move = repeat.move + 1;
		const resume = repeat.resume;
		untrack(() => {
			training.practise([move]);
			if (resume) training.restore(resume);
		});
	});
	// Where the exercise stands, for its way to the game and back (while the
	// page is taken down the training is already reset - so as it changes).
	$effect(() => {
		const report = repeat?.onState;
		if (!report) return;
		const snapshot = training.snapshot();
		untrack(() => report(snapshot));
	});

	// KataGo blocked while open (the game turned out to be still running):
	// the training ends too (Codex, 06.12.2026).
	$effect(() => {
		if (kataGoBlocked) untrack(() => training.stop());
	});

	// "Analyse" in a round (user, 15.12.2026: it stayed greyed out): once the
	// question is answered KataGo's whole analysis of the position opens,
	// "Züge finden" leads back to the exercise as it was. The next question
	// starts with the exercise again.
	let analysedQuestion = $state.raw<TrainQuestion | null>(null);
	let canAnalyse = $derived(!!training.answer && training.answer.ratingStatus !== 'pending');
	let analysing = $derived(
		training.running && canAnalyse && analysedQuestion === training.question
	);
	// The board belongs to the exercise.
	let exercising = $derived(training.running && !analysing);

	// After the answer a line is on the board.
	let lineShown = $derived(
		exercising &&
			training.lineLength > 0 &&
			(training.compare !== null || training.compareTry !== null) &&
			training.question?.nodeId === currentNode
	);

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
				savedAt: Date.now(),
				sgf: positionSgf(tree, move),
				// KataGo answered, so the record shown was a finished one.
				finished: isKgsRecordUrl(progressUrl) || undefined
			});
	}

	// The answer on the board: your move shaded with its values, the game's
	// move ringed, KataGo's best in blue - at the question's position.
	let trainingLabels = $derived.by((): Array<MoveLabel> => {
		const question = training.question;
		const answer = training.answer;
		if (!question || !answer || currentNode !== question.nodeId) return [];
		return getTrainingLabels(question, answer, {
			tries: training.tries,
			solution: training.solutionShown,
			candidates: training.hints >= 2 && training.hintsShown ? training.candidates : []
		});
	});

	function onClickPoint(loc: Point, color: PlayerColor | null) {
		if (exercising) {
			// A round: a click answers the open question, nothing else - and
			// says why nothing happens otherwise (user's video, 06.12.2026).
			if (training.open) {
				moveNotice = null;
				if (color || !tree) return;
				// Only the first answer counts: never an illegal one (Codex
				// review, 15.12.2026).
				const moveError = getMoveError(tree, currentNode, loc);
				if (moveError) moveNotice = MOVE_NOTICE[moveError];
				else training.guess(loc);
			} else if (training.answer) {
				// After the answer the lab (user, 13.12.2026): in the question's
				// position a tried move, anywhere else a move of a whole line -
				// each rated by KataGo; the first answer still counts.
				if (!color && tree) {
					const moveError = getMoveError(tree, currentNode, loc);
					moveNotice = moveError ? MOVE_NOTICE[moveError] : null;
					if (moveError) return;
					if (currentNode === training.question?.nodeId) training.explore(loc);
					else training.labMove(loc);
				}
			} else if (!training.waiting && !training.finished) moveNotice = 'replay.train.noQuestion';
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
		// Your own move in the analysis: rated as a move of the position before
		// (01.01.2027). Looked up before the board moves on.
		const before = tree;
		const from = currentNode;
		const rateIt = kataGoOn && !kataGoBlocked && !ownGameRunning && !drillOpen && !kataGoRegion;
		const suggestions = kataGoMoves?.nodeId === from ? kataGoMoves.moves : null;
		const played = playVariationMove(tree, currentNode, loc);
		if (played) {
			if (rateIt) ratedMoves.noteOwn(before, from, loc, suggestions, false);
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
		const before = tree;
		const next = removeVariation(tree, currentNode);
		for (const id of Object.keys(before.nodes).map(Number)) {
			const parent = before.nodes[id].parent;
			if (next.nodes[id] || typeof parent !== 'number' || !before.computedState[parent]) continue;
			const move = nodeMove(before, id);
			if (move) ratedMoves.forget(before, parent, move);
		}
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
		return getTreeSuggestions(tree, currentNode, kataGoMoves.moves, computed.board.length);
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
		// Before "Weiterrechnen" goes on: it waits while a rating is to do.
		if (moves && tree && nodeId === currentNode && !ownGameRunning) {
			ratedMoves.answered(tree, nodeId, kataGoRegion ? null : moves);
		}
		kataGoMoves = moves
			? {
					nodeId,
					moves,
					root: root ? { winRate: root.winRate, scoreLead: root.scoreLead } : null
				}
			: null;
	}

	// Moves KataGo rated on request (the game's move, Zug bewerten).
	const ratedMoves = new RatedMoves();
	let shownKey = $derived.by(() =>
		tree && tree.computedState[currentNode] ? positionKeyOf(tree, currentNode) : ''
	);
	// Your own move that led to the shown position.
	let previousOwn = $derived.by(() => {
		const parent = tree?.nodes[currentNode]?.parent;
		if (!tree || typeof parent !== 'number' || !tree.computedState[parent]) return null;
		const move = nodeMove(tree, currentNode);
		if (!move) return null;
		const all = ratedMoves.ownAt(positionKeyOf(tree, parent));
		const own = all.find((entry) => entry.x === move.x && entry.y === move.y);
		return own ? { own, all, toMove: getColorToPlay(tree, parent) } : null;
	});
	// Mistakes KataGo confirmed in the whole-game check, marked in the tree.
	let mistakeNodes = $state.raw<Array<number>>([]);
	let gameMove = $derived(tree ? getGameNextMove(tree, currentNode) : null);
	$effect(() => {
		ratedMoves.noteNet(kataGoNet.revision);
	});
	// The game's move not among the suggestions: rated once per position.
	$effect(() => {
		const shown = kataGoMoves;
		const played = gameMove;
		const game = tree;
		if (!shown || !played || !game || shown.nodeId !== currentNode) return;
		ratedMoves.rateGameMove(game, currentNode, played, shown.moves);
	});

	// KataGo's ownership of the shown position (Gebietskarte).
	let kataGoOwnership = $state.raw<{ nodeId: number; values: Array<number> } | null>(null);
	// "Wo gehen die Punkte verloren?" of the shown position (07.12.2026).
	let kataGoSwingMap = $state.raw<{ nodeId: number; squares: Array<SwingSquare> } | null>(null);
	function onKataGoSwing(nodeId: number, squares: Array<SwingSquare> | null) {
		kataGoSwingMap = squares ? { nodeId, squares } : null;
	}
	function onKataGoOwnership(nodeId: number, values: Array<number> | null) {
		kataGoOwnership = values ? { nodeId, values } : null;
	}

	// The game with all variations and comments as a file to keep or to open
	// in another Go program.
	function onExportSgf() {
		if (!tree) return;
		const blob = new Blob([writeSgf(withoutLab(tree))], { type: 'application/x-go-sgf' });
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

	function onSaveBookmark() {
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
			shareFocus++;
		}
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
	// KataGo's moves stay hidden in a round until the solution may show (found
	// or "Lösung zeigen") - in the panel and in the tree alike (13.12.2026).
	let hidesSolution = $derived(exercising && (!training.answer || !training.solutionShown));
	let branchPoint = $derived(tree ? getBranchPoint(tree, currentNode) : null);
	let comment = $derived(
		noChat && mainLine.includes(currentNode) ? null : getNodeComment(tree, currentNode)
	);
	// The whole game chat along the game's line - click jumps there.
	let chatLog = $derived(tree && !noChat ? getChatLog(tree, mainLine) : []);
	// Who is ahead, in percent for both colours (user, 06.12.2026): KataGo's
	// best move of the shown position, black's view. Not while practising
	// (it would give answers away) and not for a picked region.
	let winBar = $derived.by(() => {
		if (!kataGoMoves || kataGoMoves.nodeId !== currentNode || kataGoRegion) return null;
		if (training.running && !training.answer) return null;
		return getWinBar(kataGoMoves.moves, kataGoMoves.root);
	});
	// Codex, 06.12.2026: one switch at the board between the analysis and the
	// training; KataGo's branches in the tree (switch, on by default); the other game's
	// loader behind a button in the head.
	const MODE_KEY = 'gotv.replayMode';
	const TREE_KATAGO_KEY = 'gotv.treeKataGo';
	let sideMode = $state<'analysis' | 'training'>(
		// Embedded (the example under Live, "mit KataGo analysieren"): always
		// the analysis first (Codex, 06.12.2026).
		untrack(() =>
			trainOnOpen || (!embedded && loadFlag(MODE_KEY, 'training')) ? 'training' : 'analysis'
		)
	);
	let mode = $derived(training.running ? (analysing ? 'analysis' : 'training') : sideMode);
	function setMode(next: 'analysis' | 'training') {
		if (training.running) {
			if (next === 'analysis' && canAnalyse) {
				training.analysed();
				analysedQuestion = training.question;
			} else if (next === 'training' && analysing) {
				analysedQuestion = null;
				training.backToQuestion();
			}
			return;
		}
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
			rated: ratedMoves.at(shownKey),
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
		return kataGoMoves.moves.find(at) ?? ratedMoves.at(shownKey)?.find(at) ?? null;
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
			exercising &&
			(training.compare || training.compareTry !== null) &&
			training.question?.nodeId === currentNode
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
	let continuations = $derived(tree ? getContinuationLabels(tree, currentNode, kataGoBlocked) : []);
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
		if (source === 'game' || isKgsRecordUrl(progressUrl)) return 'replay.view.linkNoKgs';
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

{#snippet info(large: boolean)}
	<ReplayInfo
		black={playerNames.black}
		white={playerNames.white}
		result={showResult ? result : null}
		{boardSize}
		{large}
	/>
	{#if adoptable && !compact && !embedded && !repeat && status === 'ready'}
		<AdoptImport text={adoptable.text} name={adoptable.name} />
	{/if}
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
	<ReplayNavigation
		notice={moveNotice}
		variation={tree && typeof branchPoint === 'number' && !exercising
			? {
					move: mainLine.indexOf(branchPoint),
					color: t(COLOR_LABEL[getColorToPlay(tree, currentNode)])
				}
			: null}
		continuations={!exercising && !drillOpen ? continuations : []}
		{onReturnToGame}
		{onRemoveVariation}
		{onShowContinuation}
	/>
{/snippet}

{#snippet commentBox()}
	<!-- A training round: comments of the game could tell the answer
	     (Codex, 06.12.2026) - the shown one after the answer, the chat never. -->
	<ReplayComments
		comment={training.running && !training.answer ? null : comment}
		{chatLog}
		{showChatLog}
		{currentNode}
		onJump={userJump}
	/>
{/snippet}

{#snippet treeBox()}
	<!-- The tree INSIDE KataGo's box, next to the suggestions where "Variante
	     legen" took room (user, 06.12.2026); the curve stays under the board.
	     In "Züge finden" it follows the training, hidden while a question is
	     open (Codex: it shows the game's mistakes and moves). -->
	{#if tree && !(training.running && !training.answer)}
		<ReplayTreeBox
			{tree}
			{currentNode}
			open={!media.narrow || treeOpen}
			onToggle={(open: boolean) => {
				if (media.narrow) setTreeOpen(open);
			}}
			kataGo={treeKataGo}
			onKataGo={setTreeKataGo}
			onJump={userJump}
			suggestions={treeKataGo && !hidesSolution ? treeSuggestions : []}
			onLaySuggestion={laySuggestion}
			onPreview={(move: KataGoMove | null) => (listPreview = move)}
			mistakes={mistakeNodes}
			bookmarkMoves={bookmarks.map((bookmark) => bookmark.move)}
			fitHeight={treeFit}
			snug={exercising}
			hideKataGoLines={kataGoBlocked || hidesSolution}
		/>
	{/if}
{/snippet}

{#snippet toolbar()}
	<ReplayToolbar
		blocked={kataGoBlocked}
		canShare={!!shareLink}
		{shareReason}
		bookmarkMove={progressKey && bookmarkDraft === null ? moveNum : null}
		showOtherGame={!embedded && !repeat}
		{sourcesOpen}
		onEstimate={() => (estimateShowing = true)}
		onExport={onExportSgf}
		{onCopyLink}
		onBookmark={() => (bookmarkDraft = '')}
		onToggleSources={() => (sourcesOpen = !sourcesOpen)}
	/>
{/snippet}

{#snippet progress()}
	<ReplayProgress
		{resumedFrom}
		{bookmarks}
		{shareState}
		{shareLink}
		{linkMove}
		{bookmarkDraft}
		{moveNum}
		focusShare={shareFocus}
		{onRestart}
		{onJumpToBookmark}
		{onRemoveBookmark}
		onDraft={(draft: string | null) => (bookmarkDraft = draft)}
		{onSaveBookmark}
	/>
{/snippet}

{#snippet sources()}
	<ReplaySources
		ready={status === 'ready'}
		bind:input
		onLoad={(text: string, name?: string) => {
			loadSgf(text);
			if (status === 'ready') adoptable = { text, name: name ?? '' };
		}}
	/>
{/snippet}

{#snippet board(position: NonNullable<typeof computed>)}
	<div class="board-side" class:panel={!compact}>
		{#if compact}
			{@render info(false)}
		{/if}
		{#if showWinRow && kataGoRegion}
			<!-- The region KataGo searches in, and the way out, at the board
			     (Codex, 07.12.2026: "Ganze Brett" far down was easy to miss). -->
			<div class="region-row">
				<span>
					{t('replay.katago.region', {
						from: formatPoint(kataGoRegion.xMin, kataGoRegion.yMax, position.board.length),
						to: formatPoint(kataGoRegion.xMax, kataGoRegion.yMin, position.board.length)
					})}
				</span>
				<button type="button" class="small-button" onclick={() => (kataGoRegion = null)}>
					{t('replay.katago.regionClear')}
				</button>
			</div>
		{:else if showWinRow}
			<ReplayWinRow {winBar} />
		{/if}
		<Board
			board={position.board}
			markup={position.markup}
			labels={exercising
				? training.compare || training.compareTry !== null
					? []
					: trainingLabels
				: preview.length
					? []
					: labels}
			ownership={exercising ? [] : ownership}
			swing={exercising
				? training.swing && training.question?.nodeId === currentNode
					? training.swing.squares
					: []
				: kataGoSwingMap?.nodeId === currentNode
					? kataGoSwingMap.squares
					: []}
			preview={exercising && !training.compare && training.compareTry === null ? [] : preview}
			region={exercising
				? training.question?.nodeId === currentNode
					? training.hintArea
					: null
				: regionShown}
			onhover={(point: Point | null) => (hoverPoint = point)}
			label={boardLabel}
			zoomable
			onpoint={onClickPoint}
		/>
		{#if lineShown}
			<!-- A line is shown ("Dein Zug", "Partie", "KataGo"): the move bar and
			     the arrow keys play it, not the game behind it. -->
			<BoardNav
				bind:move={
					() => training.lineStep ?? training.lineLength,
					(step: number) => training.setLineStep(step)
				}
				total={training.lineLength}
			/>
		{:else}
			<BoardNav
				bind:move={() => moveNum, (move: number) => userJump(line[move])}
				total={Math.max(0, line.length - 1)}
				disabled={training.open || training.waiting}
			/>
		{/if}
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
					wanted={analysing}
					partOnly={!!repeat}
					blocked={kataGoBlocked}
					ownGame={ownGameRunning}
					onMoves={onKataGoMoves}
					onOwnership={onKataGoOwnership}
					onSwing={onKataGoSwing}
					rated={ratedMoves.at(shownKey) ?? []}
					own={ownGameRunning ? [] : ratedMoves.ownAt(shownKey)}
					previousOwn={ownGameRunning ? null : previousOwn}
					ratingPending={ratedMoves.pending}
					onPreview={(move: KataGoMove | null) => (listPreview = move)}
					tool={kataGoTool}
					onTool={onKataGoTool}
					region={kataGoRegion}
					onClearRegion={() => (kataGoRegion = null)}
					{onLayLine}
					onJump={userJump}
					onMistakes={(ids: Array<number>) => (mistakeNodes = ids)}
					concealed={hidesSolution}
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
									{@render info(true)}
									{@render captures()}
									{@render toolbar()}
								</header>
								{#if !embedded && sourcesOpen}
									{@render sources()}
								{/if}
								{#if repeat}
									<RepeatVerdict {training} {repeat} />
								{/if}
								<ReplayModeTabs {mode} locked={training.running && !canAnalyse} onMode={setMode} />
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
										onKeep={progressKey && !repeat ? keepTraining : null}
										{repeat}
										atQuestion={training.question?.nodeId === currentNode}
										node={currentNode}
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
	{:else if loading && !compact && !embedded}
		<!-- Between the click and the board (user, 09.12.2026): no loader, no
		     lists - the analysis is on its way. -->
		<p class="loading panel panel-katago" role="status">
			<span class="katago-stones" aria-hidden="true"></span>
			{t('replay.view.loading')}
		</p>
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
	.region-row {
		display: flex;
		align-items: center;
		gap: 10px;
		height: 24px;
		margin-bottom: 6px;
		font-size: 0.82em;
		font-weight: 650;
	}

	/* A region is on: orange, hard to miss (user 07.12.2026). */
	.region-row {
		color: var(--region-ink, #9a3412);
	}

	.region-row .small-button,
	:global([data-design='oldschool']) .region-row .small-button {
		padding: 2px 10px;
		border: 1.5px solid var(--region-line, #ea580c);
		border-radius: var(--radius-pill);
		background: var(--region-bg, #ffedd5);
		color: var(--region-ink, #9a3412);
		font-size: 1em;
		font-weight: 650;
		cursor: pointer;
		white-space: nowrap;
	}

	.region-row .small-button:hover,
	.region-row .small-button:focus-visible {
		background: var(--region-line, #ea580c);
		color: #ffffff;
	}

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

	.captures {
		margin: 4px 0 0;
		font-size: 0.9em;
	}

	.loading {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0;
		padding: 14px 16px;
		background: color-mix(in srgb, var(--katago) 18%, var(--surface));
		font-weight: 600;
	}

	.loading .katago-stones {
		width: 28px;
		height: 20px;
		animation: katago-pulse 1.2s ease-in-out infinite alternate;
	}

	@keyframes katago-pulse {
		from {
			opacity: 0.45;
		}
		to {
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.loading .katago-stones {
			animation: none;
		}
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

	:global([data-design='oldschool']) .board-side.panel {
		padding: 4px;
	}

	:global([data-design='oldschool']) .side {
		gap: 8px;
	}

	:global([data-design='oldschool']) .error {
		border-radius: 0;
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

		.side > :global(.verdict),
		.side > :global(.mode-tabs) {
			order: 3;
		}

		.side > * {
			order: 4;
		}

		/* The notes and "Weiter mit" under the switch (ReplayNavigation). */
		.side > :global(.move-notice),
		.side > :global(.variation),
		.side > :global(.continuations) {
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

		.side > :global(.fold-tree) {
			order: 7;
		}

		.side > :global(.progress) {
			order: 8;
		}

		.side > :global(.comment),
		.side > :global(.chat-log) {
			order: 9;
		}
	}
</style>
