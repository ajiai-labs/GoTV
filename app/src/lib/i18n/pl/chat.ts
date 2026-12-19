import type { chat as de } from '../de/chat.ts';
import type { PartialTranslation } from '../types.ts';

// Polish, machine-translated from en/chat.ts (not proofread).
export const chat: PartialTranslation<typeof de> = {
	// Chat page (routes/chat)
	'chat.page.pageTitle': 'Czat – GoTV',
	'chat.page.title': 'Czat',
	'chat.page.userCount': {
		one: '{count} użytkownik',
		few: '{count} użytkowników',
		many: '{count} użytkowników',
		other: '{count} użytkownika'
	},
	'chat.page.tabs': 'Pokoje i rozmowy',
	'chat.page.empty': '[pusto]',
	'chat.page.leaveRoom': 'Opuść pokój',
	'chat.page.closeConversation': 'Zamknij rozmowę',
	'chat.page.joinRoom': 'Wejdź do pokoju …',
	'chat.page.back': 'Wstecz',
	'chat.page.roomUsers': 'Użytkownicy w pokoju',
	'chat.page.chats': 'Czaty',
	'chat.page.showRoomUsers': 'Pokaż użytkowników w pokoju {room}',
	'chat.page.noChat': 'Brak otwartego czatu. „Wejdź do pokoju …” pokazuje wszystkie pokoje.',
	'chat.page.rooms': 'Pokoje',
	// ChatMessageBar
	'chat.disabled': 'Czat jest wyłączony',
	'chat.bar.label': 'Wiadomość czatu',
	'chat.bar.placeholder': 'Napisz wiadomość …',
	// ChatMessages
	'chat.messages.unknownSender': '[nieznany]',
	'chat.messages.announcement': 'Ogłoszenie',
	'chat.messages.openInTv': 'Otwórz w GoTV',
	'chat.messages.sending': 'Wysyłanie …',
	// ChatRoomList
	'chat.rooms.main': 'Główne pokoje',
	'chat.rooms.national': 'Kraje',
	'chat.rooms.tournament': 'Turnieje',
	'chat.rooms.friendly': 'Towarzyskie',
	'chat.rooms.special': 'Specjalne',
	'chat.rooms.lessons': 'Lekcje',
	'chat.rooms.clubs': 'Kluby',
	'chat.rooms.temporary': 'Nowe pokoje',
	'chat.rooms.other': 'Inne',
	'chat.rooms.search': 'Szukaj pokoi',
	'chat.rooms.private': 'Pokój prywatny',
	'chat.rooms.favoritesHint': '★ = wchodź do pokoju automatycznie po każdym zalogowaniu',
	'chat.rooms.favoriteAdd': 'Wchodź do {name} po każdym zalogowaniu',
	'chat.rooms.favoriteRemove': 'Przestań automatycznie wchodzić do {name}',
	// RoomGameLinks
	'chat.roomGames.games': {
		one: '{count} partia',
		few: '{count} partie',
		many: '{count} partii',
		other: '{count} partii'
	},
	'chat.roomGames.challenges': {
		one: '{count} wyzwanie',
		few: '{count} wyzwania',
		many: '{count} wyzwań',
		other: '{count} wyzwania'
	},
	// UserChat
	'chat.user.viewProfile': 'Pokaż profil',
	// User status (chat/userStatus.ts)
	'chat.status.idle': 'Bezczynny',
	'chat.status.playing': 'Gra',
	'chat.status.online': 'Online',
	'chat.status.offline': 'Offline',
	// FollowedPlayers
	'chat.followed.title': 'Obserwowani gracze',
	'chat.followed.profile': 'Profil gracza {name}',
	'chat.followed.empty':
		'Obserwuj graczy na KGS: kliknij nazwę i wybierz w profilu „Obserwuj”. Wtedy zobaczysz tutaj, kto właśnie gra.',
	'chat.followed.logIn': 'Zaloguj się do KGS, aby zobaczyć, kto właśnie gra.',
	'chat.followed.unfollowName': 'Przestań obserwować {name}',
	'chat.followed.unfollow': 'Przestań obserwować',
	'chat.followed.playsAgainst': 'gra z {opponent}',
	'chat.followed.move': ' · ruch {move}',
	'chat.followed.watch': 'Oglądaj',
	'chat.followed.noGame': 'teraz nie gra',
	'chat.followed.hint':
		'Gdy obserwowany gracz zaczyna partię, GoTV daje ci znać, o ile jest otwarte i włączone są przypomnienia w „Moje GoTV”.',
	// FollowWatcher (notifications)
	'chat.follow.title': '{name} gra teraz na KGS',
	'chat.follow.bodyOpponent': 'Nowa partia z {opponent} – w GoTV w „Oglądaj”',
	'chat.follow.body': 'Nowa partia – w GoTV w „Oglądaj”',
	// UserDetailsEditForm
	'chat.edit.name': 'Imię i nazwisko',
	'chat.edit.email': 'E-mail',
	'chat.edit.newPassword': 'Nowe hasło',
	'chat.edit.newPasswordHint': 'zostaw puste, aby zachować obecne',
	'chat.edit.about': 'O mnie',
	'chat.edit.emailWanted': 'Otrzymuj ogłoszenia KGS e-mailem',
	'chat.edit.privateEmail': 'Ukryj mój adres e-mail przed innymi graczami',
	'chat.edit.rankWanted': 'Graj z rankingiem',
	'chat.edit.save': 'Zapisz zmiany',
	'chat.edit.cancel': 'Anuluj',
	// UserGameSummary
	'chat.profile.tagged': 'Skomentowane partie',
	'chat.profile.stats': 'Statystyki',
	'chat.stats.line': 'wygrane: {wins} · przegrane: {losses} · {percent} %',
	'chat.stats.games': {
		one: 'z 1 partii',
		few: 'z {count} partii',
		many: 'z {count} partii',
		other: 'z {count} partii'
	},
	'chat.stats.form': 'Ostatnio:',
	'chat.stats.win': 'wygrana',
	'chat.stats.loss': 'przegrana',
	'chat.stats.winShort': 'W',
	'chat.stats.lossShort': 'P',
	'chat.stats.color': 'Według koloru',
	'chat.stats.opponent': 'Według przeciwnika',
	'chat.stats.stronger': 'silniejszy',
	'chat.stats.equal': 'równie silny',
	'chat.stats.weaker': 'słabszy',
	'chat.stats.type': 'Według rodzaju',
	'chat.stats.otherTypes': 'wolne i inne',
	'chat.stats.size': 'Według rozmiaru planszy',
	'chat.stats.speed': 'Według tempa',
	'chat.stats.ending': 'Jak kończyły się partie',
	'chat.stats.resign': 'poddanie',
	'chat.stats.points': 'na punkty',
	'chat.stats.time': 'koniec czasu',
	'chat.stats.forfeit': 'walkower',
	'chat.stats.none': 'Brak zakończonych partii w archiwum.',
	'chat.stats.note': 'Z archiwum KGS tego gracza (rankingi z czasu partii, bez przeglądów).',
	'chat.myGames.worst': 'Najwięcej punktów tracisz w fazie: {phase}.',
	'chat.myGames.opening': 'otwarcie',
	'chat.myGames.middle': 'gra środkowa',
	'chat.myGames.endgame': 'końcówka (yose)',
	'chat.myGames.phaseLine': 'błędy: {mistakes} · −{points} pkt',
	'chat.myGames.failed': {
		one: 'Nie udało się wczytać 1 partii.',
		few: 'Nie udało się wczytać {count} partii.',
		many: 'Nie udało się wczytać {count} partii.',
		other: 'Nie udało się wczytać {count} partii.'
	},
	'chat.profile.training': 'Ćwicz na swoich partiach',
	'chat.profile.noTagged': 'Brak skomentowanych partii.',
	'chat.summary.white': 'Biały',
	'chat.summary.black': 'Czarny',
	'chat.summary.result': 'Wynik',
	'chat.summary.date': 'Data',
	'chat.summary.type': 'Rodzaj',
	'chat.summary.joinRoomFirst': 'Aby wczytać partię, najpierw wejdź do pokoju.',
	'chat.summary.downloadSgf': 'Pobierz SGF',
	'chat.summary.tag':
		'Twój komentarz do tej partii (maks. 50 znaków, widoczny w „Skomentowane partie”)',
	'chat.summary.tagSave': 'Zapisz',
	'chat.summary.tagSaved': 'Komentarz zapisany.',
	'chat.summary.tagSaving': 'Zapisywanie …',
	'chat.summary.tagFailed':
		'Komentarz nie został zapisany – brak połączenia z KGS. Spróbuj ponownie.',
	'chat.summary.loading': 'Wczytywanie partii …',
	'chat.summary.loadInto': 'Wczytaj partię do:',
	'chat.summary.loadsIn': 'Partia zostanie wczytana do {room}.',
	'chat.summary.private': 'Prywatna',
	'chat.summary.load': 'Omów na KGS',
	'chat.summary.resume': 'Wznów na KGS',
	'chat.summary.resumeHint':
		'KGS otwiera partię w pokoju. Gra toczy się dalej, gdy obaj gracze są obecni.',
	'chat.summary.loadFailed': 'KGS nie mógł wczytać partii.',
	'chat.summary.analyze': 'Analizuj z KataGo',
	'chat.summary.analyzeHint':
		'Tylko dla ciebie: lepsze ruchy, analiza całej partii, drzewo gry i „Znajdź ruchy”. Aby omówić z innymi (z czatem), wczytaj ją niżej na KGS:',
	'chat.summary.study': 'Przejmij jako materiał do nauki',
	'chat.summary.studyHint':
		'Dodaje partię do zaimportowanych partii. Zostanie oceniona w treningu z KataGo – KataGo zrobi zadania z najbardziej rzucających się w oczy ruchów obu stron, nie do twoich własnych statystyk.',
	'chat.summary.studyWorking': 'Pobieranie partii z KGS …',
	'chat.summary.studyAdded':
		'Przejęto – czeka wśród zaimportowanych partii w treningu z KataGo na ocenę.',
	'chat.summary.studyThere': 'Jest już wśród zaimportowanych partii.',
	'chat.summary.studyDone': 'Została już oceniona w treningu.',
	'chat.summary.studyEmpty': 'Partia nie ma ruchów – nie ma czego ćwiczyć.',
	'chat.summary.studyFailed': 'GoTV nie otrzymało partii z KGS. Spróbuj ponownie później.',
	'chat.summary.studyNotKept': 'Nie udało się zapisać kopii (pełna pamięć?).',
	'chat.summary.unfinishedHint':
		'Nieukończona – partię można jeszcze wznowić na KGS, dlatego bez KataGo (fair play).',
	'chat.summary.cantPlayTwice':
		'KGS nie wczyta teraz partii: jedna z twoich partii jest otwarta na KGS (np. wznowiona). Zakończ ją lub opuść i spróbuj ponownie.',
	'chat.summary.loadBusy': 'Właśnie wczytuje się inna partia. Spróbuj za chwilę.',
	'chat.summary.retry': 'Spróbuj ponownie',
	// UserRankGraph
	'chat.rankGraph.title': 'Wykres rankingu gracza {name} ({from} do {to})',
	'chat.rankGraph.summary': 'Historia rankingu z ostatnich dni: {count}',
	'chat.rankGraph.summaryCurrent':
		'Historia rankingu z ostatnich dni: {count}, ostatnio około {rank}',
	'chat.rankGraph.loading': 'Wczytywanie historii rankingu …',
	'chat.rankGraph.none': 'Ten gracz nie ma historii rankingu.',
	// UserDetailsModal (profile)
	'chat.profile.status.idle': 'Bezczynny',
	'chat.profile.status.playing': 'Gra',
	'chat.profile.status.online': 'Online',
	'chat.profile.status.offline': 'Offline',
	'chat.profile.auth.jrAdmin': 'Młodszy administrator',
	'chat.profile.auth.srAdmin': 'Starszy administrator',
	'chat.profile.auth.superAdmin': 'Superadministrator',
	'chat.profile.auth.teacher': 'Nauczyciel',
	'chat.profile.justNow': 'przed chwilą',
	'chat.profile.lastOnline': '{status} – ostatnio online {ago}',
	'chat.profile.title': 'Profil gracza',
	'chat.profile.edit': 'Edytuj profil',
	'chat.profile.archiveGame': 'Partia z archiwum',
	'chat.profile.sendMessage': 'Wyślij wiadomość',
	'chat.profile.following': '★ Obserwujesz',
	'chat.profile.follow': '☆ Obserwuj',
	'chat.profile.memberSince': 'Członek od {date}',
	'chat.profile.tabs': 'Profil',
	'chat.profile.rank': 'Ranking',
	'chat.profile.noGames': 'Brak partii w archiwum.',
	'chat.profile.pick': 'Partie do treningu …',
	'chat.profile.pickHint':
		'Zaznacz zakończone partie – KataGo zrobi z nich zadania w treningu z KataGo (najwyżej {max} naraz). Liczą się jako materiał do nauki, nie do twoich własnych statystyk.',
	'chat.profile.pickOne': 'Wybierz: {black} – {white}',
	'chat.profile.picked': {
		one: 'Wybrano {count} partię',
		few: 'Wybrano {count} partie',
		many: 'Wybrano {count} partii',
		other: 'Wybrano {count} partii'
	},
	'chat.profile.pickTrain': 'Do treningu',
	'chat.profile.pickCancel': 'Anuluj',
	'chat.profile.pickFetching': 'Pobieranie partii {done} z {total} z KGS …',
	'chat.profile.pickStop': 'Zatrzymaj',
	'chat.profile.pickStarted': {
		one: 'Przejęto 1 partię – KataGo ją ocenia.',
		few: 'Przejęto {count} partie – KataGo je ocenia.',
		many: 'Przejęto {count} partii – KataGo je ocenia.',
		other: 'Przejęto {count} partii – KataGo je ocenia.'
	},
	'chat.profile.pickNone': 'Żadna z tych partii nie była nowa – nie ma nic do zrobienia.',
	'chat.profile.pickSkipped': {
		one: '1 oceniona wcześniej lub bez ruchów',
		few: '{count} ocenione wcześniej lub bez ruchów',
		many: '{count} ocenionych wcześniej lub bez ruchów',
		other: '{count} ocenionej wcześniej lub bez ruchów'
	},
	'chat.profile.pickFailed': {
		one: 'GoTV nie otrzymało 1 partii z KGS',
		few: 'GoTV nie otrzymało {count} partii z KGS',
		many: 'GoTV nie otrzymało {count} partii z KGS',
		other: 'GoTV nie otrzymało {count} partii z KGS'
	},
	'chat.profile.pickToTraining': 'Do treningu z KataGo',
	'chat.profile.pickBusy': 'KataGo ocenia teraz inne partie – spróbuj ponownie później.',
	'chat.profile.pickOwnGame': 'Nie podczas twojej własnej partii.',
	'chat.profile.loading': 'Wczytywanie profilu …',
	'chat.profile.notFound': 'Nie znaleziono gracza „{name}”.',
	'chat.userNotFound': 'KGS nie zna gracza „{name}” – sprawdź pisownię.'
};
