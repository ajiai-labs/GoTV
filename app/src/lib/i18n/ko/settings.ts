import type { settings as de } from '../de/settings.ts';
import type { PartialTranslation } from '../types.ts';

// Korean, machine-translated from en/settings.ts (not proofread).
export const settings: PartialTranslation<typeof de> = {
	'settings.pageTitle': '설정 – GoTV',
	'settings.title': '설정',
	'settings.language': '언어 / Language',
	'settings.languageHint': '바로 적용되며 이 브라우저에 기억됩니다.',
	'settings.languageSystem': '시스템 기본값({name})',
	'settings.machineTranslated':
		'이 언어는 기계 번역이며 아직 검수되지 않았습니다. 번역되지 않은 텍스트는 영어로 표시됩니다. GitHub에서 개선 제안을 환영합니다.',
	'settings.design': '디자인',
	'settings.connection.title': 'KGS 연결',
	'settings.connection.today': { one: '오늘 끊김 1회', other: '오늘 끊김 {count}회' },
	'settings.connection.week': { one: '7일 동안 1회', other: '7일 동안 {count}회' },
	'settings.connection.recent': '최근',
	'settings.connection.none': '끊김 없음 – 연결이 안정적이었습니다.',
	'settings.connection.clear': '기록 지우기',
	'settings.connection.relogin': '✓ 다시 로그인함',
	'settings.connection.seconds': ' ({seconds}초)',
	'settings.connection.note':
		'이 브라우저에만 30일 동안 보관됩니다. “다른 곳에서 로그인”은 끊김으로 세지 않습니다.',
	'settings.connection.kind.unknownChannel': 'KGS 오류 “Unknown channel”',
	'settings.connection.kind.internalError': '기타 KGS 오류(“Internal error”)',
	'settings.connection.kind.closed': 'KGS가 연결을 닫음',
	'settings.connection.kind.elsewhere': '다른 곳에서 로그인',
	'settings.connection.kind.otherLogout': 'KGS가 로그아웃시킴',
	'settings.connection.kind.network': '네트워크 끊김',
	'settings.font': '글꼴:',
	'settings.font.noto': 'Noto Sans',
	'settings.font.bricolage': 'Bricolage',
	'settings.font.classic': '클래식(Tahoma)',
	'settings.tone': '색조:',
	'settings.tone.paper': '따뜻한 종이',
	'settings.tone.yellow': '노랑',
	'settings.tone.red': '빨강',
	'settings.tone.blue': '파랑',
	'settings.tone.green': '초록(이전)',
	'settings.designHint': '바로 적용되며 이 브라우저에 기억됩니다.',
	'settings.navOrder': '메뉴 순서',
	'settings.navOrderHint':
		'위쪽에 무엇이 먼저 오는지 정합니다. 중계가 있는 동안 “라이브”가 강조되며, KGS 순서에서는 그때 앞으로 옵니다.',
	'settings.navOrder.gotv.name': 'GoTV',
	'settings.navOrder.gotv.description': '중계를 먼저, 그다음 KGS.',
	'settings.navOrder.kgs.name': 'KGS',
	'settings.navOrder.kgs.description':
		'KGS 클라이언트처럼 관전, 대국, 채팅, 검색을 먼저. 중계가 있는 동안에는 라이브가 맨 앞에 옵니다.',
	'settings.myData': '내 데이터',
	'settings.design.modern.name': '모던',
	'settings.design.modern.description': '밝고 차분하며, 바둑판과 방송이 중심입니다.',
	'settings.design.modernDark.name': '모던 다크',
	'settings.design.modernDark.description':
		'모던 디자인의 어두운 버전 – 저녁과 시네마 모드에서 눈이 편합니다.',
	'settings.design.oldschoolDark.name': '클래식 다크',
	'settings.design.oldschoolDark.description':
		'저녁용 클래식: 같은 테두리와 버튼의 어두운 창, 바둑판은 나무 그대로입니다.',
	'settings.design.oldschool.name': '클래식',
	'settings.design.oldschool.description':
		'고전적인 바둑 프로그램처럼: 회색 창, 음영이 있는 돌과 나무 바둑판.',
	'settings.learnMenu.name': '메뉴에 “바둑 배우기” 표시',
	'settings.learnMenu.description':
		'초보자를 위한 과정입니다. 이미 규칙을 알고 있다면 체크를 해제하세요 – 진행 상황은 저장된 채로 남습니다.',
	'settings.sounds': '대국 중 소리',
	'settings.soundsHint':
		'내 KGS 대국용 – 화면에서 떨어져 있어도 대국이 이어지는 것을 들을 수 있습니다.',
	'settings.sounds.stones.name': '착수 소리',
	'settings.sounds.stones.description': '모든 수마다, 상대의 수에도.',
	'settings.sounds.gameStart.name': '대국 시작',
	'settings.sounds.gameStart.description':
		'대국이 시작되자마자 분명한 소리: 자동 대국, 수락한 도전, 이어 두는 대국.',
	'settings.sounds.countdown.name': '시간이 다 되어 갈 때',
	'settings.sounds.countdown.description':
		'내 시계의 마지막 10초 동안 매초 신호음, 마지막 3초는 더 높은 음.',
	'settings.sounds.messages.name': '채팅 메시지',
	'settings.sounds.messages.description':
		'누군가 나에게 쓸 때: 개인 메시지나 진행 중인 내 대국의 채팅.',
	'settings.sounds.variant': '소리: {sound}',
	'settings.sounds.variant.kaya': '비자나무 바둑판',
	'settings.sounds.variant.thick': '두꺼운 바둑판',
	'settings.sounds.variant.table': '접이식 바둑판',
	'settings.sounds.variant.room': '방 안의 바둑판',
	'settings.sounds.variant.gongChord': '화음이 있는 징',
	'settings.sounds.variant.deepGong': '낮은 징',
	'settings.sounds.variant.bowl': '싱잉볼',
	'settings.sounds.variant.bassPulse': '베이스 펄스',
	'settings.sounds.variant.ebowl': '전자 싱잉볼',
	'settings.sounds.variant.pulse': '낮은 펄스',
	'settings.sounds.variant.katrain': '시계(KaTrain)',
	'settings.sounds.variant.dingDong': '딩동',
	'settings.sounds.variant.smallBowl': '작은 싱잉볼',
	'settings.sounds.variant.twoBowls': '싱잉볼 두 개',
	'settings.sounds.variant.drop': '물방울',
	'settings.sounds.sample': '듣기',
	'settings.streamOnLeave': '페이지를 바꿀 때의 라이브 방송',
	'settings.streamOnLeave.hint':
		'위쪽 막대에서 페이지를 바꿀 때 재생 중인 라이브 방송을 어떻게 할지.',
	'settings.streamOnLeave.window': '별도 창',
	'settings.streamOnLeave.window.description':
		'영상과 바둑판이 있는 별도 창으로, 원하는 곳에 배치하거나 다른 화면으로 옮길 수 있습니다. 플레이어가 한 번 다시 시작됩니다.',
	'settings.streamOnLeave.mini': 'GoTV 안의 작은 창',
	'settings.streamOnLeave.mini.description':
		'GoTV 한쪽 구석에서 끊김 없이 이어지고, 원래 페이지로 가면 카드 안으로 돌아갑니다.',
	'settings.gameWindows': '대국 창',
	'settings.gameWindows.name': '대국을 별도 창으로 열기',
	'settings.gameWindows.description':
		'CGoban처럼: 클릭한 대국마다 별도 창이 열리고, 이미 열려 있으면 앞으로 옵니다. 메인 창에는 목록과 채팅이 남습니다.'
};
