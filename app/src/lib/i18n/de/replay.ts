import type { Message } from '../types.ts';

// Nachspielen: SgfReplayView, KataGo, game graph, replay lists, "Meine Daten".
export const replay = {
	// shared
	'replay.black': 'Schwarz',
	'replay.white': 'Weiß',
	'replay.pass': 'Passen',
	'replay.move': 'Zug {move}',
	'replay.cancel': 'Abbrechen',

	// SgfReplayView
	'replay.view.koNotice': 'Ko: sofort zurückschlagen ist verboten – erst woanders spielen.',
	'replay.view.suicideNotice': 'Selbstmord: Der Stein hätte keine Freiheit.',
	'replay.view.corsError':
		'SGF konnte nicht geladen werden. Wahrscheinlich blockiert der Server direkte Anfragen (CORS). Lade die Datei direkt hoch oder füge den SGF-Text ein.',
	'replay.view.exampleError':
		'Finalpartie konnte nicht geladen werden. Schließe das Beispiel und öffne es erneut.',
	'replay.view.parseError': 'SGF konnte nicht gelesen werden: {error}',
	'replay.view.untitled': 'SGF-Partie',
	'replay.view.continuationGame': 'Partie {point}',
	'replay.view.continuationKataGo': 'KataGo {point}',
	'replay.view.continuationVariation': 'Variante {point}',
	'replay.view.boardLabel': 'Brett nach Zug {move}',
	'replay.view.boardLabelPlayers': '{black} gegen {white}, Brett nach Zug {move}',
	'replay.view.colorInParens': '({color})',
	'replay.view.versus': 'gegen',
	'replay.view.captures': 'Zug {move} · Gefangene: Schwarz {black}, Weiß {white}',
	'replay.view.variation': 'Variante ab Zug {move} · {color} ist am Zug',
	'replay.view.backToGame': 'Zurück zur Partie',
	'replay.view.removeVariation': 'Variante löschen',
	'replay.view.continueWith': 'Weiter mit:',
	'replay.view.chatLog': 'Partiechat ({count})',
	'replay.view.chatMove': 'Zug {move}',
	'replay.winBar.black': 'Schwarz',
	'replay.winBar.white': 'Weiß',
	'replay.winBar.lead': '{leader} +{points}',
	'replay.winBar.label': 'Schwarz {black} %, Weiß {white} % – {leader} führt mit {points} Punkten',
	'replay.katago.settings': 'Einstellungen (Visits, Netz, Anzeige)',
	'replay.mode.label': 'Ansicht',
	'replay.mode.analysis': 'Analyse',
	'replay.mode.training': 'Züge finden',
	'replay.tree.kataGo': 'KataGo-Vorschläge im Baum',
	'replay.view.otherGame': 'Andere Partie …',
	'replay.view.comment': 'Kommentar:',
	'replay.view.resumed': 'Weiter bei Zug {move} – hier hast du zuletzt aufgehört.',
	'replay.view.restart': 'Von vorn',
	'replay.view.bookmarks': 'Lesezeichen',
	'replay.view.bookmarkNote': 'Zug {move}: {note}',
	'replay.view.removeBookmark': 'Lesezeichen bei Zug {move} löschen',
	'replay.view.exportBlocked':
		'Erst wenn die Partie auf KGS beendet ist – keine Hilfe während einer laufenden Partie.',
	'replay.view.exportSgf': 'Als SGF speichern',
	'replay.view.copyLink': 'Link kopieren',
	'replay.view.linkCopied': 'Link kopiert',
	'replay.view.linkField': 'Link zu dieser Partie bei Zug {move}',
	'replay.view.linkSelect': 'Der Link ist markiert: mit Strg+C oder über Teilen kopieren.',
	'replay.view.linkNoFile':
		'Teilen geht nur bei Partien aus einer Adresse, nicht bei Dateien oder eingefügtem SGF.',
	'replay.view.linkNoKgs': 'Teilen geht nicht: KGS-Partien haben keine öffentliche Adresse.',
	'replay.view.linkNotPublic': 'Teilen geht nicht: Diese Adresse ist nicht öffentlich.',
	'replay.view.addBookmark': 'Lesezeichen bei Zug {move}',
	'replay.view.notePlaceholder': 'z. B. Hier verstehe ich den Kampf nicht',
	'replay.view.noteLabel': 'Notiz zu Zug {move}',
	'replay.view.save': 'Speichern',
	'replay.view.loadOther': 'Andere Partie laden',
	'replay.view.load': 'Partie laden',
	'replay.view.sgfFile': 'SGF-Datei:',
	'replay.view.pasteSgf': 'SGF einfügen:',
	'replay.view.loadButton': 'Laden',
	'replay.view.more': 'Mehr',
	'replay.view.loading': 'Partie wird geladen …',
	'replay.view.loadingExample': 'Finalpartie wird geladen …',
	'replay.view.unknownError': 'Unbekannter Fehler',

	// KataGoPanel
	'replay.katago.percent': '{value} %',
	'replay.katago.even': 'ausgeglichen',
	'replay.katago.lead': '{color} führt mit {points} Punkten',
	'replay.katago.lineComment': 'KataGo-Variante: {point} · Schwarz {winRate} · {lead}',
	'replay.katago.compareSame': 'Die Partie spielte {played} – auch KataGos erste Wahl.',
	'replay.katago.compareWorse':
		'Die Partie spielte {played}: laut KataGo {points} Punkte schlechter als {best}.',
	'replay.katago.compareNotListed':
		'Die Partie spielte {played} – nicht unter KataGos {count} besten Zügen; KataGo bevorzugt {best}.',
	'replay.katago.title': 'KataGo-Analyse',
	'replay.katago.blockedRunning':
		'KataGo gibt es erst nach Partieende – diese Partie läuft auf KGS noch. Varianten und Lesezeichen gehen schon.',
	'replay.katago.boardValues': 'Werte auf dem Brett',
	'replay.katago.boardValuesHint':
		'Zeigt in den Kreisen die Gewinnchance und den Vorsprung für den Spieler am Zug; aus: die Rangfolge 1–5',
	'replay.katago.winRateFor': 'Gewinnchance {color} {winRate}',
	'replay.katago.ownership': 'Gebietskarte',
	'replay.katago.ownershipHint':
		'Färbt jeden Punkt nach dem, dem er laut KataGo am Ende gehört – je größer das Feld, desto sicherer; tote Steine bekommen ein Feld mit rotem Rand',
	'replay.katago.tool': 'Klick aufs Brett:',
	'replay.katago.toolPlay': 'Zug setzen',
	'replay.katago.toolRate': 'Zug bewerten',
	'replay.katago.toolRegion': 'Bereich wählen',
	'replay.katago.toolRateHint': 'Klicke auf einen freien Punkt: KataGo bewertet genau diesen Zug.',
	'replay.katago.toolRegionHint':
		'Klicke zwei gegenüberliegende Ecken an: KataGo sucht dann nur in diesem Bereich.',
	'replay.katago.region': 'Nur Bereich {from}–{to}',
	'replay.katago.regionClear': 'Bereich aufheben ×',
	'replay.katago.regionRunning': 'Bereich wird analysiert …',
	'replay.katago.rated': 'Bewertet: {point} · {color} {winRate} · {points} Punkte hinter {best}',
	'replay.katago.continue': 'Weiterrechnen',
	'replay.katago.continueHint':
		'KataGo rechnet an der gezeigten Stellung immer weiter (bis 12.800 Visits), die Werte werden genauer. Hält den Rechner beschäftigt.',
	'replay.katago.continuing': 'rechnet weiter …',
	'replay.katago.continuePaused': 'pausiert, solange GoTV im Hintergrund ist',
	'replay.katago.networkKept': '(bleibt in diesem Browser gespeichert)',
	'replay.katago.networkNotKept': '(konnte nicht gespeichert werden – gilt bis zum Schließen)',
	'replay.katago.useSmallNetwork': 'Kleines Netz verwenden',
	'replay.katago.visits': 'Visits',
	'replay.katago.visitCount': '{visits} Visits',
	'replay.katago.visitsExplain':
		'Rechentiefe: so viele Stellungen rechnet KataGo durch – mehr ist genauer, dauert länger',
	'replay.katago.netTipTitle': 'Besser urteilen mit dem starken Netz.',
	'replay.katago.netTip':
		'KataGo rechnet auf deiner Grafikkarte. Das Netz b18 sieht deutlich mehr als das mitgelieferte, vor allem in Kämpfen. Einmal herunterladen, dann hier auswählen – GoTV merkt es sich.',
	'replay.katago.netTipDownload': '1. Netz herunterladen (98 MB)',
	'replay.katago.netTipChoose': '2. Datei auswählen …',
	'replay.katago.netTipClose': 'Nicht mehr zeigen',
	'replay.katago.onGpu': 'Grafikkarte',
	'replay.katago.onCpu': 'Prozessor',
	'replay.katago.visitCountTotal': '{visits} Visits = Rechentiefe',
	'replay.katago.visitsHint':
		'So oft hat KataGo diesen Zug durchgerechnet – je mehr, desto verlässlicher die Werte',
	'replay.katago.network': 'Netz: {name}',
	'replay.katago.smallNetwork': 'klein (b6, mitgeliefert)',
	'replay.swing.toggle': 'Wo gehen die Punkte verloren?',
	'replay.swing.running': 'KataGo vergleicht die Gebiete …',
	'replay.swing.failed': 'Der Vergleich ist nicht gelungen.',
	'replay.swing.result':
		'Rot: hier verliert {game} gegenüber {best} Gebiet. Grün: hier gewinnt {game}.',
	'replay.swing.none': '{game} und {best} führen zu fast denselben Gebieten.',
	'replay.swing.optionGame': 'Partie {point}',
	'replay.swing.compareWith': 'Vergleichen mit KataGos bestem Zug:',
	'replay.swing.updating': '(wird mit der tieferen Suche aktualisiert …)',
	'replay.swing.same':
		'Die Partie spielte KataGos erste Wahl – hier gibt es nichts zu vergleichen.',
	'replay.katago.savedEvaluation': 'Auswertung vom {date} · Netz: {net}',
	'replay.katago.evaluateAgain': 'Neu auswerten',
	'replay.katago.loadNetwork': 'Stärkeres Netz laden …',
	'replay.katago.offHint':
		'rechnet im Browser, nichts wird verschickt; zeigt Bewertung und bessere Züge erst nach dem Einschalten',
	'replay.katago.evaluating': 'Partie wird ausgewertet … Zug {done} von {total}',
	'replay.katago.checking': 'Auffällige Züge werden mit KataGo-Suche geprüft … {done} von {total}',
	'replay.katago.evaluateGame': 'Ganze Partie auswerten',
	'replay.katago.evaluationFailed': 'Auswertung fehlgeschlagen: {error}',
	'replay.katago.evaluateHint': 'Gewinnkurve und die größten Fehler; zeigt den Partieverlauf',
	'replay.katago.failed': 'KataGo konnte nicht rechnen: {error}',
	'replay.katago.unknownError': 'unbekannter Fehler',
	'replay.katago.running': 'KataGo rechnet … (beim ersten Mal wird das Netz geladen)',
	'replay.katago.expected': 'erwartet {line}',
	'replay.katago.layLine': 'Variante legen',
	'replay.katago.layLineAt': 'Variante {rank} ({point}) legen',
	'replay.katago.split': 'Breite von KataGo-Liste und Spielbaum – ziehen oder Pfeiltasten',
	'replay.katago.splitValue': 'Liste {percent} %',
	// KataGoEngine (errors shown in the panel)
	'replay.katago.startFailed': 'KataGo konnte nicht starten',
	'replay.katago.analysisFailed': 'Analyse fehlgeschlagen',

	// GameGraph
	'replay.graph.summary': {
		one: '{count} Fehler, zusammen {points} Punkte',
		other: '{count} Fehler, zusammen {points} Punkte'
	},
	'replay.graph.previousMistake': '‹ Voriger Fehler',
	'replay.graph.nextMistake': 'Nächster Fehler ›',
	'replay.graph.previousMistakeKey': 'Taste Bild ↑',
	'replay.graph.nextMistakeKey': 'Taste Bild ↓',
	'replay.tree.label': 'Spielbaum: Partie und Varianten',
	'replay.tree.suggestion': 'KataGo-Vorschlag {rank}, Zug {move} – Klick legt die Variante',
	'replay.tree.resize':
		'Höhe des Spielbaums – ziehen oder Pfeiltasten, Ende = bündig mit dem Brett',
	'replay.tree.zoomSlider': 'Größe der Steine im Spielbaum',
	'replay.tree.heightPx': '{height} Pixel',
	'replay.tree.heightLevel': '{height} Pixel, bündig mit dem Brett',
	'replay.tree.resizeHint': 'Ziehen: Höhe des Spielbaums – rastet an der Unterkante des Bretts ein',
	'replay.tree.zoom': 'Größe der Steine im Spielbaum',
	'replay.tree.zoomIn': 'Spielbaum größer (auch Strg + Mausrad)',
	'replay.tree.zoomOut': 'Spielbaum kleiner (auch Strg + Mausrad)',
	'replay.tree.keys': 'Spielbaum – Tab hinein, ↑/↓ wechselt die Variante, ←/→ Zug zurück/vor',
	'replay.tree.markMistake': 'bestätigter Fehler',
	'replay.tree.markComment': 'Kommentar',
	'replay.tree.markBookmark': 'Lesezeichen',
	'replay.tablet.tree': 'Spielbaum',
	'replay.tablet.tapAgain': 'Das ist KataGos erwartete Folge – nochmal tippen setzt den Zug.',
	'replay.tablet.options': 'Einstellungen (Visits, Netz, Klick aufs Brett)',
	'replay.tree.start': 'Anfang',
	'replay.tree.move': 'Zug {move}, {color}',
	'replay.graph.confirmedTitle': {
		one: 'Bestätigte Fehler (KataGo hat den auffälligsten Zug mit Suche nachgerechnet):',
		other: 'Bestätigte Fehler (KataGo hat die {count} auffälligsten Züge mit Suche nachgerechnet):'
	},
	'replay.graph.checkedNone': {
		one: 'Der geprüfte Zug hat keine 2 Punkte oder mehr verloren.',
		other: 'Unter den {count} geprüften Zügen kein Verlust ab 2 Punkten bestätigt.'
	},
	'replay.graph.nothingChecked': 'Kein Zug fiel auf – KataGo musste nichts nachrechnen.',
	'replay.graph.mode': 'Kurve zeigt',
	'replay.graph.modeWinRate': 'Gewinnchance',
	'replay.graph.modePoints': 'Punkte',
	'replay.graph.legendPoints':
		'Vorsprung in Punkten: oben Schwarz vorn, unten Weiß, Skala ±{scale} · Klick springt zum Zug · gemittelt über je zwei Züge, weil das Netz allein in Kämpfen die Seite am Zug überschätzt',
	'replay.graph.label': 'Gewinnchance Schwarz über die ganze Partie',
	'replay.graph.valueText': 'Zug {move}, Schwarz {percent} Prozent',
	'replay.graph.legend':
		'oben Schwarz vorn, unten Weiß · Klick auf die Kurve springt zum Zug · Fehler nach verlorener Gewinnchance, Punkte mit KataGo-Suche geprüft; das mitgelieferte kleine Netz ist in Ko-Kämpfen ungenau',
	'replay.graph.mistakesTitle': 'Partieentscheidende Fehler:',
	'replay.graph.mistakeTitle': 'Stellung vor dem Zug zeigen – KataGo zeigt dort den besseren Zug',
	'replay.graph.mistake': 'Zug {move} · {color} {point}: −{winRate} % · −{points} Punkte',

	// RecentReplays
	'replay.recent.justEnded': 'Gerade zu Ende – Partien nachspielen',
	'replay.recent.title': 'Turnierpartien der letzten {months} Monate',
	'replay.recent.replaySgf': 'SGF nachspielen',
	'replay.recent.empty': 'Keine Turnierpartien aus den letzten Monaten.',

	// RecentlyReplayed
	'replay.myKgs.title': 'Meine Partien auf KGS',
	'replay.myKgs.note':
		'Deine letzten beendeten Partien – ein Klick öffnet sie zum Analysieren mit KataGo.',
	'replay.myKgs.against': 'gegen {name}',
	'replay.myKgs.evaluated': {
		one: 'ausgewertet · 1 Fehler von dir',
		other: 'ausgewertet · {count} Fehler von dir'
	},
	'replay.myKgs.colorBlack': 'mit Schwarz',
	'replay.myKgs.all': 'Alle Partien ({count})',
	'replay.myKgs.colorWhite': 'mit Weiß',
	'replay.recently.title': 'Zuletzt nachgespielt',
	'replay.classics.alphagoTitle': 'AlphaGo (2015–2017)',
	'replay.classics.historyTitle': 'Klassiker der Edo-Zeit',
	'replay.classics.alphagoNote':
		'Die Partien, in denen ein Programm die besten Spieler der Welt schlug.',
	'replay.classics.historyNote':
		'Berühmte Partien japanischer Meister aus dem 17. bis 19. Jahrhundert.',
	'replay.classics.source':
		'Nur die Züge, aus der Partiesammlung von Andries Brouwer (CWI Amsterdam):',
	'replay.classics.atMove': 'Zug {move}',
	'replay.classics.openAt': 'Bei Zug {move} öffnen',
	'replay.classics.openAtGame': '{game} bei Zug {move} öffnen',
	'replay.classics.aboutFanHui': 'erster Sieg eines Programms gegen einen Profi',
	'replay.classics.aboutLeeSedol': 'DeepMind Challenge Match, Partie {game}',
	'replay.classics.aboutKeJie': 'Future of Go Summit, Partie {game}',
	'replay.classics.aboutZero': 'aus DeepMinds Nature-Veröffentlichung',
	'replay.classics.aboutCastle': 'Burgpartie',
	'replay.classics.aboutHikaru': 'die Partie aus „Hikaru no Go“',
	'replay.classics.aboutBlood': 'die „Blutspuck-Partie“',
	'replay.classics.aboutEars': 'die „Partie der roten Ohren“',
	'replay.classics.aboutOta': 'aus dem 30-Partien-Wettkampf',
	'replay.recently.resume': 'weiter bei Zug {move}',
	'replay.recently.bookmarks': { one: '{count} Lesezeichen', other: '{count} Lesezeichen' },

	// ReplayGameList
	'replay.archive.download': {
		one: 'Partie herunterladen (ZIP)',
		other: 'Alle {count} Partien herunterladen (ZIP)'
	},
	'replay.archive.loading': 'Lade Partie {done} von {total} …',
	'replay.archive.done': 'Heruntergeladen: SGF-Dateien und Partienliste in einer ZIP-Datei.',
	'replay.archive.doneMissing':
		'Heruntergeladen – {games} fehlen, OGS hat sie gerade nicht geliefert.',
	'replay.archive.error': 'OGS hat keine Partie geliefert. Bitte später noch einmal versuchen.',
	'replay.archive.source': 'Partien von OGS (online-go.com), heruntergeladen mit GoTV.',
	'replay.archive.missingList': 'Nicht geladen: {games}',
	'replay.games.ogsUnreachable': 'OGS nicht erreichbar',
	'replay.games.hide': 'Partien ausblenden',
	'replay.games.replayCount': {
		one: '{count} Partie nachspielen',
		other: '{count} Partien nachspielen'
	},
	'replay.games.replay': 'Partien nachspielen',
	'replay.games.loading': 'Partien werden bei OGS gesucht …',
	'replay.games.error': 'Partien konnten nicht geladen werden ({error}).',
	'replay.games.retry': 'Erneut versuchen',
	'replay.games.none': 'Noch keine beendete Partie gefunden.',

	// BackupPanel
	'replay.backup.favoriteChannels': {
		one: '{count} Lieblingskanal',
		other: '{count} Lieblingskanäle'
	},
	'replay.backup.favoriteEvents': {
		one: '{count} Lieblingsturnier',
		other: '{count} Lieblingsturniere'
	},
	'replay.backup.games': {
		one: '{count} nachgespielte Partie',
		other: '{count} nachgespielte Partien'
	},
	'replay.backup.bookmarks': { one: '{count} Lesezeichen', other: '{count} Lesezeichen' },
	'replay.backup.variationMoves': { one: '{count} Variantenzug', other: '{count} Variantenzüge' },
	'replay.backup.settings': { one: '{count} Einstellung', other: '{count} Einstellungen' },
	'replay.backup.setting.design': 'Design',
	'replay.backup.setting.tone': 'Farbton',
	'replay.backup.setting.font': 'Schrift',
	'replay.backup.setting.language': 'Sprache',
	'replay.backup.setting.navOrder': 'Menü',
	'replay.backup.setting.sounds': 'Töne',
	'replay.backup.setting.stoneSound': 'Klang des Steinklicks',
	'replay.backup.setting.startSound': 'Klang des Partiebeginns',
	'replay.backup.setting.messageSound': 'Klang der Chatnachricht',
	'replay.backup.setting.countdownSound': 'Klang der letzten Sekunden',
	'replay.backup.setting.gameWindows': 'Partiefenster',
	'replay.backup.setting.katago': 'KataGo',
	'replay.backup.noData': 'keine Daten',
	'replay.backup.unknownDate': 'unbekanntem Datum',
	'replay.backup.dateTime': '{date}, {time} Uhr',
	'replay.backup.noStorage': 'Dieser Browser speichert keine Daten.',
	'replay.backup.saved': 'Sicherung gespeichert: {summary}.',
	'replay.backup.unreadable': 'Die Datei konnte nicht gelesen werden.',
	'replay.backup.full':
		'Der Speicher dieses Browsers ist voll. Es wurde nichts übernommen, deine Daten hier sind unverändert.',
	'replay.backup.restored': 'Sicherung übernommen. GoTV lädt neu …',
	'replay.backup.nothingNew': 'Nichts zu übernehmen – diese Daten sind schon hier.',
	'replay.backup.title': 'Meine Daten',
	'replay.backup.hint':
		'Favoriten, nachgespielte Partien mit Lesezeichen und Varianten, Einstellungen – nur in diesem Browser. Mit einer Sicherungsdatei nimmst du sie auf ein anderes Gerät mit.',
	'replay.backup.save': 'Sicherung speichern',
	'replay.backup.load': 'Sicherung einspielen …',
	'replay.backup.skipped': 'Nicht übernommen (beschädigt oder zu groß): {keys}',
	'replay.backup.pending': 'Sicherung vom {date}: {summary}.',
	'replay.backup.restoreHint':
		'Einspielen ergänzt nur: Was hier schon gespeichert ist, bleibt erhalten; bei derselben Partie gilt der neuere Stand.',
	'replay.backup.restore': 'Einspielen',
	// Backup.ts (file name, errors of a chosen file)
	'replay.backup.fileName': 'gotv-sicherung-{date}.json',
	'replay.backup.errorNotJson': 'Die Datei ist keine GoTV-Sicherung (kein JSON).',
	'replay.backup.errorFormat': 'Die Datei ist keine GoTV-Sicherung.',
	'replay.backup.errorVersion':
		'Die Sicherung stammt aus einer neueren GoTV-Version. Bitte GoTV aktualisieren.',
	'replay.backup.errorEmpty': 'Die Sicherung enthält keine Daten.',
	'replay.backup.errorTooBig': 'Die Sicherung ist zu groß.',
	'replay.moments.title': 'Lernmoment {number} von {count}',
	'replay.moments.start': 'Nachbesprechung – 3 Lernmomente:',
	'replay.moments.side.black': {
		one: 'Schwarz ({count})',
		other: 'Schwarz ({count})'
	},
	'replay.moments.side.white': {
		one: 'Weiß ({count})',
		other: 'Weiß ({count})'
	},
	'replay.moments.side.both': {
		one: 'Beide ({count})',
		other: 'Beide ({count})'
	},
	'replay.moments.startHint':
		'die teuersten bestätigten Fehler: erst selbst ziehen, dann Partie und KataGo vergleichen, dann zum Wiederholen merken',
	'replay.moments.compare': 'Vergleichen:',
	'replay.moments.showGame': 'Partie zeigen',
	'replay.moments.showKataGo': 'KataGo zeigen',
	'replay.moments.gameLine': 'Partie: {moves}',
	'replay.moments.kataGoLine': 'KataGo: {moves}',
	'replay.moments.keep': 'Zum Wiederholen merken',
	'replay.moments.kept': 'Gemerkt ✓ – nicht mehr merken',
	'replay.moments.done': {
		one: 'Nachbesprechung fertig: {count} Lernmoment, {kept} gemerkt.',
		other: 'Nachbesprechung fertig: {count} Lernmomente, {kept} gemerkt.'
	},
	'replay.moments.keptTitle': 'Zum Wiederholen gemerkt:',
	'replay.moments.keptEntry': 'Zug {move} · {color} · −{points}',
	'replay.moments.forget': 'Zug {move} nicht mehr merken',
	'replay.training.dueCounts': 'die Zahlen: heute fällig',
	'replay.training.startRound': 'Übung starten',
	'replay.training.roundAll': {
		one: 'Diese Runde: 1 fällige Aufgabe aus allen Phasen.',
		other: 'Diese Runde: {count} fällige Aufgaben aus allen Phasen.'
	},
	'replay.training.roundOpening': {
		one: 'Diese Runde: 1 fällige Eröffnungsaufgabe.',
		other: 'Diese Runde: {count} fällige Eröffnungsaufgaben.'
	},
	'replay.training.roundMiddle': {
		one: 'Diese Runde: 1 fällige Mittelspielaufgabe.',
		other: 'Diese Runde: {count} fällige Mittelspielaufgaben.'
	},
	'replay.training.roundEndgame': {
		one: 'Diese Runde: 1 fällige Endspielaufgabe.',
		other: 'Diese Runde: {count} fällige Endspielaufgaben.'
	},
	'replay.training.stateLabel': 'Lernstand',
	'replay.training.state.all': 'Alle',
	'replay.training.state.new': 'Neu',
	'replay.training.state.repeat': 'Wiederholen',
	'replay.training.state.known': 'Sitzt',
	'replay.training.dueOn': 'wieder am {day}',
	'replay.training.practiseSelection': {
		one: 'Diese Aufgabe üben',
		other: 'Diese {count} Aufgaben üben'
	},
	'replay.training.record': '{practised}× geübt · {hits}× getroffen',
	'replay.training.teacherPick': '{phase} üben',
	'replay.training.roundPhase': '{phase} {hits} von {total} getroffen',
	'replay.training.teacher':
		'Trainer: {phase} ist deine schwächste Spielphase – zuletzt {hits} von {practised} Stellungen auf Anhieb gelöst.',
	'replay.training.unrated': '{count}× nicht bewertet',
	'replay.import.title': 'Importierte Partien',
	'replay.import.hint':
		'SGF-Dateien deiner Partien auf OGS, Fox oder im Verein – oder eine beendete KGS-Partie eines anderen Spielers zum Lernen. Die Dateien bleiben auf deinem Gerät.',
	'replay.import.files': 'Dateien auswählen …',
	'replay.import.folder': 'Ordner auswählen …',
	'replay.import.drop': 'oder hierher ziehen',
	'replay.import.reading': 'Dateien werden gelesen …',
	'replay.import.files.count': { one: '1 Datei', other: '{count} Dateien' },
	'replay.import.ready': '{count} auswertbar',
	'replay.import.done': '{count} schon ausgewertet',
	'replay.import.twice': '{count} doppelt',
	'replay.import.unfinished': '{count} ohne Endergebnis',
	'replay.import.broken': '{count} nicht lesbar',
	'replay.import.choice': 'Wie gehört {game} dazu?',
	'replay.import.choice.mine-black': 'Meine Partie – ich war Schwarz ({black})',
	'replay.import.choice.mine-white': 'Meine Partie – ich war Weiß ({white})',
	'replay.import.choice.study-both': 'Übungsmaterial – beide Farben',
	'replay.import.choice.study-black': 'Übungsmaterial – Schwarz ({black})',
	'replay.import.choice.study-white': 'Übungsmaterial – Weiß ({white})',
	'replay.import.choiceHint':
		'Deine Partien zählen in „Wo deine Punkte bleiben“, Übungsmaterial nur als Aufgaben. GoTV merkt sich deine Namen und erkennt dich das nächste Mal.',
	'replay.import.start': { one: '1 Partie auswerten', other: '{count} Partien auswerten' },
	'replay.import.cancel': 'Verwerfen',
	'replay.import.running': 'Partie {game} von {total}: {name}',
	'replay.import.evaluated': {
		one: '1 importierte Partie ausgewertet.',
		other: '{count} importierte Partien ausgewertet.'
	},
	'replay.import.sourceLabel': 'Herkunft',
	'replay.import.source.own': 'Eigene Partien',
	'replay.import.source.material': 'Übungsmaterial',
	'replay.import.empty': '{count} ohne Züge',
	'replay.import.skippedList': 'Ausgelassene Dateien',
	'replay.import.why.unfinished': 'kein Endergebnis in der Datei (RE: {result})',
	'replay.import.why.empty': 'keine Züge – nichts auszuwerten (Ergebnis: {result})',
	'replay.import.why.broken': 'keine lesbare SGF-Datei',
	'replay.import.why.twice': 'doppelt ausgewählt',
	'replay.import.why.done': 'schon ausgewertet',
	'replay.import.why.ready': 'auswertbar',
	'replay.import.confirm': 'Die Partie ist beendet – trotzdem auswerten',
	'replay.import.limit':
		'Ausgewertet werden die ersten {count} von {total} – wähle die Dateien danach einfach noch einmal, schon ausgewertete überspringt GoTV.',
	'replay.import.large': '{count} zu groß',
	'replay.import.unread': '{count} nicht gelesen (höchstens 200 auf einmal)',
	'replay.import.why.large': 'zu groß für eine Partie (über 1 MB)',
	'replay.import.source': 'SGF-Import',
	'replay.import.list.title': 'Importierte Partien ({count})',
	'replay.import.list.own': 'Eigene Partie ({color}) · SGF-Import',
	'replay.import.list.material': 'Übungsmaterial · SGF-Import',
	'replay.import.list.open': 'Ansehen',
	'replay.import.list.save': 'SGF speichern',
	'replay.import.list.noCopy':
		'Keine Kopie in GoTV – wähle die Datei noch einmal aus, dann kommt sie dazu.',
	'replay.import.list.remove': 'Aus dem Training entfernen …',
	'replay.import.list.removeWhat':
		'Entfernt werden {count} Aufgaben aus dieser Partie samt Lernstand, ihre Auswertung und der Eintrag in „Wo deine Punkte bleiben“. Von Hand gemerkte Stellungen, GoTVs Kopie und die Datei auf deinem Rechner bleiben.',
	'replay.import.list.removeYes': 'Entfernen',
	'replay.import.takeOver': { one: 'Nur übernehmen', other: 'Nur übernehmen ({count})' },
	'replay.import.openFolder': 'Importordner öffnen',
	'replay.import.folderHint':
		'Hier liegen deine importierten Partien. Kopierst du selbst SGF-Dateien hinein, erscheinen sie unten in der Liste.',
	'replay.import.folderFailed': 'Der Ordner ließ sich nicht öffnen.',
	'replay.import.list.notYet': 'Noch nicht ausgewertet · SGF-Import',
	'replay.import.list.noCopyShort': 'keine Kopie in GoTV',
	'replay.import.list.exercises': { one: '1 Aufgabe', other: '{count} Aufgaben' },
	'replay.import.list.evaluateNew': {
		one: '1 noch nicht ausgewertete Partie auswerten …',
		other: '{count} noch nicht ausgewertete Partien auswerten …'
	},
	'replay.import.list.delete': 'SGF-Kopie löschen …',
	'replay.import.list.deleteWhat':
		'GoTVs Kopie dieser Partie wird gelöscht. Auswertung und Aufgaben bleiben im Training; eine Datei anderswo auf deinem Rechner bleibt auch.',
	'replay.import.list.deleteYes': 'Kopie löschen',
	'replay.import.adopt.button': 'In importierte Partien übernehmen',
	'replay.import.adopt.what': 'Was ist das für eine Partie?',
	'replay.import.adopt.confirm': 'Übernehmen',
	'replay.import.adopt.done': 'Übernommen als „{name}“.',
	'replay.import.adopt.already': 'Bereits importiert („{name}“).',
	'replay.import.adopt.toList': 'Zu den importierten Partien',
	'replay.import.adopt.failed': 'Die Kopie ließ sich nicht speichern.',
	'replay.train.stepLabel': 'Zug für Zug',
	'replay.train.stepBack': 'Ein Zug weniger',
	'replay.train.stepNext': 'Ein Zug mehr',
	'replay.train.stepOf': '{shown} von {total}',
	'replay.train.stepAll': 'Ganze Folge',
	'replay.train.swing': 'Wo bringt der bessere Zug Gebiet?',
	'replay.train.swingRunning': 'KataGo vergleicht die Gebiete …',
	'replay.train.swingReady':
		'Rot: hier kostet dein Zug Gebiet gegenüber KataGos bestem, grün: hier gewinnt er.',
	'replay.train.swingNone':
		'Kaum ein Unterschied im Gebiet – der bessere Zug wirkt woanders (Stärke, Vorhand).',
	'replay.train.swingFailed': 'Der Vergleich ging nicht.',
	'replay.training.roundMix': 'Diese Runde · {parts} – die am längsten fälligen zuerst.',
	'replay.training.roundPart': '{count}× {phase}',
	'replay.import.list.deleteFailed': 'Die Kopie ließ sich nicht löschen.',
	'replay.import.notKept': {
		one: '1 Datei ließ sich nicht ablegen (Speicher voll?).',
		other: '{count} Dateien ließen sich nicht ablegen (Speicher voll?).'
	},
	'replay.train.unratedSelf':
		'KataGo konnte nicht bewerten – „Sitzt“ oder „Später wiederholen“ ist jetzt deine eigene Einschätzung.',
	'replay.repeat.notSaved': {
		one: '1 Antwort ließ sich nicht speichern (Speicher voll?) – diese Aufgabe kommt wie vorher wieder.',
		other:
			'{count} Antworten ließen sich nicht speichern (Speicher voll?) – diese Aufgaben kommen wie vorher wieder.'
	},
	'replay.import.inFolder': 'schon unter „Importierte Partien“',
	'replay.train.removeTry': 'Versuch {point} entfernen',
	'replay.train.continueTry': 'Mit {point} weiterspielen',
	'replay.train.labMove': 'Labor',
	'replay.train.labUnrated': 'nicht bewertet',
	'replay.train.labRating': 'Gewinnchance {percent} %, {points} Punkte hinter KataGos bestem Zug',
	'replay.train.hintsHide': 'Tipp ausblenden',
	'replay.train.hintsShow': 'Tipp zeigen',
	'replay.train.undo': 'Zug zurück',
	'replay.train.restart': 'Versuche zurücksetzen',
	'replay.train.prevTask': '‹ Vorige Aufgabe',
	'replay.training.pageTitle': 'KataGo-Training – GoTV',
	'replay.training.intro':
		'Aus eigenen Partien lernen: KataGo sucht deine Fehler, du findest den besseren Zug.',
	'replay.training.mixed': 'Alle Phasen',
	'replay.training.phase': 'Spielphase',
	'replay.training.noTasks':
		'Noch keine Aufgaben. Erstelle sie aus deinen Partien oder merke dir beim Nachspielen eine Stellung zum Wiederholen.',
	'replay.training.noneInPhase': 'Hier ist heute nichts fällig.',
	'replay.training.how':
		'Du siehst die Stellung vor deinem Fehler und suchst den besseren Zug. Was sitzt, kommt später wieder, der Rest früher.',
	'replay.training.makeTitle': 'Meine Partien auf KGS',
	'replay.training.makeHint':
		'KataGo sucht die Fehler in deinen letzten beendeten KGS-Partien. Die teuersten werden Aufgaben, höchstens drei je Partie. Jede Partie wird einmal geholt, einmal ausgewertet und gespeichert. Es beginnt nur, wenn du klickst.',
	'replay.training.make': 'Aufgaben aus meinen Partien erstellen',
	'replay.training.allDone': 'Alles ausgewertet',
	'replay.training.noGames': 'In deinem KGS-Archiv ist noch keine beendete öffentliche Partie.',
	'replay.training.login': 'Melde dich bei KGS an, dann siehst du hier deine neuen Partien.',
	'replay.training.desktopOnly':
		'Aufgaben aus deinen KGS-Partien gibt es in der Desktop-App. Beim Nachspielen gemerkte Stellungen kannst du auch hier üben.',
	'replay.training.running': 'Partie {game} von {total}: gegen {name}',
	'replay.training.stop': 'Anhalten',
	'replay.training.stopHint': 'Fertige Partien bleiben, später geht es weiter.',
	'replay.training.stopped': 'Angehalten.',
	'replay.training.stoppedOwnGame': 'Angehalten, weil deine eigene Partie begonnen hat.',
	'replay.training.ownGame': 'Während deiner eigenen Partie rechnet KataGo nicht.',
	'replay.training.netHint':
		'Jede Partie wird einmal ausgewertet. Mit dem starken Netz b18 findet KataGo deine Fehler verlässlicher – lade es am besten vorher.',
	'replay.training.folder': 'Ordner öffnen',
	'replay.training.folderHint': 'Hier liegen deine geholten Partien als SGF-Dateien.',
	'replay.training.folderFailed': 'Der Ordner ließ sich nicht öffnen.',
	'replay.training.statsTitle': 'Wo deine Punkte bleiben',
	'replay.training.perGame': 'Partie für Partie',
	'replay.training.gameRow': '{date} · {name}',
	'replay.training.trend':
		'Verlust in einer typischen Partie: zuletzt {recent} Punkte, davor {before} (je {count} Partien auf 19×19 mit demselben Netz).',
	'replay.training.statsNote':
		'Gezählt sind nur Fehler ab 2 Punkten, die KataGo mit einer Suche bestätigt hat.',
	'replay.training.toGame': 'Zur Partie',
	'replay.training.more': {
		one: '1 neue Partie auswerten',
		other: '{count} neue Partien auswerten'
	},
	'replay.training.otherNet': {
		one: '1 Partie mit dem jetzigen Netz neu auswerten',
		other: '{count} Partien mit dem jetzigen Netz neu auswerten'
	},
	'replay.training.added': { one: '1 neue Aufgabe.', other: '{count} neue Aufgaben.' },
	'replay.training.statsOf': {
		one: '1 Partie ausgewertet.',
		other: '{count} Partien ausgewertet.'
	},
	'replay.training.allTasks': { one: 'Alle Aufgaben ({count})', other: 'Alle Aufgaben ({count})' },
	'replay.training.today': 'zuletzt heute um {time}',
	'replay.training.onDay': 'zuletzt am {day} um {time}',
	'replay.training.howMany': 'Letzte Partien:',
	'replay.training.state': '{done} von {total} Partien ausgewertet',
	'replay.training.noPace': 'Wie lange es dauert, zeigt GoTV nach der ersten Partie.',
	'replay.training.stopping': 'Hält an …',
	'replay.training.elsewhere': 'Ein anderes GoTV-Fenster wertet gerade Partien aus.',
	'replay.training.thisAdd': 'Ins Training aufnehmen',
	'replay.training.thisRunning': 'KataGo sucht deine Fehler …',
	'replay.training.thisDone': 'Im Training',
	'replay.training.thisFailed': 'Ging gerade nicht – später noch einmal versuchen.',
	'replay.training.fetching': 'wird von KGS geholt …',
	'replay.training.evaluating': 'KataGo rechnet …',
	'replay.training.seconds': 'etwa {count} Sekunden',
	'replay.training.secondsLeft': 'noch etwa {count} Sekunden',
	'replay.training.minutes': { one: 'etwa 1 Minute', other: 'etwa {count} Minuten' },
	'replay.training.left': { one: 'noch etwa 1 Minute', other: 'noch etwa {count} Minuten' },
	'replay.training.newsGames': {
		one: '1 neue Partie zum Auswerten',
		other: '{count} neue Partien zum Auswerten'
	},
	'replay.training.newsDue': { one: '1 Aufgabe fällig', other: '{count} Aufgaben fällig' },
	'replay.training.phaseTasks': 'Aufgaben: {phase} ({count})',
	'replay.training.cpuHint':
		'KataGo rechnet hier auf dem Prozessor. Bleib beim kleinen Netz – b18 wäre viel zu langsam.',
	'replay.training.full':
		'Der Speicher des Browsers ist voll. Diese Partie ist nicht gespeichert, die vorigen sind es. Lösche alte Aufgaben oder sichere deine Daten.',
	'replay.repeat.skip': 'Nächste Aufgabe ›',
	'replay.repeat.title': 'Heute üben',
	'replay.repeat.info': 'Deine gemerkten Fehler · gesucht ist KataGos Zug',
	'replay.repeat.ask':
		'Aufgabe {number} von {total}: Zug {move}, {color} ist am Zug – findest du einen besseren Zug als in der Partie?',
	'replay.repeat.how': 'Wie war es?',
	'replay.repeat.again': 'Später wiederholen',
	'replay.repeat.known': 'Sitzt',
	'replay.repeat.start': {
		one: '{count} Aufgabe üben',
		other: '{count} Aufgaben üben'
	},
	'replay.repeat.due': {
		one: '{count} fällig',
		other: '{count} fällig'
	},
	'replay.repeat.noneDue': 'Heute ist nichts fällig.',
	'replay.repeat.progress': 'Aufgabe {number} von {total}',
	'replay.repeat.finished': 'Geschafft.',
	'replay.repeat.summary': 'Sitzt: {known} · kommt nochmal: {again}',
	'replay.repeat.end': 'Zurück zur Liste',
	'replay.moments.listTitle': 'Alle Aufgaben',
	'replay.moments.noAddress':
		'Diese ältere Stellung hat weder Adresse noch gespeicherte Stellung – sie öffnet sich nur, wenn du die Partie selbst wieder lädst.',
	'replay.moments.next': 'Nächster Lernmoment',
	'replay.moments.end': 'Nachbesprechung beenden',
	'replay.train.title': 'Züge finden',
	'replay.train.introEvery':
		'Rate jeden Zug der gewählten Seite, die andere Seite zieht von selbst. KataGo bewertet jeden deiner Züge.',
	'replay.train.introKey':
		'KataGo sucht die Stellungen, in denen ein Zug klar der beste war – jede andere geprüfte Möglichkeit mindestens 3 Punkte schlechter. Dann findest du ihn selbst.',
	'replay.train.sourceLabel': 'Modus',
	'replay.train.source.every': 'Jeden Zug',
	'replay.train.source.key': 'Schlüsselzüge',
	'replay.train.targetLabel': 'Treffer zählt bei',
	'replay.train.target.game': 'Partiezug',
	'replay.train.target.kataGo': 'KataGos Zug',
	'replay.train.target.either': 'Einem von beiden',
	'replay.train.sideLabel': 'Seite',
	'replay.train.side.black': 'Schwarz',
	'replay.train.side.white': 'Weiß',
	'replay.train.side.both': 'Beide',
	'replay.train.startHere': 'Ab hier üben',
	'replay.train.fromStart': 'Von vorn üben',
	'replay.train.search': 'Aufgaben suchen',
	'replay.train.paused': 'Deine Partie hat begonnen – das Training ist beendet. Viel Erfolg!',
	'replay.train.blocked': 'Nicht für eine Partie, die noch läuft.',
	'replay.train.empty': 'Diese Partie hat keine Züge.',
	'replay.train.searching':
		'KataGo sucht Aufgaben … {done} von {total} Stellungen, {found} gefunden',
	'replay.train.ask': 'Zug {move}: {color} am Zug – setze deinen Zug aufs Brett.',
	'replay.train.askTask': 'Aufgabe {number} · Zug {move}: {color} am Zug – finde den besten Zug.',
	'replay.train.black': 'Schwarz',
	'replay.train.white': 'Weiß',
	'replay.train.skip': 'Überspringen',
	'replay.train.skippedAnswer': 'Übersprungen – die Partie spielte {game}.',
	'replay.train.judging': 'KataGo prüft, ob dein Zug zählt …',
	'replay.train.hitGame': 'Getroffen – {point} ist der Partiezug!',
	'replay.train.hitKataGo': 'Getroffen – {point} ist so gut wie KataGos bester Zug!',
	'replay.train.miss': 'Nicht getroffen – die Partie spielte {game}.',
	'replay.train.missKataGo':
		'Nicht getroffen – KataGo empfiehlt {best}, die Partie spielte {game}.',
	'replay.train.ratingPending': 'KataGo bewertet deinen Zug …',
	'replay.train.ratingFailed': 'KataGo konnte deinen Zug nicht bewerten.',
	'replay.train.retry': 'Erneut bewerten',
	'replay.train.ratingBest': 'Dein Zug {point} ist KataGos bester Zug – Gewinnchance {win} %.',
	'replay.train.rating':
		'Dein Zug {point}: Gewinnchance {win} % ({drop} Prozentpunkte weniger), {points} Punkte hinter KataGos bestem Zug {best}.',
	'replay.train.vsGameBetter': '{points} Punkte besser als der Partiezug {game}!',
	'replay.train.vsGameWorse': '{points} Punkte schlechter als der Partiezug {game}.',
	'replay.train.vsGameEqual': 'Etwa so gut wie der Partiezug {game}.',
	'replay.train.showLine': 'Folge zeigen:',
	'replay.train.line.own': 'Dein Zug',
	'replay.train.line.game': 'Partie',
	'replay.train.line.best': 'KataGo',
	'replay.train.estimate': 'Werte aus getrennten Suchen – um einen Punkt können sie schwanken.',
	'replay.train.next': 'Weiter',
	'replay.train.nextTask': 'Nächste Aufgabe',
	'replay.train.waiting': 'Die Gegenseite zieht …',
	'replay.train.done': 'Fertig – Ende des Abschnitts.',
	'replay.train.noTasks': 'KataGo hat hier keine Stellung mit einem klar besten Zug gefunden.',
	'replay.train.waitTask': 'Die nächste Aufgabe kommt, sobald KataGo sie findet …',
	'replay.train.score': '{hits} von {total} getroffen ({percent} %)',
	'replay.train.skipped': '{count} übersprungen',
	'replay.train.again': 'Nochmal',
	'replay.train.stop': 'Training beenden',
	'replay.train.eta': '· noch etwa {minutes} Min.',
	'replay.train.noQuestion':
		'Noch keine Aufgabe – KataGo sucht noch (Fortschritt im Feld „Züge finden“). Sofort raten geht mit „Jeden Zug“.',
	'replay.train.backFirst':
		'Weitere Züge probierst du in der Stellung der Aufgabe – „Zur Ausgangsstellung“.',
	'replay.train.tryMore':
		'Labor: Ein Klick in der Ausgangsstellung probiert einen Zug, anderswo (oder mit „Weiterspielen“) spielst du eine ganze Folge mit beiden Farben – KataGo bewertet jeden Zug. Gezählt wird nur deine erste Antwort.',
	'replay.train.tries': 'Deine Züge',
	'replay.train.tryLine': 'Folge dieses Zugs zeigen',
	'replay.train.tryBetterThanGame': 'besser als die Partie',
	'replay.train.found': 'Gefunden: {point} ist so gut wie KataGos bester Zug.',
	'replay.train.foundChecked':
		'Gefunden: {point} – mit mehr Rechentiefe nachgeprüft, so gut wie KataGos bester Zug oder besser.',
	'replay.train.hintArea': 'Tipp: Bereich',
	'replay.train.hintCandidates': 'Tipp: drei Kandidaten',
	'replay.train.reveal': 'Lösung zeigen',
	'replay.train.backToQuestion': 'Zur Ausgangsstellung',
	'replay.train.ratingHidden':
		'Dein Zug {point}: Gewinnchance {win} % ({drop} Prozentpunkte weniger), {points} Punkte hinter KataGos bestem Zug.',
	'replay.train.pressNext': 'Zur nächsten Frage geht es mit dem Knopf im Feld „Züge finden“.',
	'replay.train.concealed': 'Beim Üben bleibt KataGo verdeckt, damit nichts die Antwort verrät.',
	'replay.drill.start': 'Fehler als Aufgaben üben ({count})',
	'replay.drill.startHint':
		'GoTV zeigt die Stellung vor jedem Fehler - du suchst den besseren Zug.',
	'replay.drill.title': 'Aufgabe {number} von {count}',
	'replay.drill.task':
		'{color} ist am Zug (Zug {move}). Die Partie verlor hier {lost} Punkte - finde einen besseren Zug und setze ihn aufs Brett.',
	'replay.drill.back': 'Zurück zur Aufgabe',
	'replay.drill.revealButton': 'Auflösen',
	'replay.drill.checking': 'KataGo prüft deinen Zug …',
	'replay.drill.verdict.best': 'Stark - so gut wie KataGos bester Zug!',
	'replay.drill.verdict.good': 'Gut - nur {points} Punkte schlechter als KataGos bester Zug.',
	'replay.drill.verdict.better': 'Besser als die Partie: {points} statt {lost} Punkte Verlust.',
	'replay.drill.verdict.notBetter':
		'Nicht besser als die Partie: {points} Punkte Verlust (Partie: {lost}).',
	'replay.drill.verdict.gameMove': 'Das war der Partiezug - {lost} Punkte Verlust.',
	'replay.drill.reveal': 'Die Partie spielte {played}, KataGo empfiehlt {best}.',
	'replay.drill.revealPlayed': 'Die Partie spielte {played}.',
	'replay.drill.again': 'Nochmal',
	'replay.drill.next': 'Nächste Aufgabe',
	'replay.drill.end': 'Üben beenden'
} satisfies Record<string, Message>;
