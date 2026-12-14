import type { tv as de } from '../de/tv.ts';
import type { PartialTranslation } from '../types.ts';

// Ukrainian, machine-translated from en/tv.ts (not proofread).
export const tv: PartialTranslation<typeof de> = {
	// Shared
	'tv.cancel': 'Скасувати',
	'tv.onAirPlanned': 'зараз в ефірі (за розкладом)',

	// BroadcastCard: status line of the boards (list metadata)
	'tv.status.oneRunning': 'Партія триває',
	'tv.status.onePaused': 'Партію призупинено',
	'tv.status.oneAdjourned': 'Партію відкладено',
	'tv.status.oneOver': 'Партію завершено',
	'tv.status.running': {
		one: '{count} партія триває',
		few: '{count} партії тривають',
		many: '{count} партій триває',
		other: '{count} партії триває'
	},
	'tv.status.paused': {
		one: '{count} партію призупинено',
		few: '{count} партії призупинено',
		many: '{count} партій призупинено',
		other: '{count} партії призупинено'
	},
	'tv.status.adjourned': {
		one: '{count} партію відкладено',
		few: '{count} партії відкладено',
		many: '{count} партій відкладено',
		other: '{count} партії відкладено'
	},
	'tv.status.over': {
		one: '{count} партію завершено',
		few: '{count} партії завершено',
		many: '{count} партій завершено',
		other: '{count} партії завершено'
	},
	'tv.status.move': 'Хід {move}',

	// BroadcastCard: title above the boards
	'tv.broadcast.recordingTitle': 'Фінальна партія для відтворення · запис',
	'tv.broadcast.boardsKgsOgs': 'Дошки трансляції (KGS + OGS)',
	'tv.broadcast.boardsOn': {
		one: '{count} дошка на {source}',
		few: '{count} дошки на {source}',
		many: '{count} дошок на {source}',
		other: '{count} дошки на {source}'
	},
	'tv.broadcast.ogsOnStreamOpen': 'Дошка OGS доступна, коли відкриєш стрим',
	'tv.broadcast.ogsAvailable': 'Дошка OGS доступна',
	'tv.broadcast.ogsLoading': 'Завантаження дошки OGS …',
	'tv.broadcast.ogsAppears': 'Дошка OGS зʼявиться, щойно почнеться партія',
	'tv.broadcast.noKgsStreamOnly': 'Немає дошки KGS – лише стрим',
	'tv.broadcast.noKgsBoard': 'Зараз немає відповідної дошки KGS онлайн',
	'tv.broadcast.boardOnly': 'Лише дошка',
	'tv.broadcast.showVideo': 'Показати відео',
	'tv.broadcast.close': 'Закрити трансляцію',
	'tv.broadcast.openBoard': 'Відкрити дошку',
	'tv.broadcast.openBoards': 'Відкрити дошки',
	'tv.broadcast.ogsFailed': 'Не вдалося завантажити дошку OGS: {error}',
	'tv.broadcast.recordingHint': 'Дошка зʼявиться поруч із відео після «Завантажити стрим».',

	// BroadcastCard: how fresh the OGS board is
	'tv.ogsStatus.staleSince': 'Зʼєднання з OGS втрачено – останнє оновлення о {time} ({error})',
	'tv.ogsStatus.stale': 'Зʼєднання з OGS втрачено ({error})',
	'tv.ogsStatus.over':
		'Партію завершено – наступна партія між тими самими гравцями зʼявиться автоматично',
	'tv.ogsStatus.liveDelayed': 'Наживо – дошка із затримкою {seconds} с',
	'tv.ogsStatus.live': 'Наживо – ходи зʼявляються одразу',
	'tv.ogsStatus.polling': 'Дошка перевіряється кожні кілька секунд',

	// BroadcastCard: board delay
	'tv.delay.label': 'Затримка дошки',
	'tv.delay.off': 'вимк.',
	'tv.delay.earlier': 'Дошка на {seconds} секунд раніше',
	'tv.delay.later': 'Дошка на {seconds} секунд пізніше',
	'tv.delay.sync': 'Зараз у відео: хід {move}',
	'tv.delay.syncWait': 'Синхронізація: очікування наступного ходу …',
	'tv.delay.syncHint': 'Натисни саме тоді, коли цей хід зіграно у відео – GoTV підлаштує затримку.',
	'tv.delay.syncOther': 'Інший хід …',
	'tv.delay.syncPick': 'Який хід зараз на відео?',
	'tv.delay.syncMove': 'Хід {move}',
	'tv.delay.synced': 'Затримку встановлено: {seconds} с',

	// BroadcastCard: assigning an OGS game link
	'tv.link.assign': 'Привʼязати посилання на партію OGS',
	'tv.link.remove': 'Вилучити посилання',
	'tv.link.inputLabel': 'Посилання на партію OGS',
	'tv.link.submit': 'Привʼязати',
	'tv.link.invalid': 'Це не посилання на партію OGS. Очікується: https://online-go.com/game/…',

	// BroadcastCard: divider and Kinomodus
	'tv.split.resize': 'Змінити розмір відео й дошки',
	'tv.split.valueText': 'Відео {percent} відсотків',
	'tv.split.label': 'Розподіл між стримом і дошкою',
	'tv.split.stream': 'Стрим',
	'tv.split.board': 'Дошка',
	'tv.cinema.enter': 'Режим кінотеатру',
	'tv.cinema.exit': 'Вийти з режиму кінотеатру (Esc)',
	'tv.cinema.showChat': 'Показати чат',
	'tv.cinema.hideChat': 'Сховати чат',

	// CinemaExample
	'tv.example.title': 'Спробуй GoTV',
	'tv.example.subtitle': 'Приклад · запис, а не партія наживо',
	'tv.example.eventName': 'Фінал чемпіонату Європи 2026 · Андрій Кравець – Алі Джабарін',
	'tv.example.eventNotes':
		'Канал EGF показує свою поточну програму або заставку «офлайн». Дошка для відтворення показує історичний фінал і працює незалежно від відео.',
	'tv.example.sourceBefore': 'Партія з',
	'tv.example.sourceLink': 'офіційного архіву EGF',

	// StreamEmbed
	'tv.stream.noVideo': 'Для цього турніру відеострим не вказано.',
	'tv.stream.cannotEmbedOn': 'Цей стрим не можна вбудувати безпосередньо ({platform}).',
	'tv.stream.cannotEmbed': 'Цей стрим не можна вбудувати безпосередньо.',
	'tv.stream.openTournamentPage': 'Відкрити сторінку турніру',
	'tv.stream.openExternally': 'Відкрити зовні',
	'tv.stream.placeholder':
		'Стрим вбудовано через офіційний плеєр {platform}. GoTV зʼєднується з {platform} лише після твого натискання.',
	'tv.stream.channelHint': 'Якщо канал зараз не в ефірі, плеєр повідомить, що він офлайн.',
	'tv.mini.board': 'Дошка',
	'tv.mini.boardWaiting': 'Дошка зʼявиться, щойно почнеться партія.',
	'tv.mini.boardDelayed': 'Дошка зʼявиться із заданою затримкою …',
	'tv.mini.popOut': 'В окремому вікні',
	'tv.mini.popOutHint':
		'Відкриває стрим в окремому вікні, яке можна перенести й на інший екран. Плеєр при цьому один раз запуститься заново.',
	'tv.mini.window': 'Стрим',
	'tv.mini.windowGone': 'Цієї трансляції більше немає.',
	'tv.mini.delay': 'Дошка відстає від сервера на {seconds} с',
	'tv.mini.gameAt': 'партія на ході {move}',
	'tv.mini.delayLess': '−5 с',
	'tv.mini.delayMore': '+5 с',
	'tv.mini.load': 'Завантажити стрим',
	'tv.mini.loadHint': 'Стрим іде з {platform} – він завантажиться лише після твого натискання.',
	'tv.stream.loadInWindow': 'Завантажити в окремому вікні',
	'tv.mini.back': 'Назад до стриму',
	'tv.mini.close': 'Зупинити стрим',
	'tv.mini.move': 'Перемістити стрим (потягніть або скористайтеся стрілками)',
	'tv.mini.resize': 'Змінити розмір (потягніть або скористайтеся стрілками)',
	'tv.stream.load': 'Завантажити стрим',

	// StreamChat
	'tv.streamChat.show': 'Показати чат {platform}',
	'tv.streamChat.hide': 'Сховати чат {platform}',
	'tv.streamChat.hint': 'завантажує чат {platform}; щоб писати, потрібен вхід у {platform}',
	'tv.streamChat.frameTitle': 'Чат: {title}',

	// TvSourceBadge
	'tv.source.ogs': 'Дошка з online-go.com (OGS)',
	'tv.source.kgs': 'Дошка з KGS Go Server',

	// TvGamePanel
	'tv.panel.over': 'Партію завершено',
	'tv.panel.overWithScore': 'Партію завершено: {score}',
	'tv.panel.loading': 'Завантаження дошки з {source} …',
	'tv.panel.delayWaiting':
		'Дошка запуститься через {seconds} с, щоб не випереджати відео із затримкою.',
	'tv.panel.tabs': 'Партія',
	'tv.panel.chat': 'Чат',
	'tv.panel.info': 'Інфо',
	'tv.panel.observerCount': {
		one: '{count} глядач',
		few: '{count} глядачі',
		many: '{count} глядачів',
		other: '{count} глядача'
	},
	'tv.panel.gameInfo': 'Інформація про партію',
	'tv.panel.observers': 'Глядачі',
	'tv.panel.gameChat': 'Чат партії {source}',
	'tv.panel.noMessages': 'Повідомлень у чаті ще немає.',
	'tv.panel.chatLoading': 'Завантаження чату …',

	// BoardPreviewGrid
	'tv.preview.boardAfterClick': 'Дошка після натискання',
	'tv.preview.over': 'завершено',
	'tv.preview.move': 'Хід {move}',
	'tv.preview.running': 'триває',

	// OfflineNotice
	'tv.offline':
		'Офлайн · Відтворення й KataGo працюють далі, зокрема раніше відкриті турнірні партії. Для стримів, дошок наживо й нових даних календаря потрібен інтернет.',

	// FavoriteStar
	'tv.favorite.remove': 'Вилучити {name} з «Мій GoTV»',
	'tv.favorite.add': 'Додати {name} до «Мій GoTV»',

	// MyGoTv
	'tv.my.title': 'Мій GoTV',
	'tv.my.blocked': 'Нагадування заблоковано в браузері',
	'tv.my.remind': 'Нагадати за 10 хв (поки GoTV відкритий)',
	'tv.my.hint':
		'Познач канали й турніри зірочкою ☆ – тоді вони зʼявляться тут зі своєю наступною датою.',
	'tv.my.toChannels': 'До каналів',
	'tv.my.kindChannel': 'Канал',
	'tv.my.kindEvent': 'Турнір',
	'tv.my.now': 'зараз в ефірі',
	'tv.my.nextPlanned': 'наступний ефір {when} (за розкладом)',
	'tv.my.noTime': 'немає сталого часу ефіру',
	'tv.my.today': 'сьогодні {time}',
	'tv.my.dayTime': '{day} {time}',

	// reminders.ts (browser notification)
	'tv.reminder.planned': 'Сталий час ефіру {time} (за розкладом)',
	'tv.reminder.starts': 'Початок о {time}',

	// ChannelsView
	'tv.channels.favorites': '★ Улюблене',
	'tv.channels.players': 'Гравці',
	'tv.channels.organizations': 'Федерації й турніри',
	'tv.channels.loading': 'Завантаження каналів …',
	'tv.channels.error': 'Не вдалося завантажити канали (events.json недоступний).',
	'tv.channels.retry': 'Спробувати ще раз',
	'tv.channels.empty': 'Каналів не вказано.',

	// ChannelCard
	'tv.channel.schedule': 'Сталий час ефіру: {schedule} (за німецьким часом)',
	'tv.channel.openOn': 'Відкрити на {platform} (з чатом)',
	'tv.channel.youtubeHint': 'Чат, вподобання й підписка – безпосередньо на YouTube.',

	// ChannelWeek
	'tv.week.title': 'Розклад на тиждень · сталий час ефіру (за німецьким часом, за розкладом)',
	'tv.week.today': '{day} (сьогодні)',
	'tv.week.running': '(зараз в ефірі)',
	'tv.weekday.1': 'Понеділок',
	'tv.weekday.2': 'Вівторок',
	'tv.weekday.3': 'Середа',
	'tv.weekday.4': 'Четвер',
	'tv.weekday.5': 'Пʼятниця',
	'tv.weekday.6': 'Субота',
	'tv.weekday.7': 'Неділя',

	// model/tvChannels.ts: week plan and fixed air times ("Sundays 10:30")
	'tv.weekdayShort.1': 'Пн',
	'tv.weekdayShort.2': 'Вт',
	'tv.weekdayShort.3': 'Ср',
	'tv.weekdayShort.4': 'Чт',
	'tv.weekdayShort.5': 'Пт',
	'tv.weekdayShort.6': 'Сб',
	'tv.weekdayShort.7': 'Нд',
	'tv.weekdays.1': 'щопонеділка',
	'tv.weekdays.2': 'щовівторка',
	'tv.weekdays.3': 'щосереди',
	'tv.weekdays.4': 'щочетверга',
	'tv.weekdays.5': 'щопʼятниці',
	'tv.weekdays.6': 'щосуботи',
	'tv.weekdays.7': 'щонеділі',
	'tv.schedule.slot': '{weekdays} {time}',

	// model/OgsTvSource.ts: errors shown at the OGS board
	'tv.ogs.playerNotFound': 'Гравця OGS не знайдено: {name}',
	'tv.ogs.unreachable': 'OGS недоступний',
	'tv.ogs.boardUnreachable': 'Дошка OGS недоступна',
	'tv.videos.title': 'Нові відео каналів',
	'tv.videos.onYouTube': 'На YouTube',
	'tv.kgsNow.title': 'Зараз на KGS',
	'tv.kgsNow.hint':
		'Поточні турнірні партії KGS і партії, які транслює KGS, – навіть без стриму чи запису в календарі.',
	'tv.kgsNow.tournament': 'Турнір',
	'tv.kgsNow.broadcast': 'Трансляція',
	'tv.kgsNow.unknownRoom': 'невідома кімната',
	'tv.kgsNow.boards': {
		one: '{count} дошка',
		few: '{count} дошки',
		many: '{count} дошок',
		other: '{count} дошки'
	},
	'tv.kgsNow.toBoards': 'До огляду дошок',
	'tv.kgsNow.boardsAdded': {
		one: '{count} дошка в огляді дошок.',
		few: '{count} дошки в огляді дошок.',
		many: '{count} дошок в огляді дошок.',
		other: '{count} дошки в огляді дошок.'
	},
	'tv.kgsNow.boardsFull': {
		one: 'Огляд дошок заповнено – вмістилася ще {count} дошка.',
		few: 'Огляд дошок заповнено – вмістилися ще {count} дошки.',
		many: 'Огляд дошок заповнено – вмістилося ще {count} дошок.',
		other: 'Огляд дошок заповнено – вмістилося ще {count} дошки.'
	},
	'tv.broadcast.analyse': 'Сховати відео – аналіз із KataGo'
};
