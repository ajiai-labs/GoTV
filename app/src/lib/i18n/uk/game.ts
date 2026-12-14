import type { game as de } from '../de/game.ts';
import type { PartialTranslation } from '../types.ts';

// Ukrainian, machine-translated from en/game.ts (not proofread).
export const game: PartialTranslation<typeof de> = {
	// Shared
	'game.move': 'Хід {move}',
	'game.more': 'Більше',
	'game.color.white': 'Білі',
	'game.color.black': 'Чорні',

	// GameScreen
	'game.screen.over': 'Партію завершено',
	'game.screen.overWithScore': 'Партію завершено: {score}',
	'game.screen.closeWindow': 'Закрити вікно',
	'game.screen.ownWindow': 'Окреме вікно',
	'game.screen.ownWindowHint': 'Показати партію в окремому вікні, як у CGoban',
	'game.screen.ownWindowRefused':
		'Браузер не відкрив вікно. Дозволь спливні вікна для GoTV і спробуй ще раз.',
	'game.screen.back': 'Назад',
	'game.screen.board': 'Дошка',
	'game.screen.broadcast': 'Трансляція',
	'game.screen.live': 'Наживо: {name}',
	'game.screen.analyze': 'Аналіз з KataGo',
	'game.screen.splitter': 'Збільшити або зменшити дошку',
	'game.screen.splitterValue': 'Ширина дошки {width} пікселів',
	'game.replay.discuss': 'Обговорити із суперником',
	'game.review.tools': 'Інструмент',
	'game.review.toolStone': 'Поставити камінь',
	'game.review.toolTriangle': 'Трикутник',
	'game.review.toolSquare': 'Квадрат',
	'game.review.toolCircle': 'Коло',
	'game.review.toolCross': 'Хрестик',
	'game.review.toolLabel': 'Літери',
	'game.review.giveTo': 'Передати керування …',
	'game.review.give': 'Передати керування',
	'game.review.takeBack': 'Забрати керування',
	'game.review.save': 'Зберегти в архіві KGS',
	'game.review.saved': 'Збережено в архіві KGS',
	'game.review.saving': 'Збереження …',
	'game.review.saveAgain': 'Зберегти ще раз',
	'game.review.saveFailed': 'Не збережено – KGS не підтвердив.',
	'game.review.youControl': 'Керування в тебе: усі тут бачать твої ходи й навігацію.',
	'game.review.control': 'Керування: {name}',
	'game.screen.waiting':
		'Чекаємо на гравця {name}. Якщо суперник у мережі, KGS його повідомив, і партія триватиме тут. Якщо він не прийде, закрий її та спробуй пізніше.',
	'game.screen.closeWaiting': 'Закрити партію …',
	'game.screen.adjourned':
		'Партію відкладено – KGS перервав її після обриву з’єднання. «Продовжити» завантажить її знову й повідомить суперника.',
	'game.screen.resume': 'Продовжити',
	'game.screen.moveFailed':
		'Хід не дійшов до KGS – будь ласка, зроби його ще раз, коли зʼєднання відновиться.',
	'game.screen.splitterFitValue': 'Ширина дошки {width} пікселів, бічна панель {side} пікселів',
	'game.screen.tabs': 'Вигляд',
	'game.screen.tabChat': 'Чат',
	'game.screen.tabInfo': 'Інфо',
	'game.screen.observers': {
		one: '{count} глядач',
		few: '{count} глядачі',
		many: '{count} глядачів',
		other: '{count} глядача'
	},

	// GameMoreMenu
	'game.moreMenu.downloadSgf': 'Завантажити SGF',
	'game.moreMenu.openEidoGo': 'Відкрити в EidoGo',
	'game.moreMenu.gameInfo': 'Інформація про партію',
	'game.estimate.title': 'Оцінити рахунок',
	'game.estimate.boardLabel': 'Дошка з оціненою територією',
	'game.estimate.working': 'Оцінювання …',
	'game.estimate.even': 'Приблизно рівно',
	'game.estimate.leads': '{color} попереду приблизно на {points} очок',
	'game.estimate.points': '{points} очок',
	'game.estimate.pointsKomi': '{points} очок (з комі {komi})',
	'game.estimate.noBoard': 'У цієї партії ще немає дошки.',
	'game.estimate.note':
		'Груба оцінка за багатьма випадковими партіями, без ШІ. Малі камені: кому, ймовірно, належить пункт; бліді камені виглядають мертвими. Відкриті ділянки зараховуються лише частково. Часто помиляється у великих боях за життя й смерть.',
	'game.moreMenu.localCopy': 'Переглянути локально',
	'game.moreMenu.copyToRoom': 'Копіювати партію в …',
	'game.moreMenu.copyText':
		'KGS створює копію партії як розбір в одній із твоїх кімнат. Там можна пробувати ходи й обговорювати їх з іншими.',
	'game.moreMenu.copyRoom': 'Кімната',
	'game.moreMenu.copySend': 'Копіювати',
	'game.moreMenu.copySent': 'Копія створюється й незабаром відкриється в розділі «Спостерігати».',
	'game.moreMenu.copyNoRoom':
		'Ти не перебуваєш у жодній кімнаті. Спершу увійди до кімнати в розділі «Чат».',
	'game.moreMenu.size': 'Розмір',
	'game.moreMenu.id': 'ID',
	'game.moreMenu.date': 'Дата',
	'game.moreMenu.result': 'Результат',
	'game.moreMenu.propBlack': '{label} (чорні)',
	'game.moreMenu.propWhite': '{label} (білі)',
	'game.moreMenu.annotator': 'Коментатор',
	'game.moreMenu.copyright': 'Авторське право',
	'game.moreMenu.event': 'Подія',
	'game.moreMenu.place': 'Місце',
	'game.moreMenu.playerTeam': 'Команда',
	'game.moreMenu.round': 'Тур',
	'game.moreMenu.source': 'Джерело',
	'game.moreMenu.transcriber': 'Записав',

	// GamePlayActions
	'game.play.group': 'Партія',
	'game.play.done': 'Готово',
	'game.play.pass': 'Пас',
	'game.play.undoTitle': 'Попросити суперника скасувати останній хід',
	'game.play.undo': 'Скасувати хід',
	'game.play.confirmResign': 'Справді здатися?',
	'game.play.resignYes': 'Так, здатися',
	'game.play.keepPlaying': 'Грати далі',
	'game.play.resign': 'Здатися',
	'game.play.addOneMinute': 'Дати 1 хвилину',
	'game.play.addFiveMinutes': 'Дати 5 хвилин',
	'game.play.leave': 'Вийти з партії',
	'game.play.leaveTitle': 'Партію не завершено',
	'game.play.leaveText':
		'Партію ще не завершено. Якщо вийдеш зараз, суперник чекатиме на тебе – продовжити її можна пізніше в розділі «Грати».',
	'game.play.leaveAdjourned':
		'Суперника зараз немає. «Вийти» закриває партію; вона залишається в розділі «Незавершені партії», і можна спробувати ще раз пізніше. «Здатися» завершує її остаточно.',
	'game.play.leaveYes': 'Вийти',
	'game.play.leaveBack': 'Назад до партії',

	// GamePlayersInfo, GamePlayersList
	'game.players.owner': 'Власник партії',
	'game.players.captures': {
		one: '{count} полонений',
		few: '{count} полонені',
		many: '{count} полонених',
		other: '{count} полоненого'
	},
	'game.players.winnerBadge': '✓ Переможець',
	'game.players.winnerPrefix': 'Переможець: ',

	// GameChat
	'game.chat.start': 'Початок партії',

	// GameInfo
	'game.info.name': 'Назва',
	'game.info.type': 'Тип',
	'game.info.handicap': 'Фора',
	'game.info.komi': 'Комі',
	'game.info.time': 'Час',
	'game.info.rules': 'Правила',
	'game.info.room': 'Кімната',

	// BoardContainer (the board's text for screen readers)
	'game.board.labelPlayers': 'Дошка: {white} (білі) проти {black} (чорні), хід {move}',
	'game.board.labelOne': 'Дошка {name}, хід {move}',
	'game.board.label': 'Дошка, хід {move}',

	// GameRulesDisplay, GameTimeSystem
	'game.rules.komi': 'Комі {komi}',
	'game.time.seconds': '{n} с',
	'game.time.minutes': '{n} хв',
	'game.time.minutesSeconds': '{m}:{s} хв',
	'game.time.hours': '{n} год',
	'game.time.canadian': '{stones} каменів за {time}',
	'game.access.private': 'Приватна партія – лише для запрошених глядачів',
	'game.access.subscribers': 'Лише для передплатників KGS Plus',
	'game.time.none': 'Без обмеження часу',
	'game.time.absolute': 'абсолютний',
	'game.time.veryFast': 'дуже швидко',
	'game.time.fast': 'швидко',
	'game.time.slow': 'повільно',

	// GameUndoPrompt
	'game.undo.request': 'Суперник просить скасувати хід.',
	'game.undo.allow': 'Дозволити',
	'game.undo.decline': 'Відхилити',

	// GameReplaySuggestion
	'game.replay.over': 'Партію завершено.',
	'game.replay.replay': 'Відтворити',
	'game.replay.review': 'Розібрати з KataGo',
	'game.replay.close': 'Закрити',

	// GameTypeIcon
	'game.typeIcon.free': 'Вільна партія',
	'game.typeIcon.ranked': 'Рейтингова партія',
	'game.typeIcon.tournament': 'Турнірна партія',
	'game.typeIcon.subscribers': 'Лише для передплатників KGS Plus',
	'game.typeIcon.private': 'Приватна партія',

	// gameText.ts: the original English texts of the game logic
	'game.result.black': 'Ч',
	'game.result.white': 'Б',
	'game.result.resign': 'Здача',
	'game.result.time': 'Час',
	'game.result.forfeit': 'Технічна поразка',
	'game.result.unknown': 'Невідомо',
	'game.result.unfinished': 'Не завершено',
	'game.result.noResult': 'Без результату',
	'game.type.challenge': 'Виклик',
	'game.type.demonstration': 'Демонстрація',
	'game.type.review': 'Розбір',
	'game.type.rengoReview': 'Розбір ренґо',
	'game.type.teaching': 'Навчальна',
	'game.type.simul': 'Сеанс',
	'game.type.rengo': 'Ренґо',
	'game.type.free': 'Вільна',
	'game.type.ranked': 'Рейтингова',
	'game.type.tournament': 'Турнірна',
	'game.ruleset.japanese': 'Японські',
	'game.ruleset.chinese': 'Китайські',
	'game.ruleset.aga': 'AGA',
	'game.ruleset.newZealand': 'Новозеландські',
	'game.action.blackPassed': 'Чорні спасували',
	'game.action.whitePassed': 'Білі спасували',
	'game.action.gameOver': 'Партію завершено: {result}'
};
