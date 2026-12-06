import type { app as de } from '../de/app.ts';
import type { Translation } from '../types.ts';

export const app: Translation<typeof de> = {
	// Navigation (routes/+layout.svelte)
	'app.nav.live': 'Live',
	'app.nav.calendar': 'Calendar',
	'app.nav.channels': 'Channels',
	'app.nav.replay': 'Replay',
	'app.nav.watch': 'Watch',
	'app.nav.play': 'Play',
	'app.nav.chat': 'Chat',
	'app.nav.search': 'Search',
	'app.nav.liveNow': 'a broadcast is on right now',
	'app.layout.home': 'GoTV, to Live',
	'app.layout.areas': 'Sections',
	'app.layout.login': 'Log in',
	'app.layout.settings': 'Settings',
	'app.layout.github': 'GoTV on GitHub',
	'app.layout.mainGone': 'The GoTV main window is closed – your game goes on here.',
	'app.layout.openMain': 'Open main window',
	'app.layout.openProject': 'An open project – bug reports and ideas are welcome there.',

	// HomeScreenHint (web version on iPad and iPhone)
	'app.homeHint.title': 'GoTV as an app',
	'app.homeHint.text':
		'Tap Share {icon}, then “Add to Home Screen”. GoTV then opens like an app, without the address bar.',
	'app.homeHint.close': 'Close hint',

	// Live (routes/+page.svelte)
	'app.live.pageTitle': 'Live – GoTV',
	'app.live.streamFromChat': 'Stream from the chat',
	'app.live.closeStream': 'Close stream',
	'app.live.noKgsBoard': 'No KGS board is linked to this stream.',
	'app.live.loading': 'Loading broadcasts …',
	'app.live.runningNow': 'On now',
	'app.live.noBroadcast': 'No broadcast right now.',
	'app.live.calendarError': 'The calendar could not be loaded (events.json unreachable).',
	'app.live.nextEvent': 'Next event:',
	'app.live.toCalendar': 'Go to calendar',
	'app.live.onAirNow': 'On the channels now (scheduled):',
	'app.live.toChannels': 'Go to channels',

	// Kanäle, Nachspielen, Beobachten (pages)
	'app.channels.pageTitle': 'Channels – GoTV',
	'app.channels.title': 'Channels',
	'app.replay.pageTitle': 'Replay – GoTV',
	'app.replay.title': 'Replay',
	'app.replay.back': 'Back',
	'app.watch.pageTitle': 'Watch – GoTV',
	'app.watch.title': 'Watch games',
	'app.myTeam.title': 'My team',
	'app.myTeam.howTo': 'How it works',
	'app.myTeam.howTo1': 'Tick “Turn on the team function”.',
	'app.myTeam.howTo2':
		'Take players in: under Play click a challenge → “Add NAME to my team”, or click a name (profile) → “Add to my team”. Mates who are not online go in by hand below.',
	'app.myTeam.howTo3':
		'Your own name belongs to it – the KGS account you play for the team with. Four names in all, in any order.',
	'app.myTeam.howTo4':
		'On match day turn on “Match day” below: GoTV then brings your mates’ games into the board overview as they begin – only while you are logged in with one of the four names.',
	'app.myTeam.enable': 'Turn on the team function',
	'app.myTeam.enableHint':
		'Shows “Add to my team” in challenges and player profiles and the “Match day” switch here. Turned off, the names stay saved.',
	'app.myTeam.add': 'Add to my team',
	'app.myTeam.remove': 'Remove from my team',
	'app.myTeam.addName': 'Add {name} to my team',
	'app.myTeam.removeName': 'Remove {name} from my team',
	'app.myTeam.notMine':
		'You are not logged in with a name of your team – GoTV brings no games then.',
	'app.myTeam.player': 'Player {number}',
	'app.myTeam.invalid': 'Not a valid KGS name (letters and digits, at most 10): {names}',
	'app.myTeam.matchDay': 'Match day – bring games into the board overview automatically',
	'app.myTeam.matchDayHint':
		'For today only. If the board overview is closed, one click on the notice at the top does it.',
	'app.myTeam.needsWindows': 'Needs “Open games in their own window” (settings, further down).',
	'app.myTeam.matchDayOn': 'Match day',
	'app.myTeam.waiting': {
		one: 'Your team is playing: 1 new board',
		other: 'Your team is playing: {count} new boards'
	},
	'app.myTeam.open': 'To the board overview',
	'app.myTeam.dismiss': 'Do not bring',
	'app.myTeam.full': {
		one: 'The board overview is full – 1 board is missing.',
		other: 'The board overview is full – {count} boards are missing.'
	},
	'app.myTeam.notifyTitle': '{name} is playing on KGS now',
	'app.myTeam.notifyBody': 'Your team – click “To the board overview” in GoTV',

	// Spielen (routes/spielen)
	'app.play.pageTitle': 'Play – GoTV',
	'app.play.title': 'Play',
	'app.play.createChallenge': 'Create challenge',
	'app.play.challenge': 'Challenge',
	'app.play.loadingChallenge': 'Loading challenge …',
	'app.play.unfinished': 'Unfinished games',
	'app.play.resumeTitle': 'Unfinished game',
	'app.play.openChallenges': 'Open challenges',

	// Konto (routes/konto)
	'app.account.pageTitle': 'Account – GoTV',
	'app.account.title': 'Account',
	'app.account.loggedIn': 'Logged in to KGS',
	'app.account.viewProfile': 'View profile',
	'app.account.logout': 'Log out',
	'app.account.about': 'About GoTV',
	'app.account.version': 'Version {version}',
	'app.account.sendFeedback': 'Send feedback',
	'app.account.kgsWebsite': 'Official KGS website',
	'app.account.origin':
		'GoTV grew out of Shin KGS by Justin Kramer (MIT licence). It is not an official KGS client and is not part of the KGS Go Server.',

	// Suche (routes/suche)
	'app.search.pageTitle': 'Search – GoTV',
	'app.search.title': 'Search',
	'app.search.userName': 'User name',
	'app.search.found': 'Players found',

	// KGS login (LoginForm, KgsGate, OfflineAlert, kgsText.ts)
	'app.login.title': 'Log in to KGS',
	'app.login.unreachable': 'KGS cannot be reached. Try again or check your internet connection.',
	'app.login.password': 'Password',
	'app.login.savePassword': 'Remember password in this browser',
	'app.login.loggingIn': 'Logging in …',
	'app.login.register': 'Register at KGS',
	'app.login.forgotPassword': 'Forgot password',
	'app.gameWindow.title': 'Game',
	'app.boards.title': 'Board overview',
	'app.boards.open': 'Board overview',
	'app.boards.openHint':
		'Several games in a window of their own – for a team match or games you want to follow',
	'app.boards.add': 'To the board overview',
	'app.boards.added':
		'The game is in the board overview now. Its window is open already – "Board overview" brings it to the front.',
	'app.boards.own': 'Your game',
	'app.boards.ownHint': 'Click: back to your game window',
	'app.boards.showOwn': 'Show own game',
	'app.boards.mode': 'Bring games to the board overview',
	'app.boards.modeHint':
		'While this is ticked, every game you click here goes to the board overview – one window with up to six boards, e.g. for a team match.',
	'app.boards.playingNow': 'Playing now: {white} – {black} · move {move}',
	'app.boards.watch': 'Watch',
	'app.boards.full': 'All six boards are taken – remove one in the board overview first.',
	'app.boards.fullOpened':
		'The board overview is full (6 boards), so the game opened in a window of its own. Take a board off with × in the board overview or untick the box above.',
	'app.boards.board': 'Board {board}',
	'app.boards.move': 'Move {move}',
	'app.boards.loading': 'Board loading …',
	'app.boards.gone': 'This game is gone (an earlier KGS session). Take the board off with ×.',
	'app.boards.all': 'All boards',
	'app.boards.remove': 'Take off the board',
	'app.boards.teamScore': 'Team {wins} : {losses}',
	'app.boards.teamRunning': { one: '1 game running', other: '{count} games running' },
	'app.boards.saveFinished': {
		one: 'Save finished game (ZIP)',
		other: 'Save {count} finished games (ZIP)'
	},
	'app.boards.archiveFolder': 'Match day {date}',
	'app.boards.archiveList': 'Results',
	'app.boards.ownGame': 'Own game',
	'app.boards.clear': 'Remove all',
	'app.boards.askClose':
		'No boards left – only your own game. Close the board overview? Your game goes on in its own window.',
	'app.boards.close': 'Close',
	'app.boards.keepOpen': 'Keep open',
	'app.boards.empty':
		'No boards yet. Bring games here from Watch or a player’s profile with "To the board overview" – for example your team’s games.',
	'app.gameWindow.missing': 'This game does not exist (any more).',
	'app.gate.otherWindowTitle': 'KGS is running in another GoTV window',
	'app.gate.otherWindowText':
		'GoTV is already open in another window or tab, and only one of them can be connected to KGS – otherwise moves and messages end up in the wrong window. Carry on there or close it: this window then takes over by itself. Live, calendar, channels and replay work here as usual.',
	'app.gate.title': 'KGS only in the desktop app',
	'app.gate.text':
		'KGS only answers requests from its own website, so watching, playing and chatting on KGS is available in the GoTV desktop app. Broadcasts, calendar, channels and replay work here without logging in.',
	'app.downloads.title': 'Download the GoTV desktop app',
	'app.downloads.intro':
		'The desktop app adds KGS: watch, play, chat, automatic opponent selection. Free, no account with us.',
	'app.downloads.mobile':
		'There is no desktop app for iPad and iPhone - use this web version (Share → "Add to Home Screen").',
	'app.downloads.os.windows': 'Windows',
	'app.downloads.os.macos': 'macOS',
	'app.downloads.os.linux': 'Linux',
	'app.downloads.kind.exe': 'Installer (.exe)',
	'app.downloads.kind.msi': '.msi',
	'app.downloads.kind.dmg': 'Apple Silicon and Intel (.dmg)',
	'app.downloads.kind.appimage': 'AppImage',
	'app.downloads.kind.deb': '.deb (Debian, Ubuntu)',
	'app.downloads.unsigned': 'The apps are not signed: Windows and macOS warn on first start.',
	'app.downloads.help': 'How to open them',
	'app.downloads.allVersions': 'All versions',
	'app.offline.disconnected': 'Disconnected from KGS',
	'app.offline.retrying': 'Reconnecting …',
	'app.offline.loginAgain': 'Please log in again.',
	'app.offline.autoRelogin':
		'KGS ended the session with an internal error. GoTV is logging you in again and reopening your running game …',
	// The original texts of the session logic (src/lib/model/session.ts).
	'app.kgs.enterLogin': 'Enter username and password',
	'app.kgs.noSuchUser': 'Login failed - no such user',
	'app.kgs.banned': 'Login failed - you are temporarily banned',
	'app.kgs.badPassword': 'Login failed - bad password',
	'app.kgs.userExists': 'Login failed - user already exists',
	'app.kgs.loggedInElsewhere':
		'Automatically logged out because your account has been logged into another system',
	'app.kgs.sessionExpired': 'Previous session expired or became invalid',

	// Dialogs (Modal, FeedbackModal, UnderConstructionModal)
	'app.modal.close': 'Close',
	'app.feedback.title': 'Feedback',
	'app.feedback.text':
		'Found a bug or have a wish for GoTV? GoTV is developed on GitHub. There you will find the project and how to get in touch.',
	'app.feedback.kgsName': 'Feel free to mention your KGS name ({name}) if it is about KGS.',
	'app.feedback.openGithub': 'Open GoTV on GitHub',
	'app.underConstruction.title': 'Not available yet',
	'app.underConstruction.text': 'GoTV does not have this feature yet.',
	'app.underConstruction.helpBefore': 'Want to help? GoTV is developed on',
	'app.underConstruction.helpAfter': 'as an open project.',

	// Small parts (Spinner, UnseenBadge, UserName, Board, BoardNav)
	'app.spinner.loading': 'Loading …',
	'app.badge.unseen': '{count} new',
	'app.user.bot': 'Bot',
	'app.user.selfish': 'does not play games against strangers',
	'app.user.guest': 'Guest',
	'app.user.unknown': 'unknown',
	'app.board.label': 'Go board',
	'app.boardNav.moves': 'Moves',
	'app.boardNav.first': 'To the start',
	'app.boardNav.back': 'One move back',
	'app.boardNav.choose': 'Choose move',
	'app.boardNav.valuetext': 'Move {move} of {last}',
	'app.boardNav.forward': 'One move forward',
	'app.boardNav.current': 'To the current move',
	'app.boardNav.last': 'To the last move',

	// Kalender (routes/kalender, CalendarView, CalendarMonth)
	'app.calendar.pageTitle': 'Calendar – GoTV',
	'app.calendar.title': 'Calendar',
	'app.calendar.view': 'View',
	'app.calendar.month': 'Month',
	'app.calendar.list': 'List',
	'app.calendar.regionDe': 'Germany',
	'app.calendar.regionIntl': 'International',
	'app.calendar.archive': 'Archive · {region}',
	'app.calendar.loading': 'Loading calendar …',
	'app.calendar.error': 'The calendar could not be loaded (events.json unreachable).',
	'app.calendar.retry': 'Try again',
	'app.calendar.empty': 'No events in the calendar.',
	'app.calendar.prevMonth': 'Previous month',
	'app.calendar.today': 'Today',
	'app.calendar.nextMonth': 'Next month',
	'app.calendar.legend': 'Legend',
	'app.calendar.withStream': 'with stream',
	'app.calendar.withoutStream': 'without stream',
	'app.calendar.gamesToReplay': 'games to replay',
	'app.calendar.weekday.mon': 'Mon',
	'app.calendar.weekday.tue': 'Tue',
	'app.calendar.weekday.wed': 'Wed',
	'app.calendar.weekday.thu': 'Thu',
	'app.calendar.weekday.fri': 'Fri',
	'app.calendar.weekday.sat': 'Sat',
	'app.calendar.weekday.sun': 'Sun',
	'app.calendar.more': '+{count} more',
	'app.calendar.noTournaments': 'No tournaments on this day.',

	// Calendar card (CalendarEventCard)
	'app.calendarCard.boardsKgs': { one: '{count} KGS board', other: '{count} KGS boards' },
	'app.calendarCard.boardsOgs': { one: '{count} OGS board', other: '{count} OGS boards' },
	'app.calendarCard.boardsMixed': {
		one: '{count} board (KGS + OGS)',
		other: '{count} boards (KGS + OGS)'
	},
	'app.calendarCard.liveBoards': '{boards} · live moves and game chat',
	'app.calendarCard.liveStreamBoards': 'Stream + {boards} · live moves and game chat',
	'app.calendarCard.sgfAvailable': 'SGF board available to replay',
	'app.calendarCard.overReplay': 'Event over · games to replay',
	'app.calendarCard.overNoBoard': 'Event over · no live board available',
	'app.calendarCard.bothLinked': 'KGS/OGS boards linked · no board loaded right now',
	'app.calendarCard.ogsLinked': 'OGS board linked',
	'app.calendarCard.ogsLinkedWithStream': 'OGS board linked · loads when you open the stream',
	'app.calendarCard.ogsLinkedOnOpen': 'OGS board linked · loads when you open it',
	'app.calendarCard.kgsLinked': 'KGS board linked',
	'app.calendarCard.kgsLinkedNone': 'KGS board linked · no matching board online right now',
	'app.calendarCard.streamOnly': 'Stream only · no board linked',
	'app.calendarCard.showWinner': 'Show result',
	'app.calendarCard.winner': 'Winner: {winner}',
	'app.calendarCard.results': 'Results',
	'app.calendarCard.replaySgf': 'Replay SGF',
	'app.update.about': 'About GoTV',
	'app.update.version': 'GoTV Desktop, version {version}',
	'app.update.check': 'Check for updates',
	'app.update.checking': 'Checking …',
	'app.update.upToDate': 'You have the newest version.',
	'app.update.error': 'GitHub cannot be reached right now. Try again later.',
	'app.update.available': 'New version {version} is available',
	'app.update.current': 'You have version {version}.',
	'app.update.howTo': 'The download opens in your browser – then close GoTV and run the installer.',
	'app.update.download': 'Download: {kind}',
	'app.update.opened': 'The download was opened in your browser.',
	'app.update.failed': 'The browser could not be opened. The files are here:',
	'app.update.later': 'Later',
	'app.update.script': 'GoTV Desktop for Linux (script installation from the GoTV folder).',
	'app.update.scriptAvailable': 'New changes on GitHub: {count}.',
	'app.update.scriptRun': 'Update now',
	'app.update.scriptRunning':
		'Updating GoTV (fetch, build, install) – this takes 1 to 3 minutes. You can keep playing meanwhile.',
	'app.update.scriptDone': 'Updated.',
	'app.update.scriptReload': 'Reload',
	'app.update.scriptRestarting':
		'Updated – the GoTV service restarts, the page reloads in a moment …',
	'app.update.scriptDirty':
		'The GoTV folder has changes of your own – please update by hand: “git pull” and “sh desktop/install.sh”.',
	'app.update.scriptNoGit':
		'The GoTV folder is no git clone or follows no branch on GitHub – please update by hand.',
	'app.update.scriptPullFailed': 'Fetching from GitHub (“git pull”) failed.',
	'app.update.scriptInstallFailed': 'Building or installing failed.',
	'app.update.scriptTimeout': 'The update took too long and was stopped.',
	'app.update.scriptServer':
		'This GoTV service cannot update itself yet. Once by hand in the GoTV folder: “git pull” and “sh desktop/install.sh”, then restart GoTV – from then on the button does it.',
	'app.update.yourVersion': 'Your version: {version}',
	'app.update.versionLine': '{name} · as of {date} ({commit})',
	'app.update.versionHint': '"+{count}" means: {count} changes after the released version {base}.',
	'app.update.newVersion': 'New version: {version}',
	'app.update.installing': 'Installing: {version}',
	'app.update.step': 'Step {n} of 3: {name}',
	'app.update.stepPull': 'Downloading from GitHub',
	'app.update.stepBuild': 'Building (takes longest, 1 to 2 minutes)',
	'app.update.stepInstall': 'Installing',
	'app.update.scriptPlaying':
		'You are playing a game – update afterwards, so the connection to KGS does not break.',
	'app.update.scriptWaitGame':
		'Updated. GoTV restarts its service and reloads the page as soon as your game is over – before that the connection to KGS would break.',
	'app.update.scriptReloadLater': 'Reloading works after your game.',
	'app.update.scriptBanner': 'Update available: GoTV {version}',
	'app.update.scriptBannerGo': 'To "About GoTV"',
	'app.update.scriptBannerAfterGame':
		'You are playing – update after your game under Settings → "About GoTV".',
	'app.update.whatsNew': "What's new",
	'app.update.kindFeat': 'New:',
	'app.update.kindFix': 'Fixed:',
	'app.update.countFeat': { one: '1 new feature', other: '{count} new features' },
	'app.update.countFix': { one: '1 fix', other: '{count} fixes' },
	'app.update.scriptDetails': 'Details',
	'app.update.sources': 'Data and sources',
	'app.update.sourcesText':
		'Dates, games and videos in GoTV come from their organisers and platforms: KGS, OGS (online-go.com), the European Go Federation, the German Go Association, the Speed Go Championship, YouTube and Twitch. GoTV shows them and links to the sources; the rights stay with them.',
	'app.update.noAiTraining':
		'Automated reading of GoTV and its calendar file for training AI models (text and data mining) is not permitted – reservation of rights under Art. 4 of EU Directive 2019/790 (§ 44b UrhG).',
	'app.update.android':
		'GoTV for Android {version} – test version. Install a new version by hand (new APK).',
	'app.update.web': 'Web version – always up to date.'
};
