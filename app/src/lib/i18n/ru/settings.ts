import type { settings as de } from '../de/settings.ts';
import type { PartialTranslation } from '../types.ts';

// Russian, machine-translated from en/settings.ts (not proofread).
export const settings: PartialTranslation<typeof de> = {
	'settings.pageTitle': 'Настройки – GoTV',
	'settings.title': 'Настройки',
	'settings.language': 'Язык / Language',
	'settings.languageHint': 'Действует сразу и запоминается в этом браузере.',
	'settings.languageSystem': 'Как в системе ({name})',
	'settings.machineTranslated':
		'Этот язык переведён машинно и ещё не вычитан. Отсутствующий текст показывается на английском. Улучшения приветствуются на GitHub.',
	'settings.design': 'Оформление',
	'settings.connection.title': 'Соединение с KGS',
	'settings.connection.today': {
		one: 'Сегодня {count} обрыв',
		few: 'Сегодня {count} обрыва',
		many: 'Сегодня {count} обрывов',
		other: 'Сегодня {count} обрыва'
	},
	'settings.connection.week': {
		one: '{count} за 7 дней',
		few: '{count} за 7 дней',
		many: '{count} за 7 дней',
		other: '{count} за 7 дней'
	},
	'settings.connection.recent': 'Последние',
	'settings.connection.none': 'Обрывов нет – соединение работало без сбоев.',
	'settings.connection.clear': 'Очистить отчёт',
	'settings.connection.relogin': '✓ вход выполнен снова',
	'settings.connection.seconds': ' ({seconds} с)',
	'settings.connection.note':
		'Хранится только в этом браузере, 30 дней. «Вход выполнен в другом месте» не считается обрывом.',
	'settings.connection.kind.unknownChannel': 'ошибка KGS «Unknown channel»',
	'settings.connection.kind.internalError': 'другая ошибка KGS («Internal error»)',
	'settings.connection.kind.closed': 'соединение закрыто KGS',
	'settings.connection.kind.elsewhere': 'вход выполнен в другом месте',
	'settings.connection.kind.otherLogout': 'KGS выполнил выход',
	'settings.connection.kind.network': 'сеть прервалась',
	'settings.font': 'Шрифт:',
	'settings.font.noto': 'Noto Sans',
	'settings.font.bricolage': 'Bricolage',
	'settings.font.classic': 'Классический (Tahoma)',
	'settings.tone': 'Оттенок:',
	'settings.tone.paper': 'Тёплая бумага',
	'settings.tone.yellow': 'Жёлтый',
	'settings.tone.red': 'Красный',
	'settings.tone.blue': 'Синий',
	'settings.tone.green': 'Зелёный (прежний)',
	'settings.designHint': 'Действует сразу и запоминается в этом браузере.',
	'settings.navOrder': 'Порядок меню',
	'settings.navOrderHint':
		'Что стоит вверху первым. Пока идёт трансляция, «Эфир» подсвечивается – в порядке KGS он тогда перемещается вперёд.',
	'settings.navOrder.gotv.name': 'GoTV',
	'settings.navOrder.gotv.description': 'Сначала трансляции, потом KGS.',
	'settings.navOrder.kgs.name': 'KGS',
	'settings.navOrder.kgs.description':
		'Как в клиенте KGS: сначала «Наблюдать», «Играть», «Чат», «Поиск». Пока идёт трансляция, «Эфир» стоит первым.',
	'settings.myData': 'Мои данные',
	'settings.design.modern.name': 'Современный',
	'settings.design.modern.description': 'Светлый и спокойный, в центре – доска и стрим.',
	'settings.design.modernDark.name': 'Современный тёмный',
	'settings.design.modernDark.description':
		'Современное оформление в тёмных тонах – бережёт глаза вечером и в режиме кинотеатра.',
	'settings.design.oldschoolDark.name': 'Классический тёмный',
	'settings.design.oldschoolDark.description':
		'Классика для вечера: тёмные окна с теми же рамками и кнопками, доска остаётся деревянной.',
	'settings.design.oldschool.name': 'Классический',
	'settings.design.oldschool.description':
		'Как классические программы для го: серые окна, деревянная доска с объёмными камнями.',
	'settings.learnMenu.name': 'Показывать «Учиться го» в меню',
	'settings.learnMenu.description':
		'Курс для начинающих. Если ты уже знаешь правила, сними галочку – твой прогресс сохранится.',
	'settings.sounds': 'Звуки во время игры',
	'settings.soundsHint':
		'Для твоих собственных партий на KGS – чтобы слышать, что игра продолжается, даже вдали от экрана.',
	'settings.sounds.stones.name': 'Стук камня',
	'settings.sounds.stones.description': 'При каждом ходе, в том числе соперника.',
	'settings.sounds.gameStart.name': 'Начало партии',
	'settings.sounds.gameStart.description':
		'Чёткий сигнал, как только начинается твоя партия: автоподбор, принятый вызов, продолженная партия.',
	'settings.sounds.countdown.name': 'Время истекает',
	'settings.sounds.countdown.description':
		'Сигнал на каждую из последних 10 секунд на твоих часах, последние 3 – выше.',
	'settings.sounds.messages.name': 'Сообщение в чате',
	'settings.sounds.messages.description':
		'Когда тебе пишут: личное сообщение или чат твоей текущей партии.',
	'settings.sounds.variant': 'Звук: {sound}',
	'settings.sounds.variant.kaya': 'Доска из кайи',
	'settings.sounds.variant.thick': 'Толстая доска',
	'settings.sounds.variant.table': 'Настольная доска',
	'settings.sounds.variant.room': 'Доска в комнате',
	'settings.sounds.variant.gongChord': 'Гонг с аккордом',
	'settings.sounds.variant.deepGong': 'Низкий гонг',
	'settings.sounds.variant.bowl': 'Поющая чаша',
	'settings.sounds.variant.bassPulse': 'Басовый импульс',
	'settings.sounds.variant.ebowl': 'Электронная чаша',
	'settings.sounds.variant.pulse': 'Низкий импульс',
	'settings.sounds.variant.katrain': 'Часы (KaTrain)',
	'settings.sounds.variant.dingDong': 'Динь-дон',
	'settings.sounds.variant.smallBowl': 'Маленькая чаша',
	'settings.sounds.variant.twoBowls': 'Две чаши',
	'settings.sounds.variant.drop': 'Капля',
	'settings.sounds.sample': 'Прослушать',
	'settings.streamOnLeave': 'Стрим при смене страницы',
	'settings.streamOnLeave.hint':
		'Что происходит с идущим стримом, когда ты переходишь на другую страницу в верхней панели.',
	'settings.streamOnLeave.window': 'В отдельном окне',
	'settings.streamOnLeave.window.description':
		'Отдельное окно с видео и доской, которое можно разместить как удобно или перенести на другой экран. Плеер при этом один раз запустится заново.',
	'settings.streamOnLeave.mini': 'Маленькое окно в GoTV',
	'settings.streamOnLeave.mini.description':
		'Продолжается без перерыва в углу GoTV, а на своей странице возвращается в карточку.',
	'settings.gameWindows': 'Окна партий',
	'settings.gameWindows.name': 'Открывать партии в отдельном окне',
	'settings.gameWindows.description':
		'Как в CGoban: каждая партия, на которую ты нажимаешь, получает своё окно; если оно уже открыто, оно выходит на передний план. Главное окно хранит списки и чаты.'
};
