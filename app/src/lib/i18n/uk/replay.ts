import type { replay as de } from '../de/replay.ts';
import type { PartialTranslation } from '../types.ts';

// Ukrainian, machine-translated from en/replay.ts (not proofread).
export const replay: PartialTranslation<typeof de> = {
	// shared
	'replay.black': 'Чорні',
	'replay.white': 'Білі',
	'replay.pass': 'Пас',
	'replay.move': 'Хід {move}',
	'replay.cancel': 'Скасувати',

	// SgfReplayView
	'replay.view.koNotice': 'Ко: забрати одразу не можна – спершу зіграй в іншому місці.',
	'replay.view.suicideNotice': 'Самогубство: у каменя не залишилося б жодного дихання.',
	'replay.view.corsError':
		'Не вдалося завантажити SGF. Імовірно, сервер блокує прямі запити (CORS). Натомість завантаж файл або встав текст SGF.',
	'replay.view.exampleError':
		'Не вдалося завантажити фінальну партію. Закрий приклад і відкрий його знову.',
	'replay.view.parseError': 'Не вдалося прочитати SGF: {error}',
	'replay.view.untitled': 'Партія SGF',
	'replay.view.continuationGame': 'Партія {point}',
	'replay.view.continuationKataGo': 'KataGo {point}',
	'replay.view.continuationVariation': 'Варіант {point}',
	'replay.view.boardLabel': 'Дошка після ходу {move}',
	'replay.view.boardLabelPlayers': '{black} проти {white}, дошка після ходу {move}',
	'replay.view.colorInParens': '({color})',
	'replay.view.versus': 'проти',
	'replay.view.captures': 'Хід {move} · Полонені: чорні {black}, білі {white}',
	'replay.view.variation': 'Варіант від ходу {move} · хід: {color}',
	'replay.view.backToGame': 'Назад до партії',
	'replay.view.removeVariation': 'Видалити варіант',
	'replay.view.continueWith': 'Продовжити з:',
	'replay.view.comment': 'Коментар:',
	'replay.view.resumed': 'Продовження з ходу {move} – там, де ти зупинився минулого разу.',
	'replay.view.restart': 'З початку',
	'replay.view.bookmarks': 'Закладки',
	'replay.view.bookmarkNote': 'Хід {move}: {note}',
	'replay.view.removeBookmark': 'Видалити закладку на ході {move}',
	'replay.view.exportBlocked':
		'Лише після завершення партії на KGS – жодної допомоги під час поточної партії.',
	'replay.view.exportSgf': 'Зберегти як SGF',
	'replay.view.copyLink': 'Копіювати посилання',
	'replay.view.linkCopied': 'Посилання скопійовано',
	'replay.view.linkField': 'Посилання на цю партію на ході {move}',
	'replay.view.linkSelect': 'Посилання виділено: скопіюй його через Ctrl+C або «Поділитися».',
	'replay.view.linkNoFile':
		'Поділитися можна лише партіями, завантаженими за адресою, а не файлами чи вставленим SGF.',
	'replay.view.linkNoKgs': 'Поділитися неможливо: партії KGS не мають публічної адреси.',
	'replay.view.linkNotPublic': 'Поділитися неможливо: ця адреса не публічна.',
	'replay.view.addBookmark': 'Закладка на ході {move}',
	'replay.view.notePlaceholder': 'напр. не розумію цієї бійки',
	'replay.view.noteLabel': 'Примітка до ходу {move}',
	'replay.view.save': 'Зберегти',
	'replay.view.loadOther': 'Завантажити іншу партію',
	'replay.view.load': 'Завантажити партію',
	'replay.view.sgfFile': 'Файл SGF:',
	'replay.view.pasteSgf': 'Вставити SGF:',
	'replay.view.loadButton': 'Завантажити',
	'replay.view.loadingExample': 'Завантаження фінальної партії …',
	'replay.view.unknownError': 'Невідома помилка',

	// KataGoPanel
	'replay.katago.percent': '{value}%',
	'replay.katago.even': 'рівно',
	'replay.katago.lead': '{color} попереду на {points} очок',
	'replay.katago.lineComment': 'Варіант KataGo: {point} · чорні {winRate} · {lead}',
	'replay.katago.compareSame': 'У партії зіграно {played} – це й перший вибір KataGo.',
	'replay.katago.compareWorse':
		'У партії зіграно {played}: за KataGo, на {points} очок гірше, ніж {best}.',
	'replay.katago.compareNotListed':
		'У партії зіграно {played} – цього ходу немає серед {count} найкращих ходів KataGo; KataGo віддає перевагу {best}.',
	'replay.katago.title': 'Аналіз KataGo',
	'replay.katago.blockedRunning':
		'KataGo доступний лише після партії – ця партія ще триває на KGS. Варіанти й закладки вже працюють.',
	'replay.katago.visits': 'Візити',
	'replay.katago.visitCount': 'візитів: {visits}',
	'replay.katago.network': 'Мережа: {name}',
	'replay.katago.smallNetwork': 'мала (b6, у комплекті)',
	'replay.katago.loadNetwork': 'Завантажити сильнішу мережу …',
	'replay.katago.offHint':
		'працює в браузері, нічого не надсилається; оцінку й кращі ходи показує лише після увімкнення',
	'replay.katago.evaluating': 'Оцінювання партії … хід {done} з {total}',
	'replay.katago.checking': 'Перевірка підозрілих ходів пошуком KataGo … {done} з {total}',
	'replay.katago.evaluateGame': 'Оцінити всю партію',
	'replay.katago.evaluationFailed': 'Оцінювання не вдалося: {error}',
	'replay.katago.evaluateHint':
		'Графік шансів на перемогу й найбільші помилки; розкриває перебіг партії',
	'replay.katago.failed': 'KataGo не зміг проаналізувати: {error}',
	'replay.katago.unknownError': 'невідома помилка',
	'replay.katago.running': 'KataGo думає … (першого разу завантажується мережа)',
	'replay.katago.expected': '· очікується {line}',
	'replay.katago.layLine': 'Додати як варіант',
	'replay.katago.startFailed': 'Не вдалося запустити KataGo',
	'replay.katago.analysisFailed': 'Аналіз не вдався',

	// GameGraph
	'replay.graph.label': 'Шанс чорних на перемогу протягом усієї партії',
	'replay.graph.valueText': 'Хід {move}, чорні {percent} відсотків',
	'replay.graph.legend':
		'Перевага чорних угорі, білих унизу · натисни на графік, щоб перейти до ходу · помилки за втраченим шансом на перемогу, очки перевірено пошуком KataGo; мала вбудована мережа неточна в ко-боротьбі',
	'replay.graph.mistakesTitle': 'Вирішальні помилки:',
	'replay.graph.mistakeTitle': 'Показати позицію перед ходом – KataGo покаже там кращий хід',
	'replay.graph.mistake': 'Хід {move} · {color} {point}: −{winRate}% · −{points} очок',

	// RecentReplays
	'replay.recent.justEnded': 'Щойно завершилося – відтвори партії',
	'replay.recent.title': 'Турнірні партії за останні місяці: {months}',
	'replay.recent.replaySgf': 'Відтворити SGF',
	'replay.recent.empty': 'За останні місяці турнірних партій немає.',

	// RecentlyReplayed
	'replay.recently.title': 'Нещодавно відтворені',
	'replay.recently.resume': 'продовжити з ходу {move}',
	'replay.recently.bookmarks': {
		one: '{count} закладка',
		few: '{count} закладки',
		many: '{count} закладок',
		other: '{count} закладки'
	},

	// ReplayGameList
	'replay.archive.download': {
		one: 'Завантажити {count} партію (ZIP)',
		few: 'Завантажити всі {count} партії (ZIP)',
		many: 'Завантажити всі {count} партій (ZIP)',
		other: 'Завантажити всі {count} партії (ZIP)'
	},
	'replay.archive.loading': 'Завантаження партії {done} з {total} …',
	'replay.archive.done': 'Завантажено: файли SGF і список партій в одному ZIP-файлі.',
	'replay.archive.doneMissing': 'Завантажено – бракує {games}, OGS зараз їх не надав.',
	'replay.archive.error': 'OGS не надав жодної партії. Будь ласка, спробуй пізніше.',
	'replay.archive.source': 'Партії з OGS (online-go.com), завантажено за допомогою GoTV.',
	'replay.archive.missingList': 'Не завантажено: {games}',
	'replay.games.ogsUnreachable': 'OGS недоступний',
	'replay.games.hide': 'Сховати партії',
	'replay.games.replayCount': {
		one: 'Відтворити {count} партію',
		few: 'Відтворити {count} партії',
		many: 'Відтворити {count} партій',
		other: 'Відтворити {count} партії'
	},
	'replay.games.replay': 'Відтворити партії',
	'replay.games.loading': 'Пошук партій на OGS …',
	'replay.games.error': 'Не вдалося завантажити партії ({error}).',
	'replay.games.retry': 'Спробувати ще раз',
	'replay.games.none': 'Завершених партій ще не знайдено.',

	// BackupPanel
	'replay.backup.favoriteChannels': {
		one: '{count} улюблений канал',
		few: '{count} улюблені канали',
		many: '{count} улюблених каналів',
		other: '{count} улюбленого каналу'
	},
	'replay.backup.favoriteEvents': {
		one: '{count} улюблений турнір',
		few: '{count} улюблені турніри',
		many: '{count} улюблених турнірів',
		other: '{count} улюбленого турніру'
	},
	'replay.backup.games': {
		one: '{count} відтворена партія',
		few: '{count} відтворені партії',
		many: '{count} відтворених партій',
		other: '{count} відтвореної партії'
	},
	'replay.backup.bookmarks': {
		one: '{count} закладка',
		few: '{count} закладки',
		many: '{count} закладок',
		other: '{count} закладки'
	},
	'replay.backup.variationMoves': {
		one: '{count} хід у варіантах',
		few: '{count} ходи у варіантах',
		many: '{count} ходів у варіантах',
		other: '{count} ходу у варіантах'
	},
	'replay.backup.settings': {
		one: '{count} налаштування',
		few: '{count} налаштування',
		many: '{count} налаштувань',
		other: '{count} налаштування'
	},
	'replay.backup.setting.design': 'оформлення',
	'replay.backup.setting.tone': 'відтінок',
	'replay.backup.setting.font': 'шрифт',
	'replay.backup.setting.language': 'мова',
	'replay.backup.setting.navOrder': 'меню',
	'replay.backup.setting.sounds': 'звуки',
	'replay.backup.setting.stoneSound': 'звук каменя',
	'replay.backup.setting.startSound': 'звук початку партії',
	'replay.backup.setting.messageSound': 'звук повідомлення в чаті',
	'replay.backup.setting.countdownSound': 'звук останніх секунд',
	'replay.backup.setting.gameWindows': 'вікна партій',
	'replay.backup.setting.katago': 'KataGo',
	'replay.backup.noData': 'немає даних',
	'replay.backup.unknownDate': 'невідома дата',
	'replay.backup.dateTime': '{date}, {time}',
	'replay.backup.noStorage': 'Цей браузер не зберігає жодних даних.',
	'replay.backup.saved': 'Резервну копію збережено: {summary}.',
	'replay.backup.unreadable': 'Не вдалося прочитати файл.',
	'replay.backup.restored': 'Резервну копію відновлено. GoTV перезавантажується …',
	'replay.backup.nothingNew': 'Нічого відновлювати – ці дані вже є тут.',
	'replay.backup.title': 'Мої дані',
	'replay.backup.hint':
		'Улюблене, відтворені партії із закладками й варіантами, налаштування – лише в цьому браузері. За допомогою файлу резервної копії їх можна перенести на інший пристрій.',
	'replay.backup.save': 'Зберегти резервну копію',
	'replay.backup.load': 'Відновити резервну копію …',
	'replay.backup.pending': 'Резервна копія від {date}: {summary}.',
	'replay.backup.restoreHint':
		'Відновлення лише додає: те, що вже збережено тут, залишається; для тієї самої партії перемагає новіший стан.',
	'replay.backup.restore': 'Відновити',
	'replay.backup.fileName': 'gotv-backup-{date}.json',
	'replay.backup.errorNotJson': 'Файл не є резервною копією GoTV (не JSON).',
	'replay.backup.errorFormat': 'Файл не є резервною копією GoTV.',
	'replay.backup.errorVersion':
		'Резервна копія походить із новішої версії GoTV. Будь ласка, онови GoTV.',
	'replay.backup.errorEmpty': 'Резервна копія не містить даних.',
	'replay.backup.errorTooBig': 'Резервна копія завелика.',
	'replay.drill.start': 'Потренувати помилки ({count})',
	'replay.drill.startHint': 'GoTV показує позицію перед кожною помилкою – ти шукаєш кращий хід.',
	'replay.drill.title': 'Вправа {number} з {count}',
	'replay.drill.task':
		'Хід: {color} (хід {move}). Тут у партії втрачено {lost} очок – знайди кращий хід і постав його на дошку.',
	'replay.drill.back': 'Назад до вправи',
	'replay.drill.revealButton': 'Показати відповідь',
	'replay.drill.checking': 'KataGo перевіряє твій хід …',
	'replay.drill.verdict.best': 'Сильно – так само добре, як найкращий хід KataGo!',
	'replay.drill.verdict.good': 'Добре – лише на {points} очок гірше за найкращий хід KataGo.',
	'replay.drill.verdict.better': 'Краще, ніж у партії: втрачено {points} очок замість {lost}.',
	'replay.drill.verdict.notBetter':
		'Не краще, ніж у партії: втрачено {points} очок (у партії: {lost}).',
	'replay.drill.verdict.gameMove': 'Це був хід із партії – втрачено {lost} очок.',
	'replay.drill.reveal': 'У партії зіграно {played}, KataGo пропонує {best}.',
	'replay.drill.revealPlayed': 'У партії зіграно {played}.',
	'replay.drill.again': 'Ще раз',
	'replay.drill.next': 'Наступна вправа',
	'replay.drill.end': 'Завершити тренування',
	'replay.katago.boardValues': 'Значення на дошці',
	'replay.katago.boardValuesHint':
		'Показує в кружках шанс на перемогу й перевагу гравця, чий хід; вимк.: місця 1–5',
	'replay.katago.winRateFor': 'Шанс на перемогу {color} {winRate}',
	'replay.katago.ownership': 'Карта території',
	'replay.katago.ownershipHint':
		'Зафарбовує кожен пункт за тим, кому він, на думку KataGo, дістанеться наприкінці – що більший квадрат, то певніше; мертві камені отримують квадрат із червоною рамкою',
	'replay.katago.tool': 'Клік по дошці:',
	'replay.katago.toolPlay': 'Зробити хід',
	'replay.katago.toolRate': 'Оцінити хід',
	'replay.katago.toolRegion': 'Вибрати область',
	'replay.katago.toolRateHint': 'Клацніть вільний пункт: KataGo оцінить саме цей хід.',
	'replay.katago.toolRegionHint': 'Клацніть два протилежні кути: KataGo шукатиме лише всередині.',
	'replay.katago.region': 'Лише область {from}–{to}',
	'replay.katago.regionClear': 'Уся дошка',
	'replay.katago.rated': 'Оцінено: {point} · {color} {winRate} · на {points} оч. гірше за {best}',
	'replay.katago.continue': 'Рахувати далі',
	'replay.katago.continueHint':
		'KataGo далі аналізує показану позицію (до 12 800 візитів); значення стають точнішими. Навантажує комп’ютер.',
	'replay.katago.continuing': 'рахує далі …',
	'replay.katago.networkKept': '(збережено в цьому браузері)',
	'replay.katago.networkNotKept': '(не вдалося зберегти – до закриття сторінки)',
	'replay.katago.useSmallNetwork': 'Використати малу мережу',
	'replay.graph.summary': {
		one: '{count} помилка, разом {points} оч.',
		few: '{count} помилки, разом {points} оч.',
		many: '{count} помилок, разом {points} оч.',
		other: '{count} помилки, разом {points} оч.'
	},
	'replay.graph.previousMistake': '‹ Попередня помилка',
	'replay.graph.nextMistake': 'Наступна помилка ›',
	'replay.graph.previousMistakeKey': 'Клавіша Page Up',
	'replay.graph.nextMistakeKey': 'Клавіша Page Down',
	'replay.tree.label': 'Дерево партії: партія та варіанти',
	'replay.tree.suggestion': 'Пропозиція KataGo {rank}, хід {move} – клік додає варіант',
	'replay.tree.resize': 'Висота дерева – потягніть або скористайтеся стрілками',
	'replay.tree.zoom': 'Розмір каменів у дереві',
	'replay.tree.zoomIn': 'Більше (також Ctrl + коліщатко)',
	'replay.tree.zoomOut': 'Менше (також Ctrl + коліщатко)',
	'replay.tree.keys': 'Дерево партії – Tab, щоб увійти, ↑/↓ змінює варіант, ←/→ хід назад/вперед',
	'replay.tree.markMistake': 'підтверджена помилка',
	'replay.tree.markComment': 'коментар',
	'replay.tree.markBookmark': 'закладка',
	'replay.tree.start': 'Початок',
	'replay.tree.move': 'Хід {move}, {color}',
	'replay.graph.confirmedTitle': {
		one: 'Підтверджені помилки (KataGo перевірив пошуком {count} найпідозріліший хід):',
		few: 'Підтверджені помилки (KataGo перевірив пошуком {count} найпідозріліші ходи):',
		many: 'Підтверджені помилки (KataGo перевірив пошуком {count} найпідозріліших ходів):',
		other: 'Підтверджені помилки (KataGo перевірив пошуком {count} найпідозрілішого ходу):'
	},
	'replay.graph.checkedNone': {
		one: 'Серед {count} перевіреного ходу втрати від 2 очок не підтверджено.',
		few: 'Серед {count} перевірених ходів втрати від 2 очок не підтверджено.',
		many: 'Серед {count} перевірених ходів втрати від 2 очок не підтверджено.',
		other: 'Серед {count} перевірених ходів втрати від 2 очок не підтверджено.'
	},
	'replay.graph.nothingChecked': 'Жоден хід не виділився – KataGo не мав чого перевіряти.',
	'replay.moments.title': 'Момент для розбору {number} з {count}',
	'replay.moments.start': 'Розбір – 3 моменти:',
	'replay.moments.side.black': {
		one: 'Чорні ({count})',
		few: 'Чорні ({count})',
		many: 'Чорні ({count})',
		other: 'Чорні ({count})'
	},
	'replay.moments.side.white': {
		one: 'Білі ({count})',
		few: 'Білі ({count})',
		many: 'Білі ({count})',
		other: 'Білі ({count})'
	},
	'replay.moments.side.both': {
		one: 'Обидві сторони ({count})',
		few: 'Обидві сторони ({count})',
		many: 'Обидві сторони ({count})',
		other: 'Обидві сторони ({count})'
	},
	'replay.moments.startHint':
		'найдорожчі підтверджені помилки: спершу зіграйте самі, потім порівняйте партію та KataGo, потім збережіть для повторення',
	'replay.moments.compare': 'Порівняти:',
	'replay.moments.showGame': 'Показати партію',
	'replay.moments.showKataGo': 'Показати KataGo',
	'replay.moments.gameLine': 'Партія: {moves}',
	'replay.moments.kataGoLine': 'KataGo: {moves}',
	'replay.moments.keep': 'Зберегти для повторення',
	'replay.moments.kept': 'Збережено ✓ – прибрати',
	'replay.moments.done': {
		one: 'Розбір завершено: {count} момент, збережено: {kept}.',
		few: 'Розбір завершено: {count} моменти, збережено: {kept}.',
		many: 'Розбір завершено: {count} моментів, збережено: {kept}.',
		other: 'Розбір завершено: {count} моменту, збережено: {kept}.'
	},
	'replay.moments.keptTitle': 'Збережено для повторення:',
	'replay.moments.keptEntry': 'Хід {move} · {color} · −{points}',
	'replay.moments.forget': 'Прибрати хід {move} з повторення',
	'replay.moments.listTitle': 'Збережено для повторення',
	'replay.moments.noAddress':
		'Ця партія не має адреси – вона відкриється, лише якщо завантажити її знову; позиція буде в її панелі KataGo.',
	'replay.moments.next': 'Наступний момент',
	'replay.moments.end': 'Завершити розбір',
	'replay.graph.mode': 'Крива показує',
	'replay.graph.modeWinRate': 'Шанс на перемогу',
	'replay.graph.modePoints': 'Очки',
	'replay.graph.legendPoints':
		'Перевага в очках: угорі попереду чорні, унизу білі, шкала ±{scale} · клік переходить до ходу · середнє за два ходи, бо сама мережа переоцінює в сутичках сторону, чий хід',
	'replay.guess.title': 'Вгадай наступний хід',
	'replay.guess.intro':
		'Пройдіть партію й вгадуйте, куди буде зроблено кожен хід – наприкінці побачите, як часто ви грали як у партії (і як KataGo, якщо він увімкнений).',
	'replay.guess.side': 'Вгадую:',
	'replay.guess.sides.black': 'Чорні',
	'replay.guess.sides.white': 'Білі',
	'replay.guess.sides.both': 'Обидві сторони',
	'replay.guess.start': 'Вгадувати звідси',
	'replay.guess.fromStart': 'Вгадувати з початку',
	'replay.guess.onlyGame': 'лише на лінії партії, не у варіанті',
	'replay.guess.ask': 'Хід {move}: де грає {color}? Клацніть по дошці.',
	'replay.guess.waiting': 'Інша сторона ходить …',
	'replay.guess.hit': 'Вгадано – {point}!',
	'replay.guess.miss': 'Мимо – у партії зіграно {played}, у вас {guess}.',
	'replay.guess.kataGo': 'Ваш хід – пропозиція {rank} KataGo.',
	'replay.guess.score': 'Вгадано {hits} з {total} ({percent} %)',
	'replay.guess.scoreKataGo': '{count} серед {top} найкращих KataGo',
	'replay.guess.done': 'Кінець партії.',
	'replay.guess.again': 'Ще раз з початку',
	'replay.guess.stop': 'Завершити вгадування',
	'replay.guess.concealed':
		'Приховано під час вгадування – KataGo рахує далі, щоб порівняти ваші ходи.',
	'replay.tablet.tree': 'Дерево партії',
	'replay.tablet.tapAgain': 'Це очікуване продовження KataGo – торкніться ще раз, щоб зробити хід.',
	'replay.tablet.options': 'Налаштування (візити, мережа, клік по дошці)',
	'replay.pro.title': 'Знайди хід профі',
	'replay.pro.intro':
		'KataGo шукає в цій партії позиції, де зіграний хід був найкращим, а все інше помітно гірше, – потім ви знаходите його самі. Зручно й поки автодобір шукає суперника.',
	'replay.pro.search': 'Шукати задачі',
	'replay.pro.searching': 'KataGo шукає задачі … хід {done} з {total}, знайдено {found}',
	'replay.pro.none': 'Поки немає позиції з явно найкращим ходом.',
	'replay.pro.start': {
		one: 'Тренуватися ({count} задача)',
		few: 'Тренуватися ({count} задачі)',
		many: 'Тренуватися ({count} задач)',
		other: 'Тренуватися ({count} задачі)'
	},
	'replay.pro.taskTitle': 'Задача {number} з {count}',
	'replay.pro.ask':
		'Хід {move}: у {color} тут є хід, помітно кращий за всі інші. Клацніть по дошці.',
	'replay.pro.found': 'Знайдено – {point} це хід профі!',
	'replay.pro.good': 'Теж добре: лише на {points} оч. гірше за хід профі {point}.',
	'replay.pro.worse': 'Не зовсім – на {points} оч. гірше за хід профі {point}.',
	'replay.pro.unlisted':
		'Не знайдено – профі зіграв {point}, за KataGo щонайменше на {gap} оч. краще за будь-який інший перевірений хід.',
	'replay.pro.score': 'Знайдено {found}, теж добре {good}, з {total}',
	'replay.pro.next': 'Наступна задача',
	'replay.pro.waitMore': 'KataGo ще шукає задачі …',
	'replay.pro.done': 'Усі задачі цієї партії розв’язано.',
	'replay.pro.stop': 'Завершити тренування',
	'replay.pro.paused': 'Ваша партія почалася – тренування завершено. Успіху!',
	'replay.pro.blocked': 'Не для партії, що ще триває.',
	'replay.pro.phase.label': 'Тренувати:',
	'replay.pro.phase.all': 'Уся партія',
	'replay.pro.phase.opening': 'Дебют',
	'replay.pro.phase.middle': 'Мітельшпіль',
	'replay.pro.phase.endgame': 'Ендшпіль'
};
