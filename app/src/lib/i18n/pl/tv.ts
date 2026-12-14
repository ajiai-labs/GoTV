import type { tv as de } from '../de/tv.ts';
import type { PartialTranslation } from '../types.ts';

// Polish, machine-translated from en/tv.ts (not proofread).
export const tv: PartialTranslation<typeof de> = {
	// Shared
	'tv.cancel': 'Anuluj',
	'tv.onAirPlanned': 'teraz na antenie (wg planu)',

	// BroadcastCard: status line of the boards (list metadata)
	'tv.status.oneRunning': 'Partia w toku',
	'tv.status.onePaused': 'Partia wstrzymana',
	'tv.status.oneAdjourned': 'Partia odłożona',
	'tv.status.oneOver': 'Partia zakończona',
	'tv.status.running': {
		one: '{count} partia w toku',
		few: '{count} partie w toku',
		many: '{count} partii w toku',
		other: '{count} partii w toku'
	},
	'tv.status.paused': {
		one: '{count} partia wstrzymana',
		few: '{count} partie wstrzymane',
		many: '{count} partii wstrzymanych',
		other: '{count} partii wstrzymanej'
	},
	'tv.status.adjourned': {
		one: '{count} partia odłożona',
		few: '{count} partie odłożone',
		many: '{count} partii odłożonych',
		other: '{count} partii odłożonej'
	},
	'tv.status.over': {
		one: '{count} partia zakończona',
		few: '{count} partie zakończone',
		many: '{count} partii zakończonych',
		other: '{count} partii zakończonej'
	},
	'tv.status.move': 'Ruch {move}',

	// BroadcastCard: title above the boards
	'tv.broadcast.recordingTitle': 'Partia finałowa do odtworzenia · nagranie',
	'tv.broadcast.boardsKgsOgs': 'Plansze transmisji (KGS + OGS)',
	'tv.broadcast.boardsOn': {
		one: 'Plansza na {source}',
		few: '{count} plansze na {source}',
		many: '{count} plansz na {source}',
		other: '{count} planszy na {source}'
	},
	'tv.broadcast.ogsOnStreamOpen': 'Plansza OGS dostępna po otwarciu streamu',
	'tv.broadcast.ogsAvailable': 'Plansza OGS dostępna',
	'tv.broadcast.ogsLoading': 'Wczytywanie planszy OGS …',
	'tv.broadcast.ogsAppears': 'Plansza OGS pojawi się, gdy tylko zacznie się partia',
	'tv.broadcast.noKgsStreamOnly': 'Brak planszy KGS – tylko stream',
	'tv.broadcast.noKgsBoard': 'Obecnie brak pasującej planszy KGS online',
	'tv.broadcast.boardOnly': 'Tylko plansza',
	'tv.broadcast.showVideo': 'Pokaż wideo',
	'tv.broadcast.close': 'Zamknij transmisję',
	'tv.broadcast.openBoard': 'Otwórz planszę',
	'tv.broadcast.openBoards': 'Otwórz plansze',
	'tv.broadcast.ogsFailed': 'Nie udało się wczytać planszy OGS: {error}',
	'tv.broadcast.recordingHint': 'Plansza pojawi się obok wideo po kliknięciu „Wczytaj stream”.',

	// BroadcastCard: how fresh the OGS board is
	'tv.ogsStatus.staleSince': 'Utracono połączenie z OGS – ostatnia aktualizacja o {time} ({error})',
	'tv.ogsStatus.stale': 'Utracono połączenie z OGS ({error})',
	'tv.ogsStatus.over':
		'Partia zakończona – kolejna partia tych samych graczy pojawi się automatycznie',
	'tv.ogsStatus.liveDelayed': 'Na żywo – plansza opóźniona o {seconds} s',
	'tv.ogsStatus.live': 'Na żywo – ruchy pojawiają się od razu',
	'tv.ogsStatus.polling': 'Plansza jest sprawdzana co kilka sekund',

	// BroadcastCard: board delay
	'tv.delay.label': 'Opóźnienie planszy',
	'tv.delay.off': 'wył.',
	'tv.delay.earlier': 'Plansza {seconds} s wcześniej',
	'tv.delay.later': 'Plansza {seconds} s później',
	'tv.delay.sync': 'Teraz w wideo: ruch {move}',
	'tv.delay.syncWait': 'Synchronizacja: czekanie na następny ruch …',
	'tv.delay.syncHint':
		'Kliknij dokładnie wtedy, gdy ten ruch pada w wideo - GoTV dopasuje opóźnienie.',
	'tv.delay.syncOther': 'Inny ruch …',
	'tv.delay.syncPick': 'Który ruch jest teraz na wideo?',
	'tv.delay.syncMove': 'Ruch {move}',
	'tv.delay.synced': 'Opóźnienie ustawione na {seconds} s',

	// BroadcastCard: assigning an OGS game link
	'tv.link.assign': 'Przypisz link do partii OGS',
	'tv.link.remove': 'Usuń link',
	'tv.link.inputLabel': 'Link do partii OGS',
	'tv.link.submit': 'Przypisz',
	'tv.link.invalid':
		'To nie jest link do partii OGS. Oczekiwany format: https://online-go.com/game/…',

	// BroadcastCard: divider and Kinomodus
	'tv.split.resize': 'Zmień rozmiar wideo i planszy',
	'tv.split.valueText': 'Wideo {percent} procent',
	'tv.split.label': 'Podział między streamem a planszą',
	'tv.split.stream': 'Stream',
	'tv.split.board': 'Plansza',
	'tv.cinema.enter': 'Tryb kinowy',
	'tv.cinema.exit': 'Zakończ tryb kinowy (Esc)',
	'tv.cinema.showChat': 'Pokaż czat',
	'tv.cinema.hideChat': 'Ukryj czat',

	// CinemaExample
	'tv.example.title': 'Wypróbuj GoTV',
	'tv.example.subtitle': 'Przykład · nagranie, nie partia na żywo',
	'tv.example.eventName': 'Finał Mistrzostw Europy 2026 · Andrii Kravets – Ali Jabarin',
	'tv.example.eventNotes':
		'Kanał EGF pokazuje swój bieżący program albo obraz offline. Plansza do odtwarzania pokazuje historyczny finał i działa niezależnie od wideo.',
	'tv.example.sourceBefore': 'Partia z',
	'tv.example.sourceLink': 'oficjalnego archiwum EGF',

	// StreamEmbed
	'tv.stream.noVideo': 'Dla tego turnieju nie podano streamu wideo.',
	'tv.stream.cannotEmbedOn': 'Tego streamu nie da się osadzić bezpośrednio ({platform}).',
	'tv.stream.cannotEmbed': 'Tego streamu nie da się osadzić bezpośrednio.',
	'tv.stream.openTournamentPage': 'Otwórz stronę turnieju',
	'tv.stream.openExternally': 'Otwórz zewnętrznie',
	'tv.stream.placeholder':
		'Stream jest osadzony za pomocą oficjalnego odtwarzacza {platform}. GoTV łączy się z {platform} dopiero po twoim kliknięciu.',
	'tv.stream.channelHint':
		'Jeśli kanał nie nadaje teraz na żywo, odtwarzacz pokaże, że jest offline.',
	'tv.mini.board': 'Plansza',
	'tv.mini.boardWaiting': 'Plansza pojawi się, gdy tylko zacznie się partia.',
	'tv.mini.boardDelayed': 'Plansza pojawi się z ustawionym opóźnieniem …',
	'tv.mini.popOut': 'We własnym oknie',
	'tv.mini.popOutHint':
		'Otwiera stream we własnym oknie, które możesz też przenieść na inny ekran. Odtwarzacz uruchamia się przy tym raz od nowa.',
	'tv.mini.window': 'Stream',
	'tv.mini.windowGone': 'Tej transmisji już nie ma.',
	'tv.mini.delay': 'Plansza {seconds} s za serwerem',
	'tv.mini.gameAt': 'partia przy ruchu {move}',
	'tv.mini.delayLess': '−5 s',
	'tv.mini.delayMore': '+5 s',
	'tv.mini.load': 'Wczytaj stream',
	'tv.mini.loadHint': 'Stream pochodzi z {platform} – wczytuje się dopiero po twoim kliknięciu.',
	'tv.stream.loadInWindow': 'Wczytaj we własnym oknie',
	'tv.mini.back': 'Wróć do streamu',
	'tv.mini.close': 'Zakończ stream',
	'tv.mini.move': 'Przesuń stream (przeciągnij lub użyj strzałek)',
	'tv.mini.resize': 'Zmień rozmiar (przeciągnij lub użyj strzałek)',
	'tv.stream.load': 'Wczytaj stream',

	// StreamChat
	'tv.streamChat.show': 'Pokaż czat {platform}',
	'tv.streamChat.hide': 'Ukryj czat {platform}',
	'tv.streamChat.hint': 'wczytuje czat {platform}; pisanie wymaga logowania do {platform}',
	'tv.streamChat.frameTitle': 'Czat: {title}',

	// TvSourceBadge
	'tv.source.ogs': 'Plansza z online-go.com (OGS)',
	'tv.source.kgs': 'Plansza z KGS Go Server',

	// TvGamePanel
	'tv.panel.over': 'Partia zakończona',
	'tv.panel.overWithScore': 'Partia zakończona: {score}',
	'tv.panel.loading': 'Wczytywanie planszy z {source} …',
	'tv.panel.delayWaiting':
		'Plansza startuje za {seconds} s, żeby nie wyprzedzała opóźnionego wideo.',
	'tv.panel.tabs': 'Partia',
	'tv.panel.chat': 'Czat',
	'tv.panel.info': 'Informacje',
	'tv.panel.observerCount': {
		one: '{count} obserwator',
		few: '{count} obserwatorów',
		many: '{count} obserwatorów',
		other: '{count} obserwatora'
	},
	'tv.panel.gameInfo': 'Informacje o partii',
	'tv.panel.observers': 'Obserwatorzy',
	'tv.panel.gameChat': 'Czat partii {source}',
	'tv.panel.noMessages': 'Jeszcze brak wiadomości na czacie.',
	'tv.panel.chatLoading': 'Wczytywanie czatu …',

	// BoardPreviewGrid
	'tv.preview.boardAfterClick': 'Plansza po kliknięciu',
	'tv.preview.over': 'zakończona',
	'tv.preview.move': 'Ruch {move}',
	'tv.preview.running': 'w toku',

	// OfflineNotice
	'tv.offline':
		'Offline · Odtwarzanie i KataGo działają dalej, także dla wcześniej otwartych partii turniejowych. Streamy, plansze na żywo i nowe dane kalendarza wymagają internetu.',

	// FavoriteStar
	'tv.favorite.remove': 'Usuń {name} z Moje GoTV',
	'tv.favorite.add': 'Dodaj {name} do Moje GoTV',

	// MyGoTv
	'tv.my.title': 'Moje GoTV',
	'tv.my.blocked': 'Przypomnienia są zablokowane w przeglądarce',
	'tv.my.remind': 'Przypomnij mi 10 min wcześniej (gdy GoTV jest otwarte)',
	'tv.my.hint':
		'Oznacz kanały i turnieje symbolem ☆ – pojawią się wtedy tutaj z najbliższym terminem.',
	'tv.my.toChannels': 'Przejdź do kanałów',
	'tv.my.kindChannel': 'Kanał',
	'tv.my.kindEvent': 'Turniej',
	'tv.my.now': 'teraz na antenie',
	'tv.my.nextPlanned': 'następna audycja {when} (wg planu)',
	'tv.my.noTime': 'brak stałej pory emisji',
	'tv.my.today': 'dziś {time}',
	'tv.my.dayTime': '{day} {time}',

	// reminders.ts (browser notification)
	'tv.reminder.planned': 'Stała pora emisji {time} (wg planu)',
	'tv.reminder.starts': 'Początek o {time}',

	// ChannelsView
	'tv.channels.favorites': '★ Ulubione',
	'tv.channels.players': 'Gracze',
	'tv.channels.organizations': 'Związki i turnieje',
	'tv.channels.loading': 'Wczytywanie kanałów …',
	'tv.channels.error': 'Nie udało się wczytać kanałów (events.json niedostępny).',
	'tv.channels.retry': 'Spróbuj ponownie',
	'tv.channels.empty': 'Brak kanałów na liście.',

	// ChannelCard
	'tv.channel.schedule': 'Stała pora emisji: {schedule} (czas niemiecki)',
	'tv.channel.openOn': 'Otwórz na {platform} (z czatem)',
	'tv.channel.youtubeHint': 'Czat, polubienia i subskrypcje bezpośrednio na YouTube.',

	// ChannelWeek
	'tv.week.title': 'Plan tygodnia · stałe pory emisji (czas niemiecki, wg planu)',
	'tv.week.today': '{day} (dziś)',
	'tv.week.running': '(teraz na antenie)',
	'tv.weekday.1': 'Poniedziałek',
	'tv.weekday.2': 'Wtorek',
	'tv.weekday.3': 'Środa',
	'tv.weekday.4': 'Czwartek',
	'tv.weekday.5': 'Piątek',
	'tv.weekday.6': 'Sobota',
	'tv.weekday.7': 'Niedziela',

	// model/tvChannels.ts: week plan and fixed air times ("Sundays 10:30")
	'tv.weekdayShort.1': 'Pn',
	'tv.weekdayShort.2': 'Wt',
	'tv.weekdayShort.3': 'Śr',
	'tv.weekdayShort.4': 'Cz',
	'tv.weekdayShort.5': 'Pt',
	'tv.weekdayShort.6': 'Sb',
	'tv.weekdayShort.7': 'Nd',
	'tv.weekdays.1': 'w poniedziałki',
	'tv.weekdays.2': 'we wtorki',
	'tv.weekdays.3': 'w środy',
	'tv.weekdays.4': 'w czwartki',
	'tv.weekdays.5': 'w piątki',
	'tv.weekdays.6': 'w soboty',
	'tv.weekdays.7': 'w niedziele',
	'tv.schedule.slot': '{weekdays} o {time}',

	// model/OgsTvSource.ts: errors shown at the OGS board
	'tv.ogs.playerNotFound': 'Nie znaleziono gracza OGS: {name}',
	'tv.ogs.unreachable': 'OGS nieosiągalny',
	'tv.ogs.boardUnreachable': 'Plansza OGS nieosiągalna',
	'tv.videos.title': 'Nowe filmy z kanałów',
	'tv.videos.onYouTube': 'Na YouTube',
	'tv.kgsNow.title': 'Teraz na KGS',
	'tv.kgsNow.hint':
		'Trwające partie turniejowe KGS i partie transmitowane przez KGS – także bez streamu i wpisu w kalendarzu.',
	'tv.kgsNow.tournament': 'Turniej',
	'tv.kgsNow.broadcast': 'Transmisja',
	'tv.kgsNow.unknownRoom': 'nieznany pokój',
	'tv.kgsNow.boards': {
		one: '{count} plansza',
		few: '{count} plansze',
		many: '{count} plansz',
		other: '{count} planszy'
	},
	'tv.kgsNow.toBoards': 'Do przeglądu plansz',
	'tv.kgsNow.boardsAdded': {
		one: '{count} plansza w przeglądzie plansz.',
		few: '{count} plansze w przeglądzie plansz.',
		many: '{count} plansz w przeglądzie plansz.',
		other: '{count} planszy w przeglądzie plansz.'
	},
	'tv.kgsNow.boardsFull': {
		one: 'Przegląd plansz jest pełny – zmieściła się jeszcze {count} plansza.',
		few: 'Przegląd plansz jest pełny – zmieściły się jeszcze {count} plansze.',
		many: 'Przegląd plansz jest pełny – zmieściło się jeszcze {count} plansz.',
		other: 'Przegląd plansz jest pełny – zmieściło się jeszcze {count} planszy.'
	},
	'tv.broadcast.analyse': 'Ukryj wideo – analizuj z KataGo'
};
