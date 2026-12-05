import type { replay as de } from '../de/replay.ts';
import type { PartialTranslation } from '../types.ts';

// Korean, machine-translated from en/replay.ts (not proofread).
export const replay: PartialTranslation<typeof de> = {
	// shared
	'replay.black': '흑',
	'replay.white': '백',
	'replay.pass': '패스',
	'replay.move': '{move}수',
	'replay.cancel': '취소',

	// SgfReplayView
	'replay.view.koNotice': '패: 바로 되따낼 수 없습니다. 먼저 다른 곳에 두세요(팻감).',
	'replay.view.suicideNotice': '자충: 이 돌은 활로가 없게 됩니다.',
	'replay.view.corsError':
		'SGF를 불러오지 못했습니다. 서버가 직접 요청을 막는 것 같습니다(CORS). 대신 파일을 올리거나 SGF 텍스트를 붙여 넣으세요.',
	'replay.view.exampleError': '결승 대국을 불러오지 못했습니다. 예시를 닫고 다시 여세요.',
	'replay.view.parseError': 'SGF를 읽지 못했습니다: {error}',
	'replay.view.untitled': 'SGF 대국',
	'replay.view.continuationGame': '실전 {point}',
	'replay.view.continuationKataGo': 'KataGo {point}',
	'replay.view.continuationVariation': '변화도 {point}',
	'replay.view.boardLabel': '{move}수 뒤의 바둑판',
	'replay.view.boardLabelPlayers': '{black} 대 {white}, {move}수 뒤의 바둑판',
	'replay.view.colorInParens': '({color})',
	'replay.view.versus': '대',
	'replay.view.captures': '{move}수 · 사석: 흑 {black}, 백 {white}',
	'replay.view.variation': '{move}수부터 변화도 · {color} 차례',
	'replay.view.backToGame': '실전으로 돌아가기',
	'replay.view.removeVariation': '변화도 삭제',
	'replay.view.continueWith': '이어서:',
	'replay.view.comment': '코멘트:',
	'replay.view.resumed': '{move}수부터 이어 봅니다 – 지난번에 멈춘 곳입니다.',
	'replay.view.restart': '처음부터',
	'replay.view.bookmarks': '책갈피',
	'replay.view.bookmarkNote': '{move}수: {note}',
	'replay.view.removeBookmark': '{move}수 책갈피 삭제',
	'replay.view.exportBlocked':
		'KGS에서 대국이 끝난 뒤에만 가능합니다. 진행 중인 대국에는 도움을 주지 않습니다.',
	'replay.view.exportSgf': 'SGF로 저장',
	'replay.view.copyLink': '링크 복사',
	'replay.view.linkCopied': '링크를 복사했습니다',
	'replay.view.linkField': '이 대국 {move}수로 가는 링크',
	'replay.view.linkSelect': '링크가 선택되었습니다. Ctrl+C나 공유로 복사하세요.',
	'replay.view.linkNoFile':
		'공유는 주소에서 불러온 대국만 가능하며, 파일이나 붙여 넣은 SGF는 안 됩니다.',
	'replay.view.linkNoKgs': '공유할 수 없습니다: KGS 대국에는 공개 주소가 없습니다.',
	'replay.view.linkNotPublic': '공유할 수 없습니다: 이 주소는 공개되어 있지 않습니다.',
	'replay.view.addBookmark': '{move}수에 책갈피',
	'replay.view.notePlaceholder': '예: 이 싸움을 이해하지 못하겠다',
	'replay.view.noteLabel': '{move}수 메모',
	'replay.view.save': '저장',
	'replay.view.loadOther': '다른 대국 불러오기',
	'replay.view.load': '대국 불러오기',
	'replay.view.sgfFile': 'SGF 파일:',
	'replay.view.pasteSgf': 'SGF 붙여 넣기:',
	'replay.view.loadButton': '불러오기',
	'replay.view.loadingExample': '결승 대국을 불러오는 중 …',
	'replay.view.unknownError': '알 수 없는 오류',

	// KataGoPanel
	'replay.katago.percent': '{value}%',
	'replay.katago.even': '비슷함',
	'replay.katago.lead': '{color} {points}집 우세',
	'replay.katago.lineComment': 'KataGo 변화도: {point} · 흑 {winRate} · {lead}',
	'replay.katago.compareSame': '실전은 {played} – KataGo의 첫 번째 추천과 같습니다.',
	'replay.katago.compareWorse': '실전은 {played}: KataGo에 따르면 {best}보다 {points}집 나쁩니다.',
	'replay.katago.compareNotListed':
		'실전은 {played} – KataGo의 최선 {count}수에 들지 않습니다. KataGo는 {best}를 선호합니다.',
	'replay.katago.title': 'KataGo 분석',
	'replay.katago.blockedRunning':
		'KataGo는 대국이 끝난 뒤에만 쓸 수 있습니다. 이 대국은 KGS에서 아직 진행 중입니다. 변화도와 책갈피는 지금도 쓸 수 있습니다.',
	'replay.katago.visits': '탐색 수(visits)',
	'replay.katago.visitCount': '탐색 {visits}회',
	'replay.katago.network': '신경망: {name}',
	'replay.katago.smallNetwork': '작은 신경망(b6, 기본 포함)',
	'replay.katago.loadNetwork': '더 강한 신경망 불러오기 …',
	'replay.katago.offHint':
		'브라우저에서 실행되며 아무것도 전송하지 않습니다. 켰을 때만 형세와 더 좋은 수를 보여 줍니다',
	'replay.katago.evaluating': '대국 분석 중 … {total}수 중 {done}수',
	'replay.katago.checking': '의심스러운 수를 KataGo 탐색으로 확인 중 … {total}개 중 {done}개',
	'replay.katago.evaluateGame': '대국 전체 분석',
	'replay.katago.evaluationFailed': '분석 실패: {error}',
	'replay.katago.evaluateHint': '승률 그래프와 가장 큰 실수. 대국의 흐름이 드러납니다',
	'replay.katago.failed': 'KataGo가 분석하지 못했습니다: {error}',
	'replay.katago.unknownError': '알 수 없는 오류',
	'replay.katago.running': 'KataGo가 생각하는 중 … (처음에는 신경망을 불러옵니다)',
	'replay.katago.expected': '· 예상 진행 {line}',
	'replay.katago.layLine': '변화도로 추가',
	'replay.katago.startFailed': 'KataGo를 시작하지 못했습니다',
	'replay.katago.analysisFailed': '분석 실패',

	// GameGraph
	'replay.graph.label': '대국 전체의 흑 승률',
	'replay.graph.valueText': '{move}수, 흑 {percent}퍼센트',
	'replay.graph.legend':
		'위쪽은 흑 우세, 아래쪽은 백 우세 · 그래프를 클릭하면 그 수로 이동 · 실수는 잃은 승률 기준, 집 수는 KataGo 탐색으로 확인; 기본 포함된 작은 신경망은 패싸움에서 부정확합니다',
	'replay.graph.mistakesTitle': '승부를 가른 실수:',
	'replay.graph.mistakeTitle':
		'그 수 직전의 장면 보기 – KataGo가 그곳에서 더 좋은 수를 보여 줍니다',
	'replay.graph.mistake': '{move}수 · {color} {point}: −{winRate}% · −{points}집',

	// RecentReplays
	'replay.recent.justEnded': '방금 끝남 – 대국 복기',
	'replay.recent.title': '최근 {months}개월의 대회 대국',
	'replay.recent.replaySgf': 'SGF 복기',
	'replay.recent.empty': '최근 몇 달 동안의 대회 대국이 없습니다.',

	// RecentlyReplayed
	'replay.recently.title': '최근 복기한 대국',
	'replay.recently.resume': '{move}수부터 이어 보기',
	'replay.recently.bookmarks': { one: '책갈피 {count}개', other: '책갈피 {count}개' },

	// ReplayGameList
	'replay.archive.download': {
		one: '대국 다운로드(ZIP)',
		other: '대국 {count}개 모두 다운로드(ZIP)'
	},
	'replay.archive.loading': '대국 {total}개 중 {done}번째 불러오는 중 …',
	'replay.archive.done': '다운로드 완료: SGF 파일과 대국 목록을 ZIP 파일 하나로.',
	'replay.archive.doneMissing': '다운로드 완료 – {games} 누락, 지금은 OGS가 보내 주지 않았습니다.',
	'replay.archive.error': 'OGS가 대국을 하나도 보내 주지 않았습니다. 나중에 다시 시도하세요.',
	'replay.archive.source': 'OGS(online-go.com)의 대국, GoTV로 다운로드함.',
	'replay.archive.missingList': '불러오지 못함: {games}',
	'replay.games.ogsUnreachable': 'OGS에 연결할 수 없음',
	'replay.games.hide': '대국 숨기기',
	'replay.games.replayCount': { one: '대국 {count}개 복기', other: '대국 {count}개 복기' },
	'replay.games.replay': '대국 복기',
	'replay.games.loading': 'OGS에서 대국을 찾는 중 …',
	'replay.games.error': '대국을 불러오지 못했습니다({error}).',
	'replay.games.retry': '다시 시도',
	'replay.games.none': '아직 끝난 대국을 찾지 못했습니다.',

	// BackupPanel
	'replay.backup.favoriteChannels': {
		one: '즐겨찾는 채널 {count}개',
		other: '즐겨찾는 채널 {count}개'
	},
	'replay.backup.favoriteEvents': {
		one: '즐겨찾는 대회 {count}개',
		other: '즐겨찾는 대회 {count}개'
	},
	'replay.backup.games': { one: '복기한 대국 {count}개', other: '복기한 대국 {count}개' },
	'replay.backup.bookmarks': { one: '책갈피 {count}개', other: '책갈피 {count}개' },
	'replay.backup.variationMoves': {
		one: '변화도 수 {count}개',
		other: '변화도 수 {count}개'
	},
	'replay.backup.settings': { one: '설정 {count}개', other: '설정 {count}개' },
	'replay.backup.setting.design': '디자인',
	'replay.backup.setting.tone': '색조',
	'replay.backup.setting.font': '글꼴',
	'replay.backup.setting.language': '언어',
	'replay.backup.setting.navOrder': '메뉴',
	'replay.backup.setting.sounds': '소리',
	'replay.backup.setting.stoneSound': '착수 소리',
	'replay.backup.setting.startSound': '대국 시작 소리',
	'replay.backup.setting.messageSound': '채팅 메시지 소리',
	'replay.backup.setting.countdownSound': '마지막 몇 초 소리',
	'replay.backup.setting.gameWindows': '대국 창',
	'replay.backup.setting.katago': 'KataGo',
	'replay.backup.noData': '데이터 없음',
	'replay.backup.unknownDate': '알 수 없는 날짜',
	'replay.backup.dateTime': '{date}, {time}',
	'replay.backup.noStorage': '이 브라우저는 데이터를 저장하지 않습니다.',
	'replay.backup.saved': '백업을 저장했습니다: {summary}.',
	'replay.backup.unreadable': '파일을 읽지 못했습니다.',
	'replay.backup.restored': '백업을 복원했습니다. GoTV를 새로고침합니다 …',
	'replay.backup.nothingNew': '복원할 것이 없습니다 – 이 데이터는 이미 있습니다.',
	'replay.backup.title': '내 데이터',
	'replay.backup.hint':
		'즐겨찾기, 책갈피와 변화도가 있는 복기한 대국, 설정 – 이 브라우저에만 저장됩니다. 백업 파일로 다른 기기로 옮길 수 있습니다.',
	'replay.backup.save': '백업 저장',
	'replay.backup.load': '백업 복원 …',
	'replay.backup.pending': '{date}의 백업: {summary}.',
	'replay.backup.restoreHint':
		'복원은 추가만 합니다: 여기 이미 저장된 것은 그대로 남고, 같은 대국은 더 새로운 상태가 우선합니다.',
	'replay.backup.restore': '복원',
	'replay.backup.fileName': 'gotv-backup-{date}.json',
	'replay.backup.errorNotJson': '이 파일은 GoTV 백업이 아닙니다(JSON이 아님).',
	'replay.backup.errorFormat': '이 파일은 GoTV 백업이 아닙니다.',
	'replay.backup.errorVersion': '더 새로운 GoTV 버전의 백업입니다. GoTV를 업데이트하세요.',
	'replay.backup.errorEmpty': '백업에 데이터가 없습니다.',
	'replay.backup.errorTooBig': '백업이 너무 큽니다.',
	'replay.drill.start': '실수 연습하기({count})',
	'replay.drill.startHint': 'GoTV가 실수 직전의 장면을 보여 주면, 더 좋은 수를 찾아보세요.',
	'replay.drill.title': '문제 {count}개 중 {number}번',
	'replay.drill.task':
		'{color} 차례({move}수). 실전에서는 여기서 {lost}집을 잃었습니다. 더 좋은 수를 찾아 바둑판에 두세요.',
	'replay.drill.back': '문제로 돌아가기',
	'replay.drill.revealButton': '정답 보기',
	'replay.drill.checking': 'KataGo가 내 수를 확인하는 중 …',
	'replay.drill.verdict.best': '훌륭합니다 – KataGo의 최선수만큼 좋습니다!',
	'replay.drill.verdict.good': '좋습니다 – KataGo의 최선수보다 {points}집만 나쁩니다.',
	'replay.drill.verdict.better': '실전보다 낫습니다: {lost}집 대신 {points}집 손해.',
	'replay.drill.verdict.notBetter': '실전보다 낫지 않습니다: {points}집 손해(실전: {lost}).',
	'replay.drill.verdict.gameMove': '실전과 같은 수입니다 – {lost}집 손해.',
	'replay.drill.reveal': '실전은 {played}, KataGo는 {best}를 추천합니다.',
	'replay.drill.revealPlayed': '실전은 {played}였습니다.',
	'replay.drill.again': '다시',
	'replay.drill.next': '다음 문제',
	'replay.drill.end': '연습 끝내기',
	'replay.katago.boardValues': '바둑판에 수치 표시',
	'replay.katago.boardValuesHint': '둘 차례인 쪽의 승률과 우세를 원 안에 표시; 끄면: 순위 1–5',
	'replay.katago.winRateFor': '{color} 승률 {winRate}',
	'replay.katago.ownership': '집 지도',
	'replay.katago.ownershipHint':
		'KataGo가 보는 최종 소유자에 따라 각 점을 칠합니다 – 사각형이 클수록 확실; 죽은 돌은 빨간 테두리 사각형',
	'replay.katago.tool': '바둑판 클릭:',
	'replay.katago.toolPlay': '착수',
	'replay.katago.toolRate': '수 평가',
	'replay.katago.toolRegion': '영역 선택',
	'replay.katago.toolRateHint': '빈 점을 클릭: KataGo가 바로 그 수를 평가합니다.',
	'replay.katago.toolRegionHint': '마주 보는 두 모서리를 클릭: KataGo가 그 안에서만 탐색합니다.',
	'replay.katago.region': '{from}–{to} 영역만',
	'replay.katago.regionClear': '바둑판 전체',
	'replay.katago.rated': '평가: {point} · {color} {winRate} · {best}보다 {points}집 손해',
	'replay.katago.continue': '계속 계산',
	'replay.katago.continueHint':
		'KataGo가 표시된 국면을 계속 분석합니다 (최대 12,800 방문). 수치가 더 정확해집니다. 컴퓨터를 계속 사용합니다.',
	'replay.katago.continuing': '계속 계산 중 …',
	'replay.katago.networkKept': '(이 브라우저에 저장됨)',
	'replay.katago.networkNotKept': '(저장할 수 없음 – 페이지를 닫을 때까지 유효)',
	'replay.katago.useSmallNetwork': '작은 네트워크 사용',
	'replay.graph.summary': {
		one: '실수 {count}개, 합계 {points}집',
		other: '실수 {count}개, 합계 {points}집'
	},
	'replay.graph.previousMistake': '‹ 이전 실수',
	'replay.graph.nextMistake': '다음 실수 ›',
	'replay.graph.previousMistakeKey': 'Page Up 키',
	'replay.graph.nextMistakeKey': 'Page Down 키',
	'replay.tree.label': '기보 트리: 실전과 변화',
	'replay.tree.suggestion': 'KataGo 추천 {rank}, {move}수 – 클릭하면 변화를 추가',
	'replay.tree.resize': '트리 높이 – 끌거나 화살표 키 사용',
	'replay.tree.zoom': '트리의 돌 크기',
	'replay.tree.zoomIn': '트리 크게 (Ctrl + 휠로도)',
	'replay.tree.zoomOut': '트리 작게 (Ctrl + 휠로도)',
	'replay.tree.keys': '기보 트리 – Tab으로 들어가고 ↑/↓ 변화 전환, ←/→ 한 수 뒤로/앞으로',
	'replay.tree.markMistake': '확인된 실수',
	'replay.tree.markComment': '코멘트',
	'replay.tree.markBookmark': '책갈피',
	'replay.tree.start': '시작',
	'replay.tree.move': '{move}수, {color}',
	'replay.graph.confirmedTitle': {
		one: '확인된 실수 (KataGo가 가장 의심스러운 {count}수를 탐색으로 확인):',
		other: '확인된 실수 (KataGo가 가장 의심스러운 {count}수를 탐색으로 확인):'
	},
	'replay.graph.checkedNone': {
		one: '확인한 {count}수 중 2집 이상 손해는 확인되지 않았습니다.',
		other: '확인한 {count}수 중 2집 이상 손해는 확인되지 않았습니다.'
	},
	'replay.graph.nothingChecked': '눈에 띄는 수가 없어 KataGo가 확인할 것이 없었습니다.',
	'replay.moments.title': '학습 포인트 {number} / {count}',
	'replay.moments.start': '복기 – 학습 포인트 3개:',
	'replay.moments.side.black': {
		one: '흑 ({count})',
		other: '흑 ({count})'
	},
	'replay.moments.side.white': {
		one: '백 ({count})',
		other: '백 ({count})'
	},
	'replay.moments.side.both': {
		one: '양쪽 ({count})',
		other: '양쪽 ({count})'
	},
	'replay.moments.startHint':
		'확인된 가장 큰 실수: 먼저 직접 두고, 실전과 KataGo를 비교한 뒤 복습용으로 저장',
	'replay.moments.compare': '비교:',
	'replay.moments.showGame': '실전 보기',
	'replay.moments.showKataGo': 'KataGo 보기',
	'replay.moments.gameLine': '실전: {moves}',
	'replay.moments.kataGoLine': 'KataGo: {moves}',
	'replay.moments.keep': '복습용으로 저장',
	'replay.moments.kept': '저장됨 ✓ – 저장 해제',
	'replay.moments.done': {
		one: '복기 완료: 학습 포인트 {count}개, 저장 {kept}개.',
		other: '복기 완료: 학습 포인트 {count}개, 저장 {kept}개.'
	},
	'replay.moments.keptTitle': '복습용으로 저장:',
	'replay.moments.keptEntry': '{move}수 · {color} · −{points}',
	'replay.moments.forget': '{move}수 저장 해제',
	'replay.moments.listTitle': '복습용으로 저장',
	'replay.moments.noAddress':
		'이 대국에는 주소가 없어 직접 다시 불러올 때만 열리며, 그 국면은 KataGo 창에 표시됩니다.',
	'replay.moments.next': '다음 학습 포인트',
	'replay.moments.end': '복기 끝내기'
};
