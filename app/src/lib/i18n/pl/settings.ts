import type { settings as de } from '../de/settings.ts';
import type { PartialTranslation } from '../types.ts';

// Polish, machine-translated from en/settings.ts (not proofread).
export const settings: PartialTranslation<typeof de> = {
	'settings.pageTitle': 'Ustawienia – GoTV',
	'settings.title': 'Ustawienia',
	'settings.language': 'Język / Language',
	'settings.languageHint': 'Działa od razu i jest zapamiętywane w tej przeglądarce.',
	'settings.languageSystem': 'Domyślny systemowy ({name})',
	'settings.machineTranslated':
		'Ten język jest przetłumaczony maszynowo i jeszcze niesprawdzony. Brakujący tekst pojawia się po angielsku. Poprawki są mile widziane na GitHubie.',
	'settings.design': 'Wygląd',
	'settings.connection.title': 'Połączenie z KGS',
	'settings.connection.today': {
		one: 'Dziś 1 zerwanie',
		few: 'Dziś {count} zerwania',
		many: 'Dziś {count} zerwań',
		other: 'Dziś {count} zerwania'
	},
	'settings.connection.week': {
		one: '1 w ciągu 7 dni',
		few: '{count} w ciągu 7 dni',
		many: '{count} w ciągu 7 dni',
		other: '{count} w ciągu 7 dni'
	},
	'settings.connection.recent': 'Ostatnie',
	'settings.connection.none': 'Brak zerwań - połączenie działało bez zakłóceń.',
	'settings.connection.clear': 'Wyczyść raport',
	'settings.connection.relogin': '✓ zalogowano ponownie',
	'settings.connection.seconds': ' ({seconds} s)',
	'settings.connection.note':
		'Przechowywane tylko w tej przeglądarce, 30 dni. „Zalogowano gdzie indziej” nie liczy się jako zerwanie.',
	'settings.connection.kind.unknownChannel': 'błąd KGS „Unknown channel”',
	'settings.connection.kind.internalError': 'inny błąd KGS („Internal error”)',
	'settings.connection.kind.closed': 'połączenie zamknięte przez KGS',
	'settings.connection.kind.elsewhere': 'zalogowano gdzie indziej',
	'settings.connection.kind.otherLogout': 'wylogowano przez KGS',
	'settings.connection.kind.network': 'przerwa w sieci',
	'settings.font': 'Czcionka:',
	'settings.font.noto': 'Noto Sans',
	'settings.font.bricolage': 'Bricolage',
	'settings.font.classic': 'Klasyczna (Tahoma)',
	'settings.tone': 'Odcień:',
	'settings.tone.paper': 'Ciepły papier',
	'settings.tone.yellow': 'Żółty',
	'settings.tone.red': 'Czerwony',
	'settings.tone.blue': 'Niebieski',
	'settings.tone.green': 'Zielony (wcześniejszy)',
	'settings.designHint': 'Działa od razu i jest zapamiętywane w tej przeglądarce.',
	'settings.navOrder': 'Kolejność menu',
	'settings.navOrderHint':
		'Co jest na górze pierwsze. Podczas transmisji „Na żywo” się podświetla - w kolejności KGS przesuwa się wtedy na początek.',
	'settings.navOrder.gotv.name': 'GoTV',
	'settings.navOrder.gotv.description': 'Najpierw transmisje, potem KGS.',
	'settings.navOrder.kgs.name': 'KGS',
	'settings.navOrder.kgs.description':
		'Jak w kliencie KGS: najpierw Oglądaj, Graj, Czat, Szukaj. Podczas transmisji na początku jest Na żywo.',
	'settings.myData': 'Moje dane',
	'settings.design.modern.name': 'Nowoczesny',
	'settings.design.modern.description': 'Jasny i spokojny, z planszą i streamem w centrum.',
	'settings.design.modernDark.name': 'Nowoczesny ciemny',
	'settings.design.modernDark.description':
		'Nowoczesny wygląd w ciemnej wersji – łagodny dla oczu wieczorem i w trybie kinowym.',
	'settings.design.oldschoolDark.name': 'Klasyczny ciemny',
	'settings.design.oldschoolDark.description':
		'Klasyczny na wieczór: ciemne okna z tymi samymi ramkami i przyciskami, plansza pozostaje drewniana.',
	'settings.design.oldschool.name': 'Klasyczny',
	'settings.design.oldschool.description':
		'Jak klasyczne programy do go: szare okna, drewniana plansza z cieniowanymi kamieniami.',
	'settings.learnMenu.name': 'Pokaż „Nauka gry w go” w menu',
	'settings.learnMenu.description':
		'Kurs dla początkujących. Jeśli znasz już zasady, odznacz – twoje postępy pozostaną zapisane.',
	'settings.sounds': 'Dźwięki podczas gry',
	'settings.soundsHint':
		'Do twoich własnych partii na KGS – żebyś słyszał, że gra toczy się dalej, nawet z dala od ekranu.',
	'settings.sounds.stones.name': 'Stuk kamienia',
	'settings.sounds.stones.description': 'Przy każdym ruchu, także przeciwnika.',
	'settings.sounds.gameStart.name': 'Początek partii',
	'settings.sounds.gameStart.description':
		'Wyraźny dźwięk, gdy tylko zaczyna się twoja partia: automatyczny dobór, przyjęte wyzwanie, wznowiona partia.',
	'settings.sounds.countdown.name': 'Kończy się czas',
	'settings.sounds.countdown.description':
		'Sygnał w każdej z ostatnich 10 sekund na twoim zegarze, ostatnie 3 wyżej.',
	'settings.sounds.messages.name': 'Wiadomość czatu',
	'settings.sounds.messages.description':
		'Gdy ktoś do ciebie pisze: prywatna wiadomość lub czat twojej trwającej partii.',
	'settings.sounds.variant': 'Dźwięk: {sound}',
	'settings.sounds.variant.kaya': 'Plansza kaya',
	'settings.sounds.variant.thick': 'Gruba plansza',
	'settings.sounds.variant.table': 'Plansza stołowa',
	'settings.sounds.variant.room': 'Plansza w pokoju',
	'settings.sounds.variant.gongChord': 'Gong z akordem',
	'settings.sounds.variant.deepGong': 'Głęboki gong',
	'settings.sounds.variant.bowl': 'Misa dźwiękowa',
	'settings.sounds.variant.bassPulse': 'Basowy puls',
	'settings.sounds.variant.ebowl': 'Elektroniczna misa',
	'settings.sounds.variant.pulse': 'Niski puls',
	'settings.sounds.variant.katrain': 'Zegar (KaTrain)',
	'settings.sounds.variant.dingDong': 'Ding-dong',
	'settings.sounds.variant.smallBowl': 'Mała misa',
	'settings.sounds.variant.twoBowls': 'Dwie misy',
	'settings.sounds.variant.drop': 'Kropla',
	'settings.sounds.sample': 'Posłuchaj',
	'settings.streamOnLeave': 'Stream przy zmianie strony',
	'settings.streamOnLeave.hint':
		'Co dzieje się z trwającym streamem na żywo, gdy zmieniasz stronę na pasku u góry.',
	'settings.streamOnLeave.window': 'We własnym oknie',
	'settings.streamOnLeave.window.description':
		'Osobne okno z wideo i planszą, które możesz ustawić obok innych albo przenieść na drugi ekran. Odtwarzacz uruchamia się przy tym raz od nowa.',
	'settings.streamOnLeave.mini': 'Małe okno w GoTV',
	'settings.streamOnLeave.mini.description':
		'Działa dalej bez przerwy w rogu GoTV, a na swojej stronie wraca do karty.',
	'settings.gameWindows': 'Okna partii',
	'settings.gameWindows.name': 'Otwieraj partie we własnym oknie',
	'settings.gameWindows.description':
		'Jak w CGoban: każda kliknięta partia dostaje własne okno; jeśli jest już otwarte, przechodzi na wierzch. Główne okno zachowuje listy i czaty.'
};
