import type { chat as de } from '../de/chat.ts';
import type { PartialTranslation } from '../types.ts';

// Ukrainian, machine-translated from en/chat.ts (not proofread).
export const chat: PartialTranslation<typeof de> = {
	// Chat page (routes/chat)
	'chat.page.pageTitle': 'Чат – GoTV',
	'chat.page.title': 'Чат',
	'chat.page.userCount': {
		one: '{count} користувач',
		few: '{count} користувачі',
		many: '{count} користувачів',
		other: '{count} користувача'
	},
	'chat.page.tabs': 'Кімнати й розмови',
	'chat.page.empty': '[порожньо]',
	'chat.page.leaveRoom': 'Вийти з кімнати',
	'chat.page.closeConversation': 'Закрити розмову',
	'chat.page.joinRoom': 'Увійти до кімнати …',
	'chat.page.back': 'Назад',
	'chat.page.roomUsers': 'Користувачі в кімнаті',
	'chat.page.chats': 'Чати',
	'chat.page.showRoomUsers': 'Показати користувачів у кімнаті {room}',
	'chat.page.noChat': 'Жоден чат не відкрито. «Увійти до кімнати …» показує всі кімнати.',
	'chat.page.rooms': 'Кімнати',
	// ChatMessageBar
	'chat.disabled': 'Чат вимкнено',
	'chat.bar.label': 'Повідомлення в чаті',
	'chat.bar.placeholder': 'Напиши повідомлення …',
	// ChatMessages
	'chat.messages.unknownSender': '[невідомо]',
	'chat.messages.announcement': 'Оголошення',
	'chat.messages.openInTv': 'Відкрити в GoTV',
	'chat.messages.sending': 'Надсилання …',
	// ChatRoomList
	'chat.rooms.main': 'Головні кімнати',
	'chat.rooms.national': 'Країни',
	'chat.rooms.tournament': 'Турніри',
	'chat.rooms.friendly': 'Спілкування',
	'chat.rooms.special': 'Особливі',
	'chat.rooms.lessons': 'Уроки',
	'chat.rooms.clubs': 'Клуби',
	'chat.rooms.temporary': 'Нові кімнати',
	'chat.rooms.other': 'Інше',
	'chat.rooms.search': 'Шукати кімнати',
	'chat.rooms.private': 'Приватна кімната',
	'chat.rooms.favoritesHint': '★ = автоматично входити до кімнати після кожного входу в KGS',
	'chat.rooms.favoriteAdd': 'Входити до {name} після кожного входу в KGS',
	'chat.rooms.favoriteRemove': 'Більше не входити до {name} автоматично',
	// RoomGameLinks
	'chat.roomGames.games': {
		one: '{count} партія',
		few: '{count} партії',
		many: '{count} партій',
		other: '{count} партії'
	},
	'chat.roomGames.challenges': {
		one: '{count} виклик',
		few: '{count} виклики',
		many: '{count} викликів',
		other: '{count} виклику'
	},
	// UserChat
	'chat.user.viewProfile': 'Переглянути профіль',
	// User status (chat/userStatus.ts)
	'chat.status.idle': 'Неактивний',
	'chat.status.playing': 'Грає',
	'chat.status.online': 'Онлайн',
	'chat.status.offline': 'Офлайн',
	// FollowedPlayers
	'chat.followed.title': 'Гравці, за якими стежиш',
	'chat.followed.profile': 'Профіль гравця {name}',
	'chat.followed.empty':
		'Стеж за гравцями на KGS: натисни на імʼя й вибери «Стежити» в профілі. Тоді тут буде видно, хто зараз грає.',
	'chat.followed.logIn': 'Увійди до KGS, щоб бачити, хто зараз грає.',
	'chat.followed.unfollowName': 'Не стежити за {name}',
	'chat.followed.unfollow': 'Не стежити',
	'chat.followed.playsAgainst': 'грає проти {opponent}',
	'chat.followed.move': ' · хід {move}',
	'chat.followed.watch': 'Спостерігати',
	'chat.followed.noGame': 'зараз не грає',
	'chat.followed.hint':
		'Коли гравець, за яким ти стежиш, починає партію, GoTV повідомляє про це, поки він відкритий і нагадування в «Мій GoTV» увімкнені.',
	// FollowWatcher (notifications)
	'chat.follow.title': '{name} зараз грає на KGS',
	'chat.follow.bodyOpponent': 'Нова партія проти {opponent} – у GoTV у розділі «Спостерігати»',
	'chat.follow.body': 'Нова партія – у GoTV у розділі «Спостерігати»',
	// UserDetailsEditForm
	'chat.edit.name': 'Імʼя',
	'chat.edit.email': 'Електронна пошта',
	'chat.edit.newPassword': 'Новий пароль',
	'chat.edit.newPasswordHint': 'залиш порожнім, щоб зберегти поточний',
	'chat.edit.about': 'Про мене',
	'chat.edit.emailWanted': 'Отримувати оголошення KGS електронною поштою',
	'chat.edit.privateEmail': 'Приховати мою адресу електронної пошти від інших гравців',
	'chat.edit.rankWanted': 'Грати з рангом',
	'chat.edit.save': 'Зберегти зміни',
	'chat.edit.cancel': 'Скасувати',
	// UserGameSummary
	'chat.profile.tagged': 'Прокоментовані партії',
	'chat.profile.stats': 'Статистика',
	'chat.stats.line': '{wins} виграно · {losses} програно · {percent} %',
	'chat.stats.games': {
		one: 'з {count} партії',
		few: 'з {count} партій',
		many: 'з {count} партій',
		other: 'з {count} партії'
	},
	'chat.stats.form': 'Останні:',
	'chat.stats.win': 'виграно',
	'chat.stats.loss': 'програно',
	'chat.stats.winShort': 'В',
	'chat.stats.lossShort': 'П',
	'chat.stats.color': 'За кольором',
	'chat.stats.opponent': 'За суперником',
	'chat.stats.stronger': 'сильніший',
	'chat.stats.equal': 'рівний за силою',
	'chat.stats.weaker': 'слабший',
	'chat.stats.type': 'За типом',
	'chat.stats.otherTypes': 'вільні та інші',
	'chat.stats.size': 'За розміром дошки',
	'chat.stats.speed': 'За темпом',
	'chat.stats.ending': 'Як закінчилися партії',
	'chat.stats.resign': 'здача',
	'chat.stats.points': 'за очками',
	'chat.stats.time': 'закінчився час',
	'chat.stats.forfeit': 'технічна поразка',
	'chat.stats.none': 'В архіві немає завершених партій.',
	'chat.stats.note': 'З архіву KGS цього гравця (ранги на момент партії, без розборів).',
	'chat.myGames.worst': 'Найбільше очок ти втрачаєш на етапі: {phase}.',
	'chat.myGames.opening': 'дебют',
	'chat.myGames.middle': 'середина партії',
	'chat.myGames.endgame': 'йосе',
	'chat.myGames.phaseLine': 'помилок: {mistakes} · −{points} очок',
	'chat.myGames.failed': {
		one: 'Не вдалося завантажити {count} партію.',
		few: 'Не вдалося завантажити {count} партії.',
		many: 'Не вдалося завантажити {count} партій.',
		other: 'Не вдалося завантажити {count} партії.'
	},
	'chat.profile.training': 'Тренуватися на своїх партіях',
	'chat.profile.noTagged': 'Немає прокоментованих партій.',
	'chat.summary.white': 'Білі',
	'chat.summary.black': 'Чорні',
	'chat.summary.result': 'Результат',
	'chat.summary.date': 'Дата',
	'chat.summary.type': 'Тип',
	'chat.summary.joinRoomFirst': 'Щоб завантажити партію, спершу увійди до кімнати.',
	'chat.summary.downloadSgf': 'Завантажити SGF',
	'chat.summary.tag':
		'Твій коментар до цієї партії (макс. 50 символів, показується в «Прокоментовані партії»)',
	'chat.summary.tagSave': 'Зберегти',
	'chat.summary.tagSaved': 'Коментар збережено.',
	'chat.summary.tagSaving': 'Збереження …',
	'chat.summary.tagFailed':
		'Коментар не збережено – немає зʼєднання з KGS. Будь ласка, спробуй ще раз.',
	'chat.summary.loading': 'Завантаження партії …',
	'chat.summary.loadInto': 'Завантажити партію в:',
	'chat.summary.loadsIn': 'Партія завантажується в {room}.',
	'chat.summary.private': 'Приватно',
	'chat.summary.load': 'Обговорити на KGS',
	'chat.summary.resume': 'Продовжити на KGS',
	'chat.summary.resumeHint':
		'KGS відкриває партію в кімнаті. Вона продовжиться, щойно обидва гравці будуть там.',
	'chat.summary.loadFailed': 'KGS не зміг завантажити партію.',
	'chat.summary.analyze': 'Аналіз з KataGo',
	'chat.summary.analyzeHint':
		'Лише для вас: кращі ходи, розбір усієї партії, дерево гри та «Знайти ходи». Щоб обговорити з іншими (з чатом), завантажте її на KGS нижче:',
	'chat.summary.study': 'Узяти як навчальний матеріал',
	'chat.summary.studyHint':
		'Додає партію до імпортованих партій. Її буде оцінено в розділі «Тренування з KataGo» – KataGo робить задачі з найпомітніших ходів обох сторін, не для твоєї власної статистики.',
	'chat.summary.studyWorking': 'Завантаження партії з KGS …',
	'chat.summary.studyAdded':
		'Додано – партія чекає серед імпортованих партій у розділі «Тренування з KataGo» на оцінку.',
	'chat.summary.studyThere': 'Уже є серед імпортованих партій.',
	'chat.summary.studyDone': 'Уже оцінена в тренуванні.',
	'chat.summary.studyEmpty': 'У партії немає ходів – нічого тренувати.',
	'chat.summary.studyFailed': 'GoTV не отримав партію з KGS. Спробуй пізніше.',
	'chat.summary.studyNotKept': 'Не вдалося зберегти копію (сховище заповнене?).',
	'chat.summary.unfinishedHint':
		'Не завершена – партію ще можна продовжити на KGS, тому без KataGo (чесна гра).',
	'chat.summary.cantPlayTwice':
		'KGS зараз не завантажить партію: одна з ваших партій відкрита на KGS (наприклад, продовжена). Завершіть або залиште її та спробуйте знову.',
	'chat.summary.loadBusy': 'Уже завантажується партія. Спробуйте трохи згодом.',
	'chat.summary.retry': 'Спробувати ще раз',
	// UserRankGraph
	'chat.rankGraph.title': 'Графік рангу {name} ({from} – {to})',
	'chat.rankGraph.summary': 'Історія рангу за останні дні: {count}',
	'chat.rankGraph.summaryCurrent':
		'Історія рангу за останні дні: {count}, останнім часом приблизно {rank}',
	'chat.rankGraph.loading': 'Завантаження історії рангу …',
	'chat.rankGraph.none': 'Для цього гравця немає історії рангу.',
	// UserDetailsModal (profile)
	'chat.profile.status.idle': 'Неактивний',
	'chat.profile.status.playing': 'Грає',
	'chat.profile.status.online': 'Онлайн',
	'chat.profile.status.offline': 'Офлайн',
	'chat.profile.auth.jrAdmin': 'Молодший адміністратор',
	'chat.profile.auth.srAdmin': 'Старший адміністратор',
	'chat.profile.auth.superAdmin': 'Суперадміністратор',
	'chat.profile.auth.teacher': 'Викладач',
	'chat.profile.justNow': 'щойно',
	'chat.profile.lastOnline': '{status} – востаннє онлайн {ago}',
	'chat.profile.title': 'Профіль гравця',
	'chat.profile.edit': 'Редагувати профіль',
	'chat.profile.archiveGame': 'Партія з архіву',
	'chat.profile.sendMessage': 'Надіслати повідомлення',
	'chat.profile.following': '★ Стежиш',
	'chat.profile.follow': '☆ Стежити',
	'chat.profile.memberSince': 'Учасник з {date}',
	'chat.profile.tabs': 'Профіль',
	'chat.profile.rank': 'Ранг',
	'chat.profile.noGames': 'В архіві немає партій.',
	'chat.profile.pick': 'Партії в тренування …',
	'chat.profile.pickHint':
		'Познач завершені партії – KataGo зробить з них задачі в розділі «Тренування з KataGo» (не більше {max} за раз). Вони вважаються навчальним матеріалом і не входять до твоєї власної статистики.',
	'chat.profile.pickOne': 'Вибрати: {black} – {white}',
	'chat.profile.picked': {
		one: 'Вибрано {count} партію',
		few: 'Вибрано {count} партії',
		many: 'Вибрано {count} партій',
		other: 'Вибрано {count} партії'
	},
	'chat.profile.pickTrain': 'У тренування',
	'chat.profile.pickCancel': 'Скасувати',
	'chat.profile.pickFetching': 'Завантаження партії {done} з {total} з KGS …',
	'chat.profile.pickStop': 'Зупинити',
	'chat.profile.pickStarted': {
		one: 'Узято {count} партію – KataGo її оцінює.',
		few: 'Узято {count} партії – KataGo їх оцінює.',
		many: 'Узято {count} партій – KataGo їх оцінює.',
		other: 'Узято {count} партії – KataGo їх оцінює.'
	},
	'chat.profile.pickNone': 'Жодна з цих партій не нова – нічого робити.',
	'chat.profile.pickSkipped': {
		one: '{count} уже оцінена раніше або без ходів',
		few: '{count} уже оцінені раніше або без ходів',
		many: '{count} уже оцінених раніше або без ходів',
		other: '{count} уже оціненої раніше або без ходів'
	},
	'chat.profile.pickFailed': {
		one: 'GoTV не отримав з KGS {count} партію',
		few: 'GoTV не отримав з KGS {count} партії',
		many: 'GoTV не отримав з KGS {count} партій',
		other: 'GoTV не отримав з KGS {count} партії'
	},
	'chat.profile.pickToTraining': 'До тренування з KataGo',
	'chat.profile.pickBusy': 'KataGo зараз оцінює інші партії – спробуй згодом.',
	'chat.profile.pickOwnGame': 'Не під час твоєї власної партії.',
	'chat.profile.loading': 'Завантаження профілю …',
	'chat.profile.notFound': 'Гравця «{name}» не знайдено.',
	'chat.userNotFound': 'На KGS немає гравця «{name}» – перевірте написання.'
};
