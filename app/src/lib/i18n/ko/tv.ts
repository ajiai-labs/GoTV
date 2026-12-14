import type { tv as de } from '../de/tv.ts';
import type { PartialTranslation } from '../types.ts';

// Korean, machine-translated from en/tv.ts (not proofread).
export const tv: PartialTranslation<typeof de> = {
	// Shared
	'tv.cancel': '취소',
	'tv.onAirPlanned': '지금 방송 중(예정)',

	// BroadcastCard: status line of the boards (list metadata)
	'tv.status.oneRunning': '대국 진행 중',
	'tv.status.onePaused': '대국 일시 중지',
	'tv.status.oneAdjourned': '대국 봉수',
	'tv.status.oneOver': '종국',
	'tv.status.running': { one: '대국 {count}개 진행 중', other: '대국 {count}개 진행 중' },
	'tv.status.paused': { one: '대국 {count}개 일시 중지', other: '대국 {count}개 일시 중지' },
	'tv.status.adjourned': { one: '대국 {count}개 봉수', other: '대국 {count}개 봉수' },
	'tv.status.over': { one: '대국 {count}개 종국', other: '대국 {count}개 종국' },
	'tv.status.move': '{move}수',

	// BroadcastCard: title above the boards
	'tv.broadcast.recordingTitle': '복기할 결승 대국 · 녹화',
	'tv.broadcast.boardsKgsOgs': '중계 바둑판(KGS + OGS)',
	'tv.broadcast.boardsOn': { one: '{source}의 바둑판', other: '{source}의 바둑판 {count}개' },
	'tv.broadcast.ogsOnStreamOpen': '방송을 열면 OGS 바둑판을 볼 수 있습니다',
	'tv.broadcast.ogsAvailable': 'OGS 바둑판 있음',
	'tv.broadcast.ogsLoading': 'OGS 바둑판을 불러오는 중 …',
	'tv.broadcast.ogsAppears': '대국이 시작되면 OGS 바둑판이 나타납니다',
	'tv.broadcast.noKgsStreamOnly': 'KGS 바둑판 없음 – 방송만',
	'tv.broadcast.noKgsBoard': '지금 접속 중인 해당 KGS 바둑판 없음',
	'tv.broadcast.boardOnly': '바둑판만',
	'tv.broadcast.showVideo': '영상 보기',
	'tv.broadcast.close': '중계 닫기',
	'tv.broadcast.openBoard': '바둑판 열기',
	'tv.broadcast.openBoards': '바둑판 열기',
	'tv.broadcast.ogsFailed': 'OGS 바둑판을 불러오지 못했습니다: {error}',
	'tv.broadcast.recordingHint': '“방송 불러오기”를 누르면 영상 옆에 바둑판이 나타납니다.',

	// BroadcastCard: how fresh the OGS board is
	'tv.ogsStatus.staleSince': 'OGS 연결 끊김 – 마지막 업데이트 {time}({error})',
	'tv.ogsStatus.stale': 'OGS 연결 끊김({error})',
	'tv.ogsStatus.over': '종국 – 같은 대국자의 다음 대국이 자동으로 나타납니다',
	'tv.ogsStatus.liveDelayed': '라이브 – 바둑판 {seconds}초 지연',
	'tv.ogsStatus.live': '라이브 – 착수가 바로 나타납니다',
	'tv.ogsStatus.polling': '몇 초마다 바둑판을 확인합니다',

	// BroadcastCard: board delay
	'tv.delay.label': '바둑판 지연',
	'tv.delay.off': '끔',
	'tv.delay.earlier': '바둑판 {seconds}초 앞당기기',
	'tv.delay.later': '바둑판 {seconds}초 늦추기',
	'tv.delay.sync': '지금 영상에서: {move}수',
	'tv.delay.syncWait': '맞추기: 다음 수를 기다리는 중 …',
	'tv.delay.syncHint': '영상에서 이 수가 놓이는 순간 클릭하세요. GoTV가 지연 시간을 맞춥니다.',
	'tv.delay.syncOther': '다른 수 …',
	'tv.delay.syncPick': '지금 영상에 나오는 수는 무엇인가요?',
	'tv.delay.syncMove': '{move}수',
	'tv.delay.synced': '지연 시간을 {seconds}초로 설정했습니다',

	// BroadcastCard: assigning an OGS game link
	'tv.link.assign': 'OGS 대국 링크 연결',
	'tv.link.remove': '링크 삭제',
	'tv.link.inputLabel': 'OGS 대국 링크',
	'tv.link.submit': '연결',
	'tv.link.invalid': 'OGS 대국 링크가 아닙니다. 형식: https://online-go.com/game/…',

	// BroadcastCard: divider and Kinomodus
	'tv.split.resize': '영상과 바둑판 크기 조절',
	'tv.split.valueText': '영상 {percent}퍼센트',
	'tv.split.label': '방송과 바둑판의 비율',
	'tv.split.stream': '방송',
	'tv.split.board': '바둑판',
	'tv.cinema.enter': '시네마 모드',
	'tv.cinema.exit': '시네마 모드 끝내기(Esc)',
	'tv.cinema.showChat': '채팅 보기',
	'tv.cinema.hideChat': '채팅 숨기기',

	// CinemaExample
	'tv.example.title': 'GoTV 체험하기',
	'tv.example.subtitle': '예시 · 녹화, 실시간 대국 아님',
	'tv.example.eventName': '2026 유럽선수권 결승 · Andrii Kravets 대 Ali Jabarin',
	'tv.example.eventNotes':
		'EGF 채널은 현재 방송이나 오프라인 화면을 보여 줍니다. 복기 바둑판은 지난 결승을 보여 주며 영상과 따로 움직입니다.',
	'tv.example.sourceBefore': '대국 출처:',
	'tv.example.sourceLink': 'EGF 공식 기보 보관소',

	// StreamEmbed
	'tv.stream.noVideo': '이 대회에는 등록된 영상 방송이 없습니다.',
	'tv.stream.cannotEmbedOn': '이 방송은 직접 삽입할 수 없습니다({platform}).',
	'tv.stream.cannotEmbed': '이 방송은 직접 삽입할 수 없습니다.',
	'tv.stream.openTournamentPage': '대회 페이지 열기',
	'tv.stream.openExternally': '외부에서 열기',
	'tv.stream.placeholder':
		'방송은 공식 {platform} 플레이어로 삽입됩니다. GoTV는 클릭한 뒤에야 {platform}에 연결합니다.',
	'tv.stream.channelHint': '채널이 지금 방송 중이 아니면 플레이어에 오프라인이라고 표시됩니다.',
	'tv.mini.board': '바둑판',
	'tv.mini.boardWaiting': '대국이 시작되면 바둑판이 나타납니다.',
	'tv.mini.boardDelayed': '바둑판은 설정한 지연 시간 뒤에 나타납니다 …',
	'tv.mini.popOut': '별도 창으로',
	'tv.mini.popOutHint':
		'방송을 별도 창으로 엽니다. 다른 화면으로 옮길 수도 있습니다. 플레이어가 한 번 다시 시작됩니다.',
	'tv.mini.window': '방송',
	'tv.mini.windowGone': '이 중계는 더 이상 없습니다.',
	'tv.mini.delay': '바둑판이 서버보다 {seconds}초 늦음',
	'tv.mini.gameAt': '대국은 {move}수까지 진행',
	'tv.mini.delayLess': '−5초',
	'tv.mini.delayMore': '+5초',
	'tv.mini.load': '방송 불러오기',
	'tv.mini.loadHint': '방송은 {platform}에서 옵니다 – 클릭한 뒤에만 불러옵니다.',
	'tv.stream.loadInWindow': '별도 창으로 불러오기',
	'tv.mini.back': '방송으로 돌아가기',
	'tv.mini.close': '방송 끄기',
	'tv.mini.move': '방송 옮기기 (끌기 또는 화살표 키)',
	'tv.mini.resize': '크기 바꾸기 (끌기 또는 화살표 키)',
	'tv.stream.load': '방송 불러오기',

	// StreamChat
	'tv.streamChat.show': '{platform} 채팅 보기',
	'tv.streamChat.hide': '{platform} 채팅 숨기기',
	'tv.streamChat.hint': '{platform} 채팅을 불러옵니다. 글을 쓰려면 {platform} 로그인이 필요합니다',
	'tv.streamChat.frameTitle': '채팅: {title}',

	// TvSourceBadge
	'tv.source.ogs': 'online-go.com(OGS)의 바둑판',
	'tv.source.kgs': 'KGS Go Server의 바둑판',

	// TvGamePanel
	'tv.panel.over': '종국',
	'tv.panel.overWithScore': '종국: {score}',
	'tv.panel.loading': '{source}에서 바둑판을 불러오는 중 …',
	'tv.panel.delayWaiting': '지연된 영상보다 앞서지 않도록 바둑판은 {seconds}초 뒤에 시작합니다.',
	'tv.panel.tabs': '대국',
	'tv.panel.chat': '채팅',
	'tv.panel.info': '정보',
	'tv.panel.observerCount': { one: '관전자 {count}명', other: '관전자 {count}명' },
	'tv.panel.gameInfo': '대국 정보',
	'tv.panel.observers': '관전자',
	'tv.panel.gameChat': '{source} 대국 채팅',
	'tv.panel.noMessages': '아직 채팅 메시지가 없습니다.',
	'tv.panel.chatLoading': '채팅을 불러오는 중 …',

	// BoardPreviewGrid
	'tv.preview.boardAfterClick': '클릭하면 바둑판 표시',
	'tv.preview.over': '종국',
	'tv.preview.move': '{move}수',
	'tv.preview.running': '진행 중',

	// OfflineNotice
	'tv.offline':
		'오프라인 · 복기와 KataGo는 계속 쓸 수 있습니다. 전에 연 대회 대국도 포함됩니다. 방송, 실시간 바둑판, 새 일정 데이터에는 인터넷이 필요합니다.',

	// FavoriteStar
	'tv.favorite.remove': '{name}을(를) 내 GoTV에서 빼기',
	'tv.favorite.add': '{name}을(를) 내 GoTV에 추가',

	// MyGoTv
	'tv.my.title': '내 GoTV',
	'tv.my.blocked': '브라우저에서 알림이 차단되어 있습니다',
	'tv.my.remind': '10분 전에 알림(GoTV가 열려 있는 동안)',
	'tv.my.hint': '채널과 대회에 ☆ 표시를 하세요. 그러면 다음 일정과 함께 여기에 나타납니다.',
	'tv.my.toChannels': '채널로',
	'tv.my.kindChannel': '채널',
	'tv.my.kindEvent': '대회',
	'tv.my.now': '지금 방송 중',
	'tv.my.nextPlanned': '다음 방송 {when}(예정)',
	'tv.my.noTime': '정해진 방송 시간 없음',
	'tv.my.today': '오늘 {time}',
	'tv.my.dayTime': '{day} {time}',

	// reminders.ts (browser notification)
	'tv.reminder.planned': '정규 방송 시간 {time}(예정)',
	'tv.reminder.starts': '{time}에 시작',

	// ChannelsView
	'tv.channels.favorites': '★ 즐겨찾기',
	'tv.channels.players': '기사',
	'tv.channels.organizations': '협회와 대회',
	'tv.channels.loading': '채널을 불러오는 중 …',
	'tv.channels.error': '채널을 불러오지 못했습니다(events.json에 연결할 수 없음).',
	'tv.channels.retry': '다시 시도',
	'tv.channels.empty': '등록된 채널이 없습니다.',

	// ChannelCard
	'tv.channel.schedule': '정규 방송 시간: {schedule}(독일 시간)',
	'tv.channel.openOn': '{platform}에서 열기(채팅 포함)',
	'tv.channel.youtubeHint': '채팅, 좋아요, 구독은 YouTube에서 직접 하세요.',

	// ChannelWeek
	'tv.week.title': '주간 편성표 · 정규 방송 시간(독일 시간, 예정)',
	'tv.week.today': '{day}(오늘)',
	'tv.week.running': '(지금 방송 중)',
	'tv.weekday.1': '월요일',
	'tv.weekday.2': '화요일',
	'tv.weekday.3': '수요일',
	'tv.weekday.4': '목요일',
	'tv.weekday.5': '금요일',
	'tv.weekday.6': '토요일',
	'tv.weekday.7': '일요일',

	// model/tvChannels.ts: week plan and fixed air times ("Sundays 10:30")
	'tv.weekdayShort.1': '월',
	'tv.weekdayShort.2': '화',
	'tv.weekdayShort.3': '수',
	'tv.weekdayShort.4': '목',
	'tv.weekdayShort.5': '금',
	'tv.weekdayShort.6': '토',
	'tv.weekdayShort.7': '일',
	'tv.weekdays.1': '매주 월요일',
	'tv.weekdays.2': '매주 화요일',
	'tv.weekdays.3': '매주 수요일',
	'tv.weekdays.4': '매주 목요일',
	'tv.weekdays.5': '매주 금요일',
	'tv.weekdays.6': '매주 토요일',
	'tv.weekdays.7': '매주 일요일',
	'tv.schedule.slot': '{weekdays} {time}',

	// model/OgsTvSource.ts: errors shown at the OGS board
	'tv.ogs.playerNotFound': 'OGS 기사를 찾을 수 없음: {name}',
	'tv.ogs.unreachable': 'OGS에 연결할 수 없음',
	'tv.ogs.boardUnreachable': 'OGS 바둑판에 연결할 수 없음',
	'tv.videos.title': '채널의 새 영상',
	'tv.videos.onYouTube': 'YouTube에서',
	'tv.kgsNow.title': '지금 KGS에서',
	'tv.kgsNow.hint':
		'진행 중인 KGS 대회 대국과 KGS가 중계하는 대국 – 방송이나 일정 항목이 없어도 표시합니다.',
	'tv.kgsNow.tournament': '대회',
	'tv.kgsNow.broadcast': '중계',
	'tv.kgsNow.unknownRoom': '알 수 없는 대화방',
	'tv.kgsNow.boards': { one: '바둑판 {count}개', other: '바둑판 {count}개' },
	'tv.kgsNow.toBoards': '바둑판 모아보기로',
	'tv.kgsNow.boardsAdded': {
		one: '바둑판 {count}개를 바둑판 모아보기에 넣었습니다.',
		other: '바둑판 {count}개를 바둑판 모아보기에 넣었습니다.'
	},
	'tv.kgsNow.boardsFull': {
		one: '바둑판 모아보기가 가득 찼습니다 – 바둑판 {count}개만 더 들어갔습니다.',
		other: '바둑판 모아보기가 가득 찼습니다 – 바둑판 {count}개만 더 들어갔습니다.'
	},
	'tv.broadcast.analyse': '영상 숨기기 – KataGo로 분석'
};
