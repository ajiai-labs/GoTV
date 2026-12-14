import type { tv as de } from '../de/tv.ts';
import type { PartialTranslation } from '../types.ts';

// Japanese, machine-translated from en/tv.ts (not proofread).
export const tv: PartialTranslation<typeof de> = {
	// Shared
	'tv.cancel': 'キャンセル',
	'tv.onAirPlanned': '放送中（予定）',

	// BroadcastCard: status line of the boards (list metadata)
	'tv.status.oneRunning': '対局中',
	'tv.status.onePaused': '対局は一時停止中',
	'tv.status.oneAdjourned': '対局は打ち掛け',
	'tv.status.oneOver': '終局',
	'tv.status.running': { one: '{count} 局が対局中', other: '{count} 局が対局中' },
	'tv.status.paused': { one: '{count} 局が一時停止中', other: '{count} 局が一時停止中' },
	'tv.status.adjourned': { one: '{count} 局が打ち掛け', other: '{count} 局が打ち掛け' },
	'tv.status.over': { one: '{count} 局が終局', other: '{count} 局が終局' },
	'tv.status.move': '{move}手目',

	// BroadcastCard: title above the boards
	'tv.broadcast.recordingTitle': '再生できる決勝の対局 · 録画',
	'tv.broadcast.boardsKgsOgs': '中継の碁盤（KGS + OGS）',
	'tv.broadcast.boardsOn': {
		one: '{source} の碁盤 {count} 面',
		other: '{source} の碁盤 {count} 面'
	},
	'tv.broadcast.ogsOnStreamOpen': '配信を開くと OGS の碁盤が表示されます',
	'tv.broadcast.ogsAvailable': 'OGS の碁盤あり',
	'tv.broadcast.ogsLoading': 'OGS の碁盤を読み込み中 …',
	'tv.broadcast.ogsAppears': '対局が始まるとすぐに OGS の碁盤が表示されます',
	'tv.broadcast.noKgsStreamOnly': 'KGS の碁盤なし – 配信のみ',
	'tv.broadcast.noKgsBoard': '現在オンラインに該当する KGS の碁盤はありません',
	'tv.broadcast.boardOnly': '碁盤のみ',
	'tv.broadcast.showVideo': '動画を表示',
	'tv.broadcast.close': '中継を閉じる',
	'tv.broadcast.openBoard': '碁盤を開く',
	'tv.broadcast.openBoards': '碁盤を開く',
	'tv.broadcast.ogsFailed': 'OGS の碁盤を読み込めませんでした: {error}',
	'tv.broadcast.recordingHint': '「配信を読み込む」の後、動画の横に碁盤が表示されます。',

	// BroadcastCard: how fresh the OGS board is
	'tv.ogsStatus.staleSince': 'OGS との接続が切れました – 最終更新 {time}（{error}）',
	'tv.ogsStatus.stale': 'OGS との接続が切れました（{error}）',
	'tv.ogsStatus.over': '終局 – 同じ対局者の次の対局が自動的に表示されます',
	'tv.ogsStatus.liveDelayed': 'ライブ – 碁盤は {seconds} 秒遅れ',
	'tv.ogsStatus.live': 'ライブ – 着手はすぐに表示されます',
	'tv.ogsStatus.polling': '碁盤は数秒ごとに確認されます',

	// BroadcastCard: board delay
	'tv.delay.label': '碁盤の遅延',
	'tv.delay.off': 'オフ',
	'tv.delay.earlier': '碁盤を {seconds} 秒早める',
	'tv.delay.later': '碁盤を {seconds} 秒遅らせる',
	'tv.delay.sync': '動画では今: {move}手目',
	'tv.delay.syncWait': '同期: 次の手を待っています …',
	'tv.delay.syncHint':
		'動画でこの手が打たれた瞬間にクリックしてください - GoTV がそれに合わせて遅延を設定します。',
	'tv.delay.syncOther': '別の手 …',
	'tv.delay.syncPick': 'いま動画に映っているのはどの手ですか？',
	'tv.delay.syncMove': '{move}手目',
	'tv.delay.synced': '遅延を {seconds} 秒に設定しました',

	// BroadcastCard: assigning an OGS game link
	'tv.link.assign': 'OGS の対局リンクを割り当てる',
	'tv.link.remove': 'リンクを削除',
	'tv.link.inputLabel': 'OGS の対局リンク',
	'tv.link.submit': '割り当てる',
	'tv.link.invalid': 'OGS の対局リンクではありません。想定: https://online-go.com/game/…',

	// BroadcastCard: divider and Kinomodus
	'tv.split.resize': '動画と碁盤の大きさを変える',
	'tv.split.valueText': '動画 {percent} パーセント',
	'tv.split.label': '配信と碁盤の配分',
	'tv.split.stream': '配信',
	'tv.split.board': '碁盤',
	'tv.cinema.enter': 'シネマモード',
	'tv.cinema.exit': 'シネマモードを終了（Esc）',
	'tv.cinema.showChat': 'チャットを表示',
	'tv.cinema.hideChat': 'チャットを隠す',

	// CinemaExample
	'tv.example.title': 'GoTV を試す',
	'tv.example.subtitle': 'サンプル · 録画で、ライブの対局ではありません',
	'tv.example.eventName': '2026年ヨーロッパ選手権決勝 · Andrii Kravets 対 Ali Jabarin',
	'tv.example.eventNotes':
		'EGF チャンネルは現在の番組またはオフライン画像を表示します。再生用の碁盤は歴史的な決勝を表示し、動画とは独立して動きます。',
	'tv.example.sourceBefore': '対局の出典:',
	'tv.example.sourceLink': 'EGF 公式アーカイブ',

	// StreamEmbed
	'tv.stream.noVideo': 'この大会には動画配信が登録されていません。',
	'tv.stream.cannotEmbedOn': 'この配信は直接埋め込めません（{platform}）。',
	'tv.stream.cannotEmbed': 'この配信は直接埋め込めません。',
	'tv.stream.openTournamentPage': '大会ページを開く',
	'tv.stream.openExternally': '外部で開く',
	'tv.stream.placeholder':
		'配信は公式の {platform} プレーヤーで埋め込まれます。GoTV はクリックした後にのみ {platform} に接続します。',
	'tv.stream.channelHint':
		'チャンネルが現在ライブでない場合、プレーヤーにはオフラインと表示されます。',
	'tv.mini.board': '碁盤',
	'tv.mini.boardWaiting': '対局が始まると碁盤が表示されます。',
	'tv.mini.boardDelayed': '碁盤は設定した遅延の後に表示されます …',
	'tv.mini.popOut': '別ウィンドウで表示',
	'tv.mini.popOutHint':
		'配信を専用のウィンドウで開きます。別の画面にも移動できます。プレーヤーは一度再起動します。',
	'tv.mini.window': '配信',
	'tv.mini.windowGone': 'この中継はもうありません。',
	'tv.mini.delay': '碁盤はサーバーより {seconds} 秒遅れ',
	'tv.mini.gameAt': '対局は {move}手目まで進行',
	'tv.mini.delayLess': '−5 秒',
	'tv.mini.delayMore': '+5 秒',
	'tv.mini.load': '配信を読み込む',
	'tv.mini.loadHint': '配信は {platform} から届きます – クリックした後にのみ読み込みます。',
	'tv.stream.loadInWindow': '別ウィンドウで読み込む',
	'tv.mini.back': '配信に戻る',
	'tv.mini.close': '配信を終了',
	'tv.mini.move': '配信を移動（ドラッグまたは矢印キー）',
	'tv.mini.resize': '大きさを変更（ドラッグまたは矢印キー）',
	'tv.stream.load': '配信を読み込む',

	// StreamChat
	'tv.streamChat.show': '{platform} のチャットを表示',
	'tv.streamChat.hide': '{platform} のチャットを隠す',
	'tv.streamChat.hint':
		'{platform} のチャットを読み込みます。書き込みには {platform} へのログインが必要です',
	'tv.streamChat.frameTitle': 'チャット: {title}',

	// TvSourceBadge
	'tv.source.ogs': 'online-go.com（OGS）の碁盤',
	'tv.source.kgs': 'KGS Go Server の碁盤',

	// TvGamePanel
	'tv.panel.over': '終局',
	'tv.panel.overWithScore': '終局: {score}',
	'tv.panel.loading': '{source} から碁盤を読み込み中 …',
	'tv.panel.delayWaiting':
		'碁盤は {seconds} 秒後に始まります。遅延した動画より先に進まないためです。',
	'tv.panel.tabs': '対局',
	'tv.panel.chat': 'チャット',
	'tv.panel.info': '情報',
	'tv.panel.observerCount': { one: '観戦者 {count} 人', other: '観戦者 {count} 人' },
	'tv.panel.gameInfo': '対局情報',
	'tv.panel.observers': '観戦者',
	'tv.panel.gameChat': '{source} の対局チャット',
	'tv.panel.noMessages': 'まだチャットメッセージはありません。',
	'tv.panel.chatLoading': 'チャットを読み込み中 …',

	// BoardPreviewGrid
	'tv.preview.boardAfterClick': 'クリックで碁盤を表示',
	'tv.preview.over': '終局',
	'tv.preview.move': '{move}手目',
	'tv.preview.running': '対局中',

	// OfflineNotice
	'tv.offline':
		'オフライン · 棋譜再生と KataGo は、以前に開いた大会の対局も含めて引き続き使えます。配信、ライブ碁盤、新しいカレンダーデータにはインターネットが必要です。',

	// FavoriteStar
	'tv.favorite.remove': '{name} をマイ GoTV から外す',
	'tv.favorite.add': '{name} をマイ GoTV に追加',

	// MyGoTv
	'tv.my.title': 'マイ GoTV',
	'tv.my.blocked': 'リマインダーはブラウザでブロックされています',
	'tv.my.remind': '10分前に通知する（GoTV が開いている間）',
	'tv.my.hint': 'チャンネルや大会に ☆ を付けると、次の日程とともにここに表示されます。',
	'tv.my.toChannels': 'チャンネルへ',
	'tv.my.kindChannel': 'チャンネル',
	'tv.my.kindEvent': '大会',
	'tv.my.now': '放送中',
	'tv.my.nextPlanned': '次回 {when}（予定）',
	'tv.my.noTime': '定時放送なし',
	'tv.my.today': '今日 {time}',
	'tv.my.dayTime': '{day} {time}',

	// reminders.ts (browser notification)
	'tv.reminder.planned': '定時放送 {time}（予定）',
	'tv.reminder.starts': '{time} 開始',

	// ChannelsView
	'tv.channels.favorites': '★ お気に入り',
	'tv.channels.players': '棋士',
	'tv.channels.organizations': '連盟と大会',
	'tv.channels.loading': 'チャンネルを読み込み中 …',
	'tv.channels.error': 'チャンネルを読み込めませんでした（events.json に接続できません）。',
	'tv.channels.retry': '再試行',
	'tv.channels.empty': '登録されたチャンネルはありません。',

	// ChannelCard
	'tv.channel.schedule': '定時放送: {schedule}（ドイツ時間）',
	'tv.channel.openOn': '{platform} で開く（チャット付き）',
	'tv.channel.youtubeHint': 'チャット、高評価、チャンネル登録は YouTube で直接どうぞ。',

	// ChannelWeek
	'tv.week.title': '週間番組表 · 定時放送（ドイツ時間、予定）',
	'tv.week.today': '{day}（今日）',
	'tv.week.running': '（放送中）',
	'tv.weekday.1': '月曜日',
	'tv.weekday.2': '火曜日',
	'tv.weekday.3': '水曜日',
	'tv.weekday.4': '木曜日',
	'tv.weekday.5': '金曜日',
	'tv.weekday.6': '土曜日',
	'tv.weekday.7': '日曜日',

	// model/tvChannels.ts: week plan and fixed air times ("Sundays 10:30")
	'tv.weekdayShort.1': '月',
	'tv.weekdayShort.2': '火',
	'tv.weekdayShort.3': '水',
	'tv.weekdayShort.4': '木',
	'tv.weekdayShort.5': '金',
	'tv.weekdayShort.6': '土',
	'tv.weekdayShort.7': '日',
	'tv.weekdays.1': '毎週月曜',
	'tv.weekdays.2': '毎週火曜',
	'tv.weekdays.3': '毎週水曜',
	'tv.weekdays.4': '毎週木曜',
	'tv.weekdays.5': '毎週金曜',
	'tv.weekdays.6': '毎週土曜',
	'tv.weekdays.7': '毎週日曜',
	'tv.schedule.slot': '{weekdays} {time}',

	// model/OgsTvSource.ts: errors shown at the OGS board
	'tv.ogs.playerNotFound': 'OGS のプレイヤーが見つかりません: {name}',
	'tv.ogs.unreachable': 'OGS に接続できません',
	'tv.ogs.boardUnreachable': 'OGS の碁盤に接続できません',
	'tv.videos.title': 'チャンネルの新着動画',
	'tv.videos.onYouTube': 'YouTube で見る',
	'tv.kgsNow.title': '現在の KGS',
	'tv.kgsNow.hint':
		'進行中の KGS 大会の対局と KGS が中継している対局 – 配信やカレンダー登録がなくても表示します。',
	'tv.kgsNow.tournament': '大会',
	'tv.kgsNow.broadcast': '中継',
	'tv.kgsNow.unknownRoom': '不明なルーム',
	'tv.kgsNow.boards': { one: '碁盤 {count} 面', other: '碁盤 {count} 面' },
	'tv.kgsNow.toBoards': '碁盤一覧へ',
	'tv.kgsNow.boardsAdded': {
		one: '碁盤 {count} 面を碁盤一覧に追加しました。',
		other: '碁盤 {count} 面を碁盤一覧に追加しました。'
	},
	'tv.kgsNow.boardsFull': {
		one: '碁盤一覧がいっぱいです – {count} 面だけ追加できました。',
		other: '碁盤一覧がいっぱいです – {count} 面だけ追加できました。'
	},
	'tv.broadcast.analyse': '動画を隠して KataGo で解析'
};
