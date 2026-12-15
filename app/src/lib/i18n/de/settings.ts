import type { Message } from '../types.ts';

// Einstellungen (src/routes/einstellungen) and the designs (ui/design.svelte.ts).
export const settings = {
	'settings.pageTitle': 'Einstellungen – GoTV',
	'settings.title': 'Einstellungen',
	'settings.language': 'Sprache / Language',
	'settings.languageHint': 'Gilt sofort und bleibt in diesem Browser gespeichert.',
	'settings.languageSystem': 'Systemstandard ({name})',
	'settings.machineTranslated':
		'Diese Sprache ist maschinell übersetzt und noch nicht gegengelesen. Fehlt ein Text, steht er auf Englisch da. Verbesserungen gern über GitHub.',
	'settings.design': 'Design',
	'settings.connection.title': 'Verbindung zu KGS',
	'settings.connection.today': { one: 'Heute 1 Abbruch', other: 'Heute {count} Abbrüche' },
	'settings.connection.week': { one: 'in 7 Tagen 1', other: 'in 7 Tagen {count}' },
	'settings.connection.recent': 'Zuletzt',
	'settings.connection.none': 'Keine Abbrüche - die Verbindung lief ruhig.',
	'settings.connection.clear': 'Bericht leeren',
	'settings.connection.relogin': '✓ neu angemeldet',
	'settings.connection.seconds': ' ({seconds} s)',
	'settings.connection.note':
		'Nur in diesem Browser gespeichert, 30 Tage. „Anderswo angemeldet“ zählt nicht als Abbruch.',
	'settings.connection.kind.unknownChannel': 'KGS-Fehler „Unknown channel“',
	'settings.connection.kind.internalError': 'anderer KGS-Fehler („Internal error“)',
	'settings.connection.kind.closed': 'Verbindung von KGS geschlossen',
	'settings.connection.kind.elsewhere': 'anderswo angemeldet',
	'settings.connection.kind.otherLogout': 'von KGS abgemeldet',
	'settings.connection.kind.network': 'Netz unterbrochen',
	'settings.font': 'Schrift:',
	'settings.font.noto': 'Noto Sans',
	'settings.font.bricolage': 'Bricolage',
	'settings.font.classic': 'Klassisch (Tahoma)',
	'settings.tone': 'Farbton:',
	'settings.tone.paper': 'Warmes Papier',
	'settings.tone.yellow': 'Gelb',
	'settings.tone.red': 'Rot',
	'settings.tone.blue': 'Blau',
	'settings.tone.green': 'Grün (bisher)',
	'settings.designHint': 'Gilt sofort und bleibt in diesem Browser gespeichert.',
	'settings.navOrder': 'Menü-Anordnung',
	'settings.navOrderHint':
		'Was oben zuerst steht. Läuft eine Übertragung, leuchtet „Live“ – in der KGS-Anordnung rückt es dann nach vorn.',
	'settings.navOrder.gotv.name': 'GoTV',
	'settings.navOrder.gotv.description': 'Übertragungen zuerst, dann KGS.',
	'settings.navOrder.kgs.name': 'KGS',
	'settings.navOrder.kgs.description':
		'Wie ein KGS-Programm: erst Beobachten, Spielen, Chat, Suche. Läuft eine Übertragung, steht Live vorn.',
	'settings.myData': 'Meine Daten',
	'settings.design.modern.name': 'Modern',
	'settings.design.modern.description': 'Hell und ruhig, Brett und Stream stehen im Mittelpunkt.',
	'settings.design.modernDark.name': 'Modern dunkel',
	'settings.design.modernDark.description':
		'Das moderne Design in dunkel – angenehm am Abend und im Kinomodus.',
	'settings.design.oldschoolDark.name': 'Classic dunkel',
	'settings.design.oldschoolDark.description':
		'Classic am Abend: dunkle Fenster mit denselben Rahmen und Schaltflächen, das Brett bleibt Holz.',
	'settings.design.oldschool.name': 'Classic',
	'settings.design.oldschool.description':
		'Wie klassische Go-Programme: graue Fenster, Holzbrett mit plastischen Steinen.',
	'settings.learnMenu.name': '„Go lernen“ im Menü zeigen',
	'settings.learnMenu.description':
		'Der Kurs für Anfänger. Kennst du die Regeln schon, nimm den Haken weg – dein Fortschritt bleibt gespeichert.',
	'settings.sounds': 'Töne beim Spielen',
	'settings.soundsHint':
		'Für deine eigenen KGS-Partien – damit du hörst, wenn es weitergeht, auch wenn du gerade nicht vor dem Bildschirm sitzt.',
	'settings.sounds.stones.name': 'Steinklick',
	'settings.sounds.stones.description': 'Bei jedem Zug, auch dem deines Gegners.',
	'settings.sounds.gameStart.name': 'Partiebeginn',
	'settings.sounds.gameStart.description':
		'Ein deutlicher Klang, sobald deine Partie beginnt: automatische Gegnerwahl, angenommene Herausforderung, fortgesetzte Partie.',
	'settings.sounds.countdown.name': 'Zeit läuft ab',
	'settings.sounds.countdown.description':
		'Ein Piepton für jede der letzten 10 Sekunden auf deiner Uhr, die letzten 3 höher.',
	'settings.sounds.messages.name': 'Chatnachricht',
	'settings.sounds.messages.description':
		'Wenn dir jemand schreibt: private Nachricht oder Chat in deiner laufenden Partie.',
	'settings.sounds.variant': 'Klang: {sound}',
	'settings.sounds.variant.kaya': 'Kaya-Brett',
	'settings.sounds.variant.thick': 'Dickes Brett',
	'settings.sounds.variant.table': 'Tischbrett',
	'settings.sounds.variant.room': 'Brett im Raum',
	'settings.sounds.variant.gongChord': 'Gong mit Akkord',
	'settings.sounds.variant.deepGong': 'Tiefer Gong',
	'settings.sounds.variant.bowl': 'Klangschale',
	'settings.sounds.variant.bassPulse': 'Bass-Puls',
	'settings.sounds.variant.ebowl': 'Elektronische Schale',
	'settings.sounds.variant.pulse': 'Tiefer Puls',
	'settings.sounds.variant.katrain': 'Uhr (KaTrain)',
	'settings.sounds.variant.dingDong': 'Ding-Dong',
	'settings.sounds.variant.smallBowl': 'Kleine Schale',
	'settings.sounds.variant.twoBowls': 'Doppelschale',
	'settings.sounds.variant.drop': 'Tropfen',
	'settings.sounds.sample': 'Anhören',
	'settings.streamOnLeave': 'Livestream beim Seitenwechsel',
	'settings.streamOnLeave.hint':
		'Was mit einem laufenden Livestream passiert, wenn du oben in der Leiste die Seite wechselst.',
	'settings.streamOnLeave.window': 'In eigenem Fenster',
	'settings.streamOnLeave.window.description':
		'Ein eigenes Fenster mit Video und Brett, das du anordnen oder auf einen anderen Bildschirm schieben kannst. Der Player startet dabei einmal neu.',
	'settings.streamOnLeave.mini': 'Kleines Fenster in GoTV',
	'settings.streamOnLeave.mini.description':
		'Läuft ohne Unterbrechung in einer Ecke von GoTV weiter und kehrt auf seiner Seite in die Karte zurück.',
	'settings.gameWindows': 'Partiefenster',
	'settings.gameWindows.name': 'Partien in eigenem Fenster öffnen',
	'settings.gameWindows.description':
		'Wie in CGoban: jede Partie, die du anklickst, bekommt ein eigenes Fenster; ist es schon offen, kommt es nach vorn. Das Hauptfenster behält Listen und Chats.'
} satisfies Record<string, Message>;
