import type { settings as de } from '../de/settings.ts';
import type { PartialTranslation } from '../types.ts';

// Ukrainian, machine-translated from en/settings.ts (not proofread).
export const settings: PartialTranslation<typeof de> = {
	'settings.pageTitle': 'Налаштування – GoTV',
	'settings.title': 'Налаштування',
	'settings.language': 'Мова / Language',
	'settings.languageHint': 'Діє одразу й запамʼятовується в цьому браузері.',
	'settings.languageSystem': 'Як у системі ({name})',
	'settings.machineTranslated':
		'Цю мову перекладено машинно, і переклад ще не вичитано. Відсутній текст показується англійською. Покращення вітаються на GitHub.',
	'settings.design': 'Оформлення',
	'settings.connection.title': 'Зʼєднання з KGS',
	'settings.connection.today': {
		one: 'Сьогодні {count} обрив',
		few: 'Сьогодні {count} обриви',
		many: 'Сьогодні {count} обривів',
		other: 'Сьогодні {count} обриву'
	},
	'settings.connection.week': {
		one: '{count} за 7 днів',
		few: '{count} за 7 днів',
		many: '{count} за 7 днів',
		other: '{count} за 7 днів'
	},
	'settings.connection.recent': 'Останні',
	'settings.connection.none': 'Жодних обривів – зʼєднання працювало без збоїв.',
	'settings.connection.clear': 'Очистити звіт',
	'settings.connection.relogin': '✓ знову ввійшов',
	'settings.connection.seconds': ' ({seconds} с)',
	'settings.connection.note':
		'Зберігається лише в цьому браузері, 30 днів. «Вхід з іншого місця» не вважається обривом.',
	'settings.connection.kind.unknownChannel': 'Помилка KGS «Unknown channel»',
	'settings.connection.kind.internalError': 'інша помилка KGS («Internal error»)',
	'settings.connection.kind.closed': 'зʼєднання закрив KGS',
	'settings.connection.kind.elsewhere': 'вхід з іншого місця',
	'settings.connection.kind.otherLogout': 'KGS виконав вихід',
	'settings.connection.kind.network': 'мережу перервано',
	'settings.font': 'Шрифт:',
	'settings.font.noto': 'Noto Sans',
	'settings.font.bricolage': 'Bricolage',
	'settings.font.classic': 'Класичний (Tahoma)',
	'settings.tone': 'Відтінок:',
	'settings.tone.paper': 'Теплий папір',
	'settings.tone.yellow': 'Жовтий',
	'settings.tone.red': 'Червоний',
	'settings.tone.blue': 'Синій',
	'settings.tone.green': 'Зелений (як раніше)',
	'settings.designHint': 'Діє одразу й запамʼятовується в цьому браузері.',
	'settings.navOrder': 'Порядок меню',
	'settings.navOrderHint':
		'Що стоїть угорі першим. Поки йде трансляція, «Наживо» світиться – у порядку KGS цей пункт тоді переміщується наперед.',
	'settings.navOrder.gotv.name': 'GoTV',
	'settings.navOrder.gotv.description': 'Спершу трансляції, потім KGS.',
	'settings.navOrder.kgs.name': 'KGS',
	'settings.navOrder.kgs.description':
		'Як у клієнті KGS: спершу «Спостерігати», «Грати», «Чат», «Пошук». Поки йде трансляція, першим стоїть «Наживо».',
	'settings.myData': 'Мої дані',
	'settings.design.modern.name': 'Сучасне',
	'settings.design.modern.description': 'Світле й спокійне, у центрі – дошка та стрим.',
	'settings.design.modernDark.name': 'Сучасне темне',
	'settings.design.modernDark.description':
		'Сучасне оформлення в темних тонах – береже очі ввечері та в режимі кінотеатру.',
	'settings.design.oldschoolDark.name': 'Класичне темне',
	'settings.design.oldschoolDark.description':
		'Класика для вечора: темні вікна з тими самими рамками й кнопками, дошка залишається деревʼяною.',
	'settings.design.oldschool.name': 'Класичне',
	'settings.design.oldschool.description':
		'Як класичні програми для ґо: сірі вікна, деревʼяна дошка й обʼємні камені.',
	'settings.learnMenu.name': 'Показувати «Вивчай ґо» в меню',
	'settings.learnMenu.description':
		'Курс для початківців. Якщо ти вже знаєш правила, зніми позначку – твій поступ залишиться збереженим.',
	'settings.sounds': 'Звуки під час гри',
	'settings.soundsHint':
		'Для твоїх власних партій на KGS – щоб чути, що гра триває, навіть відійшовши від екрана.',
	'settings.sounds.stones.name': 'Стукіт каменя',
	'settings.sounds.stones.description': 'На кожен хід, і на хід суперника теж.',
	'settings.sounds.gameStart.name': 'Початок партії',
	'settings.sounds.gameStart.description':
		'Чіткий дзвін, щойно починається твоя партія: автопідбір, прийнятий виклик, продовжена партія.',
	'settings.sounds.countdown.name': 'Час спливає',
	'settings.sounds.countdown.description':
		'Сигнал на кожну з останніх 10 секунд на твоєму годиннику, останні 3 – вищі.',
	'settings.sounds.messages.name': 'Повідомлення в чаті',
	'settings.sounds.messages.description':
		'Коли хтось пише тобі: приватне повідомлення або чат твоєї поточної партії.',
	'settings.sounds.variant': 'Звук: {sound}',
	'settings.sounds.variant.kaya': 'Дошка з кая',
	'settings.sounds.variant.thick': 'Товста дошка',
	'settings.sounds.variant.table': 'Настільна дошка',
	'settings.sounds.variant.room': 'Дошка в кімнаті',
	'settings.sounds.variant.gongChord': 'Гонг з акордом',
	'settings.sounds.variant.deepGong': 'Низький гонг',
	'settings.sounds.variant.bowl': 'Співоча чаша',
	'settings.sounds.variant.bassPulse': 'Басовий імпульс',
	'settings.sounds.variant.ebowl': 'Електронна чаша',
	'settings.sounds.variant.pulse': 'Низький імпульс',
	'settings.sounds.variant.katrain': 'Годинник (KaTrain)',
	'settings.sounds.variant.dingDong': 'Дінь-дон',
	'settings.sounds.variant.smallBowl': 'Мала чаша',
	'settings.sounds.variant.twoBowls': 'Дві чаші',
	'settings.sounds.variant.drop': 'Крапля',
	'settings.sounds.sample': 'Прослухати',
	'settings.streamOnLeave': 'Стрим під час зміни сторінки',
	'settings.streamOnLeave.hint':
		'Що відбувається з поточним стримом, коли ти переходиш на іншу сторінку у верхній панелі.',
	'settings.streamOnLeave.window': 'В окремому вікні',
	'settings.streamOnLeave.window.description':
		'Окреме вікно з відео й дошкою, яке можна розмістити як зручно або перенести на інший екран. Плеєр при цьому один раз запуститься заново.',
	'settings.streamOnLeave.mini': 'Маленьке вікно в GoTV',
	'settings.streamOnLeave.mini.description':
		'Продовжується без перерви в кутку GoTV, а на своїй сторінці повертається в картку.',
	'settings.gameWindows': 'Вікна партій',
	'settings.gameWindows.name': 'Відкривати партії в окремому вікні',
	'settings.gameWindows.description':
		'Як у CGoban: кожна партія, на яку ти натискаєш, отримує окреме вікно; якщо воно вже відкрите, виходить на передній план. Головне вікно зберігає списки й чати.'
};
