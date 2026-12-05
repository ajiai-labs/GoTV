import type { replay as de } from '../de/replay.ts';
import type { PartialTranslation } from '../types.ts';

// Polish, machine-translated from en/replay.ts (not proofread).
export const replay: PartialTranslation<typeof de> = {
	// shared
	'replay.black': 'Czarny',
	'replay.white': 'Biały',
	'replay.pass': 'Pas',
	'replay.move': 'Ruch {move}',
	'replay.cancel': 'Anuluj',

	// SgfReplayView
	'replay.view.koNotice': 'Ko: nie możesz od razu odbić – najpierw zagraj gdzie indziej.',
	'replay.view.suicideNotice': 'Samobójstwo: kamień nie miałby oddechów.',
	'replay.view.corsError':
		'Nie udało się wczytać SGF. Serwer prawdopodobnie blokuje bezpośrednie zapytania (CORS). Prześlij plik albo wklej tekst SGF.',
	'replay.view.exampleError':
		'Nie udało się wczytać partii finałowej. Zamknij przykład i otwórz go ponownie.',
	'replay.view.parseError': 'Nie udało się odczytać SGF: {error}',
	'replay.view.untitled': 'Partia SGF',
	'replay.view.continuationGame': 'Partia {point}',
	'replay.view.continuationKataGo': 'KataGo {point}',
	'replay.view.continuationVariation': 'Wariant {point}',
	'replay.view.boardLabel': 'Plansza po ruchu {move}',
	'replay.view.boardLabelPlayers': '{black} – {white}, plansza po ruchu {move}',
	'replay.view.colorInParens': '({color})',
	'replay.view.versus': '–',
	'replay.view.captures': 'Ruch {move} · Zbite: Czarny {black}, Biały {white}',
	'replay.view.variation': 'Wariant od ruchu {move} · ruch: {color}',
	'replay.view.backToGame': 'Wróć do partii',
	'replay.view.removeVariation': 'Usuń wariant',
	'replay.view.continueWith': 'Kontynuuj:',
	'replay.view.comment': 'Komentarz:',
	'replay.view.resumed': 'Wznowiono od ruchu {move} – tam, gdzie ostatnio skończyłeś.',
	'replay.view.restart': 'Od początku',
	'replay.view.bookmarks': 'Zakładki',
	'replay.view.bookmarkNote': 'Ruch {move}: {note}',
	'replay.view.removeBookmark': 'Usuń zakładkę przy ruchu {move}',
	'replay.view.exportBlocked':
		'Dopiero gdy partia na KGS się zakończy – bez pomocy w trakcie trwającej partii.',
	'replay.view.exportSgf': 'Zapisz jako SGF',
	'replay.view.copyLink': 'Kopiuj link',
	'replay.view.linkCopied': 'Link skopiowany',
	'replay.view.linkField': 'Link do tej partii przy ruchu {move}',
	'replay.view.linkSelect': 'Link jest zaznaczony: skopiuj go przez Ctrl+C lub Udostępnij.',
	'replay.view.linkNoFile':
		'Udostępnianie działa tylko dla partii wczytanych z adresu, nie z plików ani wklejonego SGF.',
	'replay.view.linkNoKgs': 'Udostępnianie niemożliwe: partie KGS nie mają publicznego adresu.',
	'replay.view.linkNotPublic': 'Udostępnianie niemożliwe: ten adres nie jest publiczny.',
	'replay.view.addBookmark': 'Dodaj zakładkę przy ruchu {move}',
	'replay.view.notePlaceholder': 'np. nie rozumiem tej walki',
	'replay.view.noteLabel': 'Notatka do ruchu {move}',
	'replay.view.save': 'Zapisz',
	'replay.view.loadOther': 'Wczytaj inną partię',
	'replay.view.load': 'Wczytaj partię',
	'replay.view.sgfFile': 'Plik SGF:',
	'replay.view.pasteSgf': 'Wklej SGF:',
	'replay.view.loadButton': 'Wczytaj',
	'replay.view.loadingExample': 'Wczytywanie partii finałowej …',
	'replay.view.unknownError': 'Nieznany błąd',

	// KataGoPanel
	'replay.katago.percent': '{value}%',
	'replay.katago.even': 'remis',
	'replay.katago.lead': '{color} prowadzi o {points} pkt',
	'replay.katago.lineComment': 'Wariant KataGo: {point} · Czarny {winRate} · {lead}',
	'replay.katago.compareSame': 'W partii zagrano {played} – to także pierwszy wybór KataGo.',
	'replay.katago.compareWorse':
		'W partii zagrano {played}: według KataGo o {points} pkt gorzej niż {best}.',
	'replay.katago.compareNotListed':
		'W partii zagrano {played} – nie ma tego wśród najlepszych ruchów KataGo (sprawdzono: {count}); KataGo woli {best}.',
	'replay.katago.title': 'Analiza KataGo',
	'replay.katago.blockedRunning':
		'KataGo jest dostępne dopiero po partii – ta partia wciąż trwa na KGS. Warianty i zakładki już działają.',
	'replay.katago.visits': 'Wizyty',
	'replay.katago.visitCount': 'wizyty: {visits}',
	'replay.katago.network': 'Sieć: {name}',
	'replay.katago.smallNetwork': 'mała (b6, dołączona)',
	'replay.katago.loadNetwork': 'Wczytaj silniejszą sieć …',
	'replay.katago.offHint':
		'działa w przeglądarce, nic nie jest wysyłane; ocenę i lepsze ruchy pokazuje dopiero po włączeniu',
	'replay.katago.evaluating': 'Ocenianie partii … ruch {done} z {total}',
	'replay.katago.checking':
		'Sprawdzanie podejrzanych ruchów wyszukiwaniem KataGo … {done} z {total}',
	'replay.katago.evaluateGame': 'Oceń całą partię',
	'replay.katago.evaluationFailed': 'Ocena nie powiodła się: {error}',
	'replay.katago.evaluateHint': 'Wykres szans wygranej i największe błędy; zdradza przebieg partii',
	'replay.katago.failed': 'KataGo nie mogło przeanalizować: {error}',
	'replay.katago.unknownError': 'nieznany błąd',
	'replay.katago.running': 'KataGo myśli … (za pierwszym razem wczytuje się sieć)',
	'replay.katago.expected': '· oczekiwane {line}',
	'replay.katago.layLine': 'Dodaj jako wariant',
	'replay.katago.startFailed': 'Nie udało się uruchomić KataGo',
	'replay.katago.analysisFailed': 'Analiza nie powiodła się',

	// GameGraph
	'replay.graph.label': 'Szansa wygranej Czarnego w całej partii',
	'replay.graph.valueText': 'Ruch {move}, Czarny {percent} procent',
	'replay.graph.legend':
		'Czarny prowadzi u góry, Biały u dołu · kliknij wykres, aby przejść do ruchu · błędy według utraconej szansy wygranej, punkty sprawdzone wyszukiwaniem KataGo; mała dołączona sieć jest niedokładna w walkach o ko',
	'replay.graph.mistakesTitle': 'Decydujące błędy:',
	'replay.graph.mistakeTitle': 'Pokaż pozycję przed ruchem – KataGo pokazuje tam lepszy ruch',
	'replay.graph.mistake': 'Ruch {move} · {color} {point}: −{winRate}% · −{points} pkt',

	// RecentReplays
	'replay.recent.justEnded': 'Właśnie zakończone – odtwórz partie',
	'replay.recent.title': 'Partie turniejowe z ostatnich miesięcy ({months})',
	'replay.recent.replaySgf': 'Odtwórz SGF',
	'replay.recent.empty': 'Brak partii turniejowych z ostatnich miesięcy.',

	// RecentlyReplayed
	'replay.recently.title': 'Ostatnio odtwarzane',
	'replay.recently.resume': 'kontynuuj od ruchu {move}',
	'replay.recently.bookmarks': {
		one: '{count} zakładka',
		few: '{count} zakładki',
		many: '{count} zakładek',
		other: '{count} zakładki'
	},

	// ReplayGameList
	'replay.archive.download': {
		one: 'Pobierz partię (ZIP)',
		few: 'Pobierz wszystkie {count} partie (ZIP)',
		many: 'Pobierz wszystkie {count} partii (ZIP)',
		other: 'Pobierz wszystkie {count} partii (ZIP)'
	},
	'replay.archive.loading': 'Wczytywanie partii {done} z {total} …',
	'replay.archive.done': 'Pobrano: pliki SGF i lista partii w jednym pliku ZIP.',
	'replay.archive.doneMissing': 'Pobrano – brakuje: {games}, OGS właśnie ich nie dostarczył.',
	'replay.archive.error': 'OGS nie dostarczył żadnej partii. Spróbuj ponownie później.',
	'replay.archive.source': 'Partie z OGS (online-go.com), pobrane przez GoTV.',
	'replay.archive.missingList': 'Nie wczytano: {games}',
	'replay.games.ogsUnreachable': 'OGS nieosiągalny',
	'replay.games.hide': 'Ukryj partie',
	'replay.games.replayCount': {
		one: 'Odtwórz {count} partię',
		few: 'Odtwórz {count} partie',
		many: 'Odtwórz {count} partii',
		other: 'Odtwórz {count} partii'
	},
	'replay.games.replay': 'Odtwórz partie',
	'replay.games.loading': 'Szukanie partii na OGS …',
	'replay.games.error': 'Nie udało się wczytać partii ({error}).',
	'replay.games.retry': 'Spróbuj ponownie',
	'replay.games.none': 'Nie znaleziono jeszcze żadnej zakończonej partii.',

	// BackupPanel
	'replay.backup.favoriteChannels': {
		one: '{count} ulubiony kanał',
		few: '{count} ulubione kanały',
		many: '{count} ulubionych kanałów',
		other: '{count} ulubionego kanału'
	},
	'replay.backup.favoriteEvents': {
		one: '{count} ulubiony turniej',
		few: '{count} ulubione turnieje',
		many: '{count} ulubionych turniejów',
		other: '{count} ulubionego turnieju'
	},
	'replay.backup.games': {
		one: '{count} odtworzona partia',
		few: '{count} odtworzone partie',
		many: '{count} odtworzonych partii',
		other: '{count} odtworzonej partii'
	},
	'replay.backup.bookmarks': {
		one: '{count} zakładka',
		few: '{count} zakładki',
		many: '{count} zakładek',
		other: '{count} zakładki'
	},
	'replay.backup.variationMoves': {
		one: '{count} ruch wariantu',
		few: '{count} ruchy wariantów',
		many: '{count} ruchów wariantów',
		other: '{count} ruchu wariantów'
	},
	'replay.backup.settings': {
		one: '{count} ustawienie',
		few: '{count} ustawienia',
		many: '{count} ustawień',
		other: '{count} ustawienia'
	},
	'replay.backup.setting.design': 'wygląd',
	'replay.backup.setting.tone': 'odcień',
	'replay.backup.setting.font': 'czcionka',
	'replay.backup.setting.language': 'język',
	'replay.backup.setting.navOrder': 'menu',
	'replay.backup.setting.sounds': 'dźwięki',
	'replay.backup.setting.stoneSound': 'dźwięk stuku kamienia',
	'replay.backup.setting.startSound': 'dźwięk początku partii',
	'replay.backup.setting.messageSound': 'dźwięk wiadomości czatu',
	'replay.backup.setting.countdownSound': 'dźwięk ostatnich sekund',
	'replay.backup.setting.gameWindows': 'okna partii',
	'replay.backup.setting.katago': 'KataGo',
	'replay.backup.noData': 'brak danych',
	'replay.backup.unknownDate': 'nieznana data',
	'replay.backup.dateTime': '{date}, {time}',
	'replay.backup.noStorage': 'Ta przeglądarka nie przechowuje żadnych danych.',
	'replay.backup.saved': 'Kopia zapasowa zapisana: {summary}.',
	'replay.backup.unreadable': 'Nie udało się odczytać pliku.',
	'replay.backup.restored': 'Kopia zapasowa przywrócona. GoTV się odświeża …',
	'replay.backup.nothingNew': 'Nic do przywrócenia – te dane już tu są.',
	'replay.backup.title': 'Moje dane',
	'replay.backup.hint':
		'Ulubione, odtworzone partie z zakładkami i wariantami, ustawienia – tylko w tej przeglądarce. Plikiem kopii zapasowej możesz je przenieść na inne urządzenie.',
	'replay.backup.save': 'Zapisz kopię zapasową',
	'replay.backup.load': 'Przywróć kopię zapasową …',
	'replay.backup.pending': 'Kopia zapasowa z {date}: {summary}.',
	'replay.backup.restoreHint':
		'Przywracanie tylko dodaje: to, co już tu jest zapisane, zostaje; dla tej samej partii wygrywa nowszy stan.',
	'replay.backup.restore': 'Przywróć',
	'replay.backup.fileName': 'gotv-backup-{date}.json',
	'replay.backup.errorNotJson': 'Plik nie jest kopią zapasową GoTV (nie jest JSON).',
	'replay.backup.errorFormat': 'Plik nie jest kopią zapasową GoTV.',
	'replay.backup.errorVersion': 'Kopia zapasowa pochodzi z nowszej wersji GoTV. Zaktualizuj GoTV.',
	'replay.backup.errorEmpty': 'Kopia zapasowa nie zawiera danych.',
	'replay.backup.errorTooBig': 'Kopia zapasowa jest za duża.',
	'replay.drill.start': 'Ćwicz błędy ({count})',
	'replay.drill.startHint': 'GoTV pokazuje pozycję przed każdym błędem - szukasz lepszego ruchu.',
	'replay.drill.title': 'Zadanie {number} z {count}',
	'replay.drill.task':
		'Ruch: {color} (ruch {move}). W partii stracono tu {lost} pkt - znajdź lepszy ruch i postaw go na planszy.',
	'replay.drill.back': 'Wróć do zadania',
	'replay.drill.revealButton': 'Pokaż odpowiedź',
	'replay.drill.checking': 'KataGo sprawdza twój ruch …',
	'replay.drill.verdict.best': 'Świetnie - tak dobry jak najlepszy ruch KataGo!',
	'replay.drill.verdict.good': 'Dobrze - tylko o {points} pkt gorzej niż najlepszy ruch KataGo.',
	'replay.drill.verdict.better': 'Lepiej niż w partii: stracono {points} zamiast {lost} pkt.',
	'replay.drill.verdict.notBetter':
		'Nie lepiej niż w partii: stracono {points} pkt (partia: {lost}).',
	'replay.drill.verdict.gameMove': 'To był ruch z partii - stracono {lost} pkt.',
	'replay.drill.reveal': 'W partii zagrano {played}, KataGo proponuje {best}.',
	'replay.drill.revealPlayed': 'W partii zagrano {played}.',
	'replay.drill.again': 'Jeszcze raz',
	'replay.drill.next': 'Następne zadanie',
	'replay.drill.end': 'Zakończ ćwiczenie',
	'replay.katago.boardValues': 'Wartości na planszy',
	'replay.katago.boardValuesHint':
		'Pokazuje w kółkach szansę wygranej i przewagę gracza na ruchu; wyłączone: miejsca 1–5',
	'replay.katago.winRateFor': 'Szansa wygranej {color} {winRate}',
	'replay.katago.ownership': 'Mapa terytorium',
	'replay.katago.ownershipHint':
		'Zaznacza każdy punkt według tego, kto według KataGo posiada go na końcu – im większy kwadrat, tym pewniej; martwe kamienie mają kwadrat z czerwoną ramką',
	'replay.katago.tool': 'Kliknięcie na planszy:',
	'replay.katago.toolPlay': 'Zagraj ruch',
	'replay.katago.toolRate': 'Oceń ruch',
	'replay.katago.toolRegion': 'Wybierz obszar',
	'replay.katago.toolRateHint': 'Kliknij wolny punkt: KataGo oceni dokładnie ten ruch.',
	'replay.katago.toolRegionHint':
		'Kliknij dwa przeciwległe rogi: KataGo szuka wtedy tylko w tym obszarze.',
	'replay.katago.region': 'Tylko obszar {from}–{to}',
	'replay.katago.regionClear': 'Cała plansza',
	'replay.katago.rated': 'Oceniono: {point} · {color} {winRate} · {points} pkt za {best}',
	'replay.katago.continue': 'Licz dalej',
	'replay.katago.continueHint':
		'KataGo dalej analizuje pokazaną pozycję (do 12 800 wizyt); wartości stają się dokładniejsze. Obciąża komputer.',
	'replay.katago.continuing': 'liczy dalej …',
	'replay.katago.networkKept': '(zachowana w tej przeglądarce)',
	'replay.katago.networkNotKept': '(nie udało się zachować – do zamknięcia strony)',
	'replay.katago.useSmallNetwork': 'Użyj małej sieci',
	'replay.graph.summary': {
		one: '{count} błąd, razem {points} pkt',
		few: '{count} błędy, razem {points} pkt',
		many: '{count} błędów, razem {points} pkt',
		other: '{count} błędu, razem {points} pkt'
	},
	'replay.graph.previousMistake': '‹ Poprzedni błąd',
	'replay.graph.nextMistake': 'Następny błąd ›',
	'replay.graph.previousMistakeKey': 'Klawisz Page Up',
	'replay.graph.nextMistakeKey': 'Klawisz Page Down',
	'replay.tree.label': 'Drzewo partii: partia i warianty',
	'replay.tree.suggestion': 'Propozycja KataGo {rank}, ruch {move} – kliknięcie dodaje wariant',
	'replay.tree.resize': 'Wysokość drzewa – przeciągnij lub użyj strzałek',
	'replay.tree.zoom': 'Rozmiar kamieni w drzewie',
	'replay.tree.zoomIn': 'Większe drzewo (także Ctrl + kółko)',
	'replay.tree.zoomOut': 'Mniejsze drzewo (także Ctrl + kółko)',
	'replay.tree.keys': 'Drzewo partii – Tab, aby wejść, ↑/↓ zmienia wariant, ←/→ ruch wstecz/dalej',
	'replay.tree.markMistake': 'potwierdzony błąd',
	'replay.tree.markComment': 'komentarz',
	'replay.tree.markBookmark': 'zakładka',
	'replay.tree.start': 'Początek',
	'replay.tree.move': 'Ruch {move}, {color}',
	'replay.graph.confirmedTitle': {
		one: 'Potwierdzone błędy (KataGo sprawdził wyszukiwaniem najbardziej podejrzany ruch):',
		few: 'Potwierdzone błędy (KataGo sprawdził wyszukiwaniem {count} najbardziej podejrzane ruchy):',
		many: 'Potwierdzone błędy (KataGo sprawdził wyszukiwaniem {count} najbardziej podejrzanych ruchów):',
		other:
			'Potwierdzone błędy (KataGo sprawdził wyszukiwaniem {count} najbardziej podejrzanego ruchu):'
	},
	'replay.graph.checkedNone': {
		one: 'Sprawdzony ruch nie stracił 2 punktów ani więcej.',
		few: 'Wśród {count} sprawdzonych ruchów nie potwierdzono straty 2 punktów lub więcej.',
		many: 'Wśród {count} sprawdzonych ruchów nie potwierdzono straty 2 punktów lub więcej.',
		other: 'Wśród {count} sprawdzonych ruchów nie potwierdzono straty 2 punktów lub więcej.'
	},
	'replay.graph.nothingChecked':
		'Żaden ruch się nie wyróżnił – KataGo nie miał nic do sprawdzenia.',
	'replay.moments.title': 'Moment nauki {number} z {count}',
	'replay.moments.start': 'Omówienie – 3 momenty nauki:',
	'replay.moments.side.black': {
		one: 'Czarne ({count})',
		few: 'Czarne ({count})',
		many: 'Czarne ({count})',
		other: 'Czarne ({count})'
	},
	'replay.moments.side.white': {
		one: 'Białe ({count})',
		few: 'Białe ({count})',
		many: 'Białe ({count})',
		other: 'Białe ({count})'
	},
	'replay.moments.side.both': {
		one: 'Obie strony ({count})',
		few: 'Obie strony ({count})',
		many: 'Obie strony ({count})',
		other: 'Obie strony ({count})'
	},
	'replay.moments.startHint':
		'najkosztowniejsze potwierdzone błędy: najpierw zagraj sam, potem porównaj partię i KataGo, potem zapisz do powtórki',
	'replay.moments.compare': 'Porównaj:',
	'replay.moments.showGame': 'Pokaż partię',
	'replay.moments.showKataGo': 'Pokaż KataGo',
	'replay.moments.gameLine': 'Partia: {moves}',
	'replay.moments.kataGoLine': 'KataGo: {moves}',
	'replay.moments.keep': 'Zapisz do powtórki',
	'replay.moments.kept': 'Zapisano ✓ – usuń z powtórek',
	'replay.moments.done': {
		one: 'Omówienie gotowe: {count} moment nauki, zapisano: {kept}.',
		few: 'Omówienie gotowe: {count} momenty nauki, zapisano: {kept}.',
		many: 'Omówienie gotowe: {count} momentów nauki, zapisano: {kept}.',
		other: 'Omówienie gotowe: {count} momentu nauki, zapisano: {kept}.'
	},
	'replay.moments.keptTitle': 'Do powtórki:',
	'replay.moments.keptEntry': 'Ruch {move} · {color} · −{points}',
	'replay.moments.forget': 'Usuń ruch {move} z powtórek',
	'replay.moments.listTitle': 'Do powtórki',
	'replay.moments.noAddress':
		'Ta partia nie ma adresu – otworzy się tylko, gdy wczytasz ją ponownie; pozycja będzie wtedy w jej panelu KataGo.',
	'replay.moments.next': 'Następny moment',
	'replay.moments.end': 'Zakończ omówienie',
	'replay.graph.mode': 'Krzywa pokazuje',
	'replay.graph.modeWinRate': 'Szansa wygranej',
	'replay.graph.modePoints': 'Punkty',
	'replay.graph.legendPoints':
		'Przewaga w punktach: u góry prowadzą czarne, na dole białe, skala ±{scale} · kliknięcie przechodzi do ruchu · średnia z dwóch ruchów, bo sama sieć przecenia stronę na ruchu w walkach',
	'replay.guess.title': 'Zgadnij następny ruch',
	'replay.guess.intro':
		'Przejdź partię i zgaduj, gdzie pada każdy ruch – na końcu zobaczysz, jak często grałeś jak w partii (i jak KataGo, jeśli jest włączone).',
	'replay.guess.side': 'Zgaduję:',
	'replay.guess.sides.black': 'Czarne',
	'replay.guess.sides.white': 'Białe',
	'replay.guess.sides.both': 'Obie strony',
	'replay.guess.start': 'Zgaduj od tego miejsca',
	'replay.guess.fromStart': 'Zgaduj od początku',
	'replay.guess.onlyGame': 'tylko na linii partii, nie w wariancie',
	'replay.guess.ask': 'Ruch {move}: gdzie gra {color}? Kliknij planszę.',
	'replay.guess.waiting': 'Druga strona gra …',
	'replay.guess.hit': 'Trafione – {point}!',
	'replay.guess.miss': 'Pudło – w partii zagrano {played}, ty {guess}.',
	'replay.guess.kataGo': 'Twój ruch to propozycja {rank} KataGo.',
	'replay.guess.score': 'Trafione {hits} z {total} ({percent} %)',
	'replay.guess.scoreKataGo': '{count} wśród {top} najlepszych KataGo',
	'replay.guess.done': 'Koniec partii.',
	'replay.guess.again': 'Jeszcze raz od początku',
	'replay.guess.stop': 'Zakończ zgadywanie',
	'replay.guess.concealed':
		'Ukryte podczas zgadywania – KataGo liczy dalej w tle, by porównać twoje ruchy.',
	'replay.tablet.tree': 'Drzewo partii',
	'replay.tablet.tapAgain': 'To oczekiwana kontynuacja KataGo – dotknij ponownie, aby zagrać ruch.',
	'replay.tablet.options': 'Ustawienia (wizyty, sieć, kliknięcie planszy)',
	'replay.pro.title': 'Znajdź ruch profesjonalisty',
	'replay.pro.intro':
		'KataGo szuka w tej partii pozycji, w których zagrany ruch był najlepszy, a wszystko inne wyraźnie gorsze – potem znajdujesz go sam. Dobre także, gdy automatyczny dobór szuka przeciwnika.',
	'replay.pro.search': 'Szukaj zadań',
	'replay.pro.searching': 'KataGo szuka zadań … ruch {done} z {total}, znaleziono {found}',
	'replay.pro.none': 'Nie znaleziono jeszcze pozycji z wyraźnie najlepszym ruchem.',
	'replay.pro.start': {
		one: 'Ćwicz ({count} zadanie)',
		few: 'Ćwicz ({count} zadań)',
		many: 'Ćwicz ({count} zadania)',
		other: 'Ćwicz ({count} zadania)'
	},
	'replay.pro.taskTitle': 'Zadanie {number} z {count}',
	'replay.pro.ask':
		'Ruch {move}: {color} ma tu ruch wyraźnie lepszy od wszystkich innych. Kliknij planszę.',
	'replay.pro.found': 'Znalezione – {point} to ruch profesjonalisty!',
	'replay.pro.good': 'Też dobrze: tylko {points} pkt za ruchem profesjonalisty {point}.',
	'replay.pro.worse': 'Nie całkiem – {points} pkt gorzej niż ruch profesjonalisty {point}.',
	'replay.pro.unlisted':
		'Nie znaleziono – profesjonalista zagrał {point}, według KataGo co najmniej {gap} pkt lepiej niż każdy inny sprawdzony ruch.',
	'replay.pro.score': 'Znalezione: {found}, też dobre: {good}, z {total}',
	'replay.pro.next': 'Następne zadanie',
	'replay.pro.waitMore': 'KataGo szuka jeszcze kolejnych zadań …',
	'replay.pro.done': 'Wszystkie zadania tej partii rozwiązane.',
	'replay.pro.stop': 'Zakończ trening',
	'replay.pro.paused': 'Twoja partia się zaczęła – trening zakończony. Powodzenia!',
	'replay.pro.blocked': 'Nie dla partii, która jeszcze trwa.',
	'replay.pro.phase.label': 'Trenuj:',
	'replay.pro.phase.all': 'Cała partia',
	'replay.pro.phase.opening': 'Otwarcie',
	'replay.pro.phase.middle': 'Gra środkowa',
	'replay.pro.phase.endgame': 'Końcówka'
};
