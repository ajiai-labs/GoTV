import type { replay as de } from '../de/replay.ts';
import type { Translation } from '../types.ts';

export const replay: Translation<typeof de> = {
	// shared
	'replay.black': 'Black',
	'replay.white': 'White',
	'replay.pass': 'Pass',
	'replay.move': 'Move {move}',
	'replay.cancel': 'Cancel',

	// SgfReplayView
	'replay.view.koNotice': 'Ko: you can’t take back at once – play elsewhere first.',
	'replay.view.suicideNotice': 'Suicide: the stone would have no liberties.',
	'replay.view.corsError':
		'Could not load the SGF. The server probably blocks direct requests (CORS). Upload the file instead or paste the SGF text.',
	'replay.view.exampleError': 'Could not load the final game. Close the example and open it again.',
	'replay.view.parseError': 'Could not read the SGF: {error}',
	'replay.view.untitled': 'SGF game',
	'replay.view.continuationGame': 'Game {point}',
	'replay.view.continuationKataGo': 'KataGo {point}',
	'replay.view.continuationVariation': 'Variation {point}',
	'replay.view.boardLabel': 'Board after move {move}',
	'replay.view.boardLabelPlayers': '{black} vs {white}, board after move {move}',
	'replay.view.colorInParens': '({color})',
	'replay.view.versus': 'vs',
	'replay.view.captures': 'Move {move} · Captures: Black {black}, White {white}',
	'replay.view.variation': 'Variation from move {move} · {color} to play',
	'replay.view.backToGame': 'Back to the game',
	'replay.view.removeVariation': 'Delete variation',
	'replay.view.continueWith': 'Continue with:',
	'replay.view.comment': 'Comment:',
	'replay.view.resumed': 'Resuming at move {move} – where you left off last time.',
	'replay.view.restart': 'From the start',
	'replay.view.bookmarks': 'Bookmarks',
	'replay.view.bookmarkNote': 'Move {move}: {note}',
	'replay.view.removeBookmark': 'Delete bookmark at move {move}',
	'replay.view.exportBlocked': 'Only once the game on KGS is over – no help during a running game.',
	'replay.view.exportSgf': 'Save as SGF',
	'replay.view.copyLink': 'Copy link',
	'replay.view.linkCopied': 'Link copied',
	'replay.view.linkField': 'Link to this game at move {move}',
	'replay.view.linkSelect': 'The link is selected: copy it with Ctrl+C or via Share.',
	'replay.view.linkNoFile':
		'Sharing works only for games loaded from an address, not for files or pasted SGF.',
	'replay.view.linkNoKgs': 'Sharing is not possible: KGS games have no public address.',
	'replay.view.linkNotPublic': 'Sharing is not possible: this address is not public.',
	'replay.view.addBookmark': 'Bookmark move {move}',
	'replay.view.notePlaceholder': 'e.g. I don’t understand this fight',
	'replay.view.noteLabel': 'Note on move {move}',
	'replay.view.save': 'Save',
	'replay.view.loadOther': 'Load another game',
	'replay.view.load': 'Load a game',
	'replay.view.sgfFile': 'SGF file:',
	'replay.view.pasteSgf': 'Paste SGF:',
	'replay.view.loadButton': 'Load',
	'replay.view.loadingExample': 'Loading the final game …',
	'replay.view.unknownError': 'Unknown error',

	// KataGoPanel
	'replay.katago.percent': '{value}%',
	'replay.katago.even': 'even',
	'replay.katago.lead': '{color} leads by {points} points',
	'replay.katago.lineComment': 'KataGo variation: {point} · Black {winRate} · {lead}',
	'replay.katago.compareSame': 'The game played {played} – also KataGo’s first choice.',
	'replay.katago.compareWorse':
		'The game played {played}: {points} points worse than {best}, according to KataGo.',
	'replay.katago.compareNotListed':
		'The game played {played} – not among KataGo’s {count} best moves; KataGo prefers {best}.',
	'replay.katago.title': 'KataGo analysis',
	'replay.katago.blockedRunning':
		'KataGo is only available after the game – this game is still running on KGS. Variations and bookmarks work already.',
	'replay.katago.boardValues': 'Values on the board',
	'replay.katago.boardValuesHint':
		'Shows win rate and lead for the player to move in the circles; off: the ranks 1–5',
	'replay.katago.winRateFor': '{color}’s win rate {winRate}',
	'replay.katago.ownership': 'Territory map',
	'replay.katago.ownershipHint':
		'Shades every point by who KataGo thinks owns it at the end – the bigger the square, the surer; dead stones get a square with a red frame',
	'replay.katago.tool': 'Click on the board:',
	'replay.katago.toolPlay': 'Play a move',
	'replay.katago.toolRate': 'Rate a move',
	'replay.katago.toolRegion': 'Pick a region',
	'replay.katago.toolRateHint': 'Click an empty point: KataGo rates exactly that move.',
	'replay.katago.toolRegionHint': 'Click two opposite corners: KataGo then searches only inside.',
	'replay.katago.region': 'Region {from}–{to} only',
	'replay.katago.regionClear': 'Whole board',
	'replay.katago.rated': 'Rated: {point} · {color} {winRate} · {points} points behind {best}',
	'replay.katago.continue': 'Keep searching',
	'replay.katago.continueHint':
		'KataGo keeps searching the shown position (up to 12,800 visits); the values get more exact. Keeps the computer busy.',
	'replay.katago.continuing': 'searching on …',
	'replay.katago.networkKept': '(kept in this browser)',
	'replay.katago.networkNotKept': '(could not be kept - until you close the page)',
	'replay.katago.useSmallNetwork': 'Use the small net',
	'replay.katago.visits': 'Visits',
	'replay.katago.visitCount': '{visits} visits',
	'replay.katago.network': 'Network: {name}',
	'replay.katago.smallNetwork': 'small (b6, included)',
	'replay.katago.loadNetwork': 'Load a stronger network …',
	'replay.katago.offHint':
		'runs in the browser, nothing is sent; shows the evaluation and better moves only once switched on',
	'replay.katago.evaluating': 'Evaluating the game … move {done} of {total}',
	'replay.katago.checking': 'Checking suspicious moves with a KataGo search … {done} of {total}',
	'replay.katago.evaluateGame': 'Evaluate the whole game',
	'replay.katago.evaluationFailed': 'Evaluation failed: {error}',
	'replay.katago.evaluateHint':
		'Win-rate graph and the biggest mistakes; reveals how the game went',
	'replay.katago.failed': 'KataGo could not analyse: {error}',
	'replay.katago.unknownError': 'unknown error',
	'replay.katago.running': 'KataGo is thinking … (the network loads the first time)',
	'replay.katago.expected': '· expected {line}',
	'replay.katago.layLine': 'Add as variation',
	'replay.katago.startFailed': 'KataGo could not start',
	'replay.katago.analysisFailed': 'Analysis failed',

	// GameGraph
	'replay.graph.summary': {
		one: '{count} mistake, {points} points in all',
		other: '{count} mistakes, {points} points in all'
	},
	'replay.graph.previousMistake': '‹ Previous mistake',
	'replay.graph.nextMistake': 'Next mistake ›',
	'replay.graph.previousMistakeKey': 'Page Up key',
	'replay.graph.nextMistakeKey': 'Page Down key',
	'replay.tree.label': 'Game tree: game and variations',
	'replay.tree.suggestion': 'KataGo suggestion {rank}, move {move} – click lays the line',
	'replay.tree.resize': 'Height of the game tree – drag or use the arrow keys',
	'replay.tree.zoom': 'Size of the stones in the game tree',
	'replay.tree.zoomIn': 'Larger game tree (also Ctrl + mouse wheel)',
	'replay.tree.zoomOut': 'Smaller game tree (also Ctrl + mouse wheel)',
	'replay.tree.keys': 'Game tree – Tab in, ↑/↓ switch the variation, ←/→ move back/forward',
	'replay.tree.markMistake': 'confirmed mistake',
	'replay.tree.markComment': 'comment',
	'replay.tree.markBookmark': 'bookmark',
	'replay.tablet.tree': 'Game tree',
	'replay.tablet.tapAgain': 'This is KataGo’s expected line – tap again to play the move.',
	'replay.tablet.options': 'Settings (visits, net, click on the board)',
	'replay.tree.start': 'Start',
	'replay.tree.move': 'Move {move}, {color}',
	'replay.graph.confirmedTitle': {
		one: 'Confirmed mistakes (KataGo checked the most suspicious move with a search):',
		other: 'Confirmed mistakes (KataGo checked the {count} most suspicious moves with a search):'
	},
	'replay.graph.checkedNone': {
		one: 'The checked move did not lose 2 points or more.',
		other: 'No loss of 2 points or more confirmed among the {count} checked moves.'
	},
	'replay.graph.nothingChecked': 'No move stood out – KataGo had nothing to check.',
	'replay.graph.mode': 'The curve shows',
	'replay.graph.modeWinRate': 'Win rate',
	'replay.graph.modePoints': 'Points',
	'replay.graph.legendPoints':
		'Lead in points: Black ahead at the top, White at the bottom, scale ±{scale} · click to jump to a move · averaged over two moves, as the network alone overrates the side to move in fights',
	'replay.graph.label': 'Black’s win rate over the whole game',
	'replay.graph.valueText': 'Move {move}, Black {percent} percent',
	'replay.graph.legend':
		'Black ahead at the top, White at the bottom · click the graph to jump to a move · mistakes by lost win rate, points checked with a KataGo search; the small included network is inaccurate in ko fights',
	'replay.graph.mistakesTitle': 'Decisive mistakes:',
	'replay.graph.mistakeTitle':
		'Show the position before the move – KataGo shows the better move there',
	'replay.graph.mistake': 'Move {move} · {color} {point}: −{winRate}% · −{points} points',

	// RecentReplays
	'replay.recent.justEnded': 'Just ended – replay the games',
	'replay.recent.title': 'Tournament games of the last {months} months',
	'replay.recent.replaySgf': 'Replay SGF',
	'replay.recent.empty': 'No tournament games from the last few months.',

	// RecentlyReplayed
	'replay.recently.title': 'Recently replayed',
	'replay.recently.resume': 'continue at move {move}',
	'replay.recently.bookmarks': { one: '{count} bookmark', other: '{count} bookmarks' },

	// ReplayGameList
	'replay.archive.download': {
		one: 'Download game (ZIP)',
		other: 'Download all {count} games (ZIP)'
	},
	'replay.archive.loading': 'Loading game {done} of {total} …',
	'replay.archive.done': 'Downloaded: SGF files and the list of games in one ZIP file.',
	'replay.archive.doneMissing': 'Downloaded – {games} missing, OGS did not deliver them just now.',
	'replay.archive.error': 'OGS delivered no game. Please try again later.',
	'replay.archive.source': 'Games from OGS (online-go.com), downloaded with GoTV.',
	'replay.archive.missingList': 'Not loaded: {games}',
	'replay.games.ogsUnreachable': 'OGS unreachable',
	'replay.games.hide': 'Hide games',
	'replay.games.replayCount': { one: 'Replay {count} game', other: 'Replay {count} games' },
	'replay.games.replay': 'Replay games',
	'replay.games.loading': 'Looking for the games on OGS …',
	'replay.games.error': 'Could not load the games ({error}).',
	'replay.games.retry': 'Try again',
	'replay.games.none': 'No finished game found yet.',

	// BackupPanel
	'replay.backup.favoriteChannels': {
		one: '{count} favourite channel',
		other: '{count} favourite channels'
	},
	'replay.backup.favoriteEvents': {
		one: '{count} favourite tournament',
		other: '{count} favourite tournaments'
	},
	'replay.backup.games': { one: '{count} replayed game', other: '{count} replayed games' },
	'replay.backup.bookmarks': { one: '{count} bookmark', other: '{count} bookmarks' },
	'replay.backup.variationMoves': {
		one: '{count} variation move',
		other: '{count} variation moves'
	},
	'replay.backup.settings': { one: '{count} setting', other: '{count} settings' },
	'replay.backup.setting.design': 'design',
	'replay.backup.setting.tone': 'tone',
	'replay.backup.setting.font': 'font',
	'replay.backup.setting.language': 'language',
	'replay.backup.setting.navOrder': 'menu',
	'replay.backup.setting.sounds': 'sounds',
	'replay.backup.setting.stoneSound': 'stone click sound',
	'replay.backup.setting.startSound': 'game start sound',
	'replay.backup.setting.messageSound': 'chat message sound',
	'replay.backup.setting.countdownSound': 'sound of the last seconds',
	'replay.backup.setting.gameWindows': 'game windows',
	'replay.backup.setting.katago': 'KataGo',
	'replay.backup.noData': 'no data',
	'replay.backup.unknownDate': 'an unknown date',
	'replay.backup.dateTime': '{date}, {time}',
	'replay.backup.noStorage': 'This browser does not store any data.',
	'replay.backup.saved': 'Backup saved: {summary}.',
	'replay.backup.unreadable': 'Could not read the file.',
	'replay.backup.restored': 'Backup restored. GoTV is reloading …',
	'replay.backup.nothingNew': 'Nothing to restore – this data is already here.',
	'replay.backup.title': 'My data',
	'replay.backup.hint':
		'Favourites, replayed games with bookmarks and variations, settings – only in this browser. With a backup file you can take them to another device.',
	'replay.backup.save': 'Save backup',
	'replay.backup.load': 'Restore backup …',
	'replay.backup.pending': 'Backup from {date}: {summary}.',
	'replay.backup.restoreHint':
		'Restoring only adds: what is already stored here stays; for the same game the newer state wins.',
	'replay.backup.restore': 'Restore',
	'replay.backup.fileName': 'gotv-backup-{date}.json',
	'replay.backup.errorNotJson': 'The file is not a GoTV backup (not JSON).',
	'replay.backup.errorFormat': 'The file is not a GoTV backup.',
	'replay.backup.errorVersion': 'The backup comes from a newer GoTV version. Please update GoTV.',
	'replay.backup.errorEmpty': 'The backup holds no data.',
	'replay.backup.errorTooBig': 'The backup is too big.',
	'replay.moments.title': 'Learning moment {number} of {count}',
	'replay.moments.start': 'Review – 3 learning moments:',
	'replay.moments.side.black': {
		one: 'Black ({count})',
		other: 'Black ({count})'
	},
	'replay.moments.side.white': {
		one: 'White ({count})',
		other: 'White ({count})'
	},
	'replay.moments.side.both': {
		one: 'Both ({count})',
		other: 'Both ({count})'
	},
	'replay.moments.startHint':
		'the costliest confirmed mistakes: play your own move first, then compare the game and KataGo, then keep it to repeat',
	'replay.moments.compare': 'Compare:',
	'replay.moments.showGame': 'Show the game',
	'replay.moments.showKataGo': 'Show KataGo',
	'replay.moments.gameLine': 'Game: {moves}',
	'replay.moments.kataGoLine': 'KataGo: {moves}',
	'replay.moments.keep': 'Keep to repeat',
	'replay.moments.kept': 'Kept ✓ – stop keeping',
	'replay.moments.done': {
		one: 'Review done: {count} learning moment, {kept} kept.',
		other: 'Review done: {count} learning moments, {kept} kept.'
	},
	'replay.moments.keptTitle': 'Kept to repeat:',
	'replay.moments.keptEntry': 'Move {move} · {color} · −{points}',
	'replay.moments.forget': 'Stop keeping move {move}',
	'replay.moments.listTitle': 'Kept to repeat',
	'replay.moments.noAddress':
		'This game has no address – it opens only when you load it yourself again; the position is then listed in its KataGo panel.',
	'replay.moments.next': 'Next learning moment',
	'replay.moments.end': 'End the review',
	'replay.guess.title': 'Guess the next move',
	'replay.guess.intro':
		'Play through the game and guess where the next move goes – at the end you see how often you played like the game (and like KataGo, when it is on).',
	'replay.guess.side': 'I guess:',
	'replay.guess.sides.black': 'Black',
	'replay.guess.sides.white': 'White',
	'replay.guess.sides.both': 'Both sides',
	'replay.guess.start': 'Guess from here',
	'replay.guess.fromStart': 'Guess from the start',
	'replay.guess.onlyGame': 'only on the game line, not in a variation',
	'replay.guess.ask': 'Move {move}: where does {color} play? Click the board.',
	'replay.guess.waiting': 'The other side plays …',
	'replay.guess.hit': 'Hit – {point}!',
	'replay.guess.miss': 'Missed – the game played {played}, you {guess}.',
	'replay.guess.kataGo': 'Your move is KataGo’s suggestion {rank}.',
	'replay.guess.score': '{hits} of {total} hit ({percent} %)',
	'replay.guess.scoreKataGo': '{count} among KataGo’s best {top}',
	'replay.guess.done': 'End of the game.',
	'replay.guess.again': 'Again from the start',
	'replay.guess.stop': 'Stop guessing',
	'replay.guess.concealed':
		'Hidden while guessing – KataGo keeps analysing in the background to compare your moves.',
	'replay.pro.title': 'Find the pro move',
	'replay.pro.intro':
		'KataGo looks for the positions in this game where the move played was the best and everything else clearly worse – then you find it yourself. Good also while the automatic opponent search waits.',
	'replay.pro.search': 'Find tasks',
	'replay.pro.searching': 'KataGo is looking for tasks … move {done} of {total}, {found} found',
	'replay.pro.none': 'No position with one clearly best move found yet.',
	'replay.pro.start': {
		one: 'Practise ({count} task)',
		other: 'Practise ({count} tasks)'
	},
	'replay.pro.taskTitle': 'Task {number} of {count}',
	'replay.pro.ask':
		'Move {move}: {color} has a move here that is clearly better than all others. Click the board.',
	'replay.pro.found': 'Found – {point} is the pro move!',
	'replay.pro.good': 'Also good: only {points} points behind the pro move {point}.',
	'replay.pro.worse': 'Not quite – {points} points worse than the pro move {point}.',
	'replay.pro.unlisted':
		'Not found – the pro played {point}, according to KataGo at least {gap} points better than any other move it checked.',
	'replay.pro.score': '{found} found, {good} also good, of {total}',
	'replay.pro.next': 'Next task',
	'replay.pro.waitMore': 'KataGo is still looking for more tasks …',
	'replay.pro.done': 'All tasks of this game solved.',
	'replay.pro.stop': 'Stop training',
	'replay.pro.paused': 'Your game has begun – the training has ended. Good luck!',
	'replay.pro.blocked': 'Not for a game still being played.',
	'replay.pro.phase.label': 'Train:',
	'replay.pro.phase.all': 'Whole game',
	'replay.pro.phase.opening': 'Opening',
	'replay.pro.phase.middle': 'Middle game',
	'replay.pro.phase.endgame': 'Endgame',
	'replay.drill.start': 'Practise the mistakes ({count})',
	'replay.drill.startHint':
		'GoTV shows the position before each mistake - you look for the better move.',
	'replay.drill.title': 'Exercise {number} of {count}',
	'replay.drill.task':
		'{color} to play (move {move}). The game lost {lost} points here - find a better move and place it on the board.',
	'replay.drill.back': 'Back to the exercise',
	'replay.drill.revealButton': 'Show the answer',
	'replay.drill.checking': 'KataGo is checking your move …',
	'replay.drill.verdict.best': "Strong - as good as KataGo's best move!",
	'replay.drill.verdict.good': "Good - only {points} points worse than KataGo's best move.",
	'replay.drill.verdict.better': 'Better than the game: {points} instead of {lost} points lost.',
	'replay.drill.verdict.notBetter':
		'Not better than the game: {points} points lost (game: {lost}).',
	'replay.drill.verdict.gameMove': 'That was the game move - {lost} points lost.',
	'replay.drill.reveal': 'The game played {played}, KataGo suggests {best}.',
	'replay.drill.revealPlayed': 'The game played {played}.',
	'replay.drill.again': 'Again',
	'replay.drill.next': 'Next exercise',
	'replay.drill.end': 'Stop practising'
};
