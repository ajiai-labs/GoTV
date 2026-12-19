import type { app as de } from '../de/app.ts';
import type { PartialTranslation } from '../types.ts';

// Japanese, machine-translated from en/app.ts (not proofread).
export const app: PartialTranslation<typeof de> = {
	// Navigation (routes/+layout.svelte)
	'app.nav.live': 'ライブ',
	'app.nav.calendar': 'カレンダー',
	'app.nav.channels': 'チャンネル',
	'app.nav.replay': '棋譜再生',
	'app.nav.training': 'KataGo トレーニング',
	'app.nav.learn': '囲碁を学ぶ',
	'app.nav.watch': '観戦',
	'app.nav.play': '対局',
	'app.nav.chat': 'チャット',
	'app.nav.search': '検索',
	'app.nav.liveNow': '現在中継中です',
	'app.layout.home': 'GoTV、ライブへ',
	'app.layout.areas': 'セクション',
	'app.layout.login': 'ログイン',
	'app.layout.settings': '設定',
	'app.layout.github': 'GitHub の GoTV',
	'app.layout.mainGone': 'GoTV のメインウィンドウが閉じられました – 対局はここで続きます。',
	'app.layout.openMain': 'メインウィンドウを開く',
	'app.layout.openProject': 'オープンなプロジェクトです – バグ報告やアイデアを歓迎します。',

	// HomeScreenHint (web version on iPad and iPhone)
	'app.homeHint.title': 'アプリとしての GoTV',
	'app.homeHint.text':
		'共有 {icon} をタップし、「ホーム画面に追加」を選んでください。GoTV がアドレスバーなしのアプリのように開きます。',
	'app.homeHint.close': 'ヒントを閉じる',

	// Live (routes/+page.svelte)
	'app.live.pageTitle': 'ライブ – GoTV',
	'app.live.streamFromChat': 'チャットからの配信',
	'app.live.closeStream': '配信を閉じる',
	'app.live.noKgsBoard': 'この配信には KGS の碁盤が関連付けられていません。',
	'app.live.loading': '中継を読み込み中 …',
	'app.live.runningNow': '放送中',
	'app.live.countdown': 'あと {clock}',
	'app.live.beginsAt': '{time} 開始',
	'app.refresh.button': '更新',
	'app.refresh.hint': '予定を読み込み直し、配信スケジュールを Twitch に直接問い合わせます',
	'app.refresh.daily': '毎日の自動収集による予定',
	'app.refresh.busy': '予定を取得中 …',
	'app.refresh.state': '{day} {time} 時点',
	'app.refresh.today': '今日',
	'app.refresh.nothingNew': '新しい予定なし',
	'app.refresh.someTwitch': '一部の Twitch チャンネルから応答がありませんでした',
	'app.refresh.noTwitch': 'Twitch が応答しません – 毎日の自動収集による予定です',
	'app.refresh.failed': 'うまくいきませんでした。オンラインですか？',
	'app.refresh.added': { one: '新しい予定 {count} 件', other: '新しい予定 {count} 件' },
	'app.live.noBroadcast': '現在、中継はありません。',
	'app.live.calendarError': 'カレンダーを読み込めませんでした（events.json に接続できません）。',
	'app.live.nextEvent': '次のイベント:',
	'app.live.toCalendar': 'カレンダーへ',
	'app.live.onAirNow': '現在チャンネルで放送中（予定）:',
	'app.live.toChannels': 'チャンネルへ',

	// Kanäle, Nachspielen, Beobachten (pages)
	'app.channels.pageTitle': 'チャンネル – GoTV',
	'app.channels.title': 'チャンネル',
	'app.replay.pageTitle': '棋譜再生 – GoTV',
	'app.replay.title': '棋譜再生',
	'app.replay.back': '戻る',
	'app.watch.pageTitle': '観戦 – GoTV',
	'app.watch.title': '対局を観戦',
	'app.myTeam.title': 'マイチーム',
	'app.myTeam.howTo': '使い方',
	'app.myTeam.howTo1': '「チーム機能をオンにする」にチェックを入れます。',
	'app.myTeam.howTo2':
		'選手を追加します: 「対局」で挑戦をクリック →「NAME をマイチームに追加」、または名前をクリック（プロフィール）→「マイチームに追加」。オンラインでないメンバーは下に手動で入力します。',
	'app.myTeam.howTo3':
		'自分の名前も含めます – チーム戦で使う KGS アカウントです。合計4名、順番は自由です。',
	'app.myTeam.howTo4':
		'試合当日は下の「試合日」をオンにします: GoTV はメンバーの対局が始まると碁盤一覧に取り込みます – 4つの名前のいずれかでログインしている間だけです。',
	'app.myTeam.enable': 'チーム機能をオンにする',
	'app.myTeam.enableHint':
		'挑戦とプレイヤープロフィールに「マイチームに追加」を、ここに「試合日」スイッチを表示します。オフにしても名前は保存されたままです。',
	'app.myTeam.add': 'マイチームに追加',
	'app.myTeam.remove': 'マイチームから外す',
	'app.myTeam.addName': '{name} をマイチームに追加',
	'app.myTeam.removeName': '{name} をマイチームから外す',
	'app.myTeam.notMine':
		'チームの名前でログインしていません – その場合 GoTV は対局を取り込みません。',
	'app.myTeam.player': '選手 {number}',
	'app.myTeam.invalid': '有効な KGS 名ではありません（英数字、10文字まで）: {names}',
	'app.myTeam.matchDay': '試合日 – 対局を自動で碁盤一覧に取り込む',
	'app.myTeam.matchDayHint':
		'今日のみ有効です。碁盤一覧が閉じている場合は、上部の通知を1回クリックすれば取り込まれます。',
	'app.myTeam.needsWindows': '「対局を別ウィンドウで開く」が必要です（設定、下の方）。',
	'app.myTeam.matchDayOn': '試合日',
	'app.myTeam.waiting': {
		one: 'チームが対局中: 新しい碁盤 {count} 面',
		other: 'チームが対局中: 新しい碁盤 {count} 面'
	},
	'app.myTeam.open': '碁盤一覧へ',
	'app.myTeam.dismiss': '取り込まない',
	'app.myTeam.full': {
		one: '碁盤一覧がいっぱいです – {count} 面が入りません。',
		other: '碁盤一覧がいっぱいです – {count} 面が入りません。'
	},
	'app.myTeam.notifyTitle': '{name} が KGS で対局中です',
	'app.myTeam.notifyBody': 'マイチーム – GoTV で「碁盤一覧へ」をクリック',

	// Spielen (routes/spielen)
	'app.play.pageTitle': '対局 – GoTV',
	'app.play.title': '対局',
	'app.play.createChallenge': '挑戦を作成',
	'app.play.challenge': '挑戦',
	'app.play.loadingChallenge': '挑戦を読み込み中 …',
	'app.play.unfinished': '未完了の対局',
	'app.play.resumeTitle': '未完了の対局',
	'app.play.openChallenges': '募集中の挑戦',

	// Konto (routes/konto)
	'app.account.pageTitle': 'アカウント – GoTV',
	'app.account.title': 'アカウント',
	'app.account.loggedIn': 'KGS にログイン中',
	'app.account.viewProfile': 'プロフィールを表示',
	'app.account.logout': 'ログアウト',
	'app.account.about': 'GoTV について',
	'app.account.version': 'バージョン {version}',
	'app.account.sendFeedback': 'フィードバックを送る',
	'app.account.kgsWebsite': 'KGS 公式サイト',
	'app.account.origin':
		'GoTV は Justin Kramer による Shin KGS（MIT ライセンス）から生まれました。公式の KGS クライアントではなく、KGS Go Server の一部でもありません。',

	// Suche (routes/suche)
	'app.search.pageTitle': '検索 – GoTV',
	'app.search.title': '検索',
	'app.search.userName': 'ユーザー名',
	'app.search.found': '見つかったプレイヤー',

	// KGS login (LoginForm, KgsGate, OfflineAlert, kgsText.ts)
	'app.login.title': 'KGS にログイン',
	'app.login.unreachable':
		'KGS に接続できません。もう一度試すか、インターネット接続を確認してください。',
	'app.login.password': 'パスワード',
	'app.login.savePassword': 'このブラウザにパスワードを保存する',
	'app.login.loggingIn': 'ログイン中 …',
	'app.login.register': 'KGS に登録',
	'app.login.forgotPassword': 'パスワードを忘れた',
	'app.gameWindow.title': '対局',
	'app.boards.title': '碁盤一覧',
	'app.boards.open': '碁盤一覧',
	'app.boards.openHint': '複数の対局を専用ウィンドウで – チーム戦や追いかけたい対局に',
	'app.boards.add': '碁盤一覧へ',
	'app.boards.added':
		'対局を碁盤一覧に追加しました。ウィンドウはすでに開いています –「碁盤一覧」で前面に表示します。',
	'app.boards.own': 'あなたの対局',
	'app.boards.ownHint': 'クリック: 自分の対局ウィンドウに戻る',
	'app.boards.showOwn': '自分の対局を表示',
	'app.boards.mode': '対局を碁盤一覧に取り込む',
	'app.boards.modeHint':
		'チェックが入っている間、ここでクリックした対局はすべて碁盤一覧に入ります – 最大6面の碁盤を1つのウィンドウで、例えばチーム戦に。',
	'app.boards.playingNow': '対局中: {white} – {black} · {move}手目',
	'app.boards.watch': '観戦',
	'app.boards.full': '6面すべて使用中です – まず碁盤一覧で1面を外してください。',
	'app.boards.fullOpened':
		'碁盤一覧がいっぱい（6面）なので、対局を別ウィンドウで開きました。碁盤一覧で × を押して碁盤を外すか、上のチェックを外してください。',
	'app.boards.board': '第{board}盤',
	'app.boards.move': '{move}手目',
	'app.boards.loading': '碁盤を読み込み中 …',
	'app.boards.gone':
		'この対局はもうありません（以前の KGS セッション）。× で碁盤を外してください。',
	'app.boards.all': 'すべての碁盤',
	'app.boards.remove': '碁盤を外す',
	'app.boards.clear': 'すべて外す',
	'app.boards.askClose':
		'碁盤が残っていません – 自分の対局だけです。碁盤一覧を閉じますか？ 対局は別ウィンドウで続きます。',
	'app.boards.close': '閉じる',
	'app.boards.keepOpen': '開いたままにする',
	'app.boards.empty':
		'まだ碁盤がありません。「観戦」やプレイヤーのプロフィールから「碁盤一覧へ」で対局を取り込んでください – 例えばチームの対局を。',
	'app.gameWindow.missing': 'この対局は存在しません（もうありません）。',
	'app.gate.otherWindowTitle': 'KGS は別の GoTV ウィンドウで実行中です',
	'app.gate.otherWindowText':
		'GoTV はすでに別のウィンドウまたはタブで開いており、KGS に接続できるのはそのうち1つだけです – そうしないと着手やメッセージが別のウィンドウに届いてしまいます。そちらで続けるか、そちらを閉じてください: このウィンドウが自動的に引き継ぎます。ライブ、カレンダー、チャンネル、棋譜再生はここでも通常どおり使えます。',
	'app.gate.title': 'KGS はデスクトップアプリのみ',
	'app.gate.text':
		'KGS は自身のウェブサイトからのリクエストにしか応答しないため、KGS での観戦・対局・チャットは GoTV デスクトップアプリで利用できます。中継、カレンダー、チャンネル、棋譜再生はここでログインなしで使えます。',
	'app.downloads.title': 'GoTV デスクトップアプリをダウンロード',
	'app.downloads.intro':
		'デスクトップアプリでは KGS が加わります: 観戦、対局、チャット、自動対戦相手選択。無料で、私たちのアカウントは不要です。',
	'app.downloads.mobile':
		'iPad と iPhone 用のデスクトップアプリはありません - このウェブ版をお使いください（共有 →「ホーム画面に追加」）。',
	'app.downloads.os.windows': 'Windows',
	'app.downloads.os.macos': 'macOS',
	'app.downloads.os.linux': 'Linux',
	'app.downloads.kind.exe': 'インストーラー (.exe)',
	'app.downloads.kind.msi': '.msi',
	'app.downloads.kind.dmg': 'Apple Silicon と Intel (.dmg)',
	'app.downloads.kind.appimage': 'AppImage',
	'app.downloads.kind.deb': '.deb (Debian, Ubuntu)',
	'app.downloads.unsigned':
		'アプリは署名されていません: Windows と macOS は初回起動時に警告を出します。',
	'app.downloads.help': '開き方',
	'app.downloads.allVersions': 'すべてのバージョン',
	'app.offline.disconnected': 'KGS から切断されました',
	'app.offline.retrying': '再接続中 …',
	'app.offline.loginAgain': 'もう一度ログインしてください。',
	'app.offline.autoRelogin':
		'KGS が内部エラーでセッションを終了しました。GoTV が再ログインし、進行中の対局を再び開いています …',
	// The original texts of the session logic (src/lib/model/session.ts).
	'app.kgs.enterLogin': 'ユーザー名とパスワードを入力してください',
	'app.kgs.noSuchUser': 'ログイン失敗 - そのユーザーは存在しません',
	'app.kgs.banned': 'ログイン失敗 - 一時的に利用停止されています',
	'app.kgs.badPassword': 'ログイン失敗 - パスワードが違います',
	'app.kgs.userExists': 'ログイン失敗 - ユーザーはすでに存在します',
	'app.kgs.loggedInElsewhere':
		'アカウントが別のシステムでログインされたため、自動的にログアウトしました',
	'app.kgs.sessionExpired': '前回のセッションは期限切れか無効になりました',

	// Dialogs (Modal, FeedbackModal, UnderConstructionModal)
	'app.modal.close': '閉じる',
	'app.modal.fullOn': '全画面',
	'app.modal.fullOff': '全画面を終了',
	'app.feedback.title': 'フィードバック',
	'app.feedback.text':
		'GoTV のバグを見つけた、または要望がありますか？ GoTV は GitHub で開発されています。そこでプロジェクトと連絡方法が見つかります。',
	'app.feedback.kgsName': 'KGS に関することなら、KGS 名（{name}）もお書きください。',
	'app.feedback.openGithub': 'GitHub で GoTV を開く',
	'app.underConstruction.title': 'まだ利用できません',
	'app.underConstruction.text': 'GoTV にはまだこの機能がありません。',
	'app.underConstruction.helpBefore': '手伝ってみませんか？ GoTV は',
	'app.underConstruction.helpAfter': 'でオープンなプロジェクトとして開発されています。',

	// Small parts (Spinner, UnseenBadge, UserName, Board, BoardNav)
	'app.spinner.loading': '読み込み中 …',
	'app.badge.unseen': '新着 {count}',
	'app.user.bot': 'ボット',
	'app.user.selfish': '知らない相手とは対局しません',
	'app.user.guest': 'ゲスト',
	'app.user.unknown': '不明',
	'app.board.label': '碁盤',
	'app.board.zoomReset': '盤全体を表示',
	'app.board.tapAgain': '同じ点をもう一度タップすると石を置きます。',
	'app.boardNav.moves': '手',
	'app.boardNav.first': '最初へ',
	'app.boardNav.back': '1手戻る',
	'app.boardNav.choose': '手を選ぶ',
	'app.boardNav.valuetext': '{move}手目 / {last}手',
	'app.boardNav.forward': '1手進む',
	'app.boardNav.current': '現在の手へ',
	'app.boardNav.last': '最終手へ',

	// Kalender (routes/kalender, CalendarView, CalendarMonth)
	'app.calendar.pageTitle': 'カレンダー – GoTV',
	'app.calendar.title': 'カレンダー',
	'app.calendar.view': '表示',
	'app.calendar.month': '月',
	'app.calendar.list': 'リスト',
	'app.calendar.regionDe': 'ドイツ',
	'app.calendar.regionIntl': '国際',
	'app.calendar.archive': 'アーカイブ · {region}',
	'app.calendar.loading': 'カレンダーを読み込み中 …',
	'app.calendar.error': 'カレンダーを読み込めませんでした（events.json に接続できません）。',
	'app.calendar.retry': '再試行',
	'app.calendar.empty': 'カレンダーにイベントはありません。',
	'app.calendar.countries.label': '国: {countries}',
	'app.calendar.countries.all': 'すべて',
	'app.calendar.countries.reset': 'すべての国',
	'app.calendar.countries.hint':
		'自分の国を選ぶと、その国の大会が表示されます（近くで開かれる対面の大会も含みます）。オンライン大会と中継はいつでも表示されます。',
	'app.calendar.subscribe.all': 'すべての大会',
	'app.calendar.subscribe.online': 'オンライン大会と中継',
	'app.calendar.subscribe.choose': '上で国を選ぶと、その国専用の購読がここに表示されます。',
	'app.calendar.subscribe.title': 'すべての大会をあなたのカレンダーに',
	'app.calendar.subscribe.text':
		'一度購読するだけで、新しい大会や変更された大会が自動的に表示され、GoTV を閉じていてもカレンダーアプリが知らせてくれます。Google は購読をおよそ 12〜24 時間ごとに更新します。',
	'app.calendar.subscribe.google': 'Google カレンダーで購読',
	'app.calendar.subscribe.app': 'カレンダーアプリで開く',
	'app.calendar.subscribe.byHand':
		'Google カレンダーで手動で追加する場合:「他のカレンダー」→「URL で追加」を選び、アドレスを貼り付けます。',
	'app.calendar.subscribe.copy': 'アドレスをコピー',
	'app.calendar.subscribe.copied': 'コピーしました',
	'app.calendar.prevMonth': '前の月',
	'app.calendar.today': '今日',
	'app.calendar.nextMonth': '次の月',
	'app.calendar.legend': '凡例',
	'app.calendar.withStream': '配信あり',
	'app.calendar.withoutStream': '配信なし',
	'app.calendar.gamesToReplay': '再生できる対局',
	'app.calendar.weekday.mon': '月',
	'app.calendar.weekday.tue': '火',
	'app.calendar.weekday.wed': '水',
	'app.calendar.weekday.thu': '木',
	'app.calendar.weekday.fri': '金',
	'app.calendar.weekday.sat': '土',
	'app.calendar.weekday.sun': '日',
	'app.calendar.more': 'ほか {count} 件',
	'app.calendar.noTournaments': 'この日の大会はありません。',

	// Calendar card (CalendarEventCard)
	'app.calendarCard.boardsKgs': { one: 'KGS の碁盤 {count} 面', other: 'KGS の碁盤 {count} 面' },
	'app.calendarCard.boardsOgs': { one: 'OGS の碁盤 {count} 面', other: 'OGS の碁盤 {count} 面' },
	'app.calendarCard.boardsMixed': {
		one: '碁盤 {count} 面（KGS + OGS）',
		other: '碁盤 {count} 面（KGS + OGS）'
	},
	'app.calendarCard.liveBoards': '{boards} · ライブの着手と対局チャット',
	'app.calendarCard.liveStreamBoards': '配信 + {boards} · ライブの着手と対局チャット',
	'app.calendarCard.sgfAvailable': '再生できる SGF 碁盤あり',
	'app.calendarCard.overReplay': 'イベント終了 · 再生できる対局あり',
	'app.calendarCard.overNoBoard': 'イベント終了 · ライブ碁盤なし',
	'app.calendarCard.bothLinked': 'KGS/OGS の碁盤が関連付け済み · 現在読み込まれた碁盤なし',
	'app.calendarCard.ogsLinked': 'OGS の碁盤が関連付け済み',
	'app.calendarCard.ogsLinkedWithStream': 'OGS の碁盤が関連付け済み · 配信を開くと読み込みます',
	'app.calendarCard.ogsLinkedOnOpen': 'OGS の碁盤が関連付け済み · 開くと読み込みます',
	'app.calendarCard.kgsLinked': 'KGS の碁盤が関連付け済み',
	'app.calendarCard.kgsLinkedNone': 'KGS の碁盤が関連付け済み · 現在オンラインに該当する碁盤なし',
	'app.calendarCard.streamOnly': '配信のみ · 碁盤の関連付けなし',
	'app.calendarCard.showWinner': '結果を表示',
	'app.calendarCard.winner': '優勝: {winner}',
	'app.calendarCard.results': '結果',
	'app.calendarCard.onSite': '対面 · {place}',
	'app.calendarCard.online': 'オンライン大会',
	'app.calendarCard.addLabel': 'マイカレンダーに追加:',
	'app.calendarCard.addGoogle': 'Google カレンダー',
	'app.calendarCard.addFile': 'カレンダーファイル（.ics）',
	'app.calendarCard.replaySgf': 'SGF を再生',
	'app.update.about': 'GoTV について',
	'app.update.version': 'GoTV Desktop、バージョン {version}',
	'app.update.check': 'アップデートを確認',
	'app.update.checking': '確認中 …',
	'app.update.upToDate': '最新バージョンです。',
	'app.update.error': '現在 GitHub に接続できません。後でもう一度お試しください。',
	'app.update.available': '新しいバージョン {version} があります',
	'app.update.current': '現在のバージョンは {version} です。',
	'app.update.howTo':
		'ダウンロードはブラウザで開きます – その後 GoTV を閉じてインストーラーを実行してください。',
	'app.update.download': 'ダウンロード: {kind}',
	'app.update.opened': 'ダウンロードをブラウザで開きました。',
	'app.update.failed': 'ブラウザを開けませんでした。ファイルはこちらです:',
	'app.update.later': '後で',
	'app.update.script': 'Linux 用 GoTV Desktop（GoTV フォルダーからのスクリプトインストール）。',
	'app.update.scriptAvailable': 'GitHub に新しい変更があります: {count} 件。',
	'app.update.scriptRun': '今すぐ更新',
	'app.update.scriptRunning':
		'GoTV を更新中（取得、ビルド、インストール）– 1〜3分かかります。その間も対局を続けられます。',
	'app.update.scriptDone': '更新しました。',
	'app.update.scriptReload': '再読み込み',
	'app.update.scriptRestarting':
		'更新しました – GoTV サービスが再起動し、まもなくページが再読み込みされます …',
	'app.update.scriptDirty':
		'GoTV フォルダーに独自の変更があります – 手動で更新してください:「git pull」と「sh desktop/install.sh」。',
	'app.update.scriptNoGit':
		'GoTV フォルダーが git クローンではないか、GitHub のブランチを追跡していません – 手動で更新してください。',
	'app.update.scriptPullFailed': 'GitHub からの取得（「git pull」）に失敗しました。',
	'app.update.scriptInstallFailed': 'ビルドまたはインストールに失敗しました。',
	'app.update.scriptTimeout': '更新に時間がかかりすぎたため中止しました。',
	'app.update.scriptServer':
		'この GoTV サービスはまだ自分自身を更新できません。一度だけ GoTV フォルダーで手動で:「git pull」と「sh desktop/install.sh」を実行し、GoTV を再起動してください – 以降はボタンで更新できます。',
	'app.update.yourVersion': 'あなたのバージョン: {version}',
	'app.update.versionLine': '{name} · {date} 時点（{commit}）',
	'app.update.versionHint':
		'「+{count}」は、リリース版 {base} の後に {count} 件の変更があることを意味します。',
	'app.update.newVersion': '新しいバージョン: {version}',
	'app.update.installing': 'インストール中: {version}',
	'app.update.step': 'ステップ {n} / 3: {name}',
	'app.update.stepPull': 'GitHub からダウンロード中',
	'app.update.stepBuild': 'ビルド中（最も時間がかかります、1〜2分）',
	'app.update.stepInstall': 'インストール中',
	'app.update.scriptPlaying':
		'対局中です – KGS との接続が切れないよう、終わってから更新してください。',
	'app.update.scriptWaitGame':
		'更新しました。対局が終わり次第、GoTV はサービスを再起動してページを再読み込みします – それより前だと KGS との接続が切れてしまいます。',
	'app.update.scriptReloadLater': '再読み込みは対局後にできます。',
	'app.update.scriptBanner': 'アップデートがあります: GoTV {version}',
	'app.update.scriptBannerGo': '「GoTV について」へ',
	'app.update.scriptBannerAfterGame':
		'対局中です – 対局後に 設定 →「GoTV について」で更新してください。',
	'app.update.whatsNew': '新機能',
	'app.update.kindFeat': '新規:',
	'app.update.kindFix': '修正:',
	'app.update.countFeat': { one: '新機能 {count} 件', other: '新機能 {count} 件' },
	'app.update.countFix': { one: '修正 {count} 件', other: '修正 {count} 件' },
	'app.update.scriptDetails': '詳細',
	'app.update.sources': 'データと出典',
	'app.update.sourcesText':
		'GoTV の日程、対局、動画は、それぞれの主催者やプラットフォームから提供されています: KGS、OGS（online-go.com）、European Go Federation、ドイツ囲碁協会、Speed Go Championship、YouTube、Twitch。GoTV はそれらを表示し出典にリンクしています。権利はそれぞれの権利者に帰属します。',
	'app.update.noAiTraining':
		'AI モデルの学習（テキストおよびデータマイニング）を目的とした GoTV およびそのカレンダーファイルの自動読み取りは許可されていません – EU 指令 2019/790 第4条（§ 44b UrhG）に基づく権利の留保。',
	'app.update.web': 'ウェブ版 – 常に最新です。',
	'app.boards.teamScore': 'チーム {wins} : {losses}',
	'app.boards.teamRunning': {
		one: '{count} 局対局中',
		other: '{count} 局対局中'
	},
	'app.boards.saveFinished': {
		one: '終局した {count} 局を保存 (ZIP)',
		other: '終局した {count} 局を保存 (ZIP)'
	},
	'app.boards.archiveFolder': '対局日 {date}',
	'app.boards.archiveList': '結果',
	'app.boards.ownGame': '自分の対局'
};
