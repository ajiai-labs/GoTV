import type { game as de } from '../de/game.ts';
import type { PartialTranslation } from '../types.ts';

// Polish, machine-translated from en/game.ts (not proofread).
export const game: PartialTranslation<typeof de> = {
	// Shared
	'game.move': 'Ruch {move}',
	'game.more': 'Więcej',
	'game.color.white': 'Biały',
	'game.color.black': 'Czarny',

	// GameScreen
	'game.screen.over': 'Partia zakończona',
	'game.screen.overWithScore': 'Partia zakończona: {score}',
	'game.screen.closeWindow': 'Zamknij okno',
	'game.screen.ownWindow': 'Własne okno',
	'game.screen.ownWindowHint': 'Pokaż partię we własnym oknie, jak w CGoban',
	'game.screen.ownWindowRefused':
		'Przeglądarka nie otworzyła okna. Zezwól GoTV na wyskakujące okna i spróbuj ponownie.',
	'game.screen.back': 'Wstecz',
	'game.screen.board': 'Plansza',
	'game.screen.broadcast': 'Transmisja',
	'game.screen.live': 'Na żywo: {name}',
	'game.screen.analyze': 'Analizuj z KataGo',
	'game.screen.splitter': 'Powiększ lub pomniejsz planszę',
	'game.screen.splitterValue': 'Szerokość planszy {width} pikseli',
	'game.replay.discuss': 'Omów z przeciwnikiem',
	'game.review.tools': 'Narzędzie',
	'game.review.toolStone': 'Postaw kamień',
	'game.review.toolTriangle': 'Trójkąt',
	'game.review.toolSquare': 'Kwadrat',
	'game.review.toolCircle': 'Koło',
	'game.review.toolCross': 'Krzyżyk',
	'game.review.toolLabel': 'Litery',
	'game.review.giveTo': 'Przekaż kontrolę …',
	'game.review.give': 'Przekaż kontrolę',
	'game.review.takeBack': 'Odbierz kontrolę',
	'game.review.save': 'Zapisz w archiwum KGS',
	'game.review.saved': 'Zapisano w archiwum KGS',
	'game.review.saving': 'Zapisywanie …',
	'game.review.saveAgain': 'Zapisz ponownie',
	'game.review.saveFailed': 'Nie zapisano – KGS nie potwierdził.',
	'game.review.youControl': 'Masz kontrolę: wszyscy tutaj widzą twoje ruchy i nawigację.',
	'game.review.control': 'Kontrola: {name}',
	'game.screen.waiting':
		'Czekamy na gracza {name}. Jeśli przeciwnik jest online, KGS go powiadomił i partia toczy się dalej tutaj. Jeśli nie przyjdzie, zamknij ją i spróbuj ponownie później.',
	'game.screen.closeWaiting': 'Zamknij partię …',
	'game.screen.adjourned':
		'Partia odroczona – KGS przerwał ją po zerwaniu połączenia. „Wznów” wczytuje ją ponownie i powiadamia przeciwnika.',
	'game.screen.resume': 'Wznów',
	'game.screen.moveFailed': 'Ruch nie dotarł do KGS – zagraj go ponownie, gdy połączenie wróci.',
	'game.screen.splitterFitValue': 'Szerokość planszy {width} pikseli, panel boczny {side} pikseli',
	'game.screen.tabs': 'Widok',
	'game.screen.tabChat': 'Czat',
	'game.screen.tabInfo': 'Informacje',
	'game.screen.observers': {
		one: '{count} obserwator',
		few: '{count} obserwatorów',
		many: '{count} obserwatorów',
		other: '{count} obserwatora'
	},

	// GameMoreMenu
	'game.moreMenu.downloadSgf': 'Pobierz SGF',
	'game.moreMenu.openEidoGo': 'Otwórz w EidoGo',
	'game.moreMenu.gameInfo': 'Informacje o partii',
	'game.estimate.title': 'Oszacuj wynik',
	'game.estimate.boardLabel': 'Plansza z oszacowanym terytorium',
	'game.estimate.working': 'Szacowanie …',
	'game.estimate.even': 'Mniej więcej remis',
	'game.estimate.leads': '{color} prowadzi o około {points} pkt',
	'game.estimate.points': '{points} pkt',
	'game.estimate.pointsKomi': '{points} pkt (z komi {komi})',
	'game.estimate.noBoard': 'Ta partia nie ma jeszcze planszy.',
	'game.estimate.note':
		'Zgrubne oszacowanie z wielu losowych partii, bez AI. Małe kamienie: do kogo punkt prawdopodobnie należy; wyblakłe kamienie wyglądają na martwe. Otwarte obszary liczą się tylko częściowo. Często myli się w dużych walkach o życie i śmierć.',
	'game.moreMenu.localCopy': 'Przeglądaj lokalnie',
	'game.moreMenu.copyToRoom': 'Kopiuj partię do …',
	'game.moreMenu.copyText':
		'KGS tworzy kopię partii jako przegląd w jednym z twoich pokoi. Możesz tam próbować ruchów i omawiać je z innymi.',
	'game.moreMenu.copyRoom': 'Pokój',
	'game.moreMenu.copySend': 'Kopiuj',
	'game.moreMenu.copySent': 'Kopia jest tworzona i za chwilę otworzy się w „Oglądaj”.',
	'game.moreMenu.copyNoRoom': 'Nie jesteś w żadnym pokoju. Najpierw wejdź do pokoju w „Czat”.',
	'game.moreMenu.size': 'Rozmiar',
	'game.moreMenu.id': 'ID',
	'game.moreMenu.date': 'Data',
	'game.moreMenu.result': 'Wynik',
	'game.moreMenu.propBlack': '{label} (Czarny)',
	'game.moreMenu.propWhite': '{label} (Biały)',
	'game.moreMenu.annotator': 'Komentarz',
	'game.moreMenu.copyright': 'Prawa autorskie',
	'game.moreMenu.event': 'Wydarzenie',
	'game.moreMenu.place': 'Miejsce',
	'game.moreMenu.playerTeam': 'Drużyna',
	'game.moreMenu.round': 'Runda',
	'game.moreMenu.source': 'Źródło',
	'game.moreMenu.transcriber': 'Zapis',

	// GamePlayActions
	'game.play.group': 'Partia',
	'game.play.done': 'Gotowe',
	'game.play.pass': 'Pas',
	'game.play.undoTitle': 'Poproś przeciwnika o cofnięcie ostatniego ruchu',
	'game.play.undo': 'Cofnij',
	'game.play.confirmResign': 'Na pewno się poddać?',
	'game.play.resignYes': 'Tak, poddaję się',
	'game.play.keepPlaying': 'Graj dalej',
	'game.play.resign': 'Poddaj się',
	'game.play.addOneMinute': 'Daj 1 minutę',
	'game.play.addFiveMinutes': 'Daj 5 minut',
	'game.play.leave': 'Opuść partię',
	'game.play.leaveTitle': 'Partia niezakończona',
	'game.play.leaveText':
		'Partia jeszcze się nie skończyła. Jeśli teraz wyjdziesz, przeciwnik będzie na ciebie czekał – możesz ją wznowić później w „Graj”.',
	'game.play.leaveAdjourned':
		'Przeciwnika teraz nie ma. „Opuść” zamyka partię; zostaje ona w „Niedokończone partie” i możesz spróbować ponownie później. „Poddaj się” kończy ją ostatecznie.',
	'game.play.leaveYes': 'Opuść',
	'game.play.leaveBack': 'Wróć do partii',

	// GamePlayersInfo, GamePlayersList
	'game.players.owner': 'Właściciel partii',
	'game.players.captures': {
		one: '{count} zbity kamień',
		few: '{count} zbite kamienie',
		many: '{count} zbitych kamieni',
		other: '{count} zbitego kamienia'
	},
	'game.players.winnerBadge': '✓ Zwycięzca',
	'game.players.winnerPrefix': 'Zwycięzca: ',

	// GameChat
	'game.chat.start': 'Początek partii',

	// GameInfo
	'game.info.name': 'Nazwa',
	'game.info.type': 'Rodzaj',
	'game.info.handicap': 'Handicap',
	'game.info.komi': 'Komi',
	'game.info.time': 'Czas',
	'game.info.rules': 'Zasady',
	'game.info.room': 'Pokój',

	// BoardContainer (the board's text for screen readers)
	'game.board.labelPlayers': 'Plansza {white} (Biały) – {black} (Czarny), ruch {move}',
	'game.board.labelOne': 'Plansza {name}, ruch {move}',
	'game.board.label': 'Plansza, ruch {move}',

	// GameRulesDisplay, GameTimeSystem
	'game.rules.komi': 'Komi {komi}',
	'game.time.seconds': '{n} s',
	'game.time.minutes': '{n} min',
	'game.time.minutesSeconds': '{m}:{s} min',
	'game.time.hours': '{n} godz.',
	'game.time.canadian': '{stones} kam. w {time}',
	'game.access.private': 'Partia prywatna – tylko dla zaproszonych obserwatorów',
	'game.access.subscribers': 'Tylko dla abonentów KGS Plus',
	'game.time.none': 'Bez limitu czasu',
	'game.time.absolute': '(czas absolutny)',
	'game.time.veryFast': 'bardzo szybko',
	'game.time.fast': 'szybko',
	'game.time.slow': 'wolno',

	// GameUndoPrompt
	'game.undo.request': 'Prośba o cofnięcie ruchu.',
	'game.undo.allow': 'Zezwól',
	'game.undo.decline': 'Odrzuć',

	// GameReplaySuggestion
	'game.replay.over': 'Partia zakończona.',
	'game.replay.replay': 'Odtwórz',
	'game.replay.review': 'Analizuj z KataGo',
	'game.replay.close': 'Zamknij',

	// GameTypeIcon
	'game.typeIcon.free': 'Partia wolna',
	'game.typeIcon.ranked': 'Partia rankingowa',
	'game.typeIcon.tournament': 'Partia turniejowa',
	'game.typeIcon.subscribers': 'Tylko dla abonentów KGS Plus',
	'game.typeIcon.private': 'Partia prywatna',

	// gameText.ts: the original English texts of the game logic
	'game.result.black': 'C',
	'game.result.white': 'B',
	'game.result.resign': 'Poddanie',
	'game.result.time': 'Czas',
	'game.result.forfeit': 'Walkower',
	'game.result.unknown': 'Nieznany',
	'game.result.unfinished': 'Niezakończona',
	'game.result.noResult': 'Brak wyniku',
	'game.type.challenge': 'Wyzwanie',
	'game.type.demonstration': 'Demonstracja',
	'game.type.review': 'Przegląd',
	'game.type.rengoReview': 'Przegląd rengo',
	'game.type.teaching': 'Lekcja',
	'game.type.simul': 'Symultana',
	'game.type.rengo': 'Rengo',
	'game.type.free': 'Wolna',
	'game.type.ranked': 'Rankingowa',
	'game.type.tournament': 'Turniejowa',
	'game.ruleset.japanese': 'Japońskie',
	'game.ruleset.chinese': 'Chińskie',
	'game.ruleset.aga': 'AGA',
	'game.ruleset.newZealand': 'Nowozelandzkie',
	'game.action.blackPassed': 'Czarny spasował',
	'game.action.whitePassed': 'Biały spasował',
	'game.action.gameOver': 'Koniec partii: {result}'
};
