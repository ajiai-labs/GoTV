import type { chat as de } from '../de/chat.ts';
import type { PartialTranslation } from '../types.ts';

// Russian, machine-translated from en/chat.ts (not proofread).
export const chat: PartialTranslation<typeof de> = {
	// Chat page (routes/chat)
	'chat.page.pageTitle': 'Чат – GoTV',
	'chat.page.title': 'Чат',
	'chat.page.userCount': {
		one: '{count} пользователь',
		few: '{count} пользователя',
		many: '{count} пользователей',
		other: '{count} пользователя'
	},
	'chat.page.tabs': 'Комнаты и разговоры',
	'chat.page.empty': '[пусто]',
	'chat.page.leaveRoom': 'Покинуть комнату',
	'chat.page.closeConversation': 'Закрыть разговор',
	'chat.page.joinRoom': 'Войти в комнату …',
	'chat.page.back': 'Назад',
	'chat.page.roomUsers': 'Пользователи в комнате',
	'chat.page.chats': 'Чаты',
	'chat.page.showRoomUsers': 'Показать пользователей в комнате {room}',
	'chat.page.noChat': 'Нет открытых чатов. «Войти в комнату …» показывает все комнаты.',
	'chat.page.rooms': 'Комнаты',
	// ChatMessageBar
	'chat.disabled': 'Чат отключён',
	'chat.bar.label': 'Сообщение в чат',
	'chat.bar.placeholder': 'Напиши сообщение …',
	// ChatMessages
	'chat.messages.unknownSender': '[неизвестно]',
	'chat.messages.announcement': 'Объявление',
	'chat.messages.openInTv': 'Открыть в GoTV',
	'chat.messages.sending': 'Отправка …',
	// ChatRoomList
	'chat.rooms.main': 'Основные комнаты',
	'chat.rooms.national': 'Страны',
	'chat.rooms.tournament': 'Турниры',
	'chat.rooms.friendly': 'Общение',
	'chat.rooms.special': 'Особые',
	'chat.rooms.lessons': 'Уроки',
	'chat.rooms.clubs': 'Клубы',
	'chat.rooms.temporary': 'Новые комнаты',
	'chat.rooms.other': 'Другие',
	'chat.rooms.search': 'Искать комнаты',
	'chat.rooms.private': 'Закрытая комната',
	'chat.rooms.favoritesHint': '★ = автоматически входить в комнату после каждого входа в KGS',
	'chat.rooms.favoriteAdd': 'Входить в {name} после каждого входа в KGS',
	'chat.rooms.favoriteRemove': 'Больше не входить в {name} автоматически',
	// RoomGameLinks
	'chat.roomGames.games': {
		one: '{count} партия',
		few: '{count} партии',
		many: '{count} партий',
		other: '{count} партии'
	},
	'chat.roomGames.challenges': {
		one: '{count} вызов',
		few: '{count} вызова',
		many: '{count} вызовов',
		other: '{count} вызова'
	},
	// UserChat
	'chat.user.viewProfile': 'Показать профиль',
	// User status (chat/userStatus.ts)
	'chat.status.idle': 'Не активен',
	'chat.status.playing': 'Играет',
	'chat.status.online': 'В сети',
	'chat.status.offline': 'Не в сети',
	// FollowedPlayers
	'chat.followed.title': 'Отслеживаемые игроки',
	'chat.followed.profile': 'Профиль {name}',
	'chat.followed.empty':
		'Отслеживай игроков на KGS: нажми на имя и выбери в профиле «Отслеживать». Тогда здесь будет видно, кто сейчас играет.',
	'chat.followed.logIn': 'Войди в KGS, чтобы видеть, кто сейчас играет.',
	'chat.followed.unfollowName': 'Не отслеживать {name}',
	'chat.followed.unfollow': 'Не отслеживать',
	'chat.followed.playsAgainst': 'играет против {opponent}',
	'chat.followed.move': ' · ход {move}',
	'chat.followed.watch': 'Смотреть',
	'chat.followed.noGame': 'сейчас не играет',
	'chat.followed.hint':
		'Когда отслеживаемый игрок начинает партию, GoTV сообщает об этом, пока он открыт и включены напоминания в «Мой GoTV».',
	// FollowWatcher (notifications)
	'chat.follow.title': '{name} сейчас играет на KGS',
	'chat.follow.bodyOpponent': 'Новая партия против {opponent} – в GoTV в разделе «Наблюдать»',
	'chat.follow.body': 'Новая партия – в GoTV в разделе «Наблюдать»',
	// UserDetailsEditForm
	'chat.edit.name': 'Имя',
	'chat.edit.email': 'Эл. почта',
	'chat.edit.newPassword': 'Новый пароль',
	'chat.edit.newPasswordHint': 'оставь пустым, чтобы сохранить текущий',
	'chat.edit.about': 'Обо мне',
	'chat.edit.emailWanted': 'Получать объявления KGS по эл. почте',
	'chat.edit.privateEmail': 'Скрыть мой адрес эл. почты от других игроков',
	'chat.edit.rankWanted': 'Играть с рангом',
	'chat.edit.save': 'Сохранить изменения',
	'chat.edit.cancel': 'Отмена',
	// UserGameSummary
	'chat.profile.tagged': 'Прокомментированные партии',
	'chat.profile.stats': 'Статистика',
	'chat.stats.line': 'выиграно {wins} · проиграно {losses} · {percent} %',
	'chat.stats.games': {
		one: 'из {count} партии',
		few: 'из {count} партий',
		many: 'из {count} партий',
		other: 'из {count} партии'
	},
	'chat.stats.form': 'Последние:',
	'chat.stats.win': 'выигрыш',
	'chat.stats.loss': 'проигрыш',
	'chat.stats.winShort': 'В',
	'chat.stats.lossShort': 'П',
	'chat.stats.color': 'По цвету',
	'chat.stats.opponent': 'По сопернику',
	'chat.stats.stronger': 'сильнее',
	'chat.stats.equal': 'равной силы',
	'chat.stats.weaker': 'слабее',
	'chat.stats.type': 'По типу',
	'chat.stats.otherTypes': 'свободные и другие',
	'chat.stats.size': 'По размеру доски',
	'chat.stats.speed': 'По темпу',
	'chat.stats.ending': 'Чем закончились партии',
	'chat.stats.resign': 'сдача',
	'chat.stats.points': 'по очкам',
	'chat.stats.time': 'кончилось время',
	'chat.stats.forfeit': 'неявка',
	'chat.stats.none': 'В архиве нет законченных партий.',
	'chat.stats.note': 'Из архива KGS этого игрока (ранги на момент партии, без разборов).',
	'chat.myGames.worst': 'Больше всего очков ты теряешь в фазе «{phase}».',
	'chat.myGames.opening': 'дебют',
	'chat.myGames.middle': 'середина игры',
	'chat.myGames.endgame': 'ёсэ',
	'chat.myGames.phaseLine': 'ошибок: {mistakes} · −{points} очк.',
	'chat.myGames.failed': {
		one: 'Не удалось загрузить {count} партию.',
		few: 'Не удалось загрузить {count} партии.',
		many: 'Не удалось загрузить {count} партий.',
		other: 'Не удалось загрузить {count} партии.'
	},
	'chat.profile.training': 'Тренироваться на своих партиях',
	'chat.profile.noTagged': 'Нет прокомментированных партий.',
	'chat.summary.white': 'Белые',
	'chat.summary.black': 'Чёрные',
	'chat.summary.result': 'Результат',
	'chat.summary.date': 'Дата',
	'chat.summary.type': 'Тип',
	'chat.summary.joinRoomFirst': 'Чтобы загрузить партию, сначала войди в комнату.',
	'chat.summary.downloadSgf': 'Скачать SGF',
	'chat.summary.tag':
		'Твой комментарий к этой партии (макс. 50 символов, виден в «Прокомментированные партии»)',
	'chat.summary.tagSave': 'Сохранить',
	'chat.summary.tagSaved': 'Комментарий сохранён.',
	'chat.summary.tagSaving': 'Сохранение …',
	'chat.summary.tagFailed':
		'Комментарий не сохранён – нет соединения с KGS. Пожалуйста, попробуй снова.',
	'chat.summary.loading': 'Загрузка партии …',
	'chat.summary.loadInto': 'Загрузить партию в:',
	'chat.summary.loadsIn': 'Партия загружается в {room}.',
	'chat.summary.private': 'Закрытая',
	'chat.summary.load': 'Обсудить на KGS',
	'chat.summary.resume': 'Продолжить на KGS',
	'chat.summary.resumeHint':
		'KGS открывает партию в комнате. Она продолжится, когда оба игрока будут на месте.',
	'chat.summary.loadFailed': 'KGS не смог загрузить партию.',
	'chat.summary.analyze': 'Анализ с KataGo',
	'chat.summary.analyzeHint':
		'Только для вас: лучшие ходы, разбор всей партии, дерево игры и «Найти ходы». Чтобы обсудить с другими (с чатом), загрузите её на KGS ниже:',
	'chat.summary.study': 'Взять как учебный материал',
	'chat.summary.studyHint':
		'Добавляет партию к импортированным. Её разбирают в «Тренировке с KataGo» – KataGo делает задачи из самых заметных ходов обеих сторон, но не для твоей собственной статистики.',
	'chat.summary.studyWorking': 'Загрузка партии с KGS …',
	'chat.summary.studyAdded':
		'Добавлено – партия ждёт разбора среди импортированных в «Тренировке с KataGo».',
	'chat.summary.studyThere': 'Уже есть среди импортированных партий.',
	'chat.summary.studyDone': 'Уже разобрана в тренировке.',
	'chat.summary.studyEmpty': 'В партии нет ходов – нечего тренировать.',
	'chat.summary.studyFailed': 'GoTV не получил партию с KGS. Попробуй позже.',
	'chat.summary.studyNotKept': 'Не удалось сохранить копию (память заполнена?).',
	'chat.summary.unfinishedHint':
		'Не окончена – партию ещё можно продолжить на KGS, поэтому без KataGo (честная игра).',
	'chat.summary.cantPlayTwice':
		'KGS сейчас не загрузит партию: одна из ваших партий открыта на KGS (например, продолженная). Завершите или покиньте её и попробуйте снова.',
	'chat.summary.loadBusy': 'Уже загружается партия. Попробуйте чуть позже.',
	'chat.summary.retry': 'Попробовать снова',
	// UserRankGraph
	'chat.rankGraph.title': 'График ранга {name} ({from} – {to})',
	'chat.rankGraph.summary': 'История ранга за последние дни: {count}',
	'chat.rankGraph.summaryCurrent':
		'История ранга за последние дни: {count}, в последнее время около {rank}',
	'chat.rankGraph.loading': 'Загрузка истории ранга …',
	'chat.rankGraph.none': 'У этого игрока нет истории ранга.',
	// UserDetailsModal (profile)
	'chat.profile.status.idle': 'Не активен',
	'chat.profile.status.playing': 'Играет',
	'chat.profile.status.online': 'В сети',
	'chat.profile.status.offline': 'Не в сети',
	'chat.profile.auth.jrAdmin': 'Младший администратор',
	'chat.profile.auth.srAdmin': 'Старший администратор',
	'chat.profile.auth.superAdmin': 'Суперадминистратор',
	'chat.profile.auth.teacher': 'Учитель',
	'chat.profile.justNow': 'только что',
	'chat.profile.lastOnline': '{status} – последний раз в сети {ago}',
	'chat.profile.title': 'Профиль игрока',
	'chat.profile.edit': 'Редактировать профиль',
	'chat.profile.archiveGame': 'Партия из архива',
	'chat.profile.sendMessage': 'Отправить сообщение',
	'chat.profile.following': '★ Отслеживается',
	'chat.profile.follow': '☆ Отслеживать',
	'chat.profile.memberSince': 'Участник с {date}',
	'chat.profile.tabs': 'Профиль',
	'chat.profile.rank': 'Ранг',
	'chat.profile.noGames': 'В архиве нет партий.',
	'chat.profile.pick': 'Партии в тренировку …',
	'chat.profile.pickHint':
		'Отметь завершённые партии – KataGo сделает из них задачи в «Тренировке с KataGo» (не больше {max} за раз). Они считаются учебным материалом и не входят в твою собственную статистику.',
	'chat.profile.pickOne': 'Выбрать: {black} – {white}',
	'chat.profile.picked': {
		one: 'Выбрана {count} партия',
		few: 'Выбрано {count} партии',
		many: 'Выбрано {count} партий',
		other: 'Выбрано {count} партии'
	},
	'chat.profile.pickTrain': 'В тренировку',
	'chat.profile.pickCancel': 'Отмена',
	'chat.profile.pickFetching': 'Загрузка партии {done} из {total} с KGS …',
	'chat.profile.pickStop': 'Остановить',
	'chat.profile.pickStarted': {
		one: '{count} партия добавлена – KataGo её разбирает.',
		few: '{count} партии добавлены – KataGo их разбирает.',
		many: '{count} партий добавлено – KataGo их разбирает.',
		other: '{count} партии добавлено – KataGo их разбирает.'
	},
	'chat.profile.pickNone': 'Ни одна из этих партий не новая – делать нечего.',
	'chat.profile.pickSkipped': {
		one: '{count} уже разобрана раньше или без ходов',
		few: '{count} уже разобраны раньше или без ходов',
		many: '{count} уже разобраны раньше или без ходов',
		other: '{count} уже разобраны раньше или без ходов'
	},
	'chat.profile.pickFailed': {
		one: 'GoTV не получил с KGS {count} партию',
		few: 'GoTV не получил с KGS {count} партии',
		many: 'GoTV не получил с KGS {count} партий',
		other: 'GoTV не получил с KGS {count} партии'
	},
	'chat.profile.pickToTraining': 'К тренировке с KataGo',
	'chat.profile.pickBusy': 'KataGo сейчас разбирает другие партии – попробуй позже.',
	'chat.profile.pickOwnGame': 'Не во время твоей собственной партии.',
	'chat.profile.loading': 'Загрузка профиля …',
	'chat.profile.notFound': 'Игрок «{name}» не найден.',
	'chat.userNotFound': 'На KGS нет игрока «{name}» – проверьте написание.'
};
