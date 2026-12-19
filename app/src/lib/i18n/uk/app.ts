import type { app as de } from '../de/app.ts';
import type { PartialTranslation } from '../types.ts';

// Ukrainian, machine-translated from en/app.ts (not proofread).
export const app: PartialTranslation<typeof de> = {
	// Navigation (routes/+layout.svelte)
	'app.nav.live': 'Наживо',
	'app.nav.calendar': 'Календар',
	'app.nav.channels': 'Канали',
	'app.nav.replay': 'Відтворення',
	'app.nav.training': 'Тренування з KataGo',
	'app.nav.learn': 'Вивчай ґо',
	'app.nav.watch': 'Спостерігати',
	'app.nav.play': 'Грати',
	'app.nav.chat': 'Чат',
	'app.nav.search': 'Пошук',
	'app.nav.liveNow': 'зараз іде трансляція',
	'app.layout.home': 'GoTV, до розділу «Наживо»',
	'app.layout.areas': 'Розділи',
	'app.layout.login': 'Увійти',
	'app.layout.settings': 'Налаштування',
	'app.layout.github': 'GoTV на GitHub',
	'app.layout.mainGone': 'Головне вікно GoTV закрито – твоя партія триває тут.',
	'app.layout.openMain': 'Відкрити головне вікно',
	'app.layout.openProject': 'Відкритий проєкт – повідомлення про помилки та ідеї вітаються.',

	// HomeScreenHint (web version on iPad and iPhone)
	'app.homeHint.title': 'GoTV як застосунок',
	'app.homeHint.text':
		'Торкнися «Поділитися» {icon}, потім «На екран „Додому“». Тоді GoTV відкривається як застосунок, без адресного рядка.',
	'app.homeHint.close': 'Закрити підказку',

	// Live (routes/+page.svelte)
	'app.live.pageTitle': 'Наживо – GoTV',
	'app.live.streamFromChat': 'Стрим із чату',
	'app.live.closeStream': 'Закрити стрим',
	'app.live.noKgsBoard': 'До цього стриму не привʼязано жодної дошки KGS.',
	'app.live.loading': 'Завантаження трансляцій …',
	'app.live.runningNow': 'Зараз в ефірі',
	'app.live.countdown': 'через {clock}',
	'app.live.beginsAt': 'Початок о {time}',
	'app.refresh.button': 'Оновити',
	'app.refresh.hint': 'Завантажує події заново й запитує розклад ефірів безпосередньо у Twitch',
	'app.refresh.daily': 'Події зі щоденної добірки',
	'app.refresh.busy': 'Завантаження подій …',
	'app.refresh.state': 'Станом на: {day}, {time}',
	'app.refresh.today': 'сьогодні',
	'app.refresh.nothingNew': 'нічого нового',
	'app.refresh.someTwitch': 'відповіли не всі канали Twitch',
	'app.refresh.noTwitch': 'Twitch не відповідає – події зі щоденної добірки',
	'app.refresh.failed': 'Не вдалося. Чи є підключення до інтернету?',
	'app.refresh.added': {
		one: '{count} нова подія',
		few: '{count} нові події',
		many: '{count} нових подій',
		other: '{count} нової події'
	},
	'app.live.noBroadcast': 'Зараз немає трансляції.',
	'app.live.calendarError': 'Не вдалося завантажити календар (events.json недоступний).',
	'app.live.nextEvent': 'Наступна подія:',
	'app.live.toCalendar': 'До календаря',
	'app.live.onAirNow': 'Зараз на каналах (за розкладом):',
	'app.live.toChannels': 'До каналів',

	// Kanäle, Nachspielen, Beobachten (pages)
	'app.channels.pageTitle': 'Канали – GoTV',
	'app.channels.title': 'Канали',
	'app.replay.pageTitle': 'Відтворення – GoTV',
	'app.replay.title': 'Відтворення',
	'app.replay.back': 'Назад',
	'app.watch.pageTitle': 'Спостерігати – GoTV',
	'app.watch.title': 'Спостерігати за партіями',
	'app.myTeam.title': 'Моя команда',
	'app.myTeam.howTo': 'Як це працює',
	'app.myTeam.howTo1': 'Постав позначку «Увімкнути функцію команди».',
	'app.myTeam.howTo2':
		'Додай гравців: у розділі «Грати» натисни на виклик → «Додати NAME до моєї команди» або натисни на імʼя (профіль) → «Додати до моєї команди». Товаришів, яких немає онлайн, впиши вручну нижче.',
	'app.myTeam.howTo3':
		'Твоє власне імʼя теж належить сюди – обліковий запис KGS, яким ти граєш за команду. Разом чотири імені, у будь-якому порядку.',
	'app.myTeam.howTo4':
		'У день матчу увімкни нижче «День матчу»: тоді GoTV додає партії твоїх товаришів до огляду дошок, щойно вони починаються – лише поки ти ввійшов під одним із чотирьох імен.',
	'app.myTeam.enable': 'Увімкнути функцію команди',
	'app.myTeam.enableHint':
		'Показує «Додати до моєї команди» у викликах і профілях гравців, а тут – перемикач «День матчу». Якщо вимкнути, імена залишаються збереженими.',
	'app.myTeam.add': 'Додати до моєї команди',
	'app.myTeam.remove': 'Вилучити з моєї команди',
	'app.myTeam.addName': 'Додати {name} до моєї команди',
	'app.myTeam.removeName': 'Вилучити {name} з моєї команди',
	'app.myTeam.notMine':
		'Ти ввійшов не під іменем зі своєї команди – тоді GoTV не додає жодних партій.',
	'app.myTeam.player': 'Гравець {number}',
	'app.myTeam.invalid': 'Недійсне імʼя KGS (літери й цифри, не більше 10): {names}',
	'app.myTeam.matchDay': 'День матчу – автоматично додавати партії до огляду дошок',
	'app.myTeam.matchDayHint':
		'Лише на сьогодні. Якщо огляд дошок закрито, достатньо одного натискання на сповіщення вгорі.',
	'app.myTeam.needsWindows': 'Потрібне «Відкривати партії в окремому вікні» (налаштування, нижче).',
	'app.myTeam.matchDayOn': 'День матчу',
	'app.myTeam.waiting': {
		one: 'Твоя команда грає: {count} нова дошка',
		few: 'Твоя команда грає: {count} нові дошки',
		many: 'Твоя команда грає: {count} нових дошок',
		other: 'Твоя команда грає: {count} нової дошки'
	},
	'app.myTeam.open': 'До огляду дошок',
	'app.myTeam.dismiss': 'Не додавати',
	'app.myTeam.full': {
		one: 'Огляд дошок заповнено – не вмістилася {count} дошка.',
		few: 'Огляд дошок заповнено – не вмістилися {count} дошки.',
		many: 'Огляд дошок заповнено – не вмістилося {count} дошок.',
		other: 'Огляд дошок заповнено – не вмістилося {count} дошки.'
	},
	'app.myTeam.notifyTitle': '{name} зараз грає на KGS',
	'app.myTeam.notifyBody': 'Твоя команда – натисни «До огляду дошок» у GoTV',

	// Spielen (routes/spielen)
	'app.play.pageTitle': 'Грати – GoTV',
	'app.play.title': 'Грати',
	'app.play.createChallenge': 'Створити виклик',
	'app.play.challenge': 'Виклик',
	'app.play.loadingChallenge': 'Завантаження виклику …',
	'app.play.unfinished': 'Незавершені партії',
	'app.play.resumeTitle': 'Незавершена партія',
	'app.play.openChallenges': 'Відкриті виклики',

	// Konto (routes/konto)
	'app.account.pageTitle': 'Обліковий запис – GoTV',
	'app.account.title': 'Обліковий запис',
	'app.account.loggedIn': 'Вхід до KGS виконано',
	'app.account.viewProfile': 'Переглянути профіль',
	'app.account.logout': 'Вийти',
	'app.account.about': 'Про GoTV',
	'app.account.version': 'Версія {version}',
	'app.account.sendFeedback': 'Надіслати відгук',
	'app.account.kgsWebsite': 'Офіційний сайт KGS',
	'app.account.origin':
		'GoTV виріс із Shin KGS Джастіна Крамера (ліцензія MIT). Це не офіційний клієнт KGS і не частина KGS Go Server.',

	// Suche (routes/suche)
	'app.search.pageTitle': 'Пошук – GoTV',
	'app.search.title': 'Пошук',
	'app.search.userName': 'Імʼя користувача',
	'app.search.found': 'Знайдені гравці',

	// KGS login (LoginForm, KgsGate, OfflineAlert, kgsText.ts)
	'app.login.title': 'Увійти до KGS',
	'app.login.unreachable': 'KGS недоступний. Спробуй ще раз або перевір підключення до інтернету.',
	'app.login.password': 'Пароль',
	'app.login.savePassword': 'Запамʼятати пароль у цьому браузері',
	'app.login.loggingIn': 'Вхід …',
	'app.login.register': 'Зареєструватися на KGS',
	'app.login.forgotPassword': 'Забув пароль',
	'app.gameWindow.title': 'Партія',
	'app.boards.title': 'Огляд дошок',
	'app.boards.open': 'Огляд дошок',
	'app.boards.openHint':
		'Кілька партій в окремому вікні – для командного матчу або партій, за якими хочеш стежити',
	'app.boards.add': 'До огляду дошок',
	'app.boards.added':
		'Партія тепер в огляді дошок. Його вікно вже відкрите – «Огляд дошок» виводить його на передній план.',
	'app.boards.own': 'Твоя партія',
	'app.boards.ownHint': 'Натисни: назад до вікна твоєї партії',
	'app.boards.showOwn': 'Показувати власну партію',
	'app.boards.mode': 'Додавати партії до огляду дошок',
	'app.boards.modeHint':
		'Поки тут стоїть позначка, кожна партія, на яку ти тут натиснеш, потрапляє до огляду дошок – одного вікна з до шести дошками, наприклад для командного матчу.',
	'app.boards.playingNow': 'Зараз грають: {white} – {black} · хід {move}',
	'app.boards.watch': 'Спостерігати',
	'app.boards.full': 'Усі шість дошок зайняті – спершу прибери одну в огляді дошок.',
	'app.boards.fullOpened':
		'Огляд дошок заповнено (6 дошок), тому партія відкрилася в окремому вікні. Прибери дошку через × в огляді дошок або зніми позначку вище.',
	'app.boards.board': 'Дошка {board}',
	'app.boards.move': 'Хід {move}',
	'app.boards.loading': 'Дошка завантажується …',
	'app.boards.gone': 'Цієї партії вже немає (попередній сеанс KGS). Прибери дошку через ×.',
	'app.boards.all': 'Усі дошки',
	'app.boards.remove': 'Прибрати дошку',
	'app.boards.clear': 'Прибрати всі',
	'app.boards.askClose':
		'Дошок не залишилося – лише твоя власна партія. Закрити огляд дошок? Твоя партія триває у своєму вікні.',
	'app.boards.close': 'Закрити',
	'app.boards.keepOpen': 'Залишити відкритим',
	'app.boards.empty':
		'Дошок ще немає. Додавай сюди партії з розділу «Спостерігати» або з профілю гравця через «До огляду дошок» – наприклад, партії своєї команди.',
	'app.gameWindow.missing': 'Цієї партії не існує (більше).',
	'app.gate.otherWindowTitle': 'KGS працює в іншому вікні GoTV',
	'app.gate.otherWindowText':
		'GoTV уже відкрито в іншому вікні чи вкладці, а підключитися до KGS може лише одне з них – інакше ходи й повідомлення потраплять не в те вікно. Продовжуй там або закрий його: тоді це вікно перейме зʼєднання саме. «Наживо», календар, канали й відтворення працюють тут як завжди.',
	'app.gate.title': 'KGS лише в настільному застосунку',
	'app.gate.text':
		'KGS відповідає лише на запити зі свого власного сайту, тому спостерігати, грати й спілкуватися на KGS можна в настільному застосунку GoTV. Трансляції, календар, канали й відтворення працюють тут без входу.',
	'app.downloads.title': 'Завантажити настільний застосунок GoTV',
	'app.downloads.intro':
		'Настільний застосунок додає KGS: спостерігати, грати, чат, автоматичний підбір суперника. Безкоштовно, без облікового запису в нас.',
	'app.downloads.mobile':
		'Для iPad та iPhone настільного застосунку немає – користуйся цією вебверсією («Поділитися» → «На екран „Додому“»).',
	'app.downloads.os.windows': 'Windows',
	'app.downloads.os.macos': 'macOS',
	'app.downloads.os.linux': 'Linux',
	'app.downloads.kind.exe': 'Інсталятор (.exe)',
	'app.downloads.kind.msi': '.msi',
	'app.downloads.kind.dmg': 'Apple Silicon та Intel (.dmg)',
	'app.downloads.kind.appimage': 'AppImage',
	'app.downloads.kind.deb': '.deb (Debian, Ubuntu)',
	'app.downloads.unsigned':
		'Застосунки не підписані: Windows і macOS попереджають під час першого запуску.',
	'app.downloads.help': 'Як їх відкрити',
	'app.downloads.allVersions': 'Усі версії',
	'app.offline.disconnected': 'Зʼєднання з KGS розірвано',
	'app.offline.retrying': 'Повторне підключення …',
	'app.offline.loginAgain': 'Будь ласка, увійди знову.',
	'app.offline.autoRelogin':
		'KGS завершив сеанс через внутрішню помилку. GoTV знову виконує вхід і відкриває твою поточну партію …',
	// The original texts of the session logic (src/lib/model/session.ts).
	'app.kgs.enterLogin': 'Введи імʼя користувача та пароль',
	'app.kgs.noSuchUser': 'Не вдалося увійти – такого користувача немає',
	'app.kgs.banned': 'Не вдалося увійти – тебе тимчасово заблоковано',
	'app.kgs.badPassword': 'Не вдалося увійти – неправильний пароль',
	'app.kgs.userExists': 'Не вдалося увійти – користувач уже існує',
	'app.kgs.loggedInElsewhere':
		'Автоматичний вихід, бо в твій обліковий запис увійшли з іншої системи',
	'app.kgs.sessionExpired': 'Попередній сеанс завершився або став недійсним',

	// Dialogs (Modal, FeedbackModal, UnderConstructionModal)
	'app.modal.close': 'Закрити',
	'app.modal.fullOn': 'На весь екран',
	'app.modal.fullOff': 'Вийти з повноекранного режиму',
	'app.feedback.title': 'Відгук',
	'app.feedback.text':
		'Знайшов помилку або маєш побажання до GoTV? GoTV розробляється на GitHub. Там ти знайдеш проєкт і способи звʼязатися.',
	'app.feedback.kgsName': 'Можеш вказати своє імʼя на KGS ({name}), якщо йдеться про KGS.',
	'app.feedback.openGithub': 'Відкрити GoTV на GitHub',
	'app.underConstruction.title': 'Поки недоступно',
	'app.underConstruction.text': 'У GoTV поки немає цієї функції.',
	'app.underConstruction.helpBefore': 'Хочеш допомогти? GoTV розробляється на',
	'app.underConstruction.helpAfter': 'як відкритий проєкт.',

	// Small parts (Spinner, UnseenBadge, UserName, Board, BoardNav)
	'app.spinner.loading': 'Завантаження …',
	'app.badge.unseen': 'нових: {count}',
	'app.user.bot': 'Бот',
	'app.user.selfish': 'не грає з незнайомцями',
	'app.user.guest': 'Гість',
	'app.user.unknown': 'невідомо',
	'app.board.label': 'Дошка для ґо',
	'app.board.zoomReset': 'Показати всю дошку',
	'app.board.tapAgain': 'Торкніться тієї ж точки ще раз, щоб поставити камінь.',
	'app.boardNav.moves': 'Ходи',
	'app.boardNav.first': 'На початок',
	'app.boardNav.back': 'На хід назад',
	'app.boardNav.choose': 'Вибрати хід',
	'app.boardNav.valuetext': 'Хід {move} з {last}',
	'app.boardNav.forward': 'На хід уперед',
	'app.boardNav.current': 'До поточного ходу',
	'app.boardNav.last': 'До останнього ходу',

	// Kalender (routes/kalender, CalendarView, CalendarMonth)
	'app.calendar.pageTitle': 'Календар – GoTV',
	'app.calendar.title': 'Календар',
	'app.calendar.view': 'Вигляд',
	'app.calendar.month': 'Місяць',
	'app.calendar.list': 'Список',
	'app.calendar.regionDe': 'Німеччина',
	'app.calendar.regionIntl': 'Міжнародні',
	'app.calendar.archive': 'Архів · {region}',
	'app.calendar.loading': 'Завантаження календаря …',
	'app.calendar.error': 'Не вдалося завантажити календар (events.json недоступний).',
	'app.calendar.retry': 'Спробувати ще раз',
	'app.calendar.empty': 'У календарі немає подій.',
	'app.calendar.countries.label': 'Країни: {countries}',
	'app.calendar.countries.all': 'усі',
	'app.calendar.countries.reset': 'Усі країни',
	'app.calendar.countries.hint':
		'Вибери свою країну – тоді побачиш її турніри, зокрема очні поблизу тебе. Онлайн-турніри й трансляції видно завжди.',
	'app.calendar.subscribe.all': 'Усі турніри',
	'app.calendar.subscribe.online': 'Онлайн-турніри й трансляції',
	'app.calendar.subscribe.choose':
		'Вибери свою країну вгорі, щоб отримати тут окрему підписку для неї.',
	'app.calendar.subscribe.title': 'Усі турніри у твоєму календарі',
	'app.calendar.subscribe.text':
		'Підпишися один раз: нові й змінені турніри зʼявлятимуться самі, а твій календар нагадає про них – навіть коли GoTV закрито. Google оновлює підписки приблизно кожні 12–24 години.',
	'app.calendar.subscribe.google': 'Підписатися в Google Календарі',
	'app.calendar.subscribe.app': 'Відкрити в застосунку календаря',
	'app.calendar.subscribe.byHand':
		'Вручну в Google Календарі: «Інші календарі» → «За URL-адресою», встав адресу.',
	'app.calendar.subscribe.copy': 'Скопіювати адресу',
	'app.calendar.subscribe.copied': 'Скопійовано',
	'app.calendar.prevMonth': 'Попередній місяць',
	'app.calendar.today': 'Сьогодні',
	'app.calendar.nextMonth': 'Наступний місяць',
	'app.calendar.legend': 'Легенда',
	'app.calendar.withStream': 'зі стримом',
	'app.calendar.withoutStream': 'без стриму',
	'app.calendar.gamesToReplay': 'партії для відтворення',
	'app.calendar.weekday.mon': 'Пн',
	'app.calendar.weekday.tue': 'Вт',
	'app.calendar.weekday.wed': 'Ср',
	'app.calendar.weekday.thu': 'Чт',
	'app.calendar.weekday.fri': 'Пт',
	'app.calendar.weekday.sat': 'Сб',
	'app.calendar.weekday.sun': 'Нд',
	'app.calendar.more': 'ще +{count}',
	'app.calendar.noTournaments': 'Цього дня турнірів немає.',

	// Calendar card (CalendarEventCard)
	'app.calendarCard.boardsKgs': {
		one: '{count} дошка KGS',
		few: '{count} дошки KGS',
		many: '{count} дошок KGS',
		other: '{count} дошки KGS'
	},
	'app.calendarCard.boardsOgs': {
		one: '{count} дошка OGS',
		few: '{count} дошки OGS',
		many: '{count} дошок OGS',
		other: '{count} дошки OGS'
	},
	'app.calendarCard.boardsMixed': {
		one: '{count} дошка (KGS + OGS)',
		few: '{count} дошки (KGS + OGS)',
		many: '{count} дошок (KGS + OGS)',
		other: '{count} дошки (KGS + OGS)'
	},
	'app.calendarCard.liveBoards': '{boards} · ходи наживо й чат партії',
	'app.calendarCard.liveStreamBoards': 'Стрим + {boards} · ходи наживо й чат партії',
	'app.calendarCard.sgfAvailable': 'Дошка SGF доступна для відтворення',
	'app.calendarCard.overReplay': 'Подію завершено · партії для відтворення',
	'app.calendarCard.overNoBoard': 'Подію завершено · дошки наживо немає',
	'app.calendarCard.bothLinked': 'Дошки KGS/OGS привʼязано · зараз жодної дошки не завантажено',
	'app.calendarCard.ogsLinked': 'Дошку OGS привʼязано',
	'app.calendarCard.ogsLinkedWithStream':
		'Дошку OGS привʼязано · завантажиться, коли відкриєш стрим',
	'app.calendarCard.ogsLinkedOnOpen': 'Дошку OGS привʼязано · завантажиться, коли відкриєш її',
	'app.calendarCard.kgsLinked': 'Дошку KGS привʼязано',
	'app.calendarCard.kgsLinkedNone': 'Дошку KGS привʼязано · зараз немає відповідної дошки онлайн',
	'app.calendarCard.streamOnly': 'Лише стрим · дошку не привʼязано',
	'app.calendarCard.showWinner': 'Показати результат',
	'app.calendarCard.winner': 'Переможець: {winner}',
	'app.calendarCard.results': 'Результати',
	'app.calendarCard.onSite': 'Очно · {place}',
	'app.calendarCard.online': 'Онлайн-турнір',
	'app.calendarCard.addLabel': 'Додати до мого календаря:',
	'app.calendarCard.addGoogle': 'Google Календар',
	'app.calendarCard.addFile': 'Файл календаря (.ics)',
	'app.calendarCard.replaySgf': 'Відтворити SGF',
	'app.update.about': 'Про GoTV',
	'app.update.version': 'GoTV Desktop, версія {version}',
	'app.update.check': 'Перевірити оновлення',
	'app.update.checking': 'Перевірка …',
	'app.update.upToDate': 'У тебе найновіша версія.',
	'app.update.error': 'GitHub зараз недоступний. Спробуй пізніше.',
	'app.update.available': 'Доступна нова версія {version}',
	'app.update.current': 'У тебе версія {version}.',
	'app.update.howTo':
		'Завантаження відкриється в браузері – потім закрий GoTV і запусти інсталятор.',
	'app.update.download': 'Завантажити: {kind}',
	'app.update.opened': 'Завантаження відкрито в браузері.',
	'app.update.failed': 'Не вдалося відкрити браузер. Файли тут:',
	'app.update.later': 'Пізніше',
	'app.update.script': 'GoTV Desktop для Linux (встановлення скриптом із теки GoTV).',
	'app.update.scriptAvailable': 'Нові зміни на GitHub: {count}.',
	'app.update.scriptRun': 'Оновити зараз',
	'app.update.scriptRunning':
		'GoTV оновлюється (завантаження, збирання, встановлення) – це займає від 1 до 3 хвилин. Тим часом можна далі грати.',
	'app.update.scriptDone': 'Оновлено.',
	'app.update.scriptReload': 'Перезавантажити',
	'app.update.scriptRestarting':
		'Оновлено – служба GoTV перезапускається, сторінка зараз перезавантажиться …',
	'app.update.scriptDirty':
		'У теці GoTV є твої власні зміни – онови, будь ласка, вручну: «git pull» і «sh desktop/install.sh».',
	'app.update.scriptNoGit':
		'Тека GoTV не є клоном git або не стежить за гілкою на GitHub – онови, будь ласка, вручну.',
	'app.update.scriptPullFailed': 'Не вдалося отримати зміни з GitHub («git pull»).',
	'app.update.scriptInstallFailed': 'Не вдалося зібрати або встановити.',
	'app.update.scriptTimeout': 'Оновлення тривало надто довго й було зупинене.',
	'app.update.scriptServer':
		'Ця служба GoTV поки не вміє оновлювати себе сама. Один раз вручну в теці GoTV: «git pull» і «sh desktop/install.sh», потім перезапусти GoTV – відтоді це робить кнопка.',
	'app.update.yourVersion': 'Твоя версія: {version}',
	'app.update.versionLine': '{name} · станом на {date} ({commit})',
	'app.update.versionHint': '«+{count}» означає: {count} змін після випущеної версії {base}.',
	'app.update.newVersion': 'Нова версія: {version}',
	'app.update.installing': 'Встановлення: {version}',
	'app.update.step': 'Крок {n} з 3: {name}',
	'app.update.stepPull': 'Завантаження з GitHub',
	'app.update.stepBuild': 'Збирання (найдовше, 1–2 хвилини)',
	'app.update.stepInstall': 'Встановлення',
	'app.update.scriptPlaying':
		'Ти граєш партію – онови після неї, щоб не розірвати зʼєднання з KGS.',
	'app.update.scriptWaitGame':
		'Оновлено. GoTV перезапустить свою службу й перезавантажить сторінку, щойно твоя партія закінчиться – раніше зʼєднання з KGS розірвалося б.',
	'app.update.scriptReloadLater': 'Перезавантажити можна буде після твоєї партії.',
	'app.update.scriptBanner': 'Доступне оновлення: GoTV {version}',
	'app.update.scriptBannerGo': 'До «Про GoTV»',
	'app.update.scriptBannerAfterGame':
		'Ти граєш – онови після партії в розділі Налаштування → «Про GoTV».',
	'app.update.whatsNew': 'Що нового',
	'app.update.kindFeat': 'Нове:',
	'app.update.kindFix': 'Виправлено:',
	'app.update.countFeat': {
		one: '{count} нова функція',
		few: '{count} нові функції',
		many: '{count} нових функцій',
		other: '{count} нової функції'
	},
	'app.update.countFix': {
		one: '{count} виправлення',
		few: '{count} виправлення',
		many: '{count} виправлень',
		other: '{count} виправлення'
	},
	'app.update.scriptDetails': 'Подробиці',
	'app.update.sources': 'Дані та джерела',
	'app.update.sourcesText':
		'Дати, партії та відео в GoTV надходять від їхніх організаторів і платформ: KGS, OGS (online-go.com), Європейської федерації ґо, Німецької асоціації ґо, Speed Go Championship, YouTube і Twitch. GoTV показує їх і посилається на джерела; права залишаються за ними.',
	'app.update.noAiTraining':
		'Автоматизоване зчитування GoTV та його файлу календаря для навчання моделей ШІ (аналіз тексту й даних) заборонено – застереження прав відповідно до ст. 4 Директиви ЄС 2019/790 (§ 44b UrhG).',
	'app.update.web': 'Вебверсія – завжди актуальна.',
	'app.boards.teamScore': 'Команда {wins} : {losses}',
	'app.boards.teamRunning': {
		one: '{count} партія триває',
		few: '{count} партії тривають',
		many: '{count} партій тривають',
		other: '{count} партії тривають'
	},
	'app.boards.saveFinished': {
		one: 'Зберегти {count} завершену партію (ZIP)',
		few: 'Зберегти {count} завершені партії (ZIP)',
		many: 'Зберегти {count} завершених партій (ZIP)',
		other: 'Зберегти {count} завершеної партії (ZIP)'
	},
	'app.boards.archiveFolder': 'Тур {date}',
	'app.boards.archiveList': 'Результати',
	'app.boards.ownGame': 'Своя партія'
};
