import type { tv as de } from '../de/tv.ts';
import type { PartialTranslation } from '../types.ts';

// Russian, machine-translated from en/tv.ts (not proofread).
export const tv: PartialTranslation<typeof de> = {
	// Shared
	'tv.cancel': 'Отмена',
	'tv.onAirPlanned': 'сейчас в эфире (по расписанию)',

	// BroadcastCard: status line of the boards (list metadata)
	'tv.status.oneRunning': 'Партия идёт',
	'tv.status.onePaused': 'Партия приостановлена',
	'tv.status.oneAdjourned': 'Партия отложена',
	'tv.status.oneOver': 'Партия окончена',
	'tv.status.running': {
		one: 'Идёт {count} партия',
		few: 'Идут {count} партии',
		many: 'Идут {count} партий',
		other: 'Идут {count} партии'
	},
	'tv.status.paused': {
		one: 'Приостановлена {count} партия',
		few: 'Приостановлены {count} партии',
		many: 'Приостановлено {count} партий',
		other: 'Приостановлено {count} партии'
	},
	'tv.status.adjourned': {
		one: 'Отложена {count} партия',
		few: 'Отложены {count} партии',
		many: 'Отложено {count} партий',
		other: 'Отложено {count} партии'
	},
	'tv.status.over': {
		one: 'Окончена {count} партия',
		few: 'Окончены {count} партии',
		many: 'Окончено {count} партий',
		other: 'Окончено {count} партии'
	},
	'tv.status.move': 'Ход {move}',

	// BroadcastCard: title above the boards
	'tv.broadcast.recordingTitle': 'Финальная партия для просмотра · запись',
	'tv.broadcast.boardsKgsOgs': 'Доски трансляции (KGS + OGS)',
	'tv.broadcast.boardsOn': {
		one: '{count} доска на {source}',
		few: '{count} доски на {source}',
		many: '{count} досок на {source}',
		other: '{count} доски на {source}'
	},
	'tv.broadcast.ogsOnStreamOpen': 'Доска OGS будет доступна, когда откроешь стрим',
	'tv.broadcast.ogsAvailable': 'Доска OGS доступна',
	'tv.broadcast.ogsLoading': 'Загрузка доски OGS …',
	'tv.broadcast.ogsAppears': 'Доска OGS появится, как только начнётся партия',
	'tv.broadcast.noKgsStreamOnly': 'Нет доски KGS – только стрим',
	'tv.broadcast.noKgsBoard': 'Подходящей доски KGS сейчас нет в сети',
	'tv.broadcast.boardOnly': 'Только доска',
	'tv.broadcast.showVideo': 'Показать видео',
	'tv.broadcast.close': 'Закрыть трансляцию',
	'tv.broadcast.openBoard': 'Открыть доску',
	'tv.broadcast.openBoards': 'Открыть доски',
	'tv.broadcast.ogsFailed': 'Не удалось загрузить доску OGS: {error}',
	'tv.broadcast.recordingHint': 'Доска появится рядом с видео после «Загрузить стрим».',

	// BroadcastCard: how fresh the OGS board is
	'tv.ogsStatus.staleSince': 'Соединение с OGS потеряно – последнее обновление в {time} ({error})',
	'tv.ogsStatus.stale': 'Соединение с OGS потеряно ({error})',
	'tv.ogsStatus.over': 'Партия окончена – следующая партия тех же игроков появится автоматически',
	'tv.ogsStatus.liveDelayed': 'В эфире – доска с задержкой {seconds} с',
	'tv.ogsStatus.live': 'В эфире – ходы появляются сразу',
	'tv.ogsStatus.polling': 'Доска проверяется каждые несколько секунд',

	// BroadcastCard: board delay
	'tv.delay.label': 'Задержка доски',
	'tv.delay.off': 'выкл.',
	'tv.delay.earlier': 'Доска на {seconds} с раньше',
	'tv.delay.later': 'Доска на {seconds} с позже',
	'tv.delay.sync': 'Сейчас в видео: ход {move}',
	'tv.delay.syncWait': 'Синхронизация: ждём следующего хода …',
	'tv.delay.syncHint':
		'Нажми в тот момент, когда этот ход делают в видео – GoTV подстроит задержку.',
	'tv.delay.syncOther': 'Другой ход …',
	'tv.delay.syncPick': 'Какой ход сейчас на видео?',
	'tv.delay.syncMove': 'Ход {move}',
	'tv.delay.synced': 'Задержка установлена: {seconds} с',

	// BroadcastCard: assigning an OGS game link
	'tv.link.assign': 'Привязать ссылку на партию OGS',
	'tv.link.remove': 'Убрать ссылку',
	'tv.link.inputLabel': 'Ссылка на партию OGS',
	'tv.link.submit': 'Привязать',
	'tv.link.invalid': 'Это не ссылка на партию OGS. Ожидается: https://online-go.com/game/…',

	// BroadcastCard: divider and Kinomodus
	'tv.split.resize': 'Изменить размер видео и доски',
	'tv.split.valueText': 'Видео {percent} процентов',
	'tv.split.label': 'Соотношение стрима и доски',
	'tv.split.stream': 'Стрим',
	'tv.split.board': 'Доска',
	'tv.cinema.enter': 'Режим кинотеатра',
	'tv.cinema.exit': 'Выйти из режима кинотеатра (Esc)',
	'tv.cinema.showChat': 'Показать чат',
	'tv.cinema.hideChat': 'Скрыть чат',

	// CinemaExample
	'tv.example.title': 'Попробуй GoTV',
	'tv.example.subtitle': 'Пример · запись, а не живая партия',
	'tv.example.eventName': 'Финал чемпионата Европы 2026 · Андрей Кравец против Али Джабарина',
	'tv.example.eventNotes':
		'Канал EGF показывает свою текущую программу или заставку «не в эфире». Доска для просмотра показывает исторический финал и работает независимо от видео.',
	'tv.example.sourceBefore': 'Партия из',
	'tv.example.sourceLink': 'официального архива EGF',

	// StreamEmbed
	'tv.stream.noVideo': 'Для этого турнира видеотрансляция не указана.',
	'tv.stream.cannotEmbedOn': 'Этот стрим нельзя встроить напрямую ({platform}).',
	'tv.stream.cannotEmbed': 'Этот стрим нельзя встроить напрямую.',
	'tv.stream.openTournamentPage': 'Открыть страницу турнира',
	'tv.stream.openExternally': 'Открыть отдельно',
	'tv.stream.placeholder':
		'Стрим встраивается через официальный плеер {platform}. GoTV подключается к {platform} только после твоего нажатия.',
	'tv.stream.channelHint': 'Если канал сейчас не в эфире, плеер сообщит, что он офлайн.',
	'tv.mini.board': 'Доска',
	'tv.mini.boardWaiting': 'Доска появится, как только начнётся партия.',
	'tv.mini.boardDelayed': 'Доска появится с заданной задержкой …',
	'tv.mini.popOut': 'В отдельном окне',
	'tv.mini.popOutHint':
		'Открывает стрим в отдельном окне, которое можно перенести и на другой экран. Плеер при этом один раз запустится заново.',
	'tv.mini.window': 'Стрим',
	'tv.mini.windowGone': 'Этой трансляции больше нет.',
	'tv.mini.delay': 'Доска отстаёт от сервера на {seconds} с',
	'tv.mini.gameAt': 'партия на ходе {move}',
	'tv.mini.delayLess': '−5 с',
	'tv.mini.delayMore': '+5 с',
	'tv.mini.load': 'Загрузить стрим',
	'tv.mini.loadHint': 'Стрим идёт с {platform} – он загрузится только после твоего нажатия.',
	'tv.stream.loadInWindow': 'Загрузить в отдельном окне',
	'tv.mini.back': 'Назад к стриму',
	'tv.mini.close': 'Остановить стрим',
	'tv.mini.move': 'Переместить стрим (потяните или используйте стрелки)',
	'tv.mini.resize': 'Изменить размер (потяните или используйте стрелки)',
	'tv.stream.load': 'Загрузить стрим',

	// StreamChat
	'tv.streamChat.show': 'Показать чат {platform}',
	'tv.streamChat.hide': 'Скрыть чат {platform}',
	'tv.streamChat.hint': 'загружает чат {platform}; чтобы писать, нужен вход в {platform}',
	'tv.streamChat.frameTitle': 'Чат: {title}',

	// TvSourceBadge
	'tv.source.ogs': 'Доска с online-go.com (OGS)',
	'tv.source.kgs': 'Доска с KGS Go Server',

	// TvGamePanel
	'tv.panel.over': 'Партия окончена',
	'tv.panel.overWithScore': 'Партия окончена: {score}',
	'tv.panel.loading': 'Загрузка доски с {source} …',
	'tv.panel.delayWaiting':
		'Доска появится через {seconds} с, чтобы не опережать видео с задержкой.',
	'tv.panel.tabs': 'Партия',
	'tv.panel.chat': 'Чат',
	'tv.panel.info': 'Инфо',
	'tv.panel.observerCount': {
		one: '{count} зритель',
		few: '{count} зрителя',
		many: '{count} зрителей',
		other: '{count} зрителя'
	},
	'tv.panel.gameInfo': 'Информация о партии',
	'tv.panel.observers': 'Зрители',
	'tv.panel.gameChat': 'Чат партии {source}',
	'tv.panel.noMessages': 'Сообщений в чате пока нет.',
	'tv.panel.chatLoading': 'Загрузка чата …',

	// BoardPreviewGrid
	'tv.preview.boardAfterClick': 'Доска после нажатия',
	'tv.preview.over': 'окончена',
	'tv.preview.move': 'Ход {move}',
	'tv.preview.running': 'идёт',

	// OfflineNotice
	'tv.offline':
		'Офлайн · Повтор и KataGo продолжают работать, включая открытые ранее турнирные партии. Для стримов, живых досок и новых данных календаря нужен интернет.',

	// FavoriteStar
	'tv.favorite.remove': 'Убрать {name} из «Мой GoTV»',
	'tv.favorite.add': 'Добавить {name} в «Мой GoTV»',

	// MyGoTv
	'tv.my.title': 'Мой GoTV',
	'tv.my.blocked': 'Напоминания заблокированы в браузере',
	'tv.my.remind': 'Напоминать за 10 мин (пока GoTV открыт)',
	'tv.my.hint':
		'Отмечай каналы и турниры звёздочкой ☆ – тогда они появятся здесь с ближайшей датой.',
	'tv.my.toChannels': 'К каналам',
	'tv.my.kindChannel': 'Канал',
	'tv.my.kindEvent': 'Турнир',
	'tv.my.now': 'сейчас в эфире',
	'tv.my.nextPlanned': 'следующий эфир {when} (по расписанию)',
	'tv.my.noTime': 'нет постоянного времени эфира',
	'tv.my.today': 'сегодня {time}',
	'tv.my.dayTime': '{day} {time}',

	// reminders.ts (browser notification)
	'tv.reminder.planned': 'Постоянное время эфира {time} (по расписанию)',
	'tv.reminder.starts': 'Начало в {time}',

	// ChannelsView
	'tv.channels.favorites': '★ Избранное',
	'tv.channels.players': 'Игроки',
	'tv.channels.organizations': 'Федерации и турниры',
	'tv.channels.loading': 'Загрузка каналов …',
	'tv.channels.error': 'Не удалось загрузить каналы (events.json недоступен).',
	'tv.channels.retry': 'Попробовать снова',
	'tv.channels.empty': 'Каналов нет.',

	// ChannelCard
	'tv.channel.schedule': 'Постоянное время эфира: {schedule} (по немецкому времени)',
	'tv.channel.openOn': 'Открыть на {platform} (с чатом)',
	'tv.channel.youtubeHint': 'Чат, лайки и подписка – прямо на YouTube.',

	// ChannelWeek
	'tv.week.title': 'Расписание на неделю · постоянные эфиры (по немецкому времени, по расписанию)',
	'tv.week.today': '{day} (сегодня)',
	'tv.week.running': '(сейчас в эфире)',
	'tv.weekday.1': 'Понедельник',
	'tv.weekday.2': 'Вторник',
	'tv.weekday.3': 'Среда',
	'tv.weekday.4': 'Четверг',
	'tv.weekday.5': 'Пятница',
	'tv.weekday.6': 'Суббота',
	'tv.weekday.7': 'Воскресенье',

	// model/tvChannels.ts: week plan and fixed air times ("Sundays 10:30")
	'tv.weekdayShort.1': 'Пн',
	'tv.weekdayShort.2': 'Вт',
	'tv.weekdayShort.3': 'Ср',
	'tv.weekdayShort.4': 'Чт',
	'tv.weekdayShort.5': 'Пт',
	'tv.weekdayShort.6': 'Сб',
	'tv.weekdayShort.7': 'Вс',
	'tv.weekdays.1': 'по понедельникам',
	'tv.weekdays.2': 'по вторникам',
	'tv.weekdays.3': 'по средам',
	'tv.weekdays.4': 'по четвергам',
	'tv.weekdays.5': 'по пятницам',
	'tv.weekdays.6': 'по субботам',
	'tv.weekdays.7': 'по воскресеньям',
	'tv.schedule.slot': '{weekdays} {time}',

	// model/OgsTvSource.ts: errors shown at the OGS board
	'tv.ogs.playerNotFound': 'Игрок OGS не найден: {name}',
	'tv.ogs.unreachable': 'OGS недоступен',
	'tv.ogs.boardUnreachable': 'Доска OGS недоступна',
	'tv.videos.title': 'Новые видео каналов',
	'tv.videos.onYouTube': 'На YouTube',
	'tv.kgsNow.title': 'Сейчас на KGS',
	'tv.kgsNow.hint':
		'Идущие турнирные партии KGS и партии, которые транслирует KGS, – даже без стрима и записи в календаре.',
	'tv.kgsNow.tournament': 'Турнир',
	'tv.kgsNow.broadcast': 'Трансляция',
	'tv.kgsNow.unknownRoom': 'неизвестная комната',
	'tv.kgsNow.boards': {
		one: '{count} доска',
		few: '{count} доски',
		many: '{count} досок',
		other: '{count} доски'
	},
	'tv.kgsNow.toBoards': 'В обзор досок',
	'tv.kgsNow.boardsAdded': {
		one: '{count} доска в обзоре досок.',
		few: '{count} доски в обзоре досок.',
		many: '{count} досок в обзоре досок.',
		other: '{count} доски в обзоре досок.'
	},
	'tv.kgsNow.boardsFull': {
		one: 'Обзор досок заполнен – поместилась ещё {count} доска.',
		few: 'Обзор досок заполнен – поместились ещё {count} доски.',
		many: 'Обзор досок заполнен – поместилось ещё {count} досок.',
		other: 'Обзор досок заполнен – поместилось ещё {count} доски.'
	},
	'tv.broadcast.analyse': 'Скрыть видео – анализ с KataGo'
};
