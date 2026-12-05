import type { replay as de } from '../de/replay.ts';
import type { PartialTranslation } from '../types.ts';

// Russian, machine-translated from en/replay.ts (not proofread).
export const replay: PartialTranslation<typeof de> = {
	// shared
	'replay.black': 'Чёрные',
	'replay.white': 'Белые',
	'replay.pass': 'Пас',
	'replay.move': 'Ход {move}',
	'replay.cancel': 'Отмена',

	// SgfReplayView
	'replay.view.koNotice': 'Ко: сразу забрать обратно нельзя – сначала сыграй в другом месте.',
	'replay.view.suicideNotice': 'Самоубийство: у камня не осталось бы дыханий.',
	'replay.view.corsError':
		'Не удалось загрузить SGF. Вероятно, сервер блокирует прямые запросы (CORS). Загрузи файл или вставь текст SGF.',
	'replay.view.exampleError':
		'Не удалось загрузить финальную партию. Закрой пример и открой его снова.',
	'replay.view.parseError': 'Не удалось прочитать SGF: {error}',
	'replay.view.untitled': 'Партия SGF',
	'replay.view.continuationGame': 'Партия {point}',
	'replay.view.continuationKataGo': 'KataGo {point}',
	'replay.view.continuationVariation': 'Вариант {point}',
	'replay.view.boardLabel': 'Доска после хода {move}',
	'replay.view.boardLabelPlayers': '{black} против {white}, доска после хода {move}',
	'replay.view.colorInParens': '({color})',
	'replay.view.versus': 'против',
	'replay.view.captures': 'Ход {move} · Пленные: чёрные {black}, белые {white}',
	'replay.view.variation': 'Вариант с хода {move} · ходят {color}',
	'replay.view.backToGame': 'Назад к партии',
	'replay.view.removeVariation': 'Удалить вариант',
	'replay.view.continueWith': 'Продолжить:',
	'replay.view.comment': 'Комментарий:',
	'replay.view.resumed': 'Продолжение с хода {move} – там, где ты остановился в прошлый раз.',
	'replay.view.restart': 'С начала',
	'replay.view.bookmarks': 'Закладки',
	'replay.view.bookmarkNote': 'Ход {move}: {note}',
	'replay.view.removeBookmark': 'Удалить закладку на ходе {move}',
	'replay.view.exportBlocked':
		'Только после окончания партии на KGS – никакой помощи во время идущей партии.',
	'replay.view.exportSgf': 'Сохранить как SGF',
	'replay.view.copyLink': 'Копировать ссылку',
	'replay.view.linkCopied': 'Ссылка скопирована',
	'replay.view.linkField': 'Ссылка на эту партию на ходе {move}',
	'replay.view.linkSelect': 'Ссылка выделена: скопируй её через Ctrl+C или «Поделиться».',
	'replay.view.linkNoFile':
		'Поделиться можно только партиями, загруженными по адресу, а не файлами или вставленным SGF.',
	'replay.view.linkNoKgs': 'Поделиться нельзя: у партий KGS нет публичного адреса.',
	'replay.view.linkNotPublic': 'Поделиться нельзя: этот адрес не публичный.',
	'replay.view.addBookmark': 'Закладка на ходе {move}',
	'replay.view.notePlaceholder': 'например, не понимаю этот бой',
	'replay.view.noteLabel': 'Заметка к ходу {move}',
	'replay.view.save': 'Сохранить',
	'replay.view.loadOther': 'Загрузить другую партию',
	'replay.view.load': 'Загрузить партию',
	'replay.view.sgfFile': 'Файл SGF:',
	'replay.view.pasteSgf': 'Вставить SGF:',
	'replay.view.loadButton': 'Загрузить',
	'replay.view.loadingExample': 'Загрузка финальной партии …',
	'replay.view.unknownError': 'Неизвестная ошибка',

	// KataGoPanel
	'replay.katago.percent': '{value}%',
	'replay.katago.even': 'поровну',
	'replay.katago.lead': '{color} впереди на {points} очк.',
	'replay.katago.lineComment': 'Вариант KataGo: {point} · чёрные {winRate} · {lead}',
	'replay.katago.compareSame': 'В партии сыграли {played} – это и первый выбор KataGo.',
	'replay.katago.compareWorse':
		'В партии сыграли {played}: по оценке KataGo на {points} очк. хуже, чем {best}.',
	'replay.katago.compareNotListed':
		'В партии сыграли {played} – этого хода нет среди {count} лучших ходов KataGo; KataGo предпочитает {best}.',
	'replay.katago.title': 'Анализ KataGo',
	'replay.katago.blockedRunning':
		'KataGo доступен только после партии – эта партия ещё идёт на KGS. Варианты и закладки уже работают.',
	'replay.katago.visits': 'Визиты',
	'replay.katago.visitCount': 'визитов: {visits}',
	'replay.katago.network': 'Сеть: {name}',
	'replay.katago.smallNetwork': 'маленькая (b6, встроенная)',
	'replay.katago.loadNetwork': 'Загрузить более сильную сеть …',
	'replay.katago.offHint':
		'работает в браузере, ничего не отправляется; оценку и лучшие ходы показывает только после включения',
	'replay.katago.evaluating': 'Оценка партии … ход {done} из {total}',
	'replay.katago.checking': 'Проверка подозрительных ходов поиском KataGo … {done} из {total}',
	'replay.katago.evaluateGame': 'Оценить всю партию',
	'replay.katago.evaluationFailed': 'Оценка не удалась: {error}',
	'replay.katago.evaluateHint':
		'График шансов на победу и самые большие ошибки; раскрывает ход партии',
	'replay.katago.failed': 'KataGo не смог выполнить анализ: {error}',
	'replay.katago.unknownError': 'неизвестная ошибка',
	'replay.katago.running': 'KataGo думает … (при первом запуске загружается сеть)',
	'replay.katago.expected': '· ожидается {line}',
	'replay.katago.layLine': 'Добавить как вариант',
	'replay.katago.startFailed': 'Не удалось запустить KataGo',
	'replay.katago.analysisFailed': 'Анализ не удался',

	// GameGraph
	'replay.graph.label': 'Шанс чёрных на победу на протяжении всей партии',
	'replay.graph.valueText': 'Ход {move}, чёрные {percent} процентов',
	'replay.graph.legend':
		'Вверху – перевес чёрных, внизу – белых · нажми на график, чтобы перейти к ходу · ошибки по потерянному шансу на победу, очки проверены поиском KataGo; маленькая встроенная сеть неточна в борьбе за ко',
	'replay.graph.mistakesTitle': 'Решающие ошибки:',
	'replay.graph.mistakeTitle': 'Показать позицию перед ходом – там KataGo покажет лучший ход',
	'replay.graph.mistake': 'Ход {move} · {color} {point}: −{winRate}% · −{points} очк.',

	// RecentReplays
	'replay.recent.justEnded': 'Только что закончился – просмотри партии',
	'replay.recent.title': 'Турнирные партии за последние месяцы: {months}',
	'replay.recent.replaySgf': 'Просмотреть SGF',
	'replay.recent.empty': 'Нет турнирных партий за последние месяцы.',

	// RecentlyReplayed
	'replay.recently.title': 'Недавно просмотренные',
	'replay.recently.resume': 'продолжить с хода {move}',
	'replay.recently.bookmarks': {
		one: '{count} закладка',
		few: '{count} закладки',
		many: '{count} закладок',
		other: '{count} закладки'
	},

	// ReplayGameList
	'replay.archive.download': {
		one: 'Скачать {count} партию (ZIP)',
		few: 'Скачать все {count} партии (ZIP)',
		many: 'Скачать все {count} партий (ZIP)',
		other: 'Скачать все {count} партии (ZIP)'
	},
	'replay.archive.loading': 'Загрузка партии {done} из {total} …',
	'replay.archive.done': 'Скачано: файлы SGF и список партий в одном ZIP-файле.',
	'replay.archive.doneMissing': 'Скачано – не хватает: {games}, OGS сейчас их не выдал.',
	'replay.archive.error': 'OGS не выдал ни одной партии. Пожалуйста, попробуй позже.',
	'replay.archive.source': 'Партии с OGS (online-go.com), скачаны с помощью GoTV.',
	'replay.archive.missingList': 'Не загружены: {games}',
	'replay.games.ogsUnreachable': 'OGS недоступен',
	'replay.games.hide': 'Скрыть партии',
	'replay.games.replayCount': {
		one: 'Просмотреть {count} партию',
		few: 'Просмотреть {count} партии',
		many: 'Просмотреть {count} партий',
		other: 'Просмотреть {count} партии'
	},
	'replay.games.replay': 'Просмотреть партии',
	'replay.games.loading': 'Поиск партий на OGS …',
	'replay.games.error': 'Не удалось загрузить партии ({error}).',
	'replay.games.retry': 'Попробовать снова',
	'replay.games.none': 'Законченных партий пока не найдено.',

	// BackupPanel
	'replay.backup.favoriteChannels': {
		one: '{count} избранный канал',
		few: '{count} избранных канала',
		many: '{count} избранных каналов',
		other: '{count} избранного канала'
	},
	'replay.backup.favoriteEvents': {
		one: '{count} избранный турнир',
		few: '{count} избранных турнира',
		many: '{count} избранных турниров',
		other: '{count} избранного турнира'
	},
	'replay.backup.games': {
		one: '{count} просмотренная партия',
		few: '{count} просмотренные партии',
		many: '{count} просмотренных партий',
		other: '{count} просмотренной партии'
	},
	'replay.backup.bookmarks': {
		one: '{count} закладка',
		few: '{count} закладки',
		many: '{count} закладок',
		other: '{count} закладки'
	},
	'replay.backup.variationMoves': {
		one: '{count} ход в вариантах',
		few: '{count} хода в вариантах',
		many: '{count} ходов в вариантах',
		other: '{count} хода в вариантах'
	},
	'replay.backup.settings': {
		one: '{count} настройка',
		few: '{count} настройки',
		many: '{count} настроек',
		other: '{count} настройки'
	},
	'replay.backup.setting.design': 'оформление',
	'replay.backup.setting.tone': 'оттенок',
	'replay.backup.setting.font': 'шрифт',
	'replay.backup.setting.language': 'язык',
	'replay.backup.setting.navOrder': 'меню',
	'replay.backup.setting.sounds': 'звуки',
	'replay.backup.setting.stoneSound': 'звук камня',
	'replay.backup.setting.startSound': 'звук начала партии',
	'replay.backup.setting.messageSound': 'звук сообщения в чате',
	'replay.backup.setting.countdownSound': 'звук последних секунд',
	'replay.backup.setting.gameWindows': 'окна партий',
	'replay.backup.setting.katago': 'KataGo',
	'replay.backup.noData': 'нет данных',
	'replay.backup.unknownDate': 'неизвестной даты',
	'replay.backup.dateTime': '{date}, {time}',
	'replay.backup.noStorage': 'Этот браузер не хранит никаких данных.',
	'replay.backup.saved': 'Резервная копия сохранена: {summary}.',
	'replay.backup.unreadable': 'Не удалось прочитать файл.',
	'replay.backup.restored': 'Резервная копия восстановлена. GoTV перезагружается …',
	'replay.backup.nothingNew': 'Нечего восстанавливать – эти данные уже здесь.',
	'replay.backup.title': 'Мои данные',
	'replay.backup.hint':
		'Избранное, просмотренные партии с закладками и вариантами, настройки – только в этом браузере. С помощью файла резервной копии их можно перенести на другое устройство.',
	'replay.backup.save': 'Сохранить резервную копию',
	'replay.backup.load': 'Восстановить резервную копию …',
	'replay.backup.pending': 'Резервная копия от {date}: {summary}.',
	'replay.backup.restoreHint':
		'Восстановление только добавляет: то, что уже хранится здесь, остаётся; для одной и той же партии побеждает более новое состояние.',
	'replay.backup.restore': 'Восстановить',
	'replay.backup.fileName': 'gotv-backup-{date}.json',
	'replay.backup.errorNotJson': 'Файл не является резервной копией GoTV (не JSON).',
	'replay.backup.errorFormat': 'Файл не является резервной копией GoTV.',
	'replay.backup.errorVersion':
		'Резервная копия создана более новой версией GoTV. Пожалуйста, обнови GoTV.',
	'replay.backup.errorEmpty': 'В резервной копии нет данных.',
	'replay.backup.errorTooBig': 'Резервная копия слишком большая.',
	'replay.drill.start': 'Отработать ошибки ({count})',
	'replay.drill.startHint':
		'GoTV показывает позицию перед каждой ошибкой – а ты ищешь ход получше.',
	'replay.drill.title': 'Задача {number} из {count}',
	'replay.drill.task':
		'Ходят {color} (ход {move}). Здесь в партии было потеряно {lost} очк. – найди ход получше и поставь его на доску.',
	'replay.drill.back': 'Назад к задаче',
	'replay.drill.revealButton': 'Показать ответ',
	'replay.drill.checking': 'KataGo проверяет твой ход …',
	'replay.drill.verdict.best': 'Сильно – так же хорошо, как лучший ход KataGo!',
	'replay.drill.verdict.good': 'Хорошо – всего на {points} очк. хуже лучшего хода KataGo.',
	'replay.drill.verdict.better': 'Лучше, чем в партии: потеряно {points} очк. вместо {lost}.',
	'replay.drill.verdict.notBetter':
		'Не лучше, чем в партии: потеряно {points} очк. (в партии: {lost}).',
	'replay.drill.verdict.gameMove': 'Это был ход из партии – потеряно {lost} очк.',
	'replay.drill.reveal': 'В партии сыграли {played}, KataGo предлагает {best}.',
	'replay.drill.revealPlayed': 'В партии сыграли {played}.',
	'replay.drill.again': 'Ещё раз',
	'replay.drill.next': 'Следующая задача',
	'replay.drill.end': 'Закончить тренировку',
	'replay.katago.boardValues': 'Значения на доске',
	'replay.katago.boardValuesHint':
		'Показывает в кружках шанс на победу и перевес игрока, чей ход; выкл.: места 1–5',
	'replay.katago.winRateFor': 'Шанс на победу {color} {winRate}',
	'replay.katago.ownership': 'Карта территории',
	'replay.katago.ownershipHint':
		'Закрашивает каждый пункт по тому, кому он, по мнению KataGo, достанется в конце – чем больше квадрат, тем увереннее; мёртвые камни получают квадрат с красной рамкой',
	'replay.katago.tool': 'Щелчок по доске:',
	'replay.katago.toolPlay': 'Сделать ход',
	'replay.katago.toolRate': 'Оценить ход',
	'replay.katago.toolRegion': 'Выбрать область',
	'replay.katago.toolRateHint': 'Щёлкните свободный пункт: KataGo оценит именно этот ход.',
	'replay.katago.toolRegionHint':
		'Щёлкните два противоположных угла: KataGo будет искать только внутри.',
	'replay.katago.region': 'Только область {from}–{to}',
	'replay.katago.regionClear': 'Вся доска',
	'replay.katago.rated': 'Оценено: {point} · {color} {winRate} · на {points} очк. хуже {best}',
	'replay.katago.continue': 'Считать дальше',
	'replay.katago.continueHint':
		'KataGo продолжает анализировать показанную позицию (до 12 800 визитов); значения становятся точнее. Нагружает компьютер.',
	'replay.katago.continuing': 'считает дальше …',
	'replay.katago.networkKept': '(сохранена в этом браузере)',
	'replay.katago.networkNotKept': '(не удалось сохранить – до закрытия страницы)',
	'replay.katago.useSmallNetwork': 'Использовать малую сеть',
	'replay.graph.summary': {
		one: '{count} ошибка, всего {points} очк.',
		few: '{count} ошибки, всего {points} очк.',
		many: '{count} ошибок, всего {points} очк.',
		other: '{count} ошибки, всего {points} очк.'
	},
	'replay.graph.previousMistake': '‹ Предыдущая ошибка',
	'replay.graph.nextMistake': 'Следующая ошибка ›',
	'replay.graph.previousMistakeKey': 'Клавиша Page Up',
	'replay.graph.nextMistakeKey': 'Клавиша Page Down',
	'replay.tree.label': 'Дерево партии: партия и варианты',
	'replay.tree.suggestion': 'Предложение KataGo {rank}, ход {move} – щелчок добавляет вариант',
	'replay.tree.resize': 'Высота дерева – потяните или используйте стрелки',
	'replay.tree.zoom': 'Размер камней в дереве',
	'replay.tree.zoomIn': 'Крупнее (также Ctrl + колесо)',
	'replay.tree.zoomOut': 'Мельче (также Ctrl + колесо)',
	'replay.tree.keys': 'Дерево партии – Tab для входа, ↑/↓ меняет вариант, ←/→ ход назад/вперёд',
	'replay.tree.markMistake': 'подтверждённая ошибка',
	'replay.tree.markComment': 'комментарий',
	'replay.tree.markBookmark': 'закладка',
	'replay.tree.start': 'Начало',
	'replay.tree.move': 'Ход {move}, {color}',
	'replay.graph.confirmedTitle': {
		one: 'Подтверждённые ошибки (KataGo проверил поиском {count} самый подозрительный ход):',
		few: 'Подтверждённые ошибки (KataGo проверил поиском {count} самых подозрительных хода):',
		many: 'Подтверждённые ошибки (KataGo проверил поиском {count} самых подозрительных ходов):',
		other: 'Подтверждённые ошибки (KataGo проверил поиском {count} самого подозрительного хода):'
	},
	'replay.graph.checkedNone': {
		one: 'Среди {count} проверенного хода потери от 2 очков не подтверждено.',
		few: 'Среди {count} проверенных ходов потери от 2 очков не подтверждено.',
		many: 'Среди {count} проверенных ходов потери от 2 очков не подтверждено.',
		other: 'Среди {count} проверенных ходов потери от 2 очков не подтверждено.'
	},
	'replay.graph.nothingChecked': 'Ни один ход не выделился – KataGo нечего было проверять.',
	'replay.moments.title': 'Момент для разбора {number} из {count}',
	'replay.moments.start': 'Разбор – 3 момента:',
	'replay.moments.side.black': {
		one: 'Чёрные ({count})',
		few: 'Чёрные ({count})',
		many: 'Чёрные ({count})',
		other: 'Чёрные ({count})'
	},
	'replay.moments.side.white': {
		one: 'Белые ({count})',
		few: 'Белые ({count})',
		many: 'Белые ({count})',
		other: 'Белые ({count})'
	},
	'replay.moments.side.both': {
		one: 'Обе стороны ({count})',
		few: 'Обе стороны ({count})',
		many: 'Обе стороны ({count})',
		other: 'Обе стороны ({count})'
	},
	'replay.moments.startHint':
		'самые дорогие подтверждённые ошибки: сначала сыграйте сами, затем сравните партию и KataGo, затем сохраните для повторения',
	'replay.moments.compare': 'Сравнить:',
	'replay.moments.showGame': 'Показать партию',
	'replay.moments.showKataGo': 'Показать KataGo',
	'replay.moments.gameLine': 'Партия: {moves}',
	'replay.moments.kataGoLine': 'KataGo: {moves}',
	'replay.moments.keep': 'Сохранить для повторения',
	'replay.moments.kept': 'Сохранено ✓ – убрать',
	'replay.moments.done': {
		one: 'Разбор окончен: {count} момент, сохранено: {kept}.',
		few: 'Разбор окончен: {count} момента, сохранено: {kept}.',
		many: 'Разбор окончен: {count} моментов, сохранено: {kept}.',
		other: 'Разбор окончен: {count} момента, сохранено: {kept}.'
	},
	'replay.moments.keptTitle': 'Сохранено для повторения:',
	'replay.moments.keptEntry': 'Ход {move} · {color} · −{points}',
	'replay.moments.forget': 'Убрать ход {move} из повторения',
	'replay.moments.listTitle': 'Сохранено для повторения',
	'replay.moments.noAddress':
		'У этой партии нет адреса – она откроется, только если загрузить её снова; позиция будет в её панели KataGo.',
	'replay.moments.next': 'Следующий момент',
	'replay.moments.end': 'Закончить разбор',
	'replay.graph.mode': 'Кривая показывает',
	'replay.graph.modeWinRate': 'Шанс на победу',
	'replay.graph.modePoints': 'Очки',
	'replay.graph.legendPoints':
		'Перевес в очках: вверху впереди чёрные, внизу белые, шкала ±{scale} · щелчок переходит к ходу · среднее за два хода, так как одна сеть переоценивает в схватках сторону, чей ход',
	'replay.guess.title': 'Угадай следующий ход',
	'replay.guess.intro':
		'Пройдите партию и угадывайте, куда будет сделан каждый ход – в конце увидите, как часто вы играли как в партии (и как KataGo, если он включён).',
	'replay.guess.side': 'Угадываю:',
	'replay.guess.sides.black': 'Чёрные',
	'replay.guess.sides.white': 'Белые',
	'replay.guess.sides.both': 'Обе стороны',
	'replay.guess.start': 'Угадывать отсюда',
	'replay.guess.fromStart': 'Угадывать с начала',
	'replay.guess.onlyGame': 'только на линии партии, не в варианте',
	'replay.guess.ask': 'Ход {move}: где играет {color}? Щёлкните по доске.',
	'replay.guess.waiting': 'Другая сторона ходит …',
	'replay.guess.hit': 'Угадано – {point}!',
	'replay.guess.miss': 'Мимо – в партии сыграно {played}, у вас {guess}.',
	'replay.guess.kataGo': 'Ваш ход – предложение {rank} KataGo.',
	'replay.guess.score': 'Угадано {hits} из {total} ({percent} %)',
	'replay.guess.scoreKataGo': '{count} среди {top} лучших KataGo',
	'replay.guess.done': 'Конец партии.',
	'replay.guess.again': 'Ещё раз с начала',
	'replay.guess.stop': 'Закончить угадывание',
	'replay.guess.concealed':
		'Скрыто во время угадывания – KataGo продолжает считать, чтобы сравнить ваши ходы.',
	'replay.tablet.tree': 'Дерево партии',
	'replay.tablet.tapAgain':
		'Это ожидаемое продолжение KataGo – коснитесь ещё раз, чтобы сделать ход.',
	'replay.tablet.options': 'Настройки (визиты, сеть, щелчок по доске)',
	'replay.pro.title': 'Найди ход профи',
	'replay.pro.intro':
		'KataGo ищет в этой партии позиции, где сыгранный ход был лучшим, а всё остальное заметно хуже, – затем вы находите его сами. Удобно и пока автоподбор ищет соперника.',
	'replay.pro.search': 'Искать задачи',
	'replay.pro.searching': 'KataGo ищет задачи … ход {done} из {total}, найдено {found}',
	'replay.pro.none': 'Пока нет позиции с явно лучшим ходом.',
	'replay.pro.start': {
		one: 'Тренироваться ({count} задача)',
		few: 'Тренироваться ({count} задачи)',
		many: 'Тренироваться ({count} задач)',
		other: 'Тренироваться ({count} задачи)'
	},
	'replay.pro.taskTitle': 'Задача {number} из {count}',
	'replay.pro.ask':
		'Ход {move}: у {color} здесь есть ход, заметно лучше всех остальных. Щёлкните по доске.',
	'replay.pro.found': 'Найдено – {point} это ход профи!',
	'replay.pro.good': 'Тоже хорошо: всего на {points} очк. хуже хода профи {point}.',
	'replay.pro.worse': 'Не совсем – на {points} очк. хуже хода профи {point}.',
	'replay.pro.unlisted':
		'Не найдено – профи сыграл {point}, по KataGo минимум на {gap} очк. лучше любого другого проверенного хода.',
	'replay.pro.score': 'Найдено {found}, тоже хорошо {good}, из {total}',
	'replay.pro.next': 'Следующая задача',
	'replay.pro.waitMore': 'KataGo ещё ищет задачи …',
	'replay.pro.done': 'Все задачи этой партии решены.',
	'replay.pro.stop': 'Закончить тренировку',
	'replay.pro.paused': 'Ваша партия началась – тренировка закончена. Удачи!',
	'replay.pro.blocked': 'Не для партии, которая ещё идёт.',
	'replay.pro.phase.label': 'Тренировать:',
	'replay.pro.phase.all': 'Вся партия',
	'replay.pro.phase.opening': 'Дебют',
	'replay.pro.phase.middle': 'Середина игры',
	'replay.pro.phase.endgame': 'Эндшпиль'
};
