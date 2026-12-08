import type { app as de } from '../de/app.ts';
import type { PartialTranslation } from '../types.ts';

// Korean, machine-translated from en/app.ts (not proofread).
export const app: PartialTranslation<typeof de> = {
	// Navigation (routes/+layout.svelte)
	'app.nav.live': '라이브',
	'app.nav.calendar': '일정',
	'app.nav.channels': '채널',
	'app.nav.replay': '복기',
	'app.nav.watch': '관전',
	'app.nav.play': '대국',
	'app.nav.chat': '채팅',
	'app.nav.search': '검색',
	'app.nav.liveNow': '지금 중계 중',
	'app.layout.home': 'GoTV, 라이브로',
	'app.layout.areas': '메뉴',
	'app.layout.login': '로그인',
	'app.layout.settings': '설정',
	'app.layout.github': 'GitHub의 GoTV',
	'app.layout.mainGone': 'GoTV 메인 창이 닫혔습니다. 대국은 여기서 계속됩니다.',
	'app.layout.openMain': '메인 창 열기',
	'app.layout.openProject': '오픈 프로젝트입니다. 버그 제보와 아이디어를 환영합니다.',

	// HomeScreenHint (web version on iPad and iPhone)
	'app.homeHint.title': '앱으로 쓰는 GoTV',
	'app.homeHint.text':
		'공유 {icon}를 누른 다음 “홈 화면에 추가”를 누르세요. 그러면 GoTV가 주소창 없이 앱처럼 열립니다.',
	'app.homeHint.close': '안내 닫기',

	// Live (routes/+page.svelte)
	'app.live.pageTitle': '라이브 – GoTV',
	'app.live.streamFromChat': '채팅에서 연 방송',
	'app.live.closeStream': '방송 닫기',
	'app.live.noKgsBoard': '이 방송에 연결된 KGS 바둑판이 없습니다.',
	'app.live.loading': '중계를 불러오는 중 …',
	'app.live.runningNow': '지금 진행 중',
	'app.live.noBroadcast': '지금은 중계가 없습니다.',
	'app.live.calendarError': '일정을 불러오지 못했습니다(events.json에 연결할 수 없음).',
	'app.live.nextEvent': '다음 일정:',
	'app.live.toCalendar': '일정으로',
	'app.live.onAirNow': '지금 채널에서 방송 중(예정):',
	'app.live.toChannels': '채널로',

	// Kanäle, Nachspielen, Beobachten (pages)
	'app.channels.pageTitle': '채널 – GoTV',
	'app.channels.title': '채널',
	'app.replay.pageTitle': '복기 – GoTV',
	'app.replay.title': '복기',
	'app.replay.back': '뒤로',
	'app.watch.pageTitle': '관전 – GoTV',
	'app.watch.title': '대국 관전',
	'app.myTeam.title': '내 팀',
	'app.myTeam.howTo': '사용 방법',
	'app.myTeam.howTo1': '“팀 기능 켜기”에 체크하세요.',
	'app.myTeam.howTo2':
		'선수 추가: 대국 메뉴에서 도전을 클릭 → “NAME을 내 팀에 추가”, 또는 이름(프로필)을 클릭 → “내 팀에 추가”. 접속하지 않은 팀원은 아래에 직접 입력하세요.',
	'app.myTeam.howTo3':
		'내 이름도 포함됩니다. 팀 경기에서 쓰는 KGS 계정입니다. 모두 네 명, 순서는 상관없습니다.',
	'app.myTeam.howTo4':
		'경기 당일 아래의 “경기일”을 켜세요. 그러면 GoTV가 팀원의 대국이 시작될 때마다 바둑판 모아보기로 가져옵니다. 네 이름 중 하나로 로그인해 있는 동안에만 동작합니다.',
	'app.myTeam.enable': '팀 기능 켜기',
	'app.myTeam.enableHint':
		'도전과 선수 프로필에 “내 팀에 추가”를, 여기에 “경기일” 스위치를 표시합니다. 꺼도 이름은 저장된 채로 남습니다.',
	'app.myTeam.add': '내 팀에 추가',
	'app.myTeam.remove': '내 팀에서 빼기',
	'app.myTeam.addName': '{name}을(를) 내 팀에 추가',
	'app.myTeam.removeName': '{name}을(를) 내 팀에서 빼기',
	'app.myTeam.notMine':
		'팀에 등록된 이름으로 로그인하지 않았습니다. 이 경우 GoTV는 대국을 가져오지 않습니다.',
	'app.myTeam.player': '선수 {number}',
	'app.myTeam.invalid': '올바른 KGS 이름이 아닙니다(영문자와 숫자, 최대 10자): {names}',
	'app.myTeam.matchDay': '경기일 – 대국을 바둑판 모아보기로 자동으로 가져오기',
	'app.myTeam.matchDayHint':
		'오늘만 적용됩니다. 바둑판 모아보기가 닫혀 있으면 위쪽 알림을 한 번 클릭하면 됩니다.',
	'app.myTeam.needsWindows': '“대국을 별도 창으로 열기”가 필요합니다(설정, 아래쪽).',
	'app.myTeam.matchDayOn': '경기일',
	'app.myTeam.waiting': {
		one: '내 팀이 대국 중: 새 바둑판 1개',
		other: '내 팀이 대국 중: 새 바둑판 {count}개'
	},
	'app.myTeam.open': '바둑판 모아보기로',
	'app.myTeam.dismiss': '가져오지 않기',
	'app.myTeam.full': {
		one: '바둑판 모아보기가 가득 찼습니다. 바둑판 1개가 빠졌습니다.',
		other: '바둑판 모아보기가 가득 찼습니다. 바둑판 {count}개가 빠졌습니다.'
	},
	'app.myTeam.notifyTitle': '{name} 님이 지금 KGS에서 대국 중입니다',
	'app.myTeam.notifyBody': '내 팀 – GoTV에서 “바둑판 모아보기로”를 클릭하세요',

	// Spielen (routes/spielen)
	'app.play.pageTitle': '대국 – GoTV',
	'app.play.title': '대국',
	'app.play.createChallenge': '도전 만들기',
	'app.play.challenge': '도전',
	'app.play.loadingChallenge': '도전을 불러오는 중 …',
	'app.play.unfinished': '끝나지 않은 대국',
	'app.play.resumeTitle': '끝나지 않은 대국',
	'app.play.openChallenges': '열린 도전',

	// Konto (routes/konto)
	'app.account.pageTitle': '계정 – GoTV',
	'app.account.title': '계정',
	'app.account.loggedIn': 'KGS에 로그인됨',
	'app.account.viewProfile': '프로필 보기',
	'app.account.logout': '로그아웃',
	'app.account.about': 'GoTV 정보',
	'app.account.version': '버전 {version}',
	'app.account.sendFeedback': '의견 보내기',
	'app.account.kgsWebsite': 'KGS 공식 웹사이트',
	'app.account.origin':
		'GoTV는 Justin Kramer의 Shin KGS(MIT 라이선스)에서 출발했습니다. 공식 KGS 클라이언트가 아니며 KGS Go Server의 일부도 아닙니다.',

	// Suche (routes/suche)
	'app.search.pageTitle': '검색 – GoTV',
	'app.search.title': '검색',
	'app.search.userName': '사용자 이름',
	'app.search.found': '찾은 기사',

	// KGS login (LoginForm, KgsGate, OfflineAlert, kgsText.ts)
	'app.login.title': 'KGS 로그인',
	'app.login.unreachable': 'KGS에 연결할 수 없습니다. 다시 시도하거나 인터넷 연결을 확인하세요.',
	'app.login.password': '비밀번호',
	'app.login.savePassword': '이 브라우저에 비밀번호 저장',
	'app.login.loggingIn': '로그인 중 …',
	'app.login.register': 'KGS 회원가입',
	'app.login.forgotPassword': '비밀번호 찾기',
	'app.gameWindow.title': '대국',
	'app.boards.title': '바둑판 모아보기',
	'app.boards.open': '바둑판 모아보기',
	'app.boards.openHint': '여러 대국을 한 창에서 – 단체전이나 따라가고 싶은 대국에',
	'app.boards.add': '바둑판 모아보기로',
	'app.boards.added':
		'대국이 바둑판 모아보기에 들어갔습니다. 창은 이미 열려 있습니다 – “바둑판 모아보기”를 누르면 앞으로 가져옵니다.',
	'app.boards.own': '내 대국',
	'app.boards.ownHint': '클릭: 내 대국 창으로 돌아가기',
	'app.boards.showOwn': '내 대국 표시',
	'app.boards.mode': '대국을 바둑판 모아보기로 가져오기',
	'app.boards.modeHint':
		'체크되어 있는 동안 여기서 클릭하는 모든 대국이 바둑판 모아보기로 갑니다. 단체전 등을 위해 바둑판을 최대 여섯 개까지 한 창에 띄웁니다.',
	'app.boards.playingNow': '지금 대국 중: {white} – {black} · {move}수',
	'app.boards.watch': '관전',
	'app.boards.full': '바둑판 여섯 개가 모두 찼습니다. 먼저 바둑판 모아보기에서 하나를 빼세요.',
	'app.boards.fullOpened':
		'바둑판 모아보기가 가득 차서(바둑판 6개) 대국을 별도 창으로 열었습니다. 바둑판 모아보기에서 ×로 바둑판을 빼거나 위의 체크를 해제하세요.',
	'app.boards.board': '바둑판 {board}',
	'app.boards.move': '{move}수',
	'app.boards.loading': '바둑판 불러오는 중 …',
	'app.boards.gone': '이 대국은 더 이상 없습니다(이전 KGS 세션). ×로 바둑판을 빼세요.',
	'app.boards.all': '모든 바둑판',
	'app.boards.remove': '바둑판 빼기',
	'app.boards.clear': '모두 빼기',
	'app.boards.askClose':
		'남은 바둑판이 없고 내 대국만 있습니다. 바둑판 모아보기를 닫을까요? 내 대국은 별도 창에서 계속됩니다.',
	'app.boards.close': '닫기',
	'app.boards.keepOpen': '열어 두기',
	'app.boards.empty':
		'아직 바둑판이 없습니다. 관전이나 기사 프로필에서 “바둑판 모아보기로”를 눌러 대국을 가져오세요. 예를 들어 내 팀의 대국.',
	'app.gameWindow.missing': '이 대국은 없거나 더 이상 존재하지 않습니다.',
	'app.gate.otherWindowTitle': 'KGS가 다른 GoTV 창에서 실행 중입니다',
	'app.gate.otherWindowText':
		'GoTV가 이미 다른 창이나 탭에서 열려 있고, KGS에는 그중 하나만 연결할 수 있습니다. 그렇지 않으면 착수와 메시지가 엉뚱한 창으로 갑니다. 그 창에서 계속하거나 그 창을 닫으세요. 그러면 이 창이 자동으로 이어받습니다. 라이브, 일정, 채널, 복기는 여기서도 그대로 쓸 수 있습니다.',
	'app.gate.title': 'KGS는 데스크톱 앱에서만',
	'app.gate.text':
		'KGS는 자체 웹사이트에서 온 요청에만 응답하므로, KGS 관전·대국·채팅은 GoTV 데스크톱 앱에서 이용할 수 있습니다. 중계, 일정, 채널, 복기는 여기서 로그인 없이 이용할 수 있습니다.',
	'app.downloads.title': 'GoTV 데스크톱 앱 다운로드',
	'app.downloads.intro':
		'데스크톱 앱에는 KGS가 추가됩니다: 관전, 대국, 채팅, 자동 상대 찾기. 무료이며 별도 계정이 필요 없습니다.',
	'app.downloads.mobile':
		'iPad와 iPhone용 데스크톱 앱은 없습니다. 이 웹 버전을 사용하세요(공유 → “홈 화면에 추가”).',
	'app.downloads.os.windows': 'Windows',
	'app.downloads.os.macos': 'macOS',
	'app.downloads.os.linux': 'Linux',
	'app.downloads.kind.exe': '설치 프로그램(.exe)',
	'app.downloads.kind.msi': '.msi',
	'app.downloads.kind.dmg': 'Apple Silicon 및 Intel(.dmg)',
	'app.downloads.kind.appimage': 'AppImage',
	'app.downloads.kind.deb': '.deb(Debian, Ubuntu)',
	'app.downloads.unsigned': '앱에 서명이 없어 Windows와 macOS가 처음 실행할 때 경고합니다.',
	'app.downloads.help': '여는 방법',
	'app.downloads.allVersions': '모든 버전',
	'app.offline.disconnected': 'KGS 연결이 끊어졌습니다',
	'app.offline.retrying': '다시 연결하는 중 …',
	'app.offline.loginAgain': '다시 로그인하세요.',
	'app.offline.autoRelogin':
		'KGS가 내부 오류로 세션을 종료했습니다. GoTV가 다시 로그인하고 진행 중인 대국을 다시 엽니다 …',
	// The original texts of the session logic (src/lib/model/session.ts).
	'app.kgs.enterLogin': '사용자 이름과 비밀번호를 입력하세요',
	'app.kgs.noSuchUser': '로그인 실패 - 없는 사용자입니다',
	'app.kgs.banned': '로그인 실패 - 일시적으로 이용이 정지되었습니다',
	'app.kgs.badPassword': '로그인 실패 - 비밀번호가 틀렸습니다',
	'app.kgs.userExists': '로그인 실패 - 이미 있는 사용자입니다',
	'app.kgs.loggedInElsewhere': '다른 곳에서 이 계정으로 로그인하여 자동으로 로그아웃되었습니다',
	'app.kgs.sessionExpired': '이전 세션이 만료되었거나 유효하지 않습니다',

	// Dialogs (Modal, FeedbackModal, UnderConstructionModal)
	'app.modal.close': '닫기',
	'app.modal.fullOn': '전체 화면',
	'app.modal.fullOff': '전체 화면 종료',
	'app.feedback.title': '의견',
	'app.feedback.text':
		'버그를 발견했거나 GoTV에 바라는 점이 있나요? GoTV는 GitHub에서 개발됩니다. 그곳에서 프로젝트와 연락 방법을 찾을 수 있습니다.',
	'app.feedback.kgsName': 'KGS 관련 내용이라면 KGS 이름({name})을 함께 적어 주세요.',
	'app.feedback.openGithub': 'GitHub에서 GoTV 열기',
	'app.underConstruction.title': '아직 지원하지 않음',
	'app.underConstruction.text': 'GoTV에는 아직 이 기능이 없습니다.',
	'app.underConstruction.helpBefore': '도와주시겠어요? GoTV는',
	'app.underConstruction.helpAfter': '에서 오픈 프로젝트로 개발됩니다.',

	// Small parts (Spinner, UnseenBadge, UserName, Board, BoardNav)
	'app.spinner.loading': '불러오는 중 …',
	'app.badge.unseen': '새 항목 {count}개',
	'app.user.bot': '봇',
	'app.user.selfish': '모르는 사람과는 대국하지 않음',
	'app.user.guest': '손님',
	'app.user.unknown': '알 수 없음',
	'app.board.label': '바둑판',
	'app.board.zoomReset': '바둑판 전체 보기',
	'app.board.tapAgain': '같은 점을 한 번 더 누르면 돌을 놓습니다.',
	'app.boardNav.moves': '수',
	'app.boardNav.first': '처음으로',
	'app.boardNav.back': '한 수 뒤로',
	'app.boardNav.choose': '수 선택',
	'app.boardNav.valuetext': '{last}수 중 {move}수',
	'app.boardNav.forward': '한 수 앞으로',
	'app.boardNav.current': '현재 수로',
	'app.boardNav.last': '마지막 수로',

	// Kalender (routes/kalender, CalendarView, CalendarMonth)
	'app.calendar.pageTitle': '일정 – GoTV',
	'app.calendar.title': '일정',
	'app.calendar.view': '보기',
	'app.calendar.month': '월',
	'app.calendar.list': '목록',
	'app.calendar.regionDe': '독일',
	'app.calendar.regionIntl': '국제',
	'app.calendar.archive': '지난 일정 · {region}',
	'app.calendar.loading': '일정을 불러오는 중 …',
	'app.calendar.error': '일정을 불러오지 못했습니다(events.json에 연결할 수 없음).',
	'app.calendar.retry': '다시 시도',
	'app.calendar.empty': '일정에 행사가 없습니다.',
	'app.calendar.prevMonth': '이전 달',
	'app.calendar.today': '오늘',
	'app.calendar.nextMonth': '다음 달',
	'app.calendar.legend': '범례',
	'app.calendar.withStream': '방송 있음',
	'app.calendar.withoutStream': '방송 없음',
	'app.calendar.gamesToReplay': '복기할 대국',
	'app.calendar.weekday.mon': '월',
	'app.calendar.weekday.tue': '화',
	'app.calendar.weekday.wed': '수',
	'app.calendar.weekday.thu': '목',
	'app.calendar.weekday.fri': '금',
	'app.calendar.weekday.sat': '토',
	'app.calendar.weekday.sun': '일',
	'app.calendar.more': '+{count}개 더',
	'app.calendar.noTournaments': '이날은 대회가 없습니다.',

	// Calendar card (CalendarEventCard)
	'app.calendarCard.boardsKgs': { one: 'KGS 바둑판 {count}개', other: 'KGS 바둑판 {count}개' },
	'app.calendarCard.boardsOgs': { one: 'OGS 바둑판 {count}개', other: 'OGS 바둑판 {count}개' },
	'app.calendarCard.boardsMixed': {
		one: '바둑판 {count}개(KGS + OGS)',
		other: '바둑판 {count}개(KGS + OGS)'
	},
	'app.calendarCard.liveBoards': '{boards} · 실시간 착수와 대국 채팅',
	'app.calendarCard.liveStreamBoards': '방송 + {boards} · 실시간 착수와 대국 채팅',
	'app.calendarCard.sgfAvailable': '복기할 SGF 바둑판 있음',
	'app.calendarCard.overReplay': '행사 종료 · 복기할 대국 있음',
	'app.calendarCard.overNoBoard': '행사 종료 · 실시간 바둑판 없음',
	'app.calendarCard.bothLinked': 'KGS/OGS 바둑판 연결됨 · 지금은 불러온 바둑판 없음',
	'app.calendarCard.ogsLinked': 'OGS 바둑판 연결됨',
	'app.calendarCard.ogsLinkedWithStream': 'OGS 바둑판 연결됨 · 방송을 열면 불러옵니다',
	'app.calendarCard.ogsLinkedOnOpen': 'OGS 바둑판 연결됨 · 열면 불러옵니다',
	'app.calendarCard.kgsLinked': 'KGS 바둑판 연결됨',
	'app.calendarCard.kgsLinkedNone': 'KGS 바둑판 연결됨 · 지금 접속 중인 해당 바둑판 없음',
	'app.calendarCard.streamOnly': '방송만 · 연결된 바둑판 없음',
	'app.calendarCard.showWinner': '결과 보기',
	'app.calendarCard.winner': '우승: {winner}',
	'app.calendarCard.results': '결과',
	'app.calendarCard.replaySgf': 'SGF 복기',
	'app.update.about': 'GoTV 정보',
	'app.update.version': 'GoTV Desktop, 버전 {version}',
	'app.update.check': '업데이트 확인',
	'app.update.checking': '확인 중 …',
	'app.update.upToDate': '최신 버전입니다.',
	'app.update.error': '지금은 GitHub에 연결할 수 없습니다. 나중에 다시 시도하세요.',
	'app.update.available': '새 버전 {version}이(가) 나왔습니다',
	'app.update.current': '현재 버전은 {version}입니다.',
	'app.update.howTo':
		'브라우저에서 다운로드가 열립니다. 그다음 GoTV를 닫고 설치 프로그램을 실행하세요.',
	'app.update.download': '다운로드: {kind}',
	'app.update.opened': '브라우저에서 다운로드를 열었습니다.',
	'app.update.failed': '브라우저를 열 수 없습니다. 파일은 여기에 있습니다:',
	'app.update.later': '나중에',
	'app.update.script': 'Linux용 GoTV Desktop(GoTV 폴더에서 스크립트로 설치).',
	'app.update.scriptAvailable': 'GitHub의 새 변경 사항: {count}개.',
	'app.update.scriptRun': '지금 업데이트',
	'app.update.scriptRunning':
		'GoTV를 업데이트하는 중입니다(가져오기, 빌드, 설치). 1~3분 걸립니다. 그동안 계속 대국할 수 있습니다.',
	'app.update.scriptDone': '업데이트했습니다.',
	'app.update.scriptReload': '새로고침',
	'app.update.scriptRestarting':
		'업데이트 완료 – GoTV 서비스가 다시 시작되고 곧 페이지를 새로고침합니다 …',
	'app.update.scriptDirty':
		'GoTV 폴더에 직접 바꾼 내용이 있습니다. 직접 업데이트하세요: “git pull”과 “sh desktop/install.sh”.',
	'app.update.scriptNoGit':
		'GoTV 폴더가 git 클론이 아니거나 GitHub의 브랜치를 따르지 않습니다. 직접 업데이트하세요.',
	'app.update.scriptPullFailed': 'GitHub에서 가져오기(“git pull”)에 실패했습니다.',
	'app.update.scriptInstallFailed': '빌드 또는 설치에 실패했습니다.',
	'app.update.scriptTimeout': '업데이트가 너무 오래 걸려 중단했습니다.',
	'app.update.scriptServer':
		'이 GoTV 서비스는 아직 스스로 업데이트할 수 없습니다. 한 번만 GoTV 폴더에서 직접 “git pull”과 “sh desktop/install.sh”를 실행한 뒤 GoTV를 다시 시작하세요. 그다음부터는 버튼으로 됩니다.',
	'app.update.yourVersion': '내 버전: {version}',
	'app.update.versionLine': '{name} · {date} 기준({commit})',
	'app.update.versionHint': '“+{count}”는 배포된 버전 {base} 이후 변경 사항 {count}개를 뜻합니다.',
	'app.update.newVersion': '새 버전: {version}',
	'app.update.installing': '설치 중: {version}',
	'app.update.step': '{n}/3단계: {name}',
	'app.update.stepPull': 'GitHub에서 다운로드',
	'app.update.stepBuild': '빌드(가장 오래 걸림, 1~2분)',
	'app.update.stepInstall': '설치',
	'app.update.scriptPlaying':
		'대국 중입니다. KGS 연결이 끊기지 않도록 대국이 끝난 뒤에 업데이트하세요.',
	'app.update.scriptWaitGame':
		'업데이트했습니다. 대국이 끝나는 대로 GoTV가 서비스를 다시 시작하고 페이지를 새로고침합니다. 그 전에 하면 KGS 연결이 끊깁니다.',
	'app.update.scriptReloadLater': '새로고침은 대국이 끝난 뒤에 할 수 있습니다.',
	'app.update.scriptBanner': '업데이트 있음: GoTV {version}',
	'app.update.scriptBannerGo': '“GoTV 정보”로',
	'app.update.scriptBannerAfterGame':
		'대국 중입니다. 대국이 끝나면 설정 → “GoTV 정보”에서 업데이트하세요.',
	'app.update.whatsNew': '새로운 점',
	'app.update.kindFeat': '새 기능:',
	'app.update.kindFix': '수정:',
	'app.update.countFeat': { one: '새 기능 1개', other: '새 기능 {count}개' },
	'app.update.countFix': { one: '수정 1건', other: '수정 {count}건' },
	'app.update.scriptDetails': '자세히',
	'app.update.sources': '데이터와 출처',
	'app.update.sourcesText':
		'GoTV의 일정, 대국, 영상은 각 주최 측과 플랫폼에서 옵니다: KGS, OGS(online-go.com), 유럽바둑연맹(European Go Federation), 독일바둑협회(DGoB), Speed Go Championship, YouTube, Twitch. GoTV는 이를 보여 주고 출처로 링크하며, 권리는 각 권리자에게 있습니다.',
	'app.update.noAiTraining':
		'AI 모델 학습(텍스트 및 데이터 마이닝)을 위해 GoTV와 그 일정 파일을 자동으로 읽어 가는 것은 허용되지 않습니다. EU 지침 2019/790 제4조(독일 저작권법 § 44b UrhG)에 따른 권리 유보입니다.',
	'app.update.web': '웹 버전 – 항상 최신입니다.',
	'app.boards.teamScore': '팀 {wins} : {losses}',
	'app.boards.teamRunning': {
		one: '{count}판 진행 중',
		other: '{count}판 진행 중'
	},
	'app.boards.saveFinished': {
		one: '끝난 대국 {count}판 저장 (ZIP)',
		other: '끝난 대국 {count}판 저장 (ZIP)'
	},
	'app.boards.archiveFolder': '경기일 {date}',
	'app.boards.archiveList': '결과',
	'app.boards.ownGame': '내 대국'
};
