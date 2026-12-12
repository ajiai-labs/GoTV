import type { Message } from '../types.ts';

// A KGS game: the game screen and its parts (src/lib/ui/game/, GameScreen and
// the components it shows) and the game texts of gameText.ts.
export const game = {
	// Shared
	'game.move': 'Zug {move}',
	'game.more': 'Mehr',
	'game.color.white': 'Weiß',
	'game.color.black': 'Schwarz',

	// GameScreen
	'game.screen.over': 'Partie beendet',
	'game.screen.overWithScore': 'Partie beendet: {score}',
	'game.screen.closeWindow': 'Fenster schließen',
	'game.screen.ownWindow': 'Eigenes Fenster',
	'game.screen.ownWindowHint': 'Die Partie in einem eigenen Fenster zeigen, wie in CGoban',
	'game.screen.ownWindowRefused':
		'Der Browser hat das Fenster nicht geöffnet. Erlaube Pop-ups für GoTV und versuche es noch einmal.',
	'game.screen.back': 'Zurück',
	'game.screen.board': 'Brett',
	'game.screen.broadcast': 'Übertragung',
	'game.screen.live': 'Live: {name}',
	'game.screen.analyze': 'Mit KataGo analysieren',
	'game.screen.splitter': 'Brett größer oder kleiner',
	'game.screen.splitterValue': 'Brettbreite {width} Pixel',
	'game.replay.discuss': 'Mit Gegner besprechen',
	'game.review.tools': 'Werkzeug',
	'game.review.toolStone': 'Stein setzen',
	'game.review.toolTriangle': 'Dreieck',
	'game.review.toolSquare': 'Quadrat',
	'game.review.toolCircle': 'Kreis',
	'game.review.toolCross': 'Kreuz',
	'game.review.toolLabel': 'Buchstaben',
	'game.review.giveTo': 'Kontrolle geben an …',
	'game.review.give': 'Kontrolle geben',
	'game.review.takeBack': 'Kontrolle zurücknehmen',
	'game.review.save': 'Im KGS-Archiv speichern',
	'game.review.saved': 'Im KGS-Archiv gespeichert',
	'game.review.saving': 'Wird gespeichert …',
	'game.review.saveAgain': 'Noch einmal speichern',
	'game.review.saveFailed': 'Nicht gespeichert – KGS hat nicht bestätigt.',
	'game.review.youControl': 'Du hast die Kontrolle: Züge und Blättern sehen alle im Raum.',
	'game.review.control': 'Kontrolle: {name}',
	'game.screen.waiting':
		'Warte auf {name}. Ist dein Gegner online, hat KGS ihn benachrichtigt, und die Partie geht hier weiter. Kommt er nicht, schließe sie und versuche es später wieder.',
	'game.screen.closeWaiting': 'Partie schließen …',
	'game.screen.adjourned':
		'Partie vertagt – nach dem Verbindungsabbruch hat KGS sie unterbrochen. „Fortsetzen“ lädt sie wieder, dein Gegner wird benachrichtigt.',
	'game.screen.resume': 'Fortsetzen',
	'game.screen.moveFailed':
		'Zug nicht bei KGS angekommen – bitte noch einmal setzen, sobald die Verbindung steht.',
	'game.screen.splitterFitValue': 'Brettbreite {width} Pixel, Seitenleiste {side} Pixel',
	'game.screen.tabs': 'Ansicht',
	'game.screen.tabChat': 'Chat',
	'game.screen.tabInfo': 'Info',
	'game.screen.observers': '{count} Beobachter',

	// GameMoreMenu
	'game.moreMenu.downloadSgf': 'SGF herunterladen',
	'game.moreMenu.openEidoGo': 'In EidoGo öffnen',
	'game.moreMenu.gameInfo': 'Partieinfo',
	'game.estimate.title': 'Ergebnis schätzen',
	'game.estimate.boardLabel': 'Brett mit geschätztem Gebiet',
	'game.estimate.working': 'Wird geschätzt …',
	'game.estimate.even': 'Ungefähr ausgeglichen',
	'game.estimate.leads': '{color} liegt etwa {points} Punkte vorn',
	'game.estimate.points': '{points} Punkte',
	'game.estimate.pointsKomi': '{points} Punkte (mit {komi} Komi)',
	'game.estimate.noBoard': 'Für diese Partie gibt es noch kein Brett.',
	'game.estimate.note':
		'Grobe Schätzung aus vielen Zufallspartien, ohne KI. Kleine Steine: wem der Punkt wohl gehört; blasse Steine sehen tot aus. Offene Flächen zählen nur zum Teil. Bei großen Kämpfen um Leben und Tod oft daneben.',
	'game.moreMenu.localCopy': 'Lokal betrachten',
	'game.moreMenu.copyToRoom': 'Spiel kopieren in …',
	'game.moreMenu.copyText':
		'KGS legt eine Kopie der Partie als Besprechung in einem deiner Räume an. Dort kannst du Züge ausprobieren und mit anderen darüber reden.',
	'game.moreMenu.copyRoom': 'Raum',
	'game.moreMenu.copySend': 'Kopieren',
	'game.moreMenu.copySent': 'Die Kopie wird angelegt und öffnet sich gleich unter „Beobachten“.',
	'game.moreMenu.copyNoRoom': 'Du bist in keinem Raum. Betritt zuerst einen Raum unter „Chat“.',
	'game.moreMenu.size': 'Größe',
	'game.moreMenu.id': 'ID',
	'game.moreMenu.date': 'Datum',
	'game.moreMenu.result': 'Ergebnis',
	'game.moreMenu.propBlack': '{label} (Schwarz)',
	'game.moreMenu.propWhite': '{label} (Weiß)',
	'game.moreMenu.annotator': 'Kommentar von',
	'game.moreMenu.copyright': 'Copyright',
	'game.moreMenu.event': 'Veranstaltung',
	'game.moreMenu.place': 'Ort',
	'game.moreMenu.playerTeam': 'Team',
	'game.moreMenu.round': 'Runde',
	'game.moreMenu.source': 'Quelle',
	'game.moreMenu.transcriber': 'Mitschrift von',

	// GamePlayActions
	'game.play.group': 'Partie',
	'game.play.done': 'Fertig',
	'game.play.pass': 'Passen',
	'game.play.undoTitle': 'Den Gegner bitten, den letzten Zug zurückzunehmen',
	'game.play.undo': 'Zug zurück',
	'game.play.confirmResign': 'Wirklich aufgeben?',
	'game.play.resignYes': 'Ja, aufgeben',
	'game.play.keepPlaying': 'Weiter spielen',
	'game.play.resign': 'Aufgeben',
	'game.play.addOneMinute': '1 Minute schenken',
	'game.play.addFiveMinutes': '5 Minuten schenken',
	'game.play.leave': 'Partie verlassen',
	'game.play.leaveTitle': 'Partie noch nicht beendet',
	'game.play.leaveText':
		'Die Partie ist noch nicht beendet. Wenn du sie jetzt verlässt, wartet dein Gegner auf dich – unter „Spielen“ kannst du sie später fortsetzen.',
	'game.play.leaveAdjourned':
		'Dein Gegner ist gerade nicht da. „Verlassen“ schließt die Partie, sie bleibt unter „Nicht beendete Partien“, und du kannst es später wieder versuchen. „Aufgeben“ beendet sie endgültig.',
	'game.play.leaveYes': 'Verlassen',
	'game.play.leaveBack': 'Zurück zur Partie',

	// GamePlayersInfo, GamePlayersList
	'game.players.owner': 'Besitzer der Partie',
	'game.players.captures': '{count} Gefangene',
	'game.players.winnerBadge': '✓ Sieger',
	'game.players.winnerPrefix': 'Gewinner: ',

	// GameChat
	'game.chat.start': 'Partiebeginn',

	// GameInfo
	'game.info.name': 'Name',
	'game.info.type': 'Art',
	'game.info.handicap': 'Vorgabe',
	'game.info.komi': 'Komi',
	'game.info.time': 'Zeit',
	'game.info.rules': 'Regeln',
	'game.info.room': 'Raum',

	// BoardContainer (the board's text for screen readers)
	'game.board.labelPlayers': 'Brett {white} (Weiß) gegen {black} (Schwarz), Zug {move}',
	'game.board.labelOne': 'Brett {name}, Zug {move}',
	'game.board.label': 'Brett, Zug {move}',

	// GameRulesDisplay, GameTimeSystem
	'game.rules.komi': 'Komi {komi}',
	'game.time.seconds': '{n} Sek.',
	'game.time.minutes': '{n} Min.',
	'game.time.minutesSeconds': '{m}:{s} Min.',
	'game.time.hours': '{n} Std.',
	'game.time.canadian': '{stones} Steine in {time}',
	'game.access.private': 'Private Partie – nur für eingeladene Zuschauer',
	'game.access.subscribers': 'Nur für KGS-Plus-Abonnenten',
	'game.time.none': 'Ohne Zeitlimit',
	'game.time.absolute': 'absolut',
	'game.time.veryFast': 'sehr schnell',
	'game.time.fast': 'schnell',
	'game.time.slow': 'langsam',

	// GameUndoPrompt
	'game.undo.request': 'Bitte um Zugrücknahme.',
	'game.undo.allow': 'Erlauben',
	'game.undo.decline': 'Ablehnen',

	// GameReplaySuggestion
	'game.replay.over': 'Partie beendet.',
	'game.replay.replay': 'Nachspielen',
	'game.replay.review': 'Mit KataGo auswerten',
	'game.replay.close': 'Schließen',

	// GameTypeIcon
	'game.typeIcon.free': 'Freie Partie',
	'game.typeIcon.ranked': 'Gewertete Partie',
	'game.typeIcon.tournament': 'Turnierpartie',
	'game.typeIcon.subscribers': 'Nur für KGS-Plus-Abonnenten',
	'game.typeIcon.private': 'Private Partie',

	// gameText.ts: results ("S+Aufgabe"), game types, rulesets, chat actions
	'game.result.black': 'S',
	'game.result.white': 'W',
	'game.result.resign': 'Aufgabe',
	'game.result.time': 'Zeit',
	'game.result.forfeit': 'kampflos',
	'game.result.unknown': 'Unbekannt',
	'game.result.unfinished': 'Nicht beendet',
	'game.result.noResult': 'Kein Ergebnis',
	'game.type.challenge': 'Herausforderung',
	'game.type.demonstration': 'Demonstration',
	'game.type.review': 'Besprechung',
	'game.type.rengoReview': 'Rengo-Besprechung',
	'game.type.teaching': 'Lehrpartie',
	'game.type.simul': 'Simultan',
	'game.type.rengo': 'Rengo',
	'game.type.free': 'Frei',
	'game.type.ranked': 'Gewertet',
	'game.type.tournament': 'Turnier',
	'game.ruleset.japanese': 'Japanisch',
	'game.ruleset.chinese': 'Chinesisch',
	'game.ruleset.aga': 'AGA',
	'game.ruleset.newZealand': 'Neuseeländisch',
	'game.action.blackPassed': 'Schwarz passt',
	'game.action.whitePassed': 'Weiß passt',
	'game.action.gameOver': 'Partie beendet: {result}'
} satisfies Record<string, Message>;
