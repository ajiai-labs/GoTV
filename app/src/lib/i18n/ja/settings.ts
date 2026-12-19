import type { settings as de } from '../de/settings.ts';
import type { PartialTranslation } from '../types.ts';

// Japanese, machine-translated from en/settings.ts (not proofread).
export const settings: PartialTranslation<typeof de> = {
	'settings.pageTitle': '設定 – GoTV',
	'settings.title': '設定',
	'settings.language': '言語 / Language',
	'settings.languageHint': 'すぐに反映され、このブラウザに保存されます。',
	'settings.languageSystem': 'システムの既定（{name}）',
	'settings.machineTranslated':
		'この言語は機械翻訳で、まだ校正されていません。翻訳のない文は英語で表示されます。改善は GitHub で歓迎します。',
	'settings.design': 'デザイン',
	'settings.connection.title': 'KGS との接続',
	'settings.connection.today': { one: '今日 {count} 回切断', other: '今日 {count} 回切断' },
	'settings.connection.week': { one: '7日間で {count} 回', other: '7日間で {count} 回' },
	'settings.connection.recent': '最近',
	'settings.connection.none': '切断はありません - 接続は安定していました。',
	'settings.connection.clear': 'レポートを消去',
	'settings.connection.relogin': '✓ 再ログインしました',
	'settings.connection.seconds': '（{seconds} 秒）',
	'settings.connection.note':
		'このブラウザにのみ30日間保存されます。「別の場所でログイン」は切断に数えません。',
	'settings.connection.kind.unknownChannel': 'KGS エラー「Unknown channel」',
	'settings.connection.kind.internalError': 'その他の KGS エラー（「Internal error」）',
	'settings.connection.kind.closed': 'KGS が接続を閉じました',
	'settings.connection.kind.elsewhere': '別の場所でログイン',
	'settings.connection.kind.otherLogout': 'KGS によるログアウト',
	'settings.connection.kind.network': 'ネットワークの中断',
	'settings.font': 'フォント:',
	'settings.font.noto': 'Noto Sans',
	'settings.font.bricolage': 'Bricolage',
	'settings.font.classic': 'クラシック（Tahoma）',
	'settings.tone': '色調:',
	'settings.tone.paper': '温かみのある紙',
	'settings.tone.yellow': '黄',
	'settings.tone.red': '赤',
	'settings.tone.blue': '青',
	'settings.tone.green': '緑（従来）',
	'settings.designHint': 'すぐに反映され、このブラウザに保存されます。',
	'settings.navOrder': 'メニューの順序',
	'settings.navOrderHint':
		'上部で最初に来るもの。中継中は「ライブ」が点灯します - KGS の順序ではそのとき先頭に移動します。',
	'settings.navOrder.gotv.name': 'GoTV',
	'settings.navOrder.gotv.description': '中継を先に、次に KGS。',
	'settings.navOrder.kgs.name': 'KGS',
	'settings.navOrder.kgs.description':
		'KGS クライアントのように: 観戦、対局、チャット、検索を先に。中継中はライブが先頭になります。',
	'settings.myData': 'マイデータ',
	'settings.design.modern.name': 'モダン',
	'settings.design.modern.description': '明るく落ち着いたデザインで、碁盤と配信が中心です。',
	'settings.design.modernDark.name': 'モダン ダーク',
	'settings.design.modernDark.description':
		'モダンデザインのダーク版 – 夜やシネマモードで目に優しい。',
	'settings.design.oldschoolDark.name': 'クラシック ダーク',
	'settings.design.oldschoolDark.description':
		'夜のクラシック: 同じ枠とボタンの暗いウィンドウ、碁盤は木目のままです。',
	'settings.design.oldschool.name': 'クラシック',
	'settings.design.oldschool.description':
		'昔ながらの囲碁ソフトのように: グレーのウィンドウ、陰影のある石と木目の碁盤。',
	'settings.learnMenu.name': 'メニューに「囲碁を学ぶ」を表示',
	'settings.learnMenu.description':
		'初心者向けの講座です。ルールをすでに知っている場合はチェックを外してください – 進み具合は保存されたままです。',
	'settings.sounds': '対局中の音',
	'settings.soundsHint': '自分の KGS 対局用 – 画面から離れていても対局が進んだことが聞こえます。',
	'settings.sounds.stones.name': '着手音',
	'settings.sounds.stones.description': '毎手、相手の着手でも鳴ります。',
	'settings.sounds.gameStart.name': '対局開始',
	'settings.sounds.gameStart.description':
		'対局が始まるとすぐに澄んだチャイム: 自動対戦、承諾された挑戦、再開した対局。',
	'settings.sounds.countdown.name': '時間切れが近い',
	'settings.sounds.countdown.description':
		'自分の時計の最後の10秒に毎秒ビープ音、最後の3秒は高い音。',
	'settings.sounds.messages.name': 'チャットメッセージ',
	'settings.sounds.messages.description':
		'誰かがあなたに書いたとき: プライベートメッセージまたは進行中の対局のチャット。',
	'settings.sounds.variant': '音: {sound}',
	'settings.sounds.variant.kaya': '榧の碁盤',
	'settings.sounds.variant.thick': '厚い碁盤',
	'settings.sounds.variant.table': '卓上碁盤',
	'settings.sounds.variant.room': '室内の碁盤',
	'settings.sounds.variant.gongChord': '和音付きのゴング',
	'settings.sounds.variant.deepGong': '低いゴング',
	'settings.sounds.variant.bowl': 'シンギングボウル',
	'settings.sounds.variant.bassPulse': 'ベースパルス',
	'settings.sounds.variant.ebowl': '電子ボウル',
	'settings.sounds.variant.pulse': '低いパルス',
	'settings.sounds.variant.katrain': '時計（KaTrain）',
	'settings.sounds.variant.dingDong': 'ピンポン',
	'settings.sounds.variant.smallBowl': '小さなボウル',
	'settings.sounds.variant.twoBowls': '2つのボウル',
	'settings.sounds.variant.drop': 'しずく',
	'settings.sounds.sample': '試聴',
	'settings.streamOnLeave': 'ページ切り替え時のライブ配信',
	'settings.streamOnLeave.hint':
		'上部のバーでページを切り替えたとき、再生中のライブ配信をどうするか。',
	'settings.streamOnLeave.window': '別ウィンドウ',
	'settings.streamOnLeave.window.description':
		'動画と碁盤を専用のウィンドウで表示し、好きな場所や別の画面に移動できます。プレーヤーは一度再起動します。',
	'settings.streamOnLeave.mini': 'GoTV 内の小さなウィンドウ',
	'settings.streamOnLeave.mini.description':
		'GoTV の隅で途切れずに再生を続け、元のページに戻るとカードの中に戻ります。',
	'settings.gameWindows': '対局ウィンドウ',
	'settings.gameWindows.name': '対局を別ウィンドウで開く',
	'settings.gameWindows.description':
		'CGoban と同様: クリックした対局はそれぞれ専用のウィンドウで開き、すでに開いていれば前面に表示されます。メインウィンドウにはリストとチャットが残ります。'
};
