import type { game as de } from '../de/game.ts';
import type { PartialTranslation } from '../types.ts';

// Russian, machine-translated from en/game.ts (not proofread).
export const game: PartialTranslation<typeof de> = {
	// Shared
	'game.move': 'Ход {move}',
	'game.more': 'Ещё',
	'game.color.white': 'Белые',
	'game.color.black': 'Чёрные',

	// GameScreen
	'game.screen.over': 'Партия окончена',
	'game.screen.overWithScore': 'Партия окончена: {score}',
	'game.screen.closeWindow': 'Закрыть окно',
	'game.screen.ownWindow': 'Отдельное окно',
	'game.screen.ownWindowHint': 'Показать партию в отдельном окне, как в CGoban',
	'game.screen.ownWindowRefused':
		'Браузер не открыл окно. Разреши всплывающие окна для GoTV и попробуй снова.',
	'game.screen.back': 'Назад',
	'game.screen.board': 'Доска',
	'game.screen.broadcast': 'Трансляция',
	'game.screen.live': 'В эфире: {name}',
	'game.screen.analyze': 'Анализ с KataGo',
	'game.screen.splitter': 'Увеличить или уменьшить доску',
	'game.screen.splitterValue': 'Ширина доски {width} пикселей',
	'game.replay.discuss': 'Обсудить с соперником',
	'game.review.tools': 'Инструмент',
	'game.review.toolStone': 'Поставить камень',
	'game.review.toolTriangle': 'Треугольник',
	'game.review.toolSquare': 'Квадрат',
	'game.review.toolCircle': 'Круг',
	'game.review.toolCross': 'Крестик',
	'game.review.toolLabel': 'Буквы',
	'game.review.giveTo': 'Передать управление …',
	'game.review.give': 'Передать управление',
	'game.review.takeBack': 'Забрать управление',
	'game.review.save': 'Сохранить в архиве KGS',
	'game.review.saved': 'Сохранено в архиве KGS',
	'game.review.saving': 'Сохранение …',
	'game.review.saveAgain': 'Сохранить снова',
	'game.review.saveFailed': 'Не сохранено – KGS не подтвердил.',
	'game.review.youControl': 'Управление у тебя: все здесь видят твои ходы и переходы.',
	'game.review.control': 'Управление: {name}',
	'game.screen.waiting':
		'Ждём игрока {name}. Если соперник в сети, KGS его известил, и партия продолжится здесь. Если он не придёт, закрой её и попробуй позже.',
	'game.screen.closeWaiting': 'Закрыть партию …',
	'game.screen.adjourned':
		'Партия отложена – KGS прервал её после обрыва соединения. «Продолжить» загрузит её снова и известит соперника.',
	'game.screen.resume': 'Продолжить',
	'game.screen.moveFailed':
		'Ход не дошёл до KGS – пожалуйста, сделай его снова, когда соединение восстановится.',
	'game.screen.splitterFitValue': 'Ширина доски {width} пикселей, боковая панель {side} пикселей',
	'game.screen.tabs': 'Вид',
	'game.screen.tabChat': 'Чат',
	'game.screen.tabInfo': 'Инфо',
	'game.screen.observers': {
		one: '{count} зритель',
		few: '{count} зрителя',
		many: '{count} зрителей',
		other: '{count} зрителя'
	},

	// GameMoreMenu
	'game.moreMenu.downloadSgf': 'Скачать SGF',
	'game.moreMenu.openEidoGo': 'Открыть в EidoGo',
	'game.moreMenu.gameInfo': 'Информация о партии',
	'game.estimate.title': 'Оценить счёт',
	'game.estimate.boardLabel': 'Доска с оценкой территории',
	'game.estimate.working': 'Оценка …',
	'game.estimate.even': 'Примерно поровну',
	'game.estimate.leads': '{color} впереди примерно на {points} очк.',
	'game.estimate.points': '{points} очк.',
	'game.estimate.pointsKomi': '{points} очк. (с коми {komi})',
	'game.estimate.noBoard': 'У этой партии ещё нет доски.',
	'game.estimate.note':
		'Грубая оценка по множеству случайных партий, без ИИ. Маленькие камни: кому, вероятно, принадлежит пункт; бледные камни выглядят мёртвыми. Открытые области учитываются лишь частично. В больших боях за жизнь и смерть часто ошибается.',
	'game.moreMenu.localCopy': 'Посмотреть локально',
	'game.moreMenu.copyToRoom': 'Копировать партию в …',
	'game.moreMenu.copyText':
		'KGS создаёт копию партии как разбор в одной из твоих комнат. Там можно пробовать ходы и обсуждать их с другими.',
	'game.moreMenu.copyRoom': 'Комната',
	'game.moreMenu.copySend': 'Копировать',
	'game.moreMenu.copySent': 'Копия создаётся и сейчас откроется в разделе «Наблюдать».',
	'game.moreMenu.copyNoRoom':
		'Ты не находишься ни в одной комнате. Сначала войди в комнату в разделе «Чат».',
	'game.moreMenu.size': 'Размер',
	'game.moreMenu.id': 'ID',
	'game.moreMenu.date': 'Дата',
	'game.moreMenu.result': 'Результат',
	'game.moreMenu.propBlack': '{label} (чёрные)',
	'game.moreMenu.propWhite': '{label} (белые)',
	'game.moreMenu.annotator': 'Комментатор',
	'game.moreMenu.copyright': 'Авторские права',
	'game.moreMenu.event': 'Событие',
	'game.moreMenu.place': 'Место',
	'game.moreMenu.playerTeam': 'Команда',
	'game.moreMenu.round': 'Тур',
	'game.moreMenu.source': 'Источник',
	'game.moreMenu.transcriber': 'Записал',

	// GamePlayActions
	'game.play.group': 'Партия',
	'game.play.done': 'Готово',
	'game.play.pass': 'Пас',
	'game.play.undoTitle': 'Попросить соперника отменить последний ход',
	'game.play.undo': 'Отменить ход',
	'game.play.confirmResign': 'Точно сдаться?',
	'game.play.resignYes': 'Да, сдаться',
	'game.play.keepPlaying': 'Играть дальше',
	'game.play.resign': 'Сдаться',
	'game.play.addOneMinute': 'Дать 1 минуту',
	'game.play.addFiveMinutes': 'Дать 5 минут',
	'game.play.leave': 'Покинуть партию',
	'game.play.leaveTitle': 'Партия не окончена',
	'game.play.leaveText':
		'Партия ещё не окончена. Если ты уйдёшь сейчас, соперник будет тебя ждать – продолжить можно позже в разделе «Играть».',
	'game.play.leaveAdjourned':
		'Соперника сейчас нет. «Покинуть» закрывает партию; она остаётся в разделе «Незаконченные партии», и можно попробовать снова позже. «Сдаться» завершает её окончательно.',
	'game.play.leaveYes': 'Покинуть',
	'game.play.leaveBack': 'Назад к партии',

	// GamePlayersInfo, GamePlayersList
	'game.players.owner': 'Владелец партии',
	'game.players.captures': {
		one: 'Пленных: {count}',
		few: 'Пленных: {count}',
		many: 'Пленных: {count}',
		other: 'Пленных: {count}'
	},
	'game.players.winnerBadge': '✓ Победитель',
	'game.players.winnerPrefix': 'Победитель: ',

	// GameChat
	'game.chat.start': 'Начало партии',

	// GameInfo
	'game.info.name': 'Название',
	'game.info.type': 'Тип',
	'game.info.handicap': 'Фора',
	'game.info.komi': 'Коми',
	'game.info.time': 'Время',
	'game.info.rules': 'Правила',
	'game.info.room': 'Комната',

	// BoardContainer (the board's text for screen readers)
	'game.board.labelPlayers': 'Доска: {white} (белые) против {black} (чёрные), ход {move}',
	'game.board.labelOne': 'Доска {name}, ход {move}',
	'game.board.label': 'Доска, ход {move}',

	// GameRulesDisplay, GameTimeSystem
	'game.rules.komi': 'Коми {komi}',
	'game.time.seconds': '{n} с',
	'game.time.minutes': '{n} мин',
	'game.time.minutesSeconds': '{m}:{s} мин',
	'game.time.hours': '{n} ч',
	'game.time.canadian': '{stones} кам. за {time}',
	'game.access.private': 'Закрытая партия – только для приглашённых зрителей',
	'game.access.subscribers': 'Только для подписчиков KGS Plus',
	'game.time.none': 'Без ограничения времени',
	'game.time.absolute': 'абсолютное',
	'game.time.veryFast': 'очень быстро',
	'game.time.fast': 'быстро',
	'game.time.slow': 'медленно',

	// GameUndoPrompt
	'game.undo.request': 'Просьба отменить ход.',
	'game.undo.allow': 'Разрешить',
	'game.undo.decline': 'Отклонить',

	// GameReplaySuggestion
	'game.replay.over': 'Партия окончена.',
	'game.replay.replay': 'Просмотреть',
	'game.replay.review': 'Разобрать с KataGo',
	'game.replay.close': 'Закрыть',

	// GameTypeIcon
	'game.typeIcon.free': 'Свободная партия',
	'game.typeIcon.ranked': 'Рейтинговая партия',
	'game.typeIcon.tournament': 'Турнирная партия',
	'game.typeIcon.subscribers': 'Только для подписчиков KGS Plus',
	'game.typeIcon.private': 'Закрытая партия',

	// gameText.ts: the original English texts of the game logic
	'game.result.black': 'Ч',
	'game.result.white': 'Б',
	'game.result.resign': 'Сдача',
	'game.result.time': 'Время',
	'game.result.forfeit': 'Неявка',
	'game.result.unknown': 'Неизвестно',
	'game.result.unfinished': 'Не окончена',
	'game.result.noResult': 'Без результата',
	'game.type.challenge': 'Вызов',
	'game.type.demonstration': 'Демонстрация',
	'game.type.review': 'Разбор',
	'game.type.rengoReview': 'Разбор ренго',
	'game.type.teaching': 'Учебная',
	'game.type.simul': 'Сеанс',
	'game.type.rengo': 'Ренго',
	'game.type.free': 'Свободная',
	'game.type.ranked': 'Рейтинговая',
	'game.type.tournament': 'Турнирная',
	'game.ruleset.japanese': 'Японские',
	'game.ruleset.chinese': 'Китайские',
	'game.ruleset.aga': 'AGA',
	'game.ruleset.newZealand': 'Новозеландские',
	'game.action.blackPassed': 'Чёрные спасовали',
	'game.action.whitePassed': 'Белые спасовали',
	'game.action.gameOver': 'Партия окончена: {result}'
};
