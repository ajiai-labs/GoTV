import type { replay as de } from '../de/replay.ts';
import type { PartialTranslation } from '../types.ts';

// Japanese, machine-translated from en/replay.ts (not proofread).
export const replay: PartialTranslation<typeof de> = {
	// shared
	'replay.black': '黒',
	'replay.white': '白',
	'replay.pass': 'パス',
	'replay.move': '{move}手目',
	'replay.cancel': 'キャンセル',

	// SgfReplayView
	'replay.view.koNotice': 'コウ: すぐには取り返せません – まず他に打ってください（コウ立て）。',
	'replay.view.suicideNotice': '自殺手: その石には呼吸点がありません。',
	'replay.view.corsError':
		'SGF を読み込めませんでした。サーバーが直接のリクエストをブロックしている可能性があります（CORS）。代わりにファイルをアップロードするか、SGF のテキストを貼り付けてください。',
	'replay.view.exampleError':
		'決勝の対局を読み込めませんでした。サンプルを閉じて、もう一度開いてください。',
	'replay.view.parseError': 'SGF を読み取れませんでした: {error}',
	'replay.view.untitled': 'SGF の対局',
	'replay.view.continuationGame': '実戦 {point}',
	'replay.view.continuationKataGo': 'KataGo {point}',
	'replay.view.continuationVariation': '変化 {point}',
	'replay.view.boardLabel': '{move}手目の後の碁盤',
	'replay.view.boardLabelPlayers': '{black} 対 {white}、{move}手目の後の碁盤',
	'replay.view.colorInParens': '（{color}）',
	'replay.view.versus': '対',
	'replay.view.captures': '{move}手目 · アゲハマ: 黒 {black}、白 {white}',
	'replay.view.variation': '{move}手目からの変化 · {color}番',
	'replay.view.backToGame': '実戦に戻る',
	'replay.view.removeVariation': '変化を削除',
	'replay.view.continueWith': '続き:',
	'replay.view.comment': 'コメント:',
	'replay.view.resumed': '{move}手目から再開 – 前回やめたところです。',
	'replay.view.restart': '最初から',
	'replay.view.bookmarks': 'ブックマーク',
	'replay.view.bookmarkNote': '{move}手目: {note}',
	'replay.view.removeBookmark': '{move}手目のブックマークを削除',
	'replay.view.exportBlocked': 'KGS の対局が終わってからのみ – 対局中の手助けはしません。',
	'replay.view.exportSgf': 'SGF として保存',
	'replay.view.copyLink': 'リンクをコピー',
	'replay.view.linkCopied': 'リンクをコピーしました',
	'replay.view.linkField': '{move}手目のこの対局へのリンク',
	'replay.view.linkSelect': 'リンクが選択されています: Ctrl+C または共有でコピーしてください。',
	'replay.view.linkNoFile':
		'共有はアドレスから読み込んだ対局のみ可能で、ファイルや貼り付けた SGF はできません。',
	'replay.view.linkNoKgs': '共有できません: KGS の対局には公開アドレスがありません。',
	'replay.view.linkNotPublic': '共有できません: このアドレスは公開されていません。',
	'replay.view.addBookmark': '{move}手目をブックマーク',
	'replay.view.notePlaceholder': '例: この戦いがわからない',
	'replay.view.noteLabel': '{move}手目のメモ',
	'replay.view.save': '保存',
	'replay.view.loadOther': '別の対局を読み込む',
	'replay.view.load': '対局を読み込む',
	'replay.view.sgfFile': 'SGF ファイル:',
	'replay.view.pasteSgf': 'SGF を貼り付け:',
	'replay.view.loadButton': '読み込む',
	'replay.view.loadingExample': '決勝の対局を読み込み中 …',
	'replay.view.unknownError': '不明なエラー',

	// KataGoPanel
	'replay.katago.percent': '{value}%',
	'replay.katago.even': '互角',
	'replay.katago.lead': '{color}が {points} 目リード',
	'replay.katago.lineComment': 'KataGo の変化: {point} · 黒 {winRate} · {lead}',
	'replay.katago.compareSame': '実戦は {played} – KataGo の第一候補と同じです。',
	'replay.katago.compareWorse':
		'実戦は {played}: KataGo によると {best} より {points} 目悪い手です。',
	'replay.katago.compareNotListed':
		'実戦は {played} – KataGo の上位 {count} 手に入っていません。KataGo は {best} を推奨します。',
	'replay.katago.title': 'KataGo 解析',
	'replay.katago.blockedRunning':
		'KataGo は対局後にのみ使えます – この対局は KGS でまだ進行中です。変化図とブックマークはすでに使えます。',
	'replay.katago.visits': '探索数',
	'replay.katago.visitCount': '探索数 {visits}',
	'replay.katago.network': 'ネットワーク: {name}',
	'replay.katago.smallNetwork': '小（b6、同梱）',
	'replay.katago.loadNetwork': 'より強いネットワークを読み込む …',
	'replay.katago.offHint':
		'ブラウザ内で動作し、何も送信されません。オンにしたときだけ評価とより良い手を表示します',
	'replay.katago.evaluating': '対局を評価中 … {total}手中 {done}手',
	'replay.katago.checking': '疑わしい手を KataGo の探索で確認中 … {total} 中 {done}',
	'replay.katago.evaluateGame': '対局全体を評価',
	'replay.katago.evaluationFailed': '評価に失敗しました: {error}',
	'replay.katago.evaluateHint': '勝率グラフと大きなミス。対局の流れがわかってしまいます',
	'replay.katago.failed': 'KataGo は解析できませんでした: {error}',
	'replay.katago.unknownError': '不明なエラー',
	'replay.katago.running': 'KataGo が考えています …（初回はネットワークを読み込みます）',
	'replay.katago.expected': '· 予想手順 {line}',
	'replay.katago.layLine': '変化として追加',
	'replay.katago.startFailed': 'KataGo を起動できませんでした',
	'replay.katago.analysisFailed': '解析に失敗しました',

	// GameGraph
	'replay.graph.label': '対局全体を通じた黒の勝率',
	'replay.graph.valueText': '{move}手目、黒 {percent} パーセント',
	'replay.graph.legend':
		'上が黒優勢、下が白優勢 · グラフをクリックするとその手に移動 · ミスは勝率の損失順、目数は KataGo の探索で確認。同梱の小さなネットワークはコウ争いでは不正確です',
	'replay.graph.mistakesTitle': '勝敗を分けたミス:',
	'replay.graph.mistakeTitle': 'その手の前の局面を表示 – そこで KataGo がより良い手を示します',
	'replay.graph.mistake': '{move}手目 · {color} {point}: −{winRate}% · −{points} 目',

	// RecentReplays
	'replay.recent.justEnded': '終わったばかり – 対局を再生',
	'replay.recent.title': '過去 {months} か月の大会の対局',
	'replay.recent.replaySgf': 'SGF を再生',
	'replay.recent.empty': 'ここ数か月の大会の対局はありません。',

	// RecentlyReplayed
	'replay.recently.title': '最近再生した対局',
	'replay.recently.resume': '{move}手目から続ける',
	'replay.recently.bookmarks': { one: 'ブックマーク {count} 件', other: 'ブックマーク {count} 件' },

	// ReplayGameList
	'replay.archive.download': {
		one: '{count} 局をダウンロード（ZIP）',
		other: '全 {count} 局をダウンロード（ZIP）'
	},
	'replay.archive.loading': '{total} 局中 {done} 局目を読み込み中 …',
	'replay.archive.done': 'ダウンロードしました: SGF ファイルと対局リストを1つの ZIP ファイルに。',
	'replay.archive.doneMissing':
		'ダウンロードしました – {games} が欠けています。OGS が今は提供しませんでした。',
	'replay.archive.error': 'OGS から対局が提供されませんでした。後でもう一度お試しください。',
	'replay.archive.source': 'OGS（online-go.com）の対局、GoTV でダウンロード。',
	'replay.archive.missingList': '読み込めなかった対局: {games}',
	'replay.games.ogsUnreachable': 'OGS に接続できません',
	'replay.games.hide': '対局を隠す',
	'replay.games.replayCount': { one: '{count} 局を再生', other: '{count} 局を再生' },
	'replay.games.replay': '対局を再生',
	'replay.games.loading': 'OGS で対局を探しています …',
	'replay.games.error': '対局を読み込めませんでした（{error}）。',
	'replay.games.retry': '再試行',
	'replay.games.none': '終局した対局はまだ見つかりません。',

	// BackupPanel
	'replay.backup.favoriteChannels': {
		one: 'お気に入りチャンネル {count} 件',
		other: 'お気に入りチャンネル {count} 件'
	},
	'replay.backup.favoriteEvents': {
		one: 'お気に入り大会 {count} 件',
		other: 'お気に入り大会 {count} 件'
	},
	'replay.backup.games': { one: '再生した対局 {count} 局', other: '再生した対局 {count} 局' },
	'replay.backup.bookmarks': { one: 'ブックマーク {count} 件', other: 'ブックマーク {count} 件' },
	'replay.backup.variationMoves': {
		one: '変化の手 {count} 手',
		other: '変化の手 {count} 手'
	},
	'replay.backup.settings': { one: '設定 {count} 件', other: '設定 {count} 件' },
	'replay.backup.setting.design': 'デザイン',
	'replay.backup.setting.tone': '色調',
	'replay.backup.setting.font': 'フォント',
	'replay.backup.setting.language': '言語',
	'replay.backup.setting.navOrder': 'メニュー',
	'replay.backup.setting.sounds': '音',
	'replay.backup.setting.stoneSound': '着手音',
	'replay.backup.setting.startSound': '対局開始の音',
	'replay.backup.setting.messageSound': 'チャットメッセージの音',
	'replay.backup.setting.countdownSound': '最後の数秒の音',
	'replay.backup.setting.gameWindows': '対局ウィンドウ',
	'replay.backup.setting.katago': 'KataGo',
	'replay.backup.noData': 'データなし',
	'replay.backup.unknownDate': '不明な日付',
	'replay.backup.dateTime': '{date} {time}',
	'replay.backup.noStorage': 'このブラウザにはデータが保存されていません。',
	'replay.backup.saved': 'バックアップを保存しました: {summary}。',
	'replay.backup.unreadable': 'ファイルを読み取れませんでした。',
	'replay.backup.restored': 'バックアップを復元しました。GoTV を再読み込みしています …',
	'replay.backup.nothingNew': '復元するものはありません – このデータはすでにあります。',
	'replay.backup.title': 'マイデータ',
	'replay.backup.hint':
		'お気に入り、ブックマークと変化付きの再生した対局、設定 – このブラウザにのみ保存されます。バックアップファイルで別の端末に移せます。',
	'replay.backup.save': 'バックアップを保存',
	'replay.backup.load': 'バックアップを復元 …',
	'replay.backup.pending': '{date} のバックアップ: {summary}。',
	'replay.backup.restoreHint':
		'復元は追加のみです: ここに保存済みのものは残り、同じ対局では新しい方が優先されます。',
	'replay.backup.restore': '復元',
	'replay.backup.fileName': 'gotv-backup-{date}.json',
	'replay.backup.errorNotJson':
		'このファイルは GoTV のバックアップではありません（JSON ではありません）。',
	'replay.backup.errorFormat': 'このファイルは GoTV のバックアップではありません。',
	'replay.backup.errorVersion':
		'このバックアップは新しいバージョンの GoTV のものです。GoTV を更新してください。',
	'replay.backup.errorEmpty': 'このバックアップにはデータがありません。',
	'replay.backup.errorTooBig': 'このバックアップは大きすぎます。',
	'replay.drill.start': 'ミスを練習（{count}）',
	'replay.drill.startHint': 'GoTV が各ミスの前の局面を表示します - より良い手を探してください。',
	'replay.drill.title': '問題 {number} / {count}',
	'replay.drill.task':
		'{color}番（{move}手目）。実戦はここで {lost} 目損をしました - より良い手を見つけて碁盤に置いてください。',
	'replay.drill.back': '問題に戻る',
	'replay.drill.revealButton': '答えを見る',
	'replay.drill.checking': 'KataGo があなたの手を確認しています …',
	'replay.drill.verdict.best': 'お見事 - KataGo の最善手と同じくらい良い手です！',
	'replay.drill.verdict.good': '良い手 - KataGo の最善手より {points} 目悪いだけです。',
	'replay.drill.verdict.better': '実戦より良い手: 損は {lost} 目ではなく {points} 目です。',
	'replay.drill.verdict.notBetter': '実戦より良くありません: {points} 目の損（実戦: {lost}）。',
	'replay.drill.verdict.gameMove': 'それは実戦の手です - {lost} 目の損。',
	'replay.drill.reveal': '実戦は {played}、KataGo の推奨は {best} です。',
	'replay.drill.revealPlayed': '実戦は {played} でした。',
	'replay.drill.again': 'もう一度',
	'replay.drill.next': '次の問題',
	'replay.drill.end': '練習を終える',
	'replay.katago.boardValues': '盤上に数値',
	'replay.katago.boardValuesHint': '手番側の勝率とリードを円の中に表示。オフ: 順位 1–5',
	'replay.katago.winRateFor': '{color}の勝率 {winRate}',
	'replay.katago.ownership': '地合いマップ',
	'replay.katago.ownershipHint':
		'KataGo が終局時の所有者と見る側で各点を塗ります – 四角が大きいほど確実。死に石には赤枠の四角',
	'replay.katago.tool': '盤のクリック:',
	'replay.katago.toolPlay': '着手',
	'replay.katago.toolRate': '手を評価',
	'replay.katago.toolRegion': '範囲を選択',
	'replay.katago.toolRateHint': '空点をクリック: KataGo がその手を評価します。',
	'replay.katago.toolRegionHint':
		'向かい合う二つの角をクリック: KataGo はその範囲だけを探索します。',
	'replay.katago.region': '範囲 {from}–{to} のみ',
	'replay.katago.regionClear': '盤全体',
	'replay.katago.rated': '評価: {point} · {color} {winRate} · {best} より {points} 目悪い',
	'replay.katago.continue': '計算を続ける',
	'replay.katago.continueHint':
		'表示中の局面を KataGo が計算し続けます (最大 12,800 visits)。数値がより正確になります。コンピューターに負荷がかかります。',
	'replay.katago.continuing': '計算中 …',
	'replay.katago.networkKept': '(このブラウザーに保存)',
	'replay.katago.networkNotKept': '(保存できませんでした – ページを閉じるまで有効)',
	'replay.katago.useSmallNetwork': '小さいネットを使う',
	'replay.graph.summary': {
		one: 'ミス {count} 回、合計 {points} 目',
		other: 'ミス {count} 回、合計 {points} 目'
	},
	'replay.graph.previousMistake': '‹ 前のミス',
	'replay.graph.nextMistake': '次のミス ›',
	'replay.graph.previousMistakeKey': 'Page Up キー',
	'replay.graph.nextMistakeKey': 'Page Down キー',
	'replay.tree.label': '棋譜ツリー：本譜と変化',
	'replay.tree.suggestion': 'KataGo の候補 {rank}、{move} 手目 – クリックで変化を追加',
	'replay.tree.resize': 'ツリーの高さ – ドラッグまたは矢印キー',
	'replay.tree.zoom': 'ツリーの石の大きさ',
	'replay.tree.zoomIn': 'ツリーを大きく (Ctrl + ホイールでも)',
	'replay.tree.zoomOut': 'ツリーを小さく (Ctrl + ホイールでも)',
	'replay.tree.keys': '棋譜ツリー – Tab で入り、↑/↓ で変化を切り替え、←/→ で一手戻る/進む',
	'replay.tree.markMistake': '確認済みのミス',
	'replay.tree.markComment': 'コメント',
	'replay.tree.markBookmark': 'しおり',
	'replay.tree.start': '開始',
	'replay.tree.move': '{move} 手目、{color}',
	'replay.graph.confirmedTitle': {
		one: '確認済みのミス (KataGo が疑わしい {count} 手を探索で確認):',
		other: '確認済みのミス (KataGo が疑わしい {count} 手を探索で確認):'
	},
	'replay.graph.checkedNone': {
		one: '確認した {count} 手に 2 目以上の損は確認されませんでした。',
		other: '確認した {count} 手に 2 目以上の損は確認されませんでした。'
	},
	'replay.graph.nothingChecked': '目立つ手はなく、KataGo が確認するものはありませんでした。',
	'replay.moments.title': '学習ポイント {number} / {count}',
	'replay.moments.start': '振り返り – 3 つの学習ポイント:',
	'replay.moments.side.black': {
		one: '黒 ({count})',
		other: '黒 ({count})'
	},
	'replay.moments.side.white': {
		one: '白 ({count})',
		other: '白 ({count})'
	},
	'replay.moments.side.both': {
		one: '両方 ({count})',
		other: '両方 ({count})'
	},
	'replay.moments.startHint':
		'確認済みの大きなミス：まず自分で打ち、次に本譜と KataGo を比べ、最後に復習用に保存',
	'replay.moments.compare': '比べる:',
	'replay.moments.showGame': '本譜を表示',
	'replay.moments.showKataGo': 'KataGo を表示',
	'replay.moments.gameLine': '本譜: {moves}',
	'replay.moments.kataGoLine': 'KataGo: {moves}',
	'replay.moments.keep': '復習用に保存',
	'replay.moments.kept': '保存済み ✓ – 保存をやめる',
	'replay.moments.done': {
		one: '振り返り完了：学習ポイント {count} 個、保存 {kept} 個。',
		other: '振り返り完了：学習ポイント {count} 個、保存 {kept} 個。'
	},
	'replay.moments.keptTitle': '復習用に保存:',
	'replay.moments.keptEntry': '{move} 手目 · {color} · −{points}',
	'replay.moments.forget': '{move} 手目の保存をやめる',
	'replay.moments.listTitle': '復習用に保存',
	'replay.moments.noAddress':
		'この対局にはアドレスがありません。自分で読み込み直したときだけ開き、その局面は KataGo 欄に表示されます。',
	'replay.moments.next': '次の学習ポイント',
	'replay.moments.end': '振り返りを終える',
	'replay.graph.mode': 'カーブの表示',
	'replay.graph.modeWinRate': '勝率',
	'replay.graph.modePoints': '目数',
	'replay.graph.legendPoints':
		'目数の差：上が黒優勢、下が白優勢、目盛り ±{scale} · クリックでその手へ · 探索なしのネットは戦いで手番側を高く見るため 2 手平均',
	'replay.guess.title': '次の一手を当てる',
	'replay.guess.intro':
		'棋譜を並べながら次の一手を当ててください。最後に本譜と何回一致したか（KataGo がオンなら KataGo とも）が分かります。',
	'replay.guess.side': '当てる側:',
	'replay.guess.sides.black': '黒',
	'replay.guess.sides.white': '白',
	'replay.guess.sides.both': '両方',
	'replay.guess.start': 'ここから当てる',
	'replay.guess.fromStart': '最初から当てる',
	'replay.guess.onlyGame': '本譜の上だけ（変化の中では不可）',
	'replay.guess.ask': '{move} 手目：{color}はどこに打つ？ 盤をクリック。',
	'replay.guess.waiting': '相手が打っています …',
	'replay.guess.hit': '正解 – {point}！',
	'replay.guess.miss': '不正解 – 本譜は {played}、あなたは {guess}。',
	'replay.guess.kataGo': 'あなたの手は KataGo の候補 {rank} です。',
	'replay.guess.score': '{total} 手中 {hits} 手正解 ({percent} %)',
	'replay.guess.scoreKataGo': 'KataGo の上位 {top} 手に {count} 手',
	'replay.guess.done': '終局です。',
	'replay.guess.again': '最初からもう一度',
	'replay.guess.stop': '当てるのをやめる',
	'replay.guess.concealed': '当てている間は非表示 – KataGo は比較のため裏で計算を続けます。',
	'replay.tablet.tree': '棋譜ツリー',
	'replay.tablet.tapAgain': 'KataGo の予想手順です。もう一度タップすると着手します。',
	'replay.tablet.options': '設定（visits、ネット、盤のクリック）'
};
