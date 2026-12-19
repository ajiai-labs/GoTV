import type { app as de } from '../de/app.ts';
import type { PartialTranslation } from '../types.ts';

// Polish, machine-translated from en/app.ts (not proofread).
export const app: PartialTranslation<typeof de> = {
	// Navigation (routes/+layout.svelte)
	'app.nav.live': 'Na żywo',
	'app.nav.calendar': 'Kalendarz',
	'app.nav.channels': 'Kanały',
	'app.nav.replay': 'Odtwarzanie',
	'app.nav.training': 'Trening z KataGo',
	'app.nav.learn': 'Nauka gry w go',
	'app.nav.watch': 'Oglądaj',
	'app.nav.play': 'Graj',
	'app.nav.chat': 'Czat',
	'app.nav.search': 'Szukaj',
	'app.nav.liveNow': 'właśnie trwa transmisja',
	'app.layout.home': 'GoTV, do sekcji Na żywo',
	'app.layout.areas': 'Sekcje',
	'app.layout.login': 'Zaloguj się',
	'app.layout.settings': 'Ustawienia',
	'app.layout.github': 'GoTV na GitHubie',
	'app.layout.mainGone': 'Główne okno GoTV jest zamknięte – twoja partia trwa tutaj.',
	'app.layout.openMain': 'Otwórz główne okno',
	'app.layout.openProject': 'Otwarty projekt – zgłoszenia błędów i pomysły są tam mile widziane.',

	// HomeScreenHint (web version on iPad and iPhone)
	'app.homeHint.title': 'GoTV jako aplikacja',
	'app.homeHint.text':
		'Stuknij Udostępnij {icon}, a potem „Do ekranu początkowego”. GoTV otworzy się wtedy jak aplikacja, bez paska adresu.',
	'app.homeHint.close': 'Zamknij wskazówkę',

	// Live (routes/+page.svelte)
	'app.live.pageTitle': 'Na żywo – GoTV',
	'app.live.streamFromChat': 'Stream z czatu',
	'app.live.closeStream': 'Zamknij stream',
	'app.live.noKgsBoard': 'Do tego streamu nie przypisano żadnej planszy KGS.',
	'app.live.loading': 'Ładowanie transmisji …',
	'app.live.runningNow': 'Teraz trwa',
	'app.live.countdown': 'za {clock}',
	'app.live.beginsAt': 'Początek o {time}',
	'app.refresh.button': 'Odśwież',
	'app.refresh.hint': 'Pobiera terminy na nowo i pyta o plany nadawania bezpośrednio na Twitchu',
	'app.refresh.daily': 'Terminy z codziennego zestawienia',
	'app.refresh.busy': 'Pobieranie terminów …',
	'app.refresh.state': 'Stan: {day}, {time}',
	'app.refresh.today': 'dziś',
	'app.refresh.nothingNew': 'nic nowego',
	'app.refresh.someTwitch': 'nie każdy kanał Twitch odpowiedział',
	'app.refresh.noTwitch': 'Twitch nie odpowiada – terminy z codziennego zestawienia',
	'app.refresh.failed': 'Nie udało się. Czy masz połączenie z internetem?',
	'app.refresh.added': {
		one: '{count} nowy termin',
		few: '{count} nowe terminy',
		many: '{count} nowych terminów',
		other: '{count} nowego terminu'
	},
	'app.live.noBroadcast': 'Obecnie brak transmisji.',
	'app.live.calendarError': 'Nie udało się wczytać kalendarza (events.json niedostępny).',
	'app.live.nextEvent': 'Następne wydarzenie:',
	'app.live.toCalendar': 'Przejdź do kalendarza',
	'app.live.onAirNow': 'Teraz na kanałach (wg planu):',
	'app.live.toChannels': 'Przejdź do kanałów',

	// Kanäle, Nachspielen, Beobachten (pages)
	'app.channels.pageTitle': 'Kanały – GoTV',
	'app.channels.title': 'Kanały',
	'app.replay.pageTitle': 'Odtwarzanie – GoTV',
	'app.replay.title': 'Odtwarzanie',
	'app.replay.back': 'Wstecz',
	'app.watch.pageTitle': 'Oglądaj – GoTV',
	'app.watch.title': 'Oglądaj partie',
	'app.myTeam.title': 'Moja drużyna',
	'app.myTeam.howTo': 'Jak to działa',
	'app.myTeam.howTo1': 'Zaznacz „Włącz funkcję drużyny”.',
	'app.myTeam.howTo2':
		'Dodawaj graczy: w Graj kliknij wyzwanie → „Dodaj NAZWĘ do mojej drużyny” albo kliknij nazwę (profil) → „Dodaj do mojej drużyny”. Kolegów, którzy nie są online, wpisz ręcznie poniżej.',
	'app.myTeam.howTo3':
		'Twoja własna nazwa też należy do listy – konto KGS, z którego grasz dla drużyny. Razem cztery nazwy, w dowolnej kolejności.',
	'app.myTeam.howTo4':
		'W dniu meczu włącz poniżej „Dzień meczu”: GoTV przeniesie wtedy partie kolegów z drużyny do przeglądu plansz, gdy tylko się zaczną – tylko gdy jesteś zalogowany jedną z czterech nazw.',
	'app.myTeam.enable': 'Włącz funkcję drużyny',
	'app.myTeam.enableHint':
		'Pokazuje „Dodaj do mojej drużyny” w wyzwaniach i profilach graczy oraz tutaj przełącznik „Dzień meczu”. Po wyłączeniu nazwy pozostają zapisane.',
	'app.myTeam.add': 'Dodaj do mojej drużyny',
	'app.myTeam.remove': 'Usuń z mojej drużyny',
	'app.myTeam.addName': 'Dodaj {name} do mojej drużyny',
	'app.myTeam.removeName': 'Usuń {name} z mojej drużyny',
	'app.myTeam.notMine':
		'Nie jesteś zalogowany nazwą ze swojej drużyny – GoTV nie przenosi wtedy żadnych partii.',
	'app.myTeam.player': 'Gracz {number}',
	'app.myTeam.invalid': 'Nieprawidłowa nazwa KGS (litery i cyfry, maks. 10): {names}',
	'app.myTeam.matchDay': 'Dzień meczu – automatycznie przenoś partie do przeglądu plansz',
	'app.myTeam.matchDayHint':
		'Tylko na dziś. Jeśli przegląd plansz jest zamknięty, wystarczy jedno kliknięcie w komunikat na górze.',
	'app.myTeam.needsWindows': 'Wymaga opcji „Otwieraj partie we własnym oknie” (ustawienia, niżej).',
	'app.myTeam.matchDayOn': 'Dzień meczu',
	'app.myTeam.waiting': {
		one: 'Twoja drużyna gra: 1 nowa plansza',
		few: 'Twoja drużyna gra: {count} nowe plansze',
		many: 'Twoja drużyna gra: {count} nowych plansz',
		other: 'Twoja drużyna gra: {count} nowej planszy'
	},
	'app.myTeam.open': 'Do przeglądu plansz',
	'app.myTeam.dismiss': 'Nie przenoś',
	'app.myTeam.full': {
		one: 'Przegląd plansz jest pełny – brakuje 1 planszy.',
		few: 'Przegląd plansz jest pełny – brakuje {count} plansz.',
		many: 'Przegląd plansz jest pełny – brakuje {count} plansz.',
		other: 'Przegląd plansz jest pełny – brakuje {count} planszy.'
	},
	'app.myTeam.notifyTitle': '{name} gra teraz na KGS',
	'app.myTeam.notifyBody': 'Twoja drużyna – kliknij w GoTV „Do przeglądu plansz”',

	// Spielen (routes/spielen)
	'app.play.pageTitle': 'Graj – GoTV',
	'app.play.title': 'Graj',
	'app.play.createChallenge': 'Utwórz wyzwanie',
	'app.play.challenge': 'Wyzwanie',
	'app.play.loadingChallenge': 'Ładowanie wyzwania …',
	'app.play.unfinished': 'Niedokończone partie',
	'app.play.resumeTitle': 'Niedokończona partia',
	'app.play.openChallenges': 'Otwarte wyzwania',

	// Konto (routes/konto)
	'app.account.pageTitle': 'Konto – GoTV',
	'app.account.title': 'Konto',
	'app.account.loggedIn': 'Zalogowano do KGS',
	'app.account.viewProfile': 'Pokaż profil',
	'app.account.logout': 'Wyloguj się',
	'app.account.about': 'O GoTV',
	'app.account.version': 'Wersja {version}',
	'app.account.sendFeedback': 'Wyślij opinię',
	'app.account.kgsWebsite': 'Oficjalna strona KGS',
	'app.account.origin':
		'GoTV wyrosło z Shin KGS autorstwa Justina Kramera (licencja MIT). Nie jest oficjalnym klientem KGS i nie jest częścią serwera KGS Go Server.',

	// Suche (routes/suche)
	'app.search.pageTitle': 'Szukaj – GoTV',
	'app.search.title': 'Szukaj',
	'app.search.userName': 'Nazwa użytkownika',
	'app.search.found': 'Znalezieni gracze',

	// KGS login (LoginForm, KgsGate, OfflineAlert, kgsText.ts)
	'app.login.title': 'Zaloguj się do KGS',
	'app.login.unreachable':
		'KGS jest nieosiągalny. Spróbuj ponownie lub sprawdź połączenie z internetem.',
	'app.login.password': 'Hasło',
	'app.login.savePassword': 'Zapamiętaj hasło w tej przeglądarce',
	'app.login.loggingIn': 'Logowanie …',
	'app.login.register': 'Zarejestruj się w KGS',
	'app.login.forgotPassword': 'Nie pamiętam hasła',
	'app.gameWindow.title': 'Partia',
	'app.boards.title': 'Przegląd plansz',
	'app.boards.open': 'Przegląd plansz',
	'app.boards.openHint':
		'Kilka partii we własnym oknie – na mecz drużynowy lub partie, które chcesz śledzić',
	'app.boards.add': 'Do przeglądu plansz',
	'app.boards.added':
		'Partia jest teraz w przeglądzie plansz. Jego okno jest już otwarte – „Przegląd plansz” przenosi je na wierzch.',
	'app.boards.own': 'Twoja partia',
	'app.boards.ownHint': 'Kliknij: wróć do okna swojej partii',
	'app.boards.showOwn': 'Pokaż własną partię',
	'app.boards.mode': 'Przenoś partie do przeglądu plansz',
	'app.boards.modeHint':
		'Dopóki to pole jest zaznaczone, każda partia, którą tu klikniesz, trafia do przeglądu plansz – jednego okna z maksymalnie sześcioma planszami, np. na mecz drużynowy.',
	'app.boards.playingNow': 'Teraz gra: {white} – {black} · ruch {move}',
	'app.boards.watch': 'Oglądaj',
	'app.boards.full':
		'Wszystkie sześć plansz jest zajętych – najpierw usuń jedną w przeglądzie plansz.',
	'app.boards.fullOpened':
		'Przegląd plansz jest pełny (6 plansz), więc partia otworzyła się we własnym oknie. Zdejmij planszę przyciskiem × w przeglądzie plansz albo odznacz pole powyżej.',
	'app.boards.board': 'Plansza {board}',
	'app.boards.move': 'Ruch {move}',
	'app.boards.loading': 'Ładowanie planszy …',
	'app.boards.gone':
		'Tej partii już nie ma (wcześniejsza sesja KGS). Zdejmij planszę przyciskiem ×.',
	'app.boards.all': 'Wszystkie plansze',
	'app.boards.remove': 'Zdejmij planszę',
	'app.boards.clear': 'Usuń wszystkie',
	'app.boards.askClose':
		'Nie zostały żadne plansze – tylko twoja własna partia. Zamknąć przegląd plansz? Twoja partia trwa dalej we własnym oknie.',
	'app.boards.close': 'Zamknij',
	'app.boards.keepOpen': 'Zostaw otwarte',
	'app.boards.empty':
		'Jeszcze brak plansz. Przenieś tu partie z Oglądaj albo z profilu gracza przyciskiem „Do przeglądu plansz” – na przykład partie twojej drużyny.',
	'app.gameWindow.missing': 'Ta partia nie istnieje (już).',
	'app.gate.otherWindowTitle': 'KGS działa w innym oknie GoTV',
	'app.gate.otherWindowText':
		'GoTV jest już otwarte w innym oknie lub karcie, a tylko jedno z nich może być połączone z KGS – inaczej ruchy i wiadomości trafiałyby do złego okna. Kontynuuj tam albo je zamknij: to okno samo przejmie połączenie. Na żywo, kalendarz, kanały i odtwarzanie działają tu jak zwykle.',
	'app.gate.title': 'KGS tylko w aplikacji desktopowej',
	'app.gate.text':
		'KGS odpowiada tylko na zapytania z własnej strony, dlatego oglądanie, granie i czat na KGS są dostępne w aplikacji desktopowej GoTV. Transmisje, kalendarz, kanały i odtwarzanie działają tutaj bez logowania.',
	'app.downloads.title': 'Pobierz aplikację desktopową GoTV',
	'app.downloads.intro':
		'Aplikacja desktopowa dodaje KGS: oglądanie, granie, czat, automatyczny dobór przeciwnika. Za darmo, bez zakładania u nas konta.',
	'app.downloads.mobile':
		'Na iPada i iPhone’a nie ma aplikacji desktopowej - używaj tej wersji webowej (Udostępnij → „Do ekranu początkowego”).',
	'app.downloads.os.windows': 'Windows',
	'app.downloads.os.macos': 'macOS',
	'app.downloads.os.linux': 'Linux',
	'app.downloads.kind.exe': 'Instalator (.exe)',
	'app.downloads.kind.msi': '.msi',
	'app.downloads.kind.dmg': 'Apple Silicon i Intel (.dmg)',
	'app.downloads.kind.appimage': 'AppImage',
	'app.downloads.kind.deb': '.deb (Debian, Ubuntu)',
	'app.downloads.unsigned':
		'Aplikacje nie są podpisane: Windows i macOS ostrzegają przy pierwszym uruchomieniu.',
	'app.downloads.help': 'Jak je otworzyć',
	'app.downloads.allVersions': 'Wszystkie wersje',
	'app.offline.disconnected': 'Rozłączono z KGS',
	'app.offline.retrying': 'Ponowne łączenie …',
	'app.offline.loginAgain': 'Zaloguj się ponownie.',
	'app.offline.autoRelogin':
		'KGS zakończył sesję z powodu błędu wewnętrznego. GoTV loguje cię ponownie i otwiera z powrotem twoją trwającą partię …',
	// The original texts of the session logic (src/lib/model/session.ts).
	'app.kgs.enterLogin': 'Podaj nazwę użytkownika i hasło',
	'app.kgs.noSuchUser': 'Logowanie nieudane - nie ma takiego użytkownika',
	'app.kgs.banned': 'Logowanie nieudane - jesteś tymczasowo zablokowany',
	'app.kgs.badPassword': 'Logowanie nieudane - błędne hasło',
	'app.kgs.userExists': 'Logowanie nieudane - użytkownik już istnieje',
	'app.kgs.loggedInElsewhere':
		'Automatycznie wylogowano, ponieważ na twoje konto zalogowano się z innego systemu',
	'app.kgs.sessionExpired': 'Poprzednia sesja wygasła lub stała się nieważna',

	// Dialogs (Modal, FeedbackModal, UnderConstructionModal)
	'app.modal.close': 'Zamknij',
	'app.modal.fullOn': 'Pełny ekran',
	'app.modal.fullOff': 'Zamknij pełny ekran',
	'app.feedback.title': 'Opinia',
	'app.feedback.text':
		'Znalazłeś błąd albo masz życzenie dotyczące GoTV? GoTV jest rozwijane na GitHubie. Znajdziesz tam projekt i sposób kontaktu.',
	'app.feedback.kgsName': 'Śmiało podaj swoją nazwę KGS ({name}), jeśli chodzi o KGS.',
	'app.feedback.openGithub': 'Otwórz GoTV na GitHubie',
	'app.underConstruction.title': 'Jeszcze niedostępne',
	'app.underConstruction.text': 'GoTV nie ma jeszcze tej funkcji.',
	'app.underConstruction.helpBefore': 'Chcesz pomóc? GoTV jest rozwijane na',
	'app.underConstruction.helpAfter': 'jako otwarty projekt.',

	// Small parts (Spinner, UnseenBadge, UserName, Board, BoardNav)
	'app.spinner.loading': 'Ładowanie …',
	'app.badge.unseen': 'nowe: {count}',
	'app.user.bot': 'Bot',
	'app.user.selfish': 'nie gra partii z nieznajomymi',
	'app.user.guest': 'Gość',
	'app.user.unknown': 'nieznany',
	'app.board.label': 'Plansza do go',
	'app.board.zoomReset': 'Pokaż całą planszę',
	'app.board.tapAgain': 'Dotknij tego samego punktu ponownie, aby postawić kamień.',
	'app.boardNav.moves': 'Ruchy',
	'app.boardNav.first': 'Na początek',
	'app.boardNav.back': 'Jeden ruch wstecz',
	'app.boardNav.choose': 'Wybierz ruch',
	'app.boardNav.valuetext': 'Ruch {move} z {last}',
	'app.boardNav.forward': 'Jeden ruch dalej',
	'app.boardNav.current': 'Do bieżącego ruchu',
	'app.boardNav.last': 'Do ostatniego ruchu',

	// Kalender (routes/kalender, CalendarView, CalendarMonth)
	'app.calendar.pageTitle': 'Kalendarz – GoTV',
	'app.calendar.title': 'Kalendarz',
	'app.calendar.view': 'Widok',
	'app.calendar.month': 'Miesiąc',
	'app.calendar.list': 'Lista',
	'app.calendar.regionDe': 'Niemcy',
	'app.calendar.regionIntl': 'Międzynarodowe',
	'app.calendar.archive': 'Archiwum · {region}',
	'app.calendar.loading': 'Ładowanie kalendarza …',
	'app.calendar.error': 'Nie udało się wczytać kalendarza (events.json niedostępny).',
	'app.calendar.retry': 'Spróbuj ponownie',
	'app.calendar.empty': 'Brak wydarzeń w kalendarzu.',
	'app.calendar.countries.label': 'Kraje: {countries}',
	'app.calendar.countries.all': 'wszystkie',
	'app.calendar.countries.reset': 'Wszystkie kraje',
	'app.calendar.countries.hint':
		'Wybierz swój kraj – wtedy zobaczysz jego turnieje, także te stacjonarne w twojej okolicy. Turnieje online i transmisje są zawsze widoczne.',
	'app.calendar.subscribe.all': 'Wszystkie turnieje',
	'app.calendar.subscribe.online': 'Turnieje online i transmisje',
	'app.calendar.subscribe.choose':
		'Wybierz swój kraj powyżej, aby otrzymać tutaj jego własną subskrypcję.',
	'app.calendar.subscribe.title': 'Wszystkie turnieje w twoim kalendarzu',
	'app.calendar.subscribe.text':
		'Zasubskrybuj raz: nowe i zmienione turnieje pojawią się wtedy same, a aplikacja kalendarza przypomni ci o nich – nawet gdy GoTV jest zamknięte. Google odświeża subskrypcje mniej więcej co 12 do 24 godzin.',
	'app.calendar.subscribe.google': 'Subskrybuj w Kalendarzu Google',
	'app.calendar.subscribe.app': 'Otwórz w aplikacji kalendarza',
	'app.calendar.subscribe.byHand':
		'Ręcznie w Kalendarzu Google: „Inne kalendarze” → „Z adresu URL”, wklej adres.',
	'app.calendar.subscribe.copy': 'Kopiuj adres',
	'app.calendar.subscribe.copied': 'Skopiowano',
	'app.calendar.prevMonth': 'Poprzedni miesiąc',
	'app.calendar.today': 'Dziś',
	'app.calendar.nextMonth': 'Następny miesiąc',
	'app.calendar.legend': 'Legenda',
	'app.calendar.withStream': 'ze streamem',
	'app.calendar.withoutStream': 'bez streamu',
	'app.calendar.gamesToReplay': 'partie do odtworzenia',
	'app.calendar.weekday.mon': 'Pn',
	'app.calendar.weekday.tue': 'Wt',
	'app.calendar.weekday.wed': 'Śr',
	'app.calendar.weekday.thu': 'Cz',
	'app.calendar.weekday.fri': 'Pt',
	'app.calendar.weekday.sat': 'Sb',
	'app.calendar.weekday.sun': 'Nd',
	'app.calendar.more': '+{count} więcej',
	'app.calendar.noTournaments': 'Brak turniejów tego dnia.',

	// Calendar card (CalendarEventCard)
	'app.calendarCard.boardsKgs': {
		one: '{count} plansza KGS',
		few: '{count} plansze KGS',
		many: '{count} plansz KGS',
		other: '{count} planszy KGS'
	},
	'app.calendarCard.boardsOgs': {
		one: '{count} plansza OGS',
		few: '{count} plansze OGS',
		many: '{count} plansz OGS',
		other: '{count} planszy OGS'
	},
	'app.calendarCard.boardsMixed': {
		one: '{count} plansza (KGS + OGS)',
		few: '{count} plansze (KGS + OGS)',
		many: '{count} plansz (KGS + OGS)',
		other: '{count} planszy (KGS + OGS)'
	},
	'app.calendarCard.liveBoards': '{boards} · ruchy na żywo i czat partii',
	'app.calendarCard.liveStreamBoards': 'Stream + {boards} · ruchy na żywo i czat partii',
	'app.calendarCard.sgfAvailable': 'Plansza SGF dostępna do odtworzenia',
	'app.calendarCard.overReplay': 'Wydarzenie zakończone · partie do odtworzenia',
	'app.calendarCard.overNoBoard': 'Wydarzenie zakończone · brak planszy na żywo',
	'app.calendarCard.bothLinked': 'Przypisano plansze KGS/OGS · obecnie nie wczytano żadnej planszy',
	'app.calendarCard.ogsLinked': 'Przypisano planszę OGS',
	'app.calendarCard.ogsLinkedWithStream': 'Przypisano planszę OGS · wczyta się po otwarciu streamu',
	'app.calendarCard.ogsLinkedOnOpen': 'Przypisano planszę OGS · wczyta się po otwarciu',
	'app.calendarCard.kgsLinked': 'Przypisano planszę KGS',
	'app.calendarCard.kgsLinkedNone':
		'Przypisano planszę KGS · obecnie brak pasującej planszy online',
	'app.calendarCard.streamOnly': 'Tylko stream · brak przypisanej planszy',
	'app.calendarCard.showWinner': 'Pokaż wynik',
	'app.calendarCard.winner': 'Zwycięzca: {winner}',
	'app.calendarCard.results': 'Wyniki',
	'app.calendarCard.onSite': 'Stacjonarnie · {place}',
	'app.calendarCard.online': 'Turniej online',
	'app.calendarCard.addLabel': 'Dodaj do mojego kalendarza:',
	'app.calendarCard.addGoogle': 'Kalendarz Google',
	'app.calendarCard.addFile': 'Plik kalendarza (.ics)',
	'app.calendarCard.replaySgf': 'Odtwórz SGF',
	'app.update.about': 'O GoTV',
	'app.update.version': 'GoTV Desktop, wersja {version}',
	'app.update.check': 'Sprawdź aktualizacje',
	'app.update.checking': 'Sprawdzanie …',
	'app.update.upToDate': 'Masz najnowszą wersję.',
	'app.update.error': 'GitHub jest teraz nieosiągalny. Spróbuj później.',
	'app.update.available': 'Dostępna jest nowa wersja {version}',
	'app.update.current': 'Masz wersję {version}.',
	'app.update.howTo':
		'Pobieranie otworzy się w przeglądarce – potem zamknij GoTV i uruchom instalator.',
	'app.update.download': 'Pobierz: {kind}',
	'app.update.opened': 'Pobieranie otwarto w przeglądarce.',
	'app.update.failed': 'Nie udało się otworzyć przeglądarki. Pliki są tutaj:',
	'app.update.later': 'Później',
	'app.update.script': 'GoTV Desktop dla Linuksa (instalacja skryptem z folderu GoTV).',
	'app.update.scriptAvailable': 'Nowe zmiany na GitHubie: {count}.',
	'app.update.scriptRun': 'Aktualizuj teraz',
	'app.update.scriptRunning':
		'Aktualizacja GoTV (pobieranie, budowanie, instalacja) – trwa od 1 do 3 minut. W tym czasie możesz grać dalej.',
	'app.update.scriptDone': 'Zaktualizowano.',
	'app.update.scriptReload': 'Odśwież',
	'app.update.scriptRestarting':
		'Zaktualizowano – usługa GoTV uruchamia się ponownie, strona za chwilę się odświeży …',
	'app.update.scriptDirty':
		'Folder GoTV zawiera twoje własne zmiany – zaktualizuj ręcznie: „git pull” i „sh desktop/install.sh”.',
	'app.update.scriptNoGit':
		'Folder GoTV nie jest klonem git albo nie śledzi żadnej gałęzi na GitHubie – zaktualizuj ręcznie.',
	'app.update.scriptPullFailed': 'Pobieranie z GitHuba („git pull”) nie powiodło się.',
	'app.update.scriptInstallFailed': 'Budowanie lub instalacja nie powiodły się.',
	'app.update.scriptTimeout': 'Aktualizacja trwała zbyt długo i została przerwana.',
	'app.update.scriptServer':
		'Ta usługa GoTV nie potrafi się jeszcze sama zaktualizować. Jednorazowo ręcznie w folderze GoTV: „git pull” i „sh desktop/install.sh”, potem uruchom GoTV ponownie – odtąd zrobi to przycisk.',
	'app.update.yourVersion': 'Twoja wersja: {version}',
	'app.update.versionLine': '{name} · stan z {date} ({commit})',
	'app.update.versionHint':
		'„+{count}” oznacza: liczba zmian po wydanej wersji {base} wynosi {count}.',
	'app.update.newVersion': 'Nowa wersja: {version}',
	'app.update.installing': 'Instalowanie: {version}',
	'app.update.step': 'Krok {n} z 3: {name}',
	'app.update.stepPull': 'Pobieranie z GitHuba',
	'app.update.stepBuild': 'Budowanie (trwa najdłużej, 1 do 2 minut)',
	'app.update.stepInstall': 'Instalowanie',
	'app.update.scriptPlaying':
		'Grasz partię – zaktualizuj po niej, żeby nie zerwać połączenia z KGS.',
	'app.update.scriptWaitGame':
		'Zaktualizowano. GoTV uruchomi ponownie swoją usługę i odświeży stronę, gdy tylko skończy się twoja partia – wcześniej połączenie z KGS by się zerwało.',
	'app.update.scriptReloadLater': 'Odświeżenie będzie możliwe po twojej partii.',
	'app.update.scriptBanner': 'Dostępna aktualizacja: GoTV {version}',
	'app.update.scriptBannerGo': 'Do „O GoTV”',
	'app.update.scriptBannerAfterGame': 'Grasz – zaktualizuj po partii w Ustawienia → „O GoTV”.',
	'app.update.whatsNew': 'Co nowego',
	'app.update.kindFeat': 'Nowe:',
	'app.update.kindFix': 'Poprawione:',
	'app.update.countFeat': {
		one: '1 nowa funkcja',
		few: '{count} nowe funkcje',
		many: '{count} nowych funkcji',
		other: '{count} nowej funkcji'
	},
	'app.update.countFix': {
		one: '1 poprawka',
		few: '{count} poprawki',
		many: '{count} poprawek',
		other: '{count} poprawki'
	},
	'app.update.scriptDetails': 'Szczegóły',
	'app.update.sources': 'Dane i źródła',
	'app.update.sourcesText':
		'Terminy, partie i filmy w GoTV pochodzą od ich organizatorów i platform: KGS, OGS (online-go.com), Europejskiej Federacji Go, Niemieckiego Związku Go, Speed Go Championship, YouTube i Twitch. GoTV je pokazuje i linkuje do źródeł; prawa pozostają przy nich.',
	'app.update.noAiTraining':
		'Automatyczne odczytywanie GoTV i jego pliku kalendarza w celu trenowania modeli AI (eksploracja tekstów i danych) jest niedozwolone – zastrzeżenie praw zgodnie z art. 4 dyrektywy UE 2019/790 (§ 44b UrhG).',
	'app.update.web': 'Wersja webowa – zawsze aktualna.',
	'app.boards.teamScore': 'Drużyna {wins} : {losses}',
	'app.boards.teamRunning': {
		one: '1 partia trwa',
		few: '{count} partie trwają',
		many: '{count} partii trwa',
		other: '{count} partii trwa'
	},
	'app.boards.saveFinished': {
		one: 'Zapisz zakończoną partię (ZIP)',
		few: 'Zapisz {count} zakończone partie (ZIP)',
		many: 'Zapisz {count} zakończonych partii (ZIP)',
		other: 'Zapisz {count} zakończonych partii (ZIP)'
	},
	'app.boards.archiveFolder': 'Kolejka {date}',
	'app.boards.archiveList': 'Wyniki',
	'app.boards.ownGame': 'Moja partia'
};
