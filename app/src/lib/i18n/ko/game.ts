import type { game as de } from '../de/game.ts';
import type { PartialTranslation } from '../types.ts';

// Korean, machine-translated from en/game.ts (not proofread).
export const game: PartialTranslation<typeof de> = {
	// Shared
	'game.move': '{move}수',
	'game.more': '더 보기',
	'game.color.white': '백',
	'game.color.black': '흑',

	// GameScreen
	'game.screen.over': '종국',
	'game.screen.overWithScore': '종국: {score}',
	'game.screen.closeWindow': '창 닫기',
	'game.screen.ownWindow': '별도 창',
	'game.screen.ownWindowHint': 'CGoban처럼 대국을 별도 창으로 표시',
	'game.screen.ownWindowRefused':
		'브라우저가 창을 열지 않았습니다. GoTV의 팝업을 허용하고 다시 시도하세요.',
	'game.screen.back': '뒤로',
	'game.screen.board': '바둑판',
	'game.screen.broadcast': '중계',
	'game.screen.live': '라이브: {name}',
	'game.screen.analyze': 'KataGo로 분석',
	'game.screen.splitter': '바둑판 크게 또는 작게',
	'game.screen.splitterValue': '바둑판 너비 {width}픽셀',
	'game.replay.discuss': '상대와 복기',
	'game.review.tools': '도구',
	'game.review.toolStone': '돌 놓기',
	'game.review.toolTriangle': '삼각형',
	'game.review.toolSquare': '사각형',
	'game.review.toolCircle': '원',
	'game.review.toolCross': 'X 표시',
	'game.review.toolLabel': '글자',
	'game.review.giveTo': '진행권 넘기기 …',
	'game.review.give': '진행권 넘기기',
	'game.review.takeBack': '진행권 되찾기',
	'game.review.save': 'KGS 기보 보관함에 저장',
	'game.review.saved': 'KGS 기보 보관함에 저장됨',
	'game.review.saving': '저장 중 …',
	'game.review.saveAgain': '다시 저장',
	'game.review.saveFailed': '저장되지 않음 – KGS가 확인하지 않았습니다.',
	'game.review.youControl': '진행권이 나에게 있습니다: 여기 있는 모두가 내 착수와 이동을 봅니다.',
	'game.review.control': '진행권: {name}',
	'game.screen.waiting':
		'{name}을(를) 기다리는 중입니다. 상대가 접속해 있으면 KGS가 이미 알렸고, 대국은 여기서 이어집니다. 오지 않으면 대국을 닫고 나중에 다시 시도하세요.',
	'game.screen.closeWaiting': '대국 닫기 …',
	'game.screen.adjourned':
		'대국 보류 – 연결이 끊겨 KGS가 대국을 중단했습니다. ‘계속’을 누르면 다시 불러오고 상대에게 알립니다.',
	'game.screen.resume': '계속',
	'game.screen.moveFailed': '착수가 KGS에 전달되지 않았습니다. 연결이 돌아오면 다시 두세요.',
	'game.screen.splitterFitValue': '바둑판 너비 {width}픽셀, 사이드바 {side}픽셀',
	'game.screen.tabs': '보기',
	'game.screen.tabChat': '채팅',
	'game.screen.tabInfo': '정보',
	'game.screen.observers': { one: '관전자 {count}명', other: '관전자 {count}명' },

	// GameMoreMenu
	'game.moreMenu.downloadSgf': 'SGF 다운로드',
	'game.moreMenu.openEidoGo': 'EidoGo에서 열기',
	'game.moreMenu.gameInfo': '대국 정보',
	'game.estimate.title': '형세 판단',
	'game.estimate.boardLabel': '예상 집이 표시된 바둑판',
	'game.estimate.working': '계산 중 …',
	'game.estimate.even': '거의 비슷함',
	'game.estimate.leads': '{color} 약 {points}집 우세',
	'game.estimate.points': '{points}집',
	'game.estimate.pointsKomi': '{points}집(덤 {komi} 포함)',
	'game.estimate.noBoard': '이 대국에는 아직 바둑판이 없습니다.',
	'game.estimate.note':
		'AI 없이 여러 무작위 대국으로 낸 대략적인 추정입니다. 작은 돌: 그 점이 누구 집일 가능성이 큰지, 흐린 돌: 죽은 것으로 보이는 돌. 열린 곳은 일부만 셉니다. 큰 사활 싸움에서는 자주 틀립니다.',
	'game.moreMenu.localCopy': '로컬에서 보기',
	'game.moreMenu.copyToRoom': '대국 복사 …',
	'game.moreMenu.copyText':
		'KGS가 대국의 사본을 복기로 내 대화방 중 하나에 만듭니다. 그곳에서 수를 시험해 보고 다른 사람과 의견을 나눌 수 있습니다.',
	'game.moreMenu.copyRoom': '대화방',
	'game.moreMenu.copySend': '복사',
	'game.moreMenu.copySent': '사본을 만드는 중입니다. 잠시 후 “관전”에서 열립니다.',
	'game.moreMenu.copyNoRoom': '들어가 있는 대화방이 없습니다. 먼저 “채팅”에서 대화방에 입장하세요.',
	'game.moreMenu.size': '크기',
	'game.moreMenu.id': 'ID',
	'game.moreMenu.date': '날짜',
	'game.moreMenu.result': '결과',
	'game.moreMenu.propBlack': '{label}(흑)',
	'game.moreMenu.propWhite': '{label}(백)',
	'game.moreMenu.annotator': '해설',
	'game.moreMenu.copyright': '저작권',
	'game.moreMenu.event': '대회',
	'game.moreMenu.place': '장소',
	'game.moreMenu.playerTeam': '팀',
	'game.moreMenu.round': '라운드',
	'game.moreMenu.source': '출처',
	'game.moreMenu.transcriber': '기보 입력',

	// GamePlayActions
	'game.play.group': '대국',
	'game.play.done': '완료',
	'game.play.pass': '패스',
	'game.play.undoTitle': '상대에게 마지막 수 무르기를 요청',
	'game.play.undo': '무르기',
	'game.play.confirmResign': '정말 돌을 던질까요?',
	'game.play.resignYes': '네, 기권합니다',
	'game.play.keepPlaying': '계속 두기',
	'game.play.resign': '돌 던지기',
	'game.play.addOneMinute': '1분 주기',
	'game.play.addFiveMinutes': '5분 주기',
	'game.play.leave': '대국 나가기',
	'game.play.leaveTitle': '대국이 끝나지 않음',
	'game.play.leaveText':
		'대국이 아직 끝나지 않았습니다. 지금 나가면 상대가 기다리게 됩니다. 나중에 “대국”에서 이어 둘 수 있습니다.',
	'game.play.leaveAdjourned':
		'상대가 지금 없습니다. “나가기”를 누르면 대국이 닫히지만 “끝나지 않은 대국”에 남아 있어 나중에 다시 시도할 수 있습니다. “돌 던지기”를 누르면 대국이 완전히 끝납니다.',
	'game.play.leaveYes': '나가기',
	'game.play.leaveBack': '대국으로 돌아가기',

	// GamePlayersInfo, GamePlayersList
	'game.players.owner': '대국 소유자',
	'game.players.captures': { one: '사석 {count}', other: '사석 {count}' },
	'game.players.winnerBadge': '✓ 승자',
	'game.players.winnerPrefix': '승자: ',

	// GameChat
	'game.chat.start': '대국 시작',

	// GameInfo
	'game.info.name': '이름',
	'game.info.type': '종류',
	'game.info.handicap': '치석',
	'game.info.komi': '덤',
	'game.info.time': '시간',
	'game.info.rules': '규칙',
	'game.info.room': '대화방',

	// BoardContainer (the board's text for screen readers)
	'game.board.labelPlayers': '바둑판 {white}(백) 대 {black}(흑), {move}수',
	'game.board.labelOne': '바둑판 {name}, {move}수',
	'game.board.label': '바둑판, {move}수',

	// GameRulesDisplay, GameTimeSystem
	'game.rules.komi': '덤 {komi}',
	'game.time.seconds': '{n}초',
	'game.time.minutes': '{n}분',
	'game.time.minutesSeconds': '{m}:{s}분',
	'game.time.hours': '{n}시간',
	'game.time.canadian': '{time}에 {stones}수',
	'game.access.private': '비공개 대국 – 초대받은 관전자만',
	'game.access.subscribers': 'KGS Plus 구독자 전용',
	'game.time.none': '시간 제한 없음',
	'game.time.absolute': '절대 시간',
	'game.time.veryFast': '아주 빠름',
	'game.time.fast': '빠름',
	'game.time.slow': '느림',

	// GameUndoPrompt
	'game.undo.request': '무르기 요청이 왔습니다.',
	'game.undo.allow': '허락',
	'game.undo.decline': '거절',

	// GameReplaySuggestion
	'game.replay.over': '종국.',
	'game.replay.replay': '복기',
	'game.replay.review': 'KataGo로 복기',
	'game.replay.close': '닫기',

	// GameTypeIcon
	'game.typeIcon.free': '친선 대국',
	'game.typeIcon.ranked': '랭크 대국',
	'game.typeIcon.tournament': '대회 대국',
	'game.typeIcon.subscribers': 'KGS Plus 구독자 전용',
	'game.typeIcon.private': '비공개 대국',

	// gameText.ts: the original English texts of the game logic
	'game.result.black': '흑',
	'game.result.white': '백',
	'game.result.resign': '불계',
	'game.result.time': '시간',
	'game.result.forfeit': '기권',
	'game.result.unknown': '알 수 없음',
	'game.result.unfinished': '미완료',
	'game.result.noResult': '결과 없음',
	'game.type.challenge': '도전',
	'game.type.demonstration': '해설',
	'game.type.review': '복기',
	'game.type.rengoReview': '렌고 복기',
	'game.type.teaching': '지도',
	'game.type.simul': '다면기',
	'game.type.rengo': '렌고',
	'game.type.free': '친선',
	'game.type.ranked': '랭크',
	'game.type.tournament': '대회',
	'game.ruleset.japanese': '일본식',
	'game.ruleset.chinese': '중국식',
	'game.ruleset.aga': 'AGA',
	'game.ruleset.newZealand': '뉴질랜드식',
	'game.action.blackPassed': '흑 패스',
	'game.action.whitePassed': '백 패스',
	'game.action.gameOver': '종국: {result}'
};
