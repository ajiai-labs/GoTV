import type { app as de } from '../de/app.ts';
import type { PartialTranslation } from '../types.ts';

// Russian, machine-translated from en/app.ts (not proofread).
export const app: PartialTranslation<typeof de> = {
	// Navigation (routes/+layout.svelte)
	'app.nav.live': 'Эфир',
	'app.nav.calendar': 'Календарь',
	'app.nav.channels': 'Каналы',
	'app.nav.replay': 'Повтор',
	'app.nav.training': 'Тренировка с KataGo',
	'app.nav.learn': 'Учиться го',
	'app.nav.watch': 'Наблюдать',
	'app.nav.play': 'Играть',
	'app.nav.chat': 'Чат',
	'app.nav.search': 'Поиск',
	'app.nav.liveNow': 'сейчас идёт трансляция',
	'app.layout.home': 'GoTV, в Эфир',
	'app.layout.areas': 'Разделы',
	'app.layout.login': 'Войти',
	'app.layout.settings': 'Настройки',
	'app.layout.github': 'GoTV на GitHub',
	'app.layout.mainGone': 'Главное окно GoTV закрыто – твоя партия продолжается здесь.',
	'app.layout.openMain': 'Открыть главное окно',
	'app.layout.openProject': 'Открытый проект – ошибки и идеи можно сообщать там.',

	// HomeScreenHint (web version on iPad and iPhone)
	'app.homeHint.title': 'GoTV как приложение',
	'app.homeHint.text':
		'Нажми «Поделиться» {icon}, затем «На экран «Домой»». GoTV будет открываться как приложение, без адресной строки.',
	'app.homeHint.close': 'Закрыть подсказку',

	// Live (routes/+page.svelte)
	'app.live.pageTitle': 'Эфир – GoTV',
	'app.live.streamFromChat': 'Стрим из чата',
	'app.live.closeStream': 'Закрыть стрим',
	'app.live.noKgsBoard': 'К этому стриму не привязана доска KGS.',
	'app.live.loading': 'Загрузка трансляций …',
	'app.live.runningNow': 'Сейчас в эфире',
	'app.live.countdown': 'через {clock}',
	'app.live.beginsAt': 'Начало в {time}',
	'app.refresh.button': 'Обновить',
	'app.refresh.hint': 'Загружает события заново и запрашивает расписание эфиров прямо у Twitch',
	'app.refresh.daily': 'События из ежедневной подборки',
	'app.refresh.busy': 'Загрузка событий …',
	'app.refresh.state': 'По состоянию на: {day}, {time}',
	'app.refresh.today': 'сегодня',
	'app.refresh.nothingNew': 'ничего нового',
	'app.refresh.someTwitch': 'ответили не все каналы Twitch',
	'app.refresh.noTwitch': 'Twitch не отвечает – события из ежедневной подборки',
	'app.refresh.failed': 'Не получилось. Есть ли подключение к интернету?',
	'app.refresh.added': {
		one: '{count} новое событие',
		few: '{count} новых события',
		many: '{count} новых событий',
		other: '{count} нового события'
	},
	'app.live.noBroadcast': 'Сейчас нет трансляций.',
	'app.live.calendarError': 'Не удалось загрузить календарь (events.json недоступен).',
	'app.live.nextEvent': 'Следующее событие:',
	'app.live.toCalendar': 'К календарю',
	'app.live.onAirNow': 'Сейчас на каналах (по расписанию):',
	'app.live.toChannels': 'К каналам',

	// Kanäle, Nachspielen, Beobachten (pages)
	'app.channels.pageTitle': 'Каналы – GoTV',
	'app.channels.title': 'Каналы',
	'app.replay.pageTitle': 'Повтор – GoTV',
	'app.replay.title': 'Повтор партий',
	'app.replay.back': 'Назад',
	'app.watch.pageTitle': 'Наблюдать – GoTV',
	'app.watch.title': 'Наблюдение за партиями',
	'app.myTeam.title': 'Моя команда',
	'app.myTeam.howTo': 'Как это работает',
	'app.myTeam.howTo1': 'Поставь галочку «Включить командную функцию».',
	'app.myTeam.howTo2':
		'Добавляй игроков: в разделе «Играть» нажми на вызов → «Добавить ИМЯ в мою команду» или нажми на имя (профиль) → «Добавить в мою команду». Товарищей по команде, которых нет в сети, впиши ниже вручную.',
	'app.myTeam.howTo3':
		'Твоё имя тоже входит в список – аккаунт KGS, которым ты играешь за команду. Всего четыре имени, в любом порядке.',
	'app.myTeam.howTo4':
		'В день матча включи ниже «День матча»: GoTV будет переносить партии твоих товарищей в обзор досок, как только они начнутся – только пока ты вошёл под одним из четырёх имён.',
	'app.myTeam.enable': 'Включить командную функцию',
	'app.myTeam.enableHint':
		'Показывает «Добавить в мою команду» в вызовах и профилях игроков, а здесь – переключатель «День матча». Если выключить, имена останутся сохранены.',
	'app.myTeam.add': 'Добавить в мою команду',
	'app.myTeam.remove': 'Убрать из моей команды',
	'app.myTeam.addName': 'Добавить {name} в мою команду',
	'app.myTeam.removeName': 'Убрать {name} из моей команды',
	'app.myTeam.notMine': 'Ты вошёл не под именем из своей команды – тогда GoTV не переносит партии.',
	'app.myTeam.player': 'Игрок {number}',
	'app.myTeam.invalid': 'Недопустимое имя KGS (буквы и цифры, не больше 10): {names}',
	'app.myTeam.matchDay': 'День матча – автоматически переносить партии в обзор досок',
	'app.myTeam.matchDayHint':
		'Только на сегодня. Если обзор досок закрыт, хватит одного нажатия на уведомление вверху.',
	'app.myTeam.needsWindows':
		'Нужна настройка «Открывать партии в отдельном окне» (в настройках, ниже).',
	'app.myTeam.matchDayOn': 'День матча',
	'app.myTeam.waiting': {
		one: 'Твоя команда играет: {count} новая доска',
		few: 'Твоя команда играет: {count} новые доски',
		many: 'Твоя команда играет: {count} новых досок',
		other: 'Твоя команда играет: {count} новой доски'
	},
	'app.myTeam.open': 'В обзор досок',
	'app.myTeam.dismiss': 'Не переносить',
	'app.myTeam.full': {
		one: 'Обзор досок заполнен – не хватает {count} доски.',
		few: 'Обзор досок заполнен – не хватает {count} досок.',
		many: 'Обзор досок заполнен – не хватает {count} досок.',
		other: 'Обзор досок заполнен – не хватает {count} доски.'
	},
	'app.myTeam.notifyTitle': '{name} сейчас играет на KGS',
	'app.myTeam.notifyBody': 'Твоя команда – нажми в GoTV «В обзор досок»',

	// Spielen (routes/spielen)
	'app.play.pageTitle': 'Играть – GoTV',
	'app.play.title': 'Играть',
	'app.play.createChallenge': 'Создать вызов',
	'app.play.challenge': 'Вызов',
	'app.play.loadingChallenge': 'Загрузка вызова …',
	'app.play.unfinished': 'Незаконченные партии',
	'app.play.resumeTitle': 'Незаконченная партия',
	'app.play.openChallenges': 'Открытые вызовы',

	// Konto (routes/konto)
	'app.account.pageTitle': 'Аккаунт – GoTV',
	'app.account.title': 'Аккаунт',
	'app.account.loggedIn': 'Вход в KGS выполнен',
	'app.account.viewProfile': 'Показать профиль',
	'app.account.logout': 'Выйти',
	'app.account.about': 'О GoTV',
	'app.account.version': 'Версия {version}',
	'app.account.sendFeedback': 'Отправить отзыв',
	'app.account.kgsWebsite': 'Официальный сайт KGS',
	'app.account.origin':
		'GoTV вырос из Shin KGS Джастина Крамера (лицензия MIT). Это не официальный клиент KGS и не часть KGS Go Server.',

	// Suche (routes/suche)
	'app.search.pageTitle': 'Поиск – GoTV',
	'app.search.title': 'Поиск',
	'app.search.userName': 'Имя пользователя',
	'app.search.found': 'Найденные игроки',

	// KGS login (LoginForm, KgsGate, OfflineAlert, kgsText.ts)
	'app.login.title': 'Вход в KGS',
	'app.login.unreachable': 'KGS недоступен. Попробуй ещё раз или проверь подключение к интернету.',
	'app.login.password': 'Пароль',
	'app.login.savePassword': 'Запомнить пароль в этом браузере',
	'app.login.loggingIn': 'Вход …',
	'app.login.register': 'Зарегистрироваться на KGS',
	'app.login.forgotPassword': 'Забыли пароль',
	'app.gameWindow.title': 'Партия',
	'app.boards.title': 'Обзор досок',
	'app.boards.open': 'Обзор досок',
	'app.boards.openHint':
		'Несколько партий в отдельном окне – для командного матча или партий, за которыми хочешь следить',
	'app.boards.add': 'В обзор досок',
	'app.boards.added':
		'Партия теперь в обзоре досок. Его окно уже открыто – «Обзор досок» выведет его на передний план.',
	'app.boards.own': 'Твоя партия',
	'app.boards.ownHint': 'Нажми: назад к окну твоей партии',
	'app.boards.showOwn': 'Показывать свою партию',
	'app.boards.mode': 'Переносить партии в обзор досок',
	'app.boards.modeHint':
		'Пока стоит эта галочка, каждая партия, на которую ты здесь нажимаешь, попадает в обзор досок – одно окно с шестью досками максимум, например для командного матча.',
	'app.boards.playingNow': 'Сейчас играет: {white} – {black} · ход {move}',
	'app.boards.watch': 'Смотреть',
	'app.boards.full': 'Все шесть досок заняты – сначала убери одну в обзоре досок.',
	'app.boards.fullOpened':
		'Обзор досок заполнен (6 досок), поэтому партия открылась в отдельном окне. Убери доску кнопкой × в обзоре досок или сними галочку выше.',
	'app.boards.board': 'Доска {board}',
	'app.boards.move': 'Ход {move}',
	'app.boards.loading': 'Доска загружается …',
	'app.boards.gone': 'Этой партии больше нет (прошлая сессия KGS). Убери доску кнопкой ×.',
	'app.boards.all': 'Все доски',
	'app.boards.remove': 'Убрать доску',
	'app.boards.clear': 'Убрать все',
	'app.boards.askClose':
		'Досок не осталось – только твоя партия. Закрыть обзор досок? Твоя партия продолжится в своём окне.',
	'app.boards.close': 'Закрыть',
	'app.boards.keepOpen': 'Оставить открытым',
	'app.boards.empty':
		'Досок пока нет. Добавляй сюда партии из раздела «Наблюдать» или из профиля игрока кнопкой «В обзор досок» – например, партии твоей команды.',
	'app.gameWindow.missing': 'Этой партии нет (больше нет).',
	'app.gate.otherWindowTitle': 'KGS работает в другом окне GoTV',
	'app.gate.otherWindowText':
		'GoTV уже открыт в другом окне или вкладке, а подключиться к KGS может только одно из них – иначе ходы и сообщения попадут не в то окно. Продолжай там или закрой его: тогда это окно само возьмёт подключение на себя. Эфир, календарь, каналы и повтор работают здесь как обычно.',
	'app.gate.title': 'KGS только в настольном приложении',
	'app.gate.text':
		'KGS отвечает только на запросы со своего собственного сайта, поэтому наблюдать, играть и общаться в чате KGS можно в настольном приложении GoTV. Трансляции, календарь, каналы и повтор работают здесь без входа.',
	'app.downloads.title': 'Скачать настольное приложение GoTV',
	'app.downloads.intro':
		'Настольное приложение добавляет KGS: наблюдение, игра, чат, автоподбор соперника. Бесплатно, без аккаунта у нас.',
	'app.downloads.mobile':
		'Для iPad и iPhone настольного приложения нет – пользуйся этой веб-версией («Поделиться» → «На экран «Домой»»).',
	'app.downloads.os.windows': 'Windows',
	'app.downloads.os.macos': 'macOS',
	'app.downloads.os.linux': 'Linux',
	'app.downloads.kind.exe': 'Установщик (.exe)',
	'app.downloads.kind.msi': '.msi',
	'app.downloads.kind.dmg': 'Apple Silicon и Intel (.dmg)',
	'app.downloads.kind.appimage': 'AppImage',
	'app.downloads.kind.deb': '.deb (Debian, Ubuntu)',
	'app.downloads.unsigned':
		'Приложения не подписаны: Windows и macOS предупреждают при первом запуске.',
	'app.downloads.help': 'Как их открыть',
	'app.downloads.allVersions': 'Все версии',
	'app.offline.disconnected': 'Соединение с KGS разорвано',
	'app.offline.retrying': 'Переподключение …',
	'app.offline.loginAgain': 'Пожалуйста, войди снова.',
	'app.offline.autoRelogin':
		'KGS завершил сессию из-за внутренней ошибки. GoTV снова выполняет вход и заново открывает твою текущую партию …',
	// The original texts of the session logic (src/lib/model/session.ts).
	'app.kgs.enterLogin': 'Введи имя пользователя и пароль',
	'app.kgs.noSuchUser': 'Вход не удался – такого пользователя нет',
	'app.kgs.banned': 'Вход не удался – ты временно заблокирован',
	'app.kgs.badPassword': 'Вход не удался – неверный пароль',
	'app.kgs.userExists': 'Вход не удался – пользователь уже существует',
	'app.kgs.loggedInElsewhere': 'Автоматический выход: в твой аккаунт вошли с другого устройства',
	'app.kgs.sessionExpired': 'Предыдущая сессия истекла или стала недействительной',

	// Dialogs (Modal, FeedbackModal, UnderConstructionModal)
	'app.modal.close': 'Закрыть',
	'app.modal.fullOn': 'Во весь экран',
	'app.modal.fullOff': 'Выйти из полноэкранного режима',
	'app.feedback.title': 'Отзыв',
	'app.feedback.text':
		'Нашёл ошибку или есть пожелание для GoTV? GoTV разрабатывается на GitHub. Там ты найдёшь проект и способ связаться.',
	'app.feedback.kgsName': 'Если речь о KGS, можешь указать своё имя на KGS ({name}).',
	'app.feedback.openGithub': 'Открыть GoTV на GitHub',
	'app.underConstruction.title': 'Пока недоступно',
	'app.underConstruction.text': 'В GoTV этой функции пока нет.',
	'app.underConstruction.helpBefore': 'Хочешь помочь? GoTV разрабатывается на',
	'app.underConstruction.helpAfter': 'как открытый проект.',

	// Small parts (Spinner, UnseenBadge, UserName, Board, BoardNav)
	'app.spinner.loading': 'Загрузка …',
	'app.badge.unseen': 'новых: {count}',
	'app.user.bot': 'Бот',
	'app.user.selfish': 'не играет с незнакомцами',
	'app.user.guest': 'Гость',
	'app.user.unknown': 'неизвестно',
	'app.board.label': 'Доска для го',
	'app.board.zoomReset': 'Показать всю доску',
	'app.board.tapAgain': 'Коснитесь той же точки ещё раз, чтобы поставить камень.',
	'app.boardNav.moves': 'Ходы',
	'app.boardNav.first': 'В начало',
	'app.boardNav.back': 'На ход назад',
	'app.boardNav.choose': 'Выбрать ход',
	'app.boardNav.valuetext': 'Ход {move} из {last}',
	'app.boardNav.forward': 'На ход вперёд',
	'app.boardNav.current': 'К текущему ходу',
	'app.boardNav.last': 'К последнему ходу',

	// Kalender (routes/kalender, CalendarView, CalendarMonth)
	'app.calendar.pageTitle': 'Календарь – GoTV',
	'app.calendar.title': 'Календарь',
	'app.calendar.view': 'Вид',
	'app.calendar.month': 'Месяц',
	'app.calendar.list': 'Список',
	'app.calendar.regionDe': 'Германия',
	'app.calendar.regionIntl': 'Международные',
	'app.calendar.archive': 'Архив · {region}',
	'app.calendar.loading': 'Загрузка календаря …',
	'app.calendar.error': 'Не удалось загрузить календарь (events.json недоступен).',
	'app.calendar.retry': 'Попробовать снова',
	'app.calendar.empty': 'В календаре нет событий.',
	'app.calendar.countries.label': 'Страны: {countries}',
	'app.calendar.countries.all': 'все',
	'app.calendar.countries.reset': 'Все страны',
	'app.calendar.countries.hint':
		'Выбери свою страну – тогда увидишь её турниры, в том числе очные рядом с тобой. Онлайн-турниры и трансляции видны всегда.',
	'app.calendar.subscribe.all': 'Все турниры',
	'app.calendar.subscribe.online': 'Онлайн-турниры и трансляции',
	'app.calendar.subscribe.choose':
		'Выбери свою страну выше, чтобы получить здесь подписку только на неё.',
	'app.calendar.subscribe.title': 'Все турниры в твоём календаре',
	'app.calendar.subscribe.text':
		'Подпишись один раз: новые и изменённые турниры будут появляться сами, а приложение календаря напомнит тебе – даже когда GoTV закрыт. Google обновляет подписки примерно раз в 12–24 часа.',
	'app.calendar.subscribe.google': 'Подписаться в Google Календаре',
	'app.calendar.subscribe.app': 'Открыть в приложении календаря',
	'app.calendar.subscribe.byHand':
		'Вручную в Google Календаре: «Другие календари» → «Добавить по URL», вставь адрес.',
	'app.calendar.subscribe.copy': 'Скопировать адрес',
	'app.calendar.subscribe.copied': 'Скопировано',
	'app.calendar.prevMonth': 'Предыдущий месяц',
	'app.calendar.today': 'Сегодня',
	'app.calendar.nextMonth': 'Следующий месяц',
	'app.calendar.legend': 'Обозначения',
	'app.calendar.withStream': 'со стримом',
	'app.calendar.withoutStream': 'без стрима',
	'app.calendar.gamesToReplay': 'партии для просмотра',
	'app.calendar.weekday.mon': 'Пн',
	'app.calendar.weekday.tue': 'Вт',
	'app.calendar.weekday.wed': 'Ср',
	'app.calendar.weekday.thu': 'Чт',
	'app.calendar.weekday.fri': 'Пт',
	'app.calendar.weekday.sat': 'Сб',
	'app.calendar.weekday.sun': 'Вс',
	'app.calendar.more': '+ ещё {count}',
	'app.calendar.noTournaments': 'В этот день нет турниров.',

	// Calendar card (CalendarEventCard)
	'app.calendarCard.boardsKgs': {
		one: '{count} доска KGS',
		few: '{count} доски KGS',
		many: '{count} досок KGS',
		other: '{count} доски KGS'
	},
	'app.calendarCard.boardsOgs': {
		one: '{count} доска OGS',
		few: '{count} доски OGS',
		many: '{count} досок OGS',
		other: '{count} доски OGS'
	},
	'app.calendarCard.boardsMixed': {
		one: '{count} доска (KGS + OGS)',
		few: '{count} доски (KGS + OGS)',
		many: '{count} досок (KGS + OGS)',
		other: '{count} доски (KGS + OGS)'
	},
	'app.calendarCard.liveBoards': '{boards} · ходы в прямом эфире и чат партии',
	'app.calendarCard.liveStreamBoards': 'Стрим + {boards} · ходы в прямом эфире и чат партии',
	'app.calendarCard.sgfAvailable': 'Доступна доска SGF для просмотра',
	'app.calendarCard.overReplay': 'Событие окончено · партии для просмотра',
	'app.calendarCard.overNoBoard': 'Событие окончено · живой доски нет',
	'app.calendarCard.bothLinked': 'Доски KGS/OGS привязаны · сейчас доска не загружена',
	'app.calendarCard.ogsLinked': 'Доска OGS привязана',
	'app.calendarCard.ogsLinkedWithStream': 'Доска OGS привязана · загрузится, когда откроешь стрим',
	'app.calendarCard.ogsLinkedOnOpen': 'Доска OGS привязана · загрузится, когда откроешь её',
	'app.calendarCard.kgsLinked': 'Доска KGS привязана',
	'app.calendarCard.kgsLinkedNone': 'Доска KGS привязана · подходящей доски сейчас нет в сети',
	'app.calendarCard.streamOnly': 'Только стрим · доска не привязана',
	'app.calendarCard.showWinner': 'Показать результат',
	'app.calendarCard.winner': 'Победитель: {winner}',
	'app.calendarCard.results': 'Результаты',
	'app.calendarCard.onSite': 'Очно · {place}',
	'app.calendarCard.online': 'Онлайн-турнир',
	'app.calendarCard.addLabel': 'Добавить в мой календарь:',
	'app.calendarCard.addGoogle': 'Google Календарь',
	'app.calendarCard.addFile': 'Файл календаря (.ics)',
	'app.calendarCard.replaySgf': 'Просмотреть SGF',
	'app.update.about': 'О GoTV',
	'app.update.version': 'GoTV Desktop, версия {version}',
	'app.update.check': 'Проверить обновления',
	'app.update.checking': 'Проверка …',
	'app.update.upToDate': 'У тебя самая новая версия.',
	'app.update.error': 'GitHub сейчас недоступен. Попробуй позже.',
	'app.update.available': 'Доступна новая версия {version}',
	'app.update.current': 'У тебя версия {version}.',
	'app.update.howTo': 'Загрузка откроется в браузере – затем закрой GoTV и запусти установщик.',
	'app.update.download': 'Скачать: {kind}',
	'app.update.opened': 'Загрузка открыта в браузере.',
	'app.update.failed': 'Не удалось открыть браузер. Файлы находятся здесь:',
	'app.update.later': 'Позже',
	'app.update.script': 'GoTV Desktop для Linux (установка скриптом из папки GoTV).',
	'app.update.scriptAvailable': 'Новых изменений на GitHub: {count}.',
	'app.update.scriptRun': 'Обновить сейчас',
	'app.update.scriptRunning':
		'GoTV обновляется (загрузка, сборка, установка) – это займёт от 1 до 3 минут. Тем временем можно продолжать играть.',
	'app.update.scriptDone': 'Обновлено.',
	'app.update.scriptReload': 'Перезагрузить',
	'app.update.scriptRestarting':
		'Обновлено – служба GoTV перезапускается, страница сейчас перезагрузится …',
	'app.update.scriptDirty':
		'В папке GoTV есть твои собственные изменения – пожалуйста, обнови вручную: «git pull» и «sh desktop/install.sh».',
	'app.update.scriptNoGit':
		'Папка GoTV не является клоном git или не следит ни за одной веткой на GitHub – пожалуйста, обнови вручную.',
	'app.update.scriptPullFailed': 'Не удалось получить изменения с GitHub («git pull»).',
	'app.update.scriptInstallFailed': 'Сборка или установка не удалась.',
	'app.update.scriptTimeout': 'Обновление длилось слишком долго и было остановлено.',
	'app.update.scriptServer':
		'Эта служба GoTV пока не умеет обновлять себя сама. Один раз вручную в папке GoTV: «git pull» и «sh desktop/install.sh», затем перезапусти GoTV – дальше это сделает кнопка.',
	'app.update.yourVersion': 'Твоя версия: {version}',
	'app.update.versionLine': '{name} · по состоянию на {date} ({commit})',
	'app.update.versionHint': '«+{count}» – это число изменений после выпущенной версии {base}.',
	'app.update.newVersion': 'Новая версия: {version}',
	'app.update.installing': 'Установка: {version}',
	'app.update.step': 'Шаг {n} из 3: {name}',
	'app.update.stepPull': 'Загрузка с GitHub',
	'app.update.stepBuild': 'Сборка (дольше всего, от 1 до 2 минут)',
	'app.update.stepInstall': 'Установка',
	'app.update.scriptPlaying':
		'Ты играешь партию – обнови после неё, чтобы не прервалось соединение с KGS.',
	'app.update.scriptWaitGame':
		'Обновлено. GoTV перезапустит свою службу и перезагрузит страницу, как только твоя партия закончится – раньше прервалось бы соединение с KGS.',
	'app.update.scriptReloadLater': 'Перезагрузить можно будет после твоей партии.',
	'app.update.scriptBanner': 'Доступно обновление: GoTV {version}',
	'app.update.scriptBannerGo': 'К «О GoTV»',
	'app.update.scriptBannerAfterGame':
		'Ты играешь – обнови после партии в разделе Настройки → «О GoTV».',
	'app.update.whatsNew': 'Что нового',
	'app.update.kindFeat': 'Новое:',
	'app.update.kindFix': 'Исправлено:',
	'app.update.countFeat': {
		one: '{count} новая функция',
		few: '{count} новые функции',
		many: '{count} новых функций',
		other: '{count} новой функции'
	},
	'app.update.countFix': {
		one: '{count} исправление',
		few: '{count} исправления',
		many: '{count} исправлений',
		other: '{count} исправления'
	},
	'app.update.scriptDetails': 'Подробнее',
	'app.update.sources': 'Данные и источники',
	'app.update.sourcesText':
		'Даты, партии и видео в GoTV получены от их организаторов и платформ: KGS, OGS (online-go.com), Европейская федерация го, Немецкая ассоциация го, Speed Go Championship, YouTube и Twitch. GoTV показывает их и даёт ссылки на источники; права остаются у них.',
	'app.update.noAiTraining':
		'Автоматическое считывание GoTV и его файла календаря для обучения моделей ИИ (анализ текста и данных) не разрешено – оговорка о сохранении прав согласно ст. 4 Директивы ЕС 2019/790 (§ 44b UrhG).',
	'app.update.web': 'Веб-версия – всегда актуальная.',
	'app.boards.teamScore': 'Команда {wins} : {losses}',
	'app.boards.teamRunning': {
		one: '{count} партия идёт',
		few: '{count} партии идут',
		many: '{count} партий идут',
		other: '{count} партии идут'
	},
	'app.boards.saveFinished': {
		one: 'Сохранить {count} завершённую партию (ZIP)',
		few: 'Сохранить {count} завершённые партии (ZIP)',
		many: 'Сохранить {count} завершённых партий (ZIP)',
		other: 'Сохранить {count} завершённой партии (ZIP)'
	},
	'app.boards.archiveFolder': 'Тур {date}',
	'app.boards.archiveList': 'Результаты',
	'app.boards.ownGame': 'Своя партия'
};
