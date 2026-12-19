import type { learn as de } from '../de/learn.ts';
import type { PartialTranslation } from '../types.ts';

// Polish, machine-translated from en/learn.ts (not proofread).
export const learn: PartialTranslation<typeof de> = {
	'learn.title': 'Nauka gry w go',
	'learn.pageTitle': 'Nauka gry w go – GoTV',
	'learn.intro':
		'Jak działa go? Stawiaj kamienie samodzielnie – po każdym ruchu zobaczysz, co się dzieje i dlaczego.',
	'learn.progress': 'Ukończono {done} z {total}',
	'learn.start': 'Zaczynamy',
	'learn.continue': 'Ucz się dalej',
	'learn.again': 'Zacznij od nowa',
	'learn.chapter.1': 'Kamienie i oddechy',
	'learn.chapter.2': 'Łączenie i ko',
	'learn.chapter.3': 'Życie i śmierć',
	'learn.chapter.4': 'Terytorium i liczenie',
	'learn.chapter.5': 'Terytorium i wpływ',
	'learn.chapter.6': 'Na własną rękę',
	'learn.taskOf': '{number} z {total}',
	'learn.overview': 'Przegląd',
	'learn.prev': 'Wstecz',
	'learn.forward': 'Dalej',
	'learn.prevTask': 'Poprzednie zadanie',
	'learn.nextTask': 'Następne zadanie',
	'learn.steps': 'Przeglądaj zadania',
	'learn.boardLabel': 'Plansza do go, {size} na {size}. {ask}',
	'learn.next': 'Dalej',
	'learn.retry': 'Spróbuj ponownie',
	'learn.showMe': 'Pokaż mi',
	'learn.hint': 'Podpowiedź',
	'learn.showing': 'Patrz …',
	'learn.shown': 'Twoja kolej!',
	'learn.taskName': 'Zadanie {number}: {ask}',
	'learn.cardSolved': 'Rozwiązane',
	'learn.cardOpen': 'Otwarte',
	'learn.taskDone': 'ukończone',
	'learn.taskOpen': 'otwarte',
	'learn.illegal.taken': 'Tu już stoi kamień. Wybierz wolny punkt.',
	'learn.illegal.suicide': 'Nie możesz tu zagrać: twój kamień nie miałby żadnego oddechu.',
	'learn.illegal.ko': 'Nie możesz tu od razu odbić. Najpierw zagraj gdzie indziej.',
	'learn.why.placed':
		'Właśnie tak! Kamienie stawia się na przecięciach linii, a nie w kratkach. Potem zostają tam, gdzie są.',
	'learn.why.captured': {
		one: 'Zbity! Biały kamień nie miał już żadnego oddechu i schodzi z planszy.',
		few: 'Zbite! {count} białe kamienie nie miały już razem żadnego oddechu i schodzą z planszy.',
		many: 'Zbite! {count} białych kamieni nie miało już razem żadnego oddechu i schodzi z planszy.',
		other:
			'Zbite! {count} białego kamienia nie miało już razem żadnego oddechu i schodzi z planszy.'
	},
	'learn.why.away': {
		one: 'Twój kamień ma teraz jeden oddech.',
		few: 'Już nie w atari! Twoje dwa kamienie mają razem {count} oddechy.',
		many: 'Już nie w atari! Twoje dwa kamienie mają razem {count} oddechów.',
		other: 'Już nie w atari! Twoje dwa kamienie mają razem {count} oddechu.'
	},
	'learn.why.stillFree': {
		one: 'Biały uciekł dalej i ma teraz jeden oddech. Lepiej: od razu zagraj na ostatni oddech.',
		few: 'Biały uciekł i ma teraz {count} oddechy. Trzeba było zagrać na ostatni oddech, zanim zrobił to Biały.',
		many: 'Biały uciekł i ma teraz {count} oddechów. Trzeba było zagrać na ostatni oddech, zanim zrobił to Biały.',
		other:
			'Biały uciekł i ma teraz {count} oddechu. Trzeba było zagrać na ostatni oddech, zanim zrobił to Biały.'
	},
	'learn.why.leftAlone': 'Biały zagrał na ostatni oddech twojego kamienia. Kamień jest zbity.',
	'learn.why.leftInAtari': 'Twój kamień był w atari i Biały go zbił. Daj mu więcej oddechów.',
	'learn.why.lastLiberty': {
		one: 'Jeszcze nie: białe kamienie mają jeszcze jeden oddech. Zagraj dokładnie tam.',
		few: 'Jeszcze nie: białe kamienie mają jeszcze {count} oddechy.',
		many: 'Jeszcze nie: białe kamienie mają jeszcze {count} oddechów.',
		other: 'Jeszcze nie: białe kamienie mają jeszcze {count} oddechu.'
	},
	'learn.why.notYet': 'To jeszcze nie rozwiązuje zadania. Zobacz, jak to działa.',
	'learn.show.stone': 'To jest sam kamień. Znajdź wolne punkty tuż obok niego.',
	'learn.show.diagonal': 'Po skosie się nie liczy. Tylko prosto: w górę, w dół, w lewo i w prawo.',
	'learn.show.far': 'To za daleko. Oddech jest tuż obok kamienia.',
	'learn.show.left': {
		one: 'Brakuje jeszcze jednego.',
		few: 'Brakuje jeszcze {count}.',
		many: 'Brakuje jeszcze {count}.',
		other: 'Brakuje jeszcze {count}.'
	},
	'learn.show.allOf': {
		one: 'Wszystkie znalezione: jeden oddech.',
		few: 'Wszystkie znalezione: {count} oddechy.',
		many: 'Wszystkie znalezione: {count} oddechów.',
		other: 'Wszystkie znalezione: {count} oddechu.'
	},
	'learn.1-1.ask': 'Postaw czarny kamień na planszy.',
	'learn.1-1.intro':
		'Grają dwie osoby: Czarny i Biały na zmianę stawiają po jednym kamieniu. Ty grasz czarnymi.',
	'learn.1-1.tip': 'Kliknij tam, gdzie krzyżują się dwie linie.',
	'learn.1-2.ask': 'Pokaż wszystkie oddechy czarnego kamienia.',
	'learn.1-2.intro':
		'Każdy kamień potrzebuje powietrza. Wolne punkty tuż obok niego nazywamy oddechami.',
	'learn.1-2.tip': 'Od kamienia idź o jeden krok wzdłuż każdej linii.',
	'learn.1-2.end': '4 oddechy na środku, 3 przy brzegu, tylko 2 w rogu. Przy brzegu jest ciasno!',
	'learn.1-3.ask': 'Zbij biały kamień.',
	'learn.1-3.intro': 'Kamień, który nie ma już żadnego oddechu, zostaje zbity i schodzi z planszy.',
	'learn.1-3.tip': 'Gdzie biały kamień ma jeszcze powietrze?',
	'learn.1-4.ask': 'Zbij dwa białe kamienie.',
	'learn.1-4.intro': 'Kamienie stojące obok siebie trzymają się razem. Mają wspólne oddechy.',
	'learn.1-4.tip': 'Te dwa kamienie mają razem już tylko jeden oddech.',
	'learn.1-5.ask': 'Uratuj swój kamień: daj mu 3 oddechy.',
	'learn.1-5.intro':
		'Kamień, który ma już tylko jeden oddech, jest w atari. Można go zbić następnym ruchem.',
	'learn.1-5.tip': 'Zagraj na jego ostatni oddech. Wtedy oba kamienie będą trzymać się razem.',
	'learn.1-6.ask': 'Oba są w atari, a ruch należy do ciebie. Zbij biały kamień!',
	'learn.1-6.intro':
		'Zbicie często też ratuje: tam, gdzie stał biały kamień, twój kamień znów ma miejsce.',
	'learn.1-6.tip': 'Znajdź ostatni oddech kamienia między twoimi kamieniami.',
	'learn.1-6.ran':
		'Twój kamień wyszedł z atari, ale teraz Biały też uratował swój. Zbicie załatwia obie rzeczy naraz.',
	'learn.yes': 'Tak',
	'learn.no': 'Nie',
	'learn.black': 'Czarny',
	'learn.white': 'Biały',
	'learn.points': '{n} pkt',
	'learn.pass': 'Pas',
	'learn.whitePassed': 'Biały pasuje.',
	'learn.thinking': 'KataGo myśli …',
	'learn.noKataGo':
		'KataGo teraz nie liczy, na przykład dlatego, że trwa twoja partia na KGS. Dlatego brakuje mapy.',
	'learn.why.cutBoth':
		'Przecięte! Biały mógł uratować tylko jeden kamień. Ten świecący ma już tylko jeden oddech. Zbij go.',
	'learn.why.joined':
		'Biały połączył oba kamienie. Zagraj dokładnie między nimi, zanim zrobi to Biały.',
	'learn.why.connected':
		'Połączone! Twoje kamienie tworzą teraz jedną grupę i mają wspólne wszystkie oddechy.',
	'learn.why.cutOff': 'Biały zagrał pomiędzy. Twoje dwa kamienie są teraz rozcięte.',
	'learn.why.lives': 'Udało się! Twoja grupa dostanie dwa oczy, cokolwiek zrobi Biały. Grupa żyje.',
	'learn.why.killed':
		'Brawo! Cokolwiek zrobi Biały, nie ma już miejsca na dwa oczy. Biała grupa jest martwa.',
	'learn.why.died':
		'Biały zagrał do środka. Teraz nie ma dość miejsca na dwa oczy i twoja grupa jest martwa.',
	'learn.why.itLives': 'Biały zajął kluczowy punkt i teraz dostanie dwa oczy. Grupa żyje.',
	'learn.why.closed': {
		one: 'Zamknięte! W granicy nie ma już luki. Masz {count} punkt terytorium.',
		few: 'Zamknięte! W granicy nie ma już luki. Masz {count} punkty terytorium.',
		many: 'Zamknięte! W granicy nie ma już luki. Masz {count} punktów terytorium.',
		other: 'Zamknięte! W granicy nie ma już luki. Masz {count} punktu terytorium.'
	},
	'learn.why.cameIn':
		'Biały stoi teraz w luce twojej granicy. Stamtąd wejdzie na twoje terytorium.',
	'learn.why.closedSmall': {
		one: 'Też zamknięte, ale o jeden punkt terytorium mniej. Zagraj dokładnie w lukę.',
		few: 'Też zamknięte, ale o {count} punkty terytorium mniej. Zagraj dokładnie w lukę.',
		many: 'Też zamknięte, ale o {count} punktów terytorium mniej. Zagraj dokładnie w lukę.',
		other: 'Też zamknięte, ale o {count} punktu terytorium mniej. Zagraj dokładnie w lukę.'
	},
	'learn.2-1.ask': 'Połącz swoje dwa kamienie.',
	'learn.2-1.intro': 'Połączone kamienie trzymają się razem. Osobno łatwiej je zbić.',
	'learn.2-1.tip': 'Między nimi jest dokładnie jeden wolny punkt.',
	'learn.2-2.ask': 'Rozetnij dwa białe kamienie i zbij jeden.',
	'learn.2-2.intro':
		'Kamienie stojące po skosie nie są jeszcze połączone. Właśnie tam można je przeciąć.',
	'learn.2-2.tip': 'Jeden punkt dotyka obu białych kamieni.',
	'learn.2-3.ask': 'Spróbuj zagrać w środek białych kamieni.',
	'learn.2-3.intro': 'Jest pewien rodzaj ruchu, który jest zabroniony. Spróbuj!',
	'learn.2-3.tip': 'Ten punkt jest ze wszystkich stron otoczony przez Białego.',
	'learn.2-3.done':
		'Nie da się! Twój kamień nie miałby tam żadnego oddechu. Takie ruchy są zabronione.',
	'learn.2-3.wrong': 'Tu można zagrać. Znajdź punkt otoczony białymi ze wszystkich stron.',
	'learn.2-4.ask': 'Zbij trzy białe kamienie w rogu.',
	'learn.2-4.intro':
		'Jeden wyjątek: jeśli twój ruch coś zbija, możesz zagrać także na punkt bez oddechu.',
	'learn.2-4.tip': 'Białym kamieniom został już tylko punkt w rogu.',
	'learn.2-5.ask': 'Biały właśnie zbił tam twój kamień. Odbij od razu!',
	'learn.2-5.intro':
		'Dwa kamienie mogłyby się tu zbijać nawzajem w nieskończoność. To nazywa się ko.',
	'learn.2-5.tip': 'Zagraj na pusty punkt między czterema białymi kamieniami.',
	'learn.2-5.done':
		'Nie od razu! W ko musisz najpierw zagrać gdzie indziej. Inaczej trwałoby to w tę i z powrotem bez końca.',
	'learn.2-5.wrong': 'Spróbuj dokładnie tam, gdzie stał twój kamień.',
	'learn.2-6.ask': 'Ko! Najpierw zagraj gdzie indziej: zagroź białemu kamieniowi na dole.',
	'learn.2-6.intro':
		'Jeśli czymś zagrozisz gdzie indziej, Biały zwykle tam odpowiada. Potem możesz odbić w ko.',
	'learn.2-6.tip': 'Odbierz oddech białemu kamieniowi na dole.',
	'learn.2-6.threat':
		'Atari! Biały ratuje kamień. Teraz sytuacja na planszy jest inna – możesz odbić.',
	'learn.2-6.wrong': 'To jeszcze nie zagraża białemu kamieniowi na dole. Zagraj tuż obok niego.',
	'learn.2-6.back': 'Teraz odbij w ko.',
	'learn.2-6.done': 'Odbite! Teraz Biały nie może od razu odbić i musi najpierw znaleźć groźbę.',
	'learn.2-6.wrongBack': 'Zagraj na pusty punkt między czterema białymi kamieniami na górze.',
	'learn.3-1.ask': 'Kliknij oko czarnej grupy.',
	'learn.3-1.intro':
		'Wolny punkt całkowicie otoczony twoimi połączonymi kamieniami nazywamy okiem.',
	'learn.3-1.tip': 'Oko leży w środku grupy.',
	'learn.3-1.wrong':
		'To nie jest oko. Znajdź wolny punkt, który Czarny otacza ze wszystkich stron.',
	'learn.3-1.end': 'Zgadza się. Biały nie może zagrać w oko, dopóki grupa ma oddechy na zewnątrz.',
	'learn.3-1a.ask': 'Zbij białą grupę. Ma tylko jedno oko.',
	'learn.3-1a.intro':
		'Teraz ty atakujesz. Na początku białe kamienie mają jedno oko i dwa oddechy na zewnątrz. Świecące punkty to ich oddechy.',
	'learn.3-1a.tip': 'Najpierw zamknij oddechy na zewnątrz.',
	'learn.3-1a.one': 'Dobrze. Teraz Biały ma na zewnątrz już tylko jeden oddech.',
	'learn.3-1a.more': 'Zamknij też ostatni oddech na zewnątrz.',
	'learn.3-1a.two': 'Teraz białym kamieniom zostało już tylko oko.',
	'learn.3-1a.last': 'Teraz zagraj w oko.',
	'learn.3-1a.end': 'Zbite! W końcu oko to tylko jeden oddech. Kto je wypełni, zbija grupę.',
	'learn.3-1a.wrong': 'To nie odbiera białym kamieniom żadnego oddechu. Zagraj tuż obok nich.',
	'learn.3-1a.tip2': 'Jeden oddech na zewnątrz jest jeszcze wolny.',
	'learn.3-1a.tip3': 'Na zewnątrz wszystko jest zamknięte. Ostatni oddech to oko.',
	'learn.3-1a.wrongLast': 'Białe kamienie mają już tylko jeden oddech: swoje oko.',
	'learn.3-1a.early': {
		one: 'Za wcześnie: twój kamień nie miałby tam oddechu, a białe kamienie mają jeszcze jeden na zewnątrz.',
		few: 'Za wcześnie: twój kamień nie miałby tam oddechu, a białe kamienie mają jeszcze {count} na zewnątrz.',
		many: 'Za wcześnie: twój kamień nie miałby tam oddechu, a białe kamienie mają jeszcze {count} na zewnątrz.',
		other:
			'Za wcześnie: twój kamień nie miałby tam oddechu, a białe kamienie mają jeszcze {count} na zewnątrz.'
	},
	'learn.3-1b.ask': 'Zagraj w oko w rogu.',
	'learn.3-1b.intro':
		'Ta biała grupa ma dwa oczy. Grupa, której nikt już nie może zbić, żyje. Sprawdź, czy uda ci się wejść do środka.',
	'learn.3-1b.tip': 'Oko w rogu jest na górze po lewej.',
	'learn.3-1b.first':
		'Zabronione: twój kamień nie miałby tam oddechu i niczego nie zbija – grupa ma jeszcze drugie oko.',
	'learn.3-1b.wrong': 'Zagraj w oko w rogu, na samej górze po lewej.',
	'learn.3-1b.second': 'Teraz spróbuj z drugim okiem.',
	'learn.3-1b.end':
		'Też zabronione. Nie możesz zagrać w żadne z oczu osobno, a w oba naraz się nie da. Dlatego ta grupa żyje na zawsze.',
	'learn.3-1b.tip2': 'Drugie oko jest tuż obok pierwszego.',
	'learn.3-1b.wrongSecond': 'Zagraj w drugie oko, tuż po prawej.',
	'learn.3-2.ask': 'Czy ta czarna grupa żyje?',
	'learn.3-2.intro':
		'Z zewnątrz jest całkowicie otoczona. W środku ma dwa oczy. Grupa, której nikt już nie może zbić, żyje.',
	'learn.3-2.tip': 'Biały musiałby wypełnić oba oczy jednocześnie.',
	'learn.3-2.yes':
		'Zgadza się! Biały nie może zagrać w żadne oko: drugie zawsze pozostaje wolne. Grupa żyje.',
	'learn.3-2.no':
		'Żyje! Jeśli Biały zagra w jedno oko, Czarny ma jeszcze drugie. Dlatego Biały w ogóle nie może tam zagrać.',
	'learn.3-3.ask': 'Czy świecący punkt to prawdziwe oko?',
	'learn.3-3.intro':
		'Oko jest prawdziwe tylko wtedy, gdy kamienie wokół niego naprawdę są połączone.',
	'learn.3-3.tip': 'Czy czarny kamień na górze po lewej jest połączony z pozostałymi?',
	'learn.3-3.real': 'Prawdziwe oko',
	'learn.3-3.false': 'Fałszywe oko',
	'learn.3-3.yes':
		'Zgadza się, jest fałszywe. Lewy kamień nie jest połączony z pozostałymi i Biały może go tam zbić.',
	'learn.3-3.no':
		'Zobacz, co robi Biały: lewy kamień nie jest połączony z pozostałymi i zostaje zbity. Oko jest fałszywe.',
	'learn.3-3a.ask': 'Czy żyje?',
	'learn.3-3a.intro':
		'Spójrz na czarne kamienie w trzech rogach. Przy każdym pytaniu ruch ma Biały. Uważaj na oczy: która grupa żyje, a która jest martwa?',
	'learn.3-3a.tip': 'Policz prawdziwe oczy każdej grupy.',
	'learn.3-3a.lives': 'Żyje',
	'learn.3-3a.dead': 'Martwa',
	'learn.3-3a.q1': 'Lewy górny róg – ruch ma Biały. Czy ta grupa żyje?',
	'learn.3-3a.yes1':
		'Zgadza się, żyje: ma dwa prawdziwe oczy, a Biały nie może zagrać w żadne z nich.',
	'learn.3-3a.no1': 'Żyje: ma dwa prawdziwe oczy, a Biały nie może zagrać w żadne z nich.',
	'learn.3-3a.q2': 'Prawy górny róg – ruch ma Biały. Czy ta grupa żyje?',
	'learn.3-3a.yes2':
		'Zgadza się, jest martwa: ma tylko jedno oko. Biały gra najpierw na zewnątrz, potem w oko.',
	'learn.3-3a.no2':
		'Jest martwa: przy tylko jednym oku Biały gra najpierw na zewnątrz, a potem w oko.',
	'learn.3-3a.q3': 'Prawy dolny róg – ruch ma Biały. Czy ta grupa żyje?',
	'learn.3-3a.yes3':
		'Zgadza się, jest martwa: lewe oko jest fałszywe – dwa kamienie obok niego nie należą do grupy. Biały gra w nie i zbija oba, wtedy zostaje tylko jedno oko.',
	'learn.3-3a.no3':
		'Jest martwa: lewe oko jest fałszywe – dwa kamienie obok niego nie należą do grupy. Biały gra w nie i zbija oba, wtedy zostaje tylko jedno oko.',
	'learn.nextMove': 'Następny ruch ›',
	'learn.3-4.ask': 'Uratuj swoją grupę: zrób dwa oczy.',
	'learn.3-4.intro':
		'Przestrzeń z trzech punktów w rzędzie. Kto pierwszy zagra na właściwy punkt, wygrywa.',
	'learn.3-4.tip': 'Tylko jeden z trzech punktów dzieli przestrzeń na dwa oczy.',
	'learn.3-5.ask': 'Teraz na odwrót: nie pozwól Białemu zrobić dwóch oczu.',
	'learn.3-5.intro': 'Zagraj na punkt, który Biały chciałby zająć.',
	'learn.3-5.tip': 'Gdzie zagrałby Biały, żeby podzielić przestrzeń?',
	'learn.3-6.ask': 'Czy Czarny musi tu jeszcze zagrać, żeby żyć?',
	'learn.3-6.intro':
		'Cztery punkty w rzędzie. Żeby niczego nie marnować, graj tylko tam, gdzie musisz.',
	'learn.3-6.tip': 'Co zrobisz, jeśli Biały zagra na jeden z dwóch środkowych punktów?',
	'learn.3-6.yes':
		'Zgadza się! Jeśli Biały zagra na jeden środkowy punkt, ty zajmiesz drugi. Grupa już żyje.',
	'learn.3-6.no':
		'Nie trzeba: jeśli Biały zagra na jeden środkowy punkt, ty zajmiesz drugi. Grupa już żyje.',
	'learn.3-7.ask': 'Czy Czarny może jeszcze uratować tę grupę?',
	'learn.3-7.intro': 'Znowu cztery punkty, ale tym razem w kwadracie.',
	'learn.3-7.tip': 'Spróbuj w myślach: czy po twoim ruchu są dwa oddzielne oczy?',
	'learn.3-7.yes':
		'Zgadza się, jest martwa. Gdziekolwiek zagra Czarny, Biały zajmie punkt naprzeciwko po skosie.',
	'learn.3-7.no':
		'Niestety nie. Gdziekolwiek zagra Czarny, Biały zajmie punkt naprzeciwko po skosie. Kwadrat jest martwy.',
	'learn.3-8.ask': 'Uratuj otoczoną grupę.',
	'learn.3-8.intro': 'Większa plansza, ta sama idea: jeden punkt najlepiej dzieli przestrzeń.',
	'learn.3-8.tip': 'Który punkt dotyka najwięcej innych wolnych punktów?',
	'learn.4-1.ask': 'Kliknij wszystkie terytoria Czarnego.',
	'learn.4-1.intro':
		'Wolne punkty otoczone tylko przez jeden kolor to terytorium. Na koniec każdy z nich liczy się jako jeden punkt.',
	'learn.4-1.tip': 'Czarny ma dwa terytoria: jedno na górze, jedno na dole.',
	'learn.4-1.wrong':
		'Ten punkt nie należy do Czarnego. Znajdź wolne punkty, których dotykają tylko czarne kamienie.',
	'learn.4-1.end': 'Zgadza się. Czarny ma tu 9 i 15 punktów, razem 24.',
	'learn.4-2.ask': 'Zamknij swoją granicę.',
	'learn.4-2.intro':
		'Twoje terytorium jest po lewej, terytorium Białego po prawej. Ale w twoim murze jest jeszcze luka.',
	'learn.4-2.tip': 'Prześledź czarny mur z góry na dół.',
	'learn.4-3.ask': 'Kliknij wszystkie martwe kamienie.',
	'learn.4-3.intro':
		'Kamienie na terytorium przeciwnika, które nie mogą już żyć, są martwe. Na koniec po prostu zdejmuje się je z planszy.',
	'learn.4-3.tip': 'Po jednym kamieniu każdego koloru leży samotnie na terytorium przeciwnika.',
	'learn.4-3.wrong':
		'To nie jest martwy kamień. Znajdź kamienie leżące samotnie na terytorium przeciwnika.',
	'learn.4-3.end': 'Zgadza się. Martwe kamienie liczą się jak zbite: jeden punkt dla przeciwnika.',
	'learn.fill.tapDead': 'Zdejmij martwe kamienie z planszy: kliknij je.',
	'learn.fill.placeBlack': {
		one: 'Włóż jeńca Czarnego na terytorium Białego.',
		few: 'Włóż {count} jeńców Czarnego na terytorium Białego, jednego po drugim.',
		many: 'Włóż {count} jeńców Czarnego na terytorium Białego, jednego po drugim.',
		other: 'Włóż {count} jeńca Czarnego na terytorium Białego, jednego po drugim.'
	},
	'learn.fill.placeWhite': {
		one: 'Włóż jeńca Białego na terytorium Czarnego.',
		few: 'Włóż {count} jeńców Białego na terytorium Czarnego, jednego po drugim.',
		many: 'Włóż {count} jeńców Białego na terytorium Czarnego, jednego po drugim.',
		other: 'Włóż {count} jeńca Białego na terytorium Czarnego, jednego po drugim.'
	},
	'learn.fill.count': 'Wolne punkty na terytorium – Czarny: {black} pkt, Biały: {white} pkt',
	'learn.fill.notTheirs':
		'Nie tutaj: jeńców wkłada się na terytorium przeciwnika. Znajdź tam wolny punkt.',
	'learn.fill.taken': 'Tu już stoi kamień. Znajdź wolny punkt.',
	'learn.fill.notDead':
		'Ten kamień nie jest martwy. Martwe kamienie leżą samotnie na terytorium przeciwnika.',
	'learn.fill.dead': 'Zdjęty: martwy kamień trafia do jeńców.',
	'learn.fill.placed': 'Dobrze.',
	'learn.prisoners.black': {
		one: 'Zbite przez Czarnego: 1',
		few: 'Zbite przez Czarnego: {count}',
		many: 'Zbite przez Czarnego: {count}',
		other: 'Zbite przez Czarnego: {count}'
	},
	'learn.prisoners.white': {
		one: 'Zbite przez Białego: 1',
		few: 'Zbite przez Białego: {count}',
		many: 'Zbite przez Białego: {count}',
		other: 'Zbite przez Białego: {count}'
	},
	'learn.4-3a.ask': 'Włóż jeńców na terytorium Białego.',
	'learn.4-3a.intro':
		'Zbite kamienie leżą obok planszy. Na koniec wkładasz je na terytorium przeciwnika. Każdy z nich wypełnia tam jeden wolny punkt.',
	'learn.4-3a.tip': 'Terytorium Białego jest po prawej.',
	'learn.4-3a.end':
		'Gotowe. Biały ma teraz {white} pkt zamiast {before}, Czarny {black}. Gdyby Czarny zamiast tego dodał {count} jeńców do swoich punktów – {blackSum} do {whiteSum} –, różnica byłaby taka sama: {lead} pkt.',
	'learn.4-4.ask': 'Rozegraj partię do końca.',
	'learn.4-4.intro':
		'Na górze i na dole granice są jeszcze otwarte. Zamknij je. Gdy ruch nic już nie daje, pasujesz. Gdy obie strony spasują, partia się kończy.',
	'learn.4-4.tip':
		'Zagraj przy górnej lub dolnej krawędzi, tam gdzie spotykają się Czarny i Biały.',
	'learn.4-4.done':
		'Koniec: obie strony spasowały. Na planszy Czarny ma {black} pkt, Biały {white}.',
	'learn.4-4.end':
		'W prawdziwych partiach pojedyncze punkty między Czarnym a Białym często zostają puste. Nie należą do nikogo i się nie liczą.',
	'learn.4-4.open':
		'Obie strony spasowały, ale coś jest jeszcze otwarte: granica albo kamień, który można zbić.',
	'learn.4-5.ask': 'Policz: ile punktów ma Czarny?',
	'learn.4-5.intro':
		'Terytorium i zbite kamienie liczą się razem. Biały dostaje dodatkowo 6,5 punktu, bo Czarny mógł zacząć. To nazywa się komi.',
	'learn.4-5.tip': 'Najpierw policz wolne punkty Czarnego, potem dodaj zbite kamienie.',
	'learn.4-5.count': 'Czarny zbił {black}, Biały {white}. Komi dla Białego: {komi}.',
	'learn.4-5.yes': 'Zgadza się: 25 punktów terytorium i 2 zbite kamienie, razem 27.',
	'learn.4-5.no': 'Nie całkiem. To 25 punktów terytorium i 2 zbite kamienie, razem 27.',
	'learn.4-5.who': 'Biały ma 20 punktów terytorium i 1 zbity kamień. Kto wygrywa z komi?',
	'learn.4-5.yesWho': 'Zgadza się! Biały ma 21 + 6,5 = 27,5 i wygrywa o pół punktu.',
	'learn.4-5.noWho': 'Nie zapomnij o komi: 21 + 6,5 = 27,5. Biały wygrywa o pół punktu.',
	'learn.4-5a.ask': 'Wszyscy jeńcy są na miejscu. Ile wolnych punktów ma Czarny?',
	'learn.4-5a.intro':
		'Tak liczy się przy prawdziwej planszy: najpierw zdejmuje się martwe kamienie, potem każda strona wkłada swoich jeńców na terytorium przeciwnika, a na koniec liczy się wolne punkty.',
	'learn.4-5a.tip': 'Martwe kamienie leżą samotnie na terytorium przeciwnika.',
	'learn.4-5a.yes': 'Zgadza się.',
	'learn.4-5a.no': 'Policz jeszcze raz, tylko wolne punkty na terytorium Czarnego.',
	'learn.4-5a.who': 'Biały dostaje dodatkowo {komi} pkt komi. Kto wygrywa?',
	'learn.4-5a.yesWho': 'Zgadza się, wygrywa Biały.',
	'learn.4-5a.noWho': 'Wygrywa Biały: dodaj {komi} pkt komi do wolnych punktów Białego.',
	'learn.4-5a.end':
		'Biały wygrywa o {lead} pkt. Wychodzi to samo co w zadaniu 4-5 z terytorium i jeńcami: Czarny {blackSum}, Biały {whiteSum} z komi. Zbity kamień to jeden punkt. Martwy kamień przynosi swój punkt na terytorium i dodatkowo trafia do jeńców.',
	'learn.5-1.ask': 'Otocz 9 świecących punktów jak najmniejszą liczbą kamieni.',
	'learn.5-1.intro':
		'Gdzie najłatwiej zrobić terytorium? Spróbuj w rogu, przy brzegu i na środku. Kliknij jeden ze swoich kamieni, aby go z powrotem zabrać.',
	'learn.5-1.tip': 'Brzeg ci pomaga: tam nie potrzeba płotu.',
	'learn.5-1.used': {
		one: '{count} kamień',
		few: '{count} kamienie',
		many: '{count} kamieni',
		other: '{count} kamienia'
	},
	'learn.5-1.best': {
		one: 'Otoczone {count} kamieniem – mniej się nie da.',
		few: 'Otoczone {count} kamieniami – mniej się nie da.',
		many: 'Otoczone {count} kamieniami – mniej się nie da.',
		other: 'Otoczone {count} kamienia – mniej się nie da.'
	},
	'learn.5-1.more': {
		one: 'Otoczone {count} kamieniem. Wystarczy też {best}.',
		few: 'Otoczone {count} kamieniami. Wystarczy też {best}.',
		many: 'Otoczone {count} kamieniami. Wystarczy też {best}.',
		other: 'Otoczone {count} kamienia. Wystarczy też {best}.'
	},
	'learn.5-1.end':
		'Dla tych samych 9 punktów: 6 kamieni w rogu, 9 przy brzegu, 12 na środku. Dlatego partie zaczynają się zwykle w rogach.',
	'learn.5-2.ask': 'Gdzie ten czarny mur pomaga bardziej?',
	'learn.5-2.intro': 'Mur działa daleko poza swoimi kamieniami. Nazywa się to wpływem.',
	'learn.5-2.tip': 'Z jednej strony jest dużo wolnego miejsca, z drugiej Biały już trzyma brzeg.',
	'learn.5-2.left': 'W lewo, w stronę brzegu',
	'learn.5-2.right': 'W prawo, w stronę środka',
	'learn.5-2.yes':
		'Zgadza się! Po lewej Biały stoi już przy brzegu. Po prawej jest dużo wolnego miejsca – tam mur pomaga bardziej.',
	'learn.5-2.no':
		'Raczej w prawo: po lewej Biały stoi już przy brzegu. Po prawej jest dużo wolnego miejsca – tam mur pomaga bardziej.',
	'learn.5-3.ask': 'Brzeg czy środek? Kliknij A lub B i porównaj.',
	'learn.5-3.intro':
		'A jest przy brzegu, B na środku. Przy brzegu łatwiej o terytorium, na środku raczej o wpływ. Nie ma złej odpowiedzi.',
	'learn.5-3.tip': 'Kliknij oba, jeden po drugim, i zobacz, jak zmienia się mapa.',
	'learn.5-3.a': 'Tak KataGo ocenia planszę po A: lewy brzeg robi się raczej czarny.',
	'learn.5-3.b':
		'Tak KataGo ocenia planszę po B: środek robi się raczej czarny, ale niewiele z tego jest już pewne.',
	'learn.5-3.even': 'KataGo uważa oba za mniej więcej równie dobre.',
	'learn.5-3.aBetter': {
		one: 'KataGo uważa A za lepsze o około {count} punkt.',
		few: 'KataGo uważa A za lepsze o około {count} punkty.',
		many: 'KataGo uważa A za lepsze o około {count} punktów.',
		other: 'KataGo uważa A za lepsze o około {count} punktu.'
	},
	'learn.5-3.bBetter': {
		one: 'KataGo uważa B za lepsze o około {count} punkt.',
		few: 'KataGo uważa B za lepsze o około {count} punkty.',
		many: 'KataGo uważa B za lepsze o około {count} punktów.',
		other: 'KataGo uważa B za lepsze o około {count} punktu.'
	},
	'learn.finished':
		'Udało się! Znasz zasady i możesz rozegrać swoją pierwszą partię. Miłej zabawy!',
	'learn.goReplay': 'Oglądaj słynne partie',
	'learn.goPlay': 'Graj na KGS',
	'learn.2-2.tip2': 'Zagraj na ostatni oddech świecącego kamienia.',
	'learn.2-6.tip2': 'Zagraj na świecący punkt: wcześniej stał tam twój kamień.',
	'learn.4-5.tip2': 'Dla Białego dodaj terytorium, zbity kamień i komi.',
	'learn.4-4.more':
		'Biały odpowiedział. Sprawdź, czy na górze lub na dole coś jest jeszcze otwarte.',
	'learn.4-4.shut':
		'Wszystkie granice są zamknięte. Żaden ruch nie daje już punktów: możesz spasować.',
	'learn.map': 'Tak KataGo ocenia planszę. Większe kwadraty są pewniejsze.',
	'learn.cursor': 'Kolumna {x}, rząd {y}: {what}',
	'learn.cursor.empty': 'wolny',
	'learn.cursor.lit': 'wolny, świecący',
	'learn.cursor.black': 'czarny kamień',
	'learn.cursor.white': 'biały kamień',
	'learn.keys': 'Plansza do go. Poruszaj się strzałkami, graj klawiszem Enter.',
	'learn.word.liberty': 'Oddech: wolny punkt tuż obok kamienia.',
	'learn.word.captured': 'Zbity: kamień bez oddechu schodzi z planszy.',
	'learn.word.atari': 'Atari: został tylko jeden oddech.',
	'learn.word.ko': 'Ko: kamienia nie można od razu odbić.',
	'learn.word.eye': 'Oko: wolny punkt całkowicie otoczony kamieniami jednej grupy.',
	'learn.word.alive': 'Grupa żyje, gdy nikt już nie może jej zbić. W przeciwnym razie jest martwa.',
	'learn.word.territory': 'Terytorium: wolne punkty otoczone tylko przez jeden kolor.',
	'learn.word.komi': 'Komi: 6,5 punktu dodatkowo dla Białego.',
	'learn.word.influence': 'Wpływ: działanie kamieni na pustą planszę.',
	'learn.6-1.ask': 'Zbić czy ratować?',
	'learn.6-1.intro':
		'Dwie grupy są w niebezpieczeństwie: dwa czarne kamienie i dwa białe. Masz jeden ruch.',
	'learn.6-1.tip': 'Jeden ruch może zrobić obie rzeczy: zbić i uratować.',
	'learn.6-1.ran':
		'Uratowane – ale teraz Biały też ratuje swoje kamienie. Zbicie załatwiłoby obie rzeczy.',
	'learn.6-2.ask': 'Czy ta grupa może żyć?',
	'learn.6-2.intro':
		'Czarna grupa przy brzegu ma miejsce na dwa oczy – jeśli znajdziesz właściwy punkt.',
	'learn.6-2.tip': 'Podziel wolne miejsce na dwa oczy.',
	'learn.6-2.again': 'A tutaj, przy innym brzegu?',
	'learn.6-3.ask': 'Grać dalej czy spasować?',
	'learn.6-3.intro':
		'Dwie prawie skończone plansze. Na jednej Biały może jeszcze wejść, na drugiej wszystko jest zamknięte.',
	'learn.6-3.tip': 'Szukaj dziury w czarnym murze.',
	'learn.6-3.board': 'Plansza {n}',
	'learn.6-3.pick': 'Na której planszy musisz jeszcze zagrać?',
	'learn.6-3.closed':
		'Tu wszystko jest zamknięte: Biały nigdzie nie wejdzie. Tutaj można spasować.',
	'learn.6-3.close': 'Zgadza się, tu jest jeszcze dziura. Zamknij granicę.',
	'learn.6-4.ask': 'Rozegraj partię do końca i policz.',
	'learn.6-4.intro':
		'Prawie skończona partia. Zamknij otwarte miejsca na granicy, potem obie strony pasują. Następnie zdejmujesz martwe kamienie, wkładasz jeńców i liczysz – z komi.',
	'learn.6-4.tip': 'Spójrz na brzeg: gdzie czarny mur ma dziurę?',
	'learn.6-4.count': 'Wszyscy jeńcy są na miejscu. Ile wolnych punktów ma Czarny?',
	'learn.6-4.yes': 'Zgadza się.',
	'learn.6-4.no': 'Policz jeszcze raz, tylko wolne punkty na terytorium Czarnego.',
	'learn.6-4.who': 'Biały dostaje dodatkowo {komi} pkt komi. Kto wygrywa?',
	'learn.6-4.yesWho': 'Zgadza się, wygrywa Biały – o włos.',
	'learn.6-4.noWho': 'Wygrywa Biały: dodaj {komi} pkt komi do wolnych punktów Białego.',
	'learn.6-4.end':
		'Gotowe! Biały wygrywa o {lead} pkt. Liczone z terytorium i jeńcami: Czarny {blackSum}, Biały {whiteSum} z komi. Teraz potrafisz rozegrać partię do końca i ją policzyć.',
	'learn.exam.ownTerritory':
		'To twoje własne terytorium: kamień tutaj kosztuje cię punkt. Cofnij go.',
	'learn.exam.notHere':
		'Ten ruch niczego nie zamyka. Cofnij go i zamknij otwarte miejsca na granicy.',
	'learn.exam.takeBack': 'Najpierw cofnij swój ostatni ruch.',
	'learn.exam.stillOpen': 'Jeszcze nie pasuj: coś na granicy jest jeszcze otwarte.',
	'learn.exam.bothPassed': 'Obie strony spasowały. Teraz liczymy.',
	'learn.exam.closed': 'Dobrze, to jest zamknięte.',
	'learn.exam.whiteIn': 'Biały wchodzi w drugie otwarte miejsce. Co teraz?',
	'learn.exam.undone': 'Cofnięto.',
	'learn.exam.over': 'Partia skończona.',
	'learn.exam.pass': 'Pas',
	'learn.exam.undo': 'Cofnij',
	'learn.new': 'Nowe',
	'learn.pool.capture.ask': 'Zbij biały kamień.',
	'learn.pool.capture.intro': 'Biały kamień ma już tylko jeden oddech.',
	'learn.pool.capture.tip': 'Odbierz mu ostatni oddech.',
	'learn.pool.save.ask': 'Uratuj swój kamień.',
	'learn.pool.save.intro': 'Twój kamień ma już tylko jeden oddech: jest w atari.',
	'learn.pool.save.tip': 'Przedłuż tam, gdzie zyska nowe oddechy.',
	'learn.pool.connect.ask': 'Połącz swoje dwa kamienie.',
	'learn.pool.connect.intro': 'Dwa czarne kamienie stoją blisko siebie. Biały chce je rozciąć.',
	'learn.pool.connect.tip': 'Zagraj między nimi.',
	'learn.pool.cut.ask': 'Zbij jeden z białych kamieni.',
	'learn.pool.cut.intro':
		'Dwa białe kamienie są połączone tylko po skosie. Jeśli je rozetniesz, Biały uratuje tylko jeden.',
	'learn.pool.cut.tip': 'Zagraj na punkt, w którym by się połączyły.',
	'learn.pool.both.ask': 'Zbić czy ratować?',
	'learn.pool.both.intro':
		'Dwie grupy są w niebezpieczeństwie: dwa czarne kamienie i dwa białe. Masz jeden ruch.',
	'learn.pool.both.tip': 'Jeden ruch może zrobić obie rzeczy: zbić i uratować.',
	'learn.pool.live.ask': 'Zrób dwa oczy.',
	'learn.pool.live.intro':
		'Twoja grupa jest otoczona. W środku jest miejsce na dwa oczy – jeśli znajdziesz właściwy punkt.',
	'learn.pool.live.tip': 'Zagraj na punkt, który dotyka wszystkich pozostałych wolnych punktów.',
	'learn.pool.kill.ask': 'Nie dopuść do dwóch oczu.',
	'learn.pool.kill.intro':
		'Biała grupa jest otoczona. W środku ma miejsce na oczy – zajmij jej najważniejszy punkt.',
	'learn.pool.kill.tip': 'Zagraj na punkt, który dotyka wszystkich pozostałych wolnych punktów.',
	'learn.pool.close.ask': 'Zamknij swoją granicę.',
	'learn.pool.close.intro':
		'Twoje terytorium jest prawie gotowe. Ale w czarnym murze jest jeszcze dziura.',
	'learn.pool.close.tip': 'Idź wzdłuż czarnego muru kamień po kamieniu.',
	'learn.pool.countEasy.ask': 'Ile punktów terytorium ma Czarny?',
	'learn.pool.countEasy.intro':
		'Granice są zamknięte. Policz wolne punkty, które otacza tylko Czarny.',
	'learn.pool.countEasy.tip': 'Licz rząd po rzędzie.',
	'learn.pool.countEasy.no': 'Policz jeszcze raz: tylko wolne punkty na terytorium Czarnego.',
	'learn.pool.countEasy.end': 'Dobrze policzone: Czarny ma {black} pkt terytorium.',
	'learn.pool.countMedium.ask': 'Wszyscy jeńcy są na miejscu. Ile wolnych punktów ma Czarny?',
	'learn.pool.countMedium.intro':
		'Najpierw każda strona wkłada swoich jeńców na terytorium przeciwnika, potem liczysz wolne punkty.',
	'learn.pool.countMedium.tip': 'Licz rząd po rzędzie.',
	'learn.pool.countMedium.no': 'Policz jeszcze raz: tylko wolne punkty na terytorium Czarnego.',
	'learn.pool.countMedium.end': 'Zgadza się: wolne punkty – Czarny {black}, Biały {white}.',
	'learn.pool.countHard.ask': 'Wszyscy jeńcy są na miejscu. Ile wolnych punktów ma Czarny?',
	'learn.pool.countHard.intro':
		'Martwe kamienie zdjąć, jeńców włożyć, policzyć – i nie zapomnij o komi.',
	'learn.pool.countHard.tip': 'Martwe kamienie leżą samotnie na terytorium przeciwnika.',
	'learn.pool.countHard.no': 'Policz jeszcze raz: tylko wolne punkty na terytorium Czarnego.',
	'learn.pool.countHard.end': 'Gotowe: Biały wygrywa o {lead} pkt.',
	'learn.pool.yes': 'Zgadza się.',
	'learn.pool.who': 'Biały dostaje dodatkowo {komi} pkt komi. Kto wygrywa?',
	'learn.pool.yesWho': 'Zgadza się, wygrywa Biały.',
	'learn.pool.noWho': 'Wygrywa Biały: dodaj {komi} pkt komi do wolnych punktów Białego.',
	'learn.round.title': 'Wszystko wymieszane',
	'learn.round.intro':
		'Pięć pozycji ze wszystkiego, co już znasz – bez mówienia, o co chodzi. Nie liczy się do twoich postępów.',
	'learn.round.easy': 'Łatwe',
	'learn.round.medium': 'Średnie',
	'learn.round.hard': 'Trudne',
	'learn.round.summary': 'Ukończono {solved} z {total}, {clean} bez podpowiedzi',
	'learn.round.missed': 'Przyjrzyj się jeszcze raz tym zadaniom:',
	'learn.round.again': 'Zobacz jeszcze raz',
	'learn.round.more': 'Kolejna runda',
	'learn.round.goOn': 'Co dalej:',
	'learn.fill.noStone':
		'Tu nie ma kamienia. Martwe kamienie leżą samotnie na terytorium przeciwnika.',
	'learn.fill.tipDead': 'Martwe kamienie leżą samotnie na terytorium przeciwnika.',
	'learn.fill.tipPlace': 'Jeńców wkłada się na terytorium przeciwnika – na wolny punkt.',
	'learn.fill.exam.ask': 'Policz.',
	'learn.fill.exam.intro':
		'Obie strony spasowały. Teraz zdejmujesz martwe kamienie, wkładasz jeńców i liczysz – z komi.',
	'learn.fill.exam.tip': 'Martwe kamienie leżą samotnie na terytorium przeciwnika.',
	'learn.fill.exam.end':
		'Gotowe! Biały wygrywa o {lead} pkt. Liczone z terytorium i jeńcami: Czarny {blackSum}, Biały {whiteSum} z komi. Teraz potrafisz rozegrać partię do końca i ją policzyć.'
};
