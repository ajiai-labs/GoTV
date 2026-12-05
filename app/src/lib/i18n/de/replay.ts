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
	'replay.katago.regionClear': 'Ganzes Brett',
	'replay.katago.rated': 'Bewertet: {point} · {color} {winRate} · {points} Punkte hinter {best}',
	'replay.katago.continue': 'Weiterrechnen',
	'replay.katago.continueHint':
		'KataGo rechnet an der gezeigten Stellung immer weiter (bis 12.800 Visits), die Werte werden genauer. Hält den Rechner beschäftigt.',
	'replay.katago.continuing': 'rechnet weiter …',
	'replay.katago.networkKept': '(bleibt in diesem Browser gespeichert)',
	'replay.katago.networkNotKept': '(konnte nicht gespeichert werden – gilt bis zum Schließen)',
	'replay.katago.useSmallNetwork': 'Kleines Netz verwenden',
	'replay.katago.visits': 'Visits',
	'replay.katago.visitCount': '{visits} Visits',
	'replay.katago.network': 'Netz: {name}',
	'replay.katago.smallNetwork': 'klein (b6, mitgeliefert)',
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
	'replay.katago.expected': '· erwartet {line}',
	'replay.katago.layLine': 'Variante legen',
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
	'replay.tree.resize': 'Höhe des Spielbaums – ziehen oder Pfeiltasten',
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
	'replay.recently.title': 'Zuletzt nachgespielt',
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
	'replay.backup.restored': 'Sicherung übernommen. GoTV lädt neu …',
	'replay.backup.nothingNew': 'Nichts zu übernehmen – diese Daten sind schon hier.',
	'replay.backup.title': 'Meine Daten',
	'replay.backup.hint':
		'Favoriten, nachgespielte Partien mit Lesezeichen und Varianten, Einstellungen – nur in diesem Browser. Mit einer Sicherungsdatei nimmst du sie auf ein anderes Gerät mit.',
	'replay.backup.save': 'Sicherung speichern',
	'replay.backup.load': 'Sicherung einspielen …',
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
	'replay.moments.listTitle': 'Zum Wiederholen gemerkt',
	'replay.moments.noAddress':
		'Diese Partie hat keine Adresse – sie öffnet sich nur, wenn du sie selbst wieder lädst; dort steht die Stellung im KataGo-Feld.',
	'replay.moments.next': 'Nächster Lernmoment',
	'replay.moments.end': 'Nachbesprechung beenden',
	'replay.guess.title': 'Nächsten Zug raten',
	'replay.guess.intro':
		'Spiel die Partie nach und rate vor jedem Zug, wo gespielt wird – am Ende siehst du, wie oft du wie die Partie gespielt hast (und wie KataGo, wenn es eingeschaltet ist).',
	'replay.guess.side': 'Ich rate:',
	'replay.guess.sides.black': 'Schwarz',
	'replay.guess.sides.white': 'Weiß',
	'replay.guess.sides.both': 'Beide Seiten',
	'replay.guess.start': 'Ab hier raten',
	'replay.guess.fromStart': 'Von vorn raten',
	'replay.guess.onlyGame': 'nur auf der Partielinie, nicht in einer Variante',
	'replay.guess.ask': 'Zug {move}: Wo spielt {color}? Klick aufs Brett.',
	'replay.guess.waiting': 'Die Gegenseite zieht …',
	'replay.guess.hit': 'Getroffen – {point}!',
	'replay.guess.miss': 'Daneben – die Partie spielte {played}, du {guess}.',
	'replay.guess.kataGo': 'Dein Zug ist KataGos Vorschlag {rank}.',
	'replay.guess.score': '{hits} von {total} getroffen ({percent} %)',
	'replay.guess.scoreKataGo': '{count} unter KataGos besten {top}',
	'replay.guess.done': 'Partie zu Ende.',
	'replay.guess.again': 'Nochmal von vorn',
	'replay.guess.stop': 'Raten beenden',
	'replay.guess.concealed':
		'Beim Raten verdeckt – KataGo rechnet im Hintergrund weiter, um deine Züge zu vergleichen.',
	'replay.pro.title': 'Finde den Profizug',
	'replay.pro.intro':
		'KataGo sucht in dieser Partie die Stellungen, in denen der gespielte Zug der beste war und alles andere deutlich schlechter – dann findest du ihn selbst. Gut auch, während die Automatik-Gegnerwahl sucht.',
	'replay.pro.search': 'Aufgaben suchen',
	'replay.pro.searching': 'KataGo sucht Aufgaben … Zug {done} von {total}, {found} gefunden',
	'replay.pro.none': 'Noch keine Stellung mit einem klar besten Zug gefunden.',
	'replay.pro.start': {
		one: 'Üben ({count} Aufgabe)',
		other: 'Üben ({count} Aufgaben)'
	},
	'replay.pro.taskTitle': 'Aufgabe {number} von {count}',
	'replay.pro.ask':
		'Zug {move}: {color} hat hier einen Zug, der deutlich besser ist als alle anderen. Klick aufs Brett.',
	'replay.pro.found': 'Gefunden – {point} ist der Profizug!',
	'replay.pro.good': 'Auch gut: nur {points} Punkte hinter dem Profizug {point}.',
	'replay.pro.worse': 'Nicht ganz – {points} Punkte schlechter als der Profizug {point}.',
	'replay.pro.unlisted':
		'Nicht gefunden – der Profi spielte {point}, laut KataGo mindestens {gap} Punkte besser als jede andere geprüfte Möglichkeit.',
	'replay.pro.score': '{found} gefunden, {good} auch gut, von {total}',
	'replay.pro.next': 'Nächste Aufgabe',
	'replay.pro.waitMore': 'KataGo sucht noch weitere Aufgaben …',
	'replay.pro.done': 'Alle Aufgaben dieser Partie gelöst.',
	'replay.pro.stop': 'Training beenden',
	'replay.pro.paused': 'Deine Partie hat begonnen – das Training ist beendet. Viel Erfolg!',
	'replay.pro.blocked': 'Nicht für eine Partie, die noch läuft.',
	'replay.pro.phase.label': 'Trainieren:',
	'replay.pro.phase.all': 'Ganze Partie',
	'replay.pro.phase.opening': 'Eröffnung',
	'replay.pro.phase.middle': 'Mittelspiel',
	'replay.pro.phase.endgame': 'Endspiel',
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
