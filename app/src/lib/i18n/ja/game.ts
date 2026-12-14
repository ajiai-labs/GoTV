import type { game as de } from '../de/game.ts';
import type { PartialTranslation } from '../types.ts';

// Japanese, machine-translated from en/game.ts (not proofread).
export const game: PartialTranslation<typeof de> = {
	// Shared
	'game.move': '{move}手目',
	'game.more': 'その他',
	'game.color.white': '白',
	'game.color.black': '黒',

	// GameScreen
	'game.screen.over': '終局',
	'game.screen.overWithScore': '終局: {score}',
	'game.screen.closeWindow': 'ウィンドウを閉じる',
	'game.screen.ownWindow': '別ウィンドウ',
	'game.screen.ownWindowHint': 'CGoban のように対局を専用ウィンドウで表示',
	'game.screen.ownWindowRefused':
		'ブラウザがウィンドウを開きませんでした。GoTV のポップアップを許可して、もう一度お試しください。',
	'game.screen.back': '戻る',
	'game.screen.board': '碁盤',
	'game.screen.broadcast': '中継',
	'game.screen.live': 'ライブ: {name}',
	'game.screen.analyze': 'KataGo で分析',
	'game.screen.splitter': '碁盤を大きく・小さくする',
	'game.screen.splitterValue': '碁盤の幅 {width} ピクセル',
	'game.replay.discuss': '相手と検討する',
	'game.review.tools': 'ツール',
	'game.review.toolStone': '石を置く',
	'game.review.toolTriangle': '三角',
	'game.review.toolSquare': '四角',
	'game.review.toolCircle': '丸',
	'game.review.toolCross': 'バツ',
	'game.review.toolLabel': '文字',
	'game.review.giveTo': '操作権を渡す相手 …',
	'game.review.give': '操作権を渡す',
	'game.review.takeBack': '操作権を取り戻す',
	'game.review.save': 'KGS アーカイブに保存',
	'game.review.saved': 'KGS アーカイブに保存しました',
	'game.review.saving': '保存中 …',
	'game.review.saveAgain': 'もう一度保存',
	'game.review.saveFailed': '保存されていません – KGS が確認しませんでした。',
	'game.review.youControl':
		'あなたが操作権を持っています: ここにいる全員にあなたの着手と操作が表示されます。',
	'game.review.control': '操作権: {name}',
	'game.screen.waiting':
		'{name} を待っています。相手がオンラインなら KGS が知らせてあり、対局はここで続きます。来ない場合は対局を閉じて、後でもう一度お試しください。',
	'game.screen.closeWaiting': '対局を閉じる …',
	'game.screen.adjourned':
		'対局は打ち掛け – 接続が切れたため KGS が中断しました。「再開」で読み込み直し、相手に知らせます。',
	'game.screen.resume': '再開',
	'game.screen.moveFailed':
		'着手が KGS に届きませんでした – 接続が戻ったらもう一度打ってください。',
	'game.screen.splitterFitValue': '碁盤の幅 {width} ピクセル、サイドバー {side} ピクセル',
	'game.screen.tabs': '表示',
	'game.screen.tabChat': 'チャット',
	'game.screen.tabInfo': '情報',
	'game.screen.observers': { one: '観戦者 {count} 人', other: '観戦者 {count} 人' },

	// GameMoreMenu
	'game.moreMenu.downloadSgf': 'SGF をダウンロード',
	'game.moreMenu.openEidoGo': 'EidoGo で開く',
	'game.moreMenu.gameInfo': '対局情報',
	'game.estimate.title': '形勢判断',
	'game.estimate.boardLabel': '推定した地を示す碁盤',
	'game.estimate.working': '判断中 …',
	'game.estimate.even': 'ほぼ互角',
	'game.estimate.leads': '{color}がおよそ {points} 目リード',
	'game.estimate.points': '{points} 目',
	'game.estimate.pointsKomi': '{points} 目（コミ {komi} 込み）',
	'game.estimate.noBoard': 'この対局にはまだ碁盤がありません。',
	'game.estimate.note':
		'多数のランダムな対局による大まかな推定で、AI ではありません。小さな石: その点がおそらくどちらのものか。薄い石は死んでいるように見える石です。空いた領域は一部しか数えません。大きな死活の争いではしばしば外れます。',
	'game.moreMenu.localCopy': 'ローカルで見る',
	'game.moreMenu.copyToRoom': '対局をコピー …',
	'game.moreMenu.copyText':
		'KGS が対局のコピーを検討として、あなたのいるルームの1つに作成します。そこで手を試したり、他の人と検討したりできます。',
	'game.moreMenu.copyRoom': 'ルーム',
	'game.moreMenu.copySend': 'コピー',
	'game.moreMenu.copySent': 'コピーを作成中です。まもなく「観戦」で開きます。',
	'game.moreMenu.copyNoRoom':
		'どのルームにも入っていません。まず「チャット」でルームに入ってください。',
	'game.moreMenu.size': 'サイズ',
	'game.moreMenu.id': 'ID',
	'game.moreMenu.date': '日付',
	'game.moreMenu.result': '結果',
	'game.moreMenu.propBlack': '{label}（黒）',
	'game.moreMenu.propWhite': '{label}（白）',
	'game.moreMenu.annotator': '解説者',
	'game.moreMenu.copyright': '著作権',
	'game.moreMenu.event': '大会',
	'game.moreMenu.place': '場所',
	'game.moreMenu.playerTeam': 'チーム',
	'game.moreMenu.round': '回戦',
	'game.moreMenu.source': '出典',
	'game.moreMenu.transcriber': '記録者',

	// GamePlayActions
	'game.play.group': '対局',
	'game.play.done': '完了',
	'game.play.pass': 'パス',
	'game.play.undoTitle': '相手に最後の手を戻すよう頼む',
	'game.play.undo': '待った',
	'game.play.confirmResign': '本当に投了しますか？',
	'game.play.resignYes': 'はい、投了します',
	'game.play.keepPlaying': '対局を続ける',
	'game.play.resign': '投了',
	'game.play.addOneMinute': '1分あげる',
	'game.play.addFiveMinutes': '5分あげる',
	'game.play.leave': '対局を離れる',
	'game.play.leaveTitle': '対局は終わっていません',
	'game.play.leaveText':
		'対局はまだ終わっていません。今離れると相手はあなたを待つことになります – 後で「対局」から再開できます。',
	'game.play.leaveAdjourned':
		'相手は今いません。「離れる」を押すと対局を閉じます。対局は「未完了の対局」に残り、後でもう一度試せます。「投了」を押すと対局は完全に終わります。',
	'game.play.leaveYes': '離れる',
	'game.play.leaveBack': '対局に戻る',

	// GamePlayersInfo, GamePlayersList
	'game.players.owner': '対局のオーナー',
	'game.players.captures': { one: 'アゲハマ {count}', other: 'アゲハマ {count}' },
	'game.players.winnerBadge': '✓ 勝者',
	'game.players.winnerPrefix': '勝者: ',

	// GameChat
	'game.chat.start': '対局開始',

	// GameInfo
	'game.info.name': '名前',
	'game.info.type': '種類',
	'game.info.handicap': '置き石',
	'game.info.komi': 'コミ',
	'game.info.time': '持ち時間',
	'game.info.rules': 'ルール',
	'game.info.room': 'ルーム',

	// BoardContainer (the board's text for screen readers)
	'game.board.labelPlayers': '碁盤 {white}（白）対 {black}（黒）、{move}手目',
	'game.board.labelOne': '碁盤 {name}、{move}手目',
	'game.board.label': '碁盤、{move}手目',

	// GameRulesDisplay, GameTimeSystem
	'game.rules.komi': 'コミ {komi}',
	'game.time.seconds': '{n} 秒',
	'game.time.minutes': '{n} 分',
	'game.time.minutesSeconds': '{m}:{s} 分',
	'game.time.hours': '{n} 時間',
	'game.time.canadian': '{time} で {stones} 手',
	'game.access.private': '非公開の対局 – 招待された観戦者のみ',
	'game.access.subscribers': 'KGS Plus 会員のみ',
	'game.time.none': '時間制限なし',
	'game.time.absolute': '切れ負け',
	'game.time.veryFast': '超早碁',
	'game.time.fast': '早碁',
	'game.time.slow': '長考',

	// GameUndoPrompt
	'game.undo.request': '待ったを求められています。',
	'game.undo.allow': '許可',
	'game.undo.decline': '断る',

	// GameReplaySuggestion
	'game.replay.over': '終局しました。',
	'game.replay.replay': '再生',
	'game.replay.review': 'KataGo で検討',
	'game.replay.close': '閉じる',

	// GameTypeIcon
	'game.typeIcon.free': '自由対局',
	'game.typeIcon.ranked': 'レーティング対局',
	'game.typeIcon.tournament': '大会の対局',
	'game.typeIcon.subscribers': 'KGS Plus 会員のみ',
	'game.typeIcon.private': '非公開の対局',

	// gameText.ts: the original English texts of the game logic
	'game.result.black': '黒',
	'game.result.white': '白',
	'game.result.resign': '中押し',
	'game.result.time': '時間切れ',
	'game.result.forfeit': '不戦',
	'game.result.unknown': '不明',
	'game.result.unfinished': '未完了',
	'game.result.noResult': '結果なし',
	'game.type.challenge': '挑戦',
	'game.type.demonstration': '解説',
	'game.type.review': '検討',
	'game.type.rengoReview': '連碁の検討',
	'game.type.teaching': '指導碁',
	'game.type.simul': '多面打ち',
	'game.type.rengo': '連碁',
	'game.type.free': '自由',
	'game.type.ranked': 'レーティング',
	'game.type.tournament': '大会',
	'game.ruleset.japanese': '日本ルール',
	'game.ruleset.chinese': '中国ルール',
	'game.ruleset.aga': 'AGA',
	'game.ruleset.newZealand': 'ニュージーランドルール',
	'game.action.blackPassed': '黒がパスしました',
	'game.action.whitePassed': '白がパスしました',
	'game.action.gameOver': '終局: {result}'
};
