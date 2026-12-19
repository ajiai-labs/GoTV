import type { settings as de } from '../de/settings.ts';
import type { PartialTranslation } from '../types.ts';

// Italian, machine-translated from en/settings.ts (not proofread).
export const settings: PartialTranslation<typeof de> = {
	'settings.pageTitle': 'Impostazioni – GoTV',
	'settings.title': 'Impostazioni',
	'settings.language': 'Lingua / Language',
	'settings.languageHint': 'Si applica subito e viene ricordata in questo browser.',
	'settings.languageSystem': 'Predefinita di sistema ({name})',
	'settings.machineTranslated':
		'Questa lingua è tradotta automaticamente e non ancora revisionata. Un testo mancante appare in inglese. I miglioramenti sono benvenuti su GitHub.',
	'settings.design': 'Design',
	'settings.connection.title': 'Connessione a KGS',
	'settings.connection.today': { one: 'Oggi 1 interruzione', other: 'Oggi {count} interruzioni' },
	'settings.connection.week': { one: '1 in 7 giorni', other: '{count} in 7 giorni' },
	'settings.connection.recent': 'Ultime',
	'settings.connection.none': 'Nessuna interruzione – la connessione ha funzionato senza problemi.',
	'settings.connection.clear': 'Cancella il resoconto',
	'settings.connection.relogin': '✓ di nuovo connesso',
	'settings.connection.seconds': ' ({seconds} s)',
	'settings.connection.note':
		'Conservato solo in questo browser, 30 giorni. “Connesso altrove” non conta come interruzione.',
	'settings.connection.kind.unknownChannel': 'errore KGS “Unknown channel”',
	'settings.connection.kind.internalError': 'altro errore KGS (“Internal error”)',
	'settings.connection.kind.closed': 'connessione chiusa da KGS',
	'settings.connection.kind.elsewhere': 'connesso altrove',
	'settings.connection.kind.otherLogout': 'disconnesso da KGS',
	'settings.connection.kind.network': 'rete interrotta',
	'settings.font': 'Carattere:',
	'settings.font.noto': 'Noto Sans',
	'settings.font.bricolage': 'Bricolage',
	'settings.font.classic': 'Classico (Tahoma)',
	'settings.tone': 'Tonalità:',
	'settings.tone.paper': 'Carta calda',
	'settings.tone.yellow': 'Giallo',
	'settings.tone.red': 'Rosso',
	'settings.tone.blue': 'Blu',
	'settings.tone.green': 'Verde (precedente)',
	'settings.designHint': 'Si applica subito e viene ricordato in questo browser.',
	'settings.navOrder': 'Ordine del menu',
	'settings.navOrderHint':
		'Cosa viene prima in alto. Durante una trasmissione “Live” si illumina – nell’ordine KGS passa allora in testa.',
	'settings.navOrder.gotv.name': 'GoTV',
	'settings.navOrder.gotv.description': 'Prima le trasmissioni, poi KGS.',
	'settings.navOrder.kgs.name': 'KGS',
	'settings.navOrder.kgs.description':
		'Come un client KGS: prima Osserva, Gioca, Chat, Cerca. Durante una trasmissione Live viene per primo.',
	'settings.myData': 'I miei dati',
	'settings.design.modern.name': 'Moderno',
	'settings.design.modern.description': 'Chiaro e tranquillo, con il goban e lo stream al centro.',
	'settings.design.modernDark.name': 'Moderno scuro',
	'settings.design.modernDark.description':
		'Il design moderno in versione scura – riposante per gli occhi la sera e in modalità cinema.',
	'settings.design.oldschoolDark.name': 'Classico scuro',
	'settings.design.oldschoolDark.description':
		'Il classico per la sera: finestre scure con gli stessi bordi e pulsanti, il goban resta di legno.',
	'settings.design.oldschool.name': 'Classico',
	'settings.design.oldschool.description':
		'Come i programmi di Go classici: finestre grigie, un goban di legno con pietre ombreggiate.',
	'settings.learnMenu.name': 'Mostra «Impara il Go» nel menu',
	'settings.learnMenu.description':
		'Il corso per principianti. Se conosci già le regole, togli la spunta: i tuoi progressi restano salvati.',
	'settings.sounds': 'Suoni durante il gioco',
	'settings.soundsHint':
		'Per le tue partite su KGS – così senti quando si continua, anche lontano dallo schermo.',
	'settings.sounds.stones.name': 'Clic della pietra',
	'settings.sounds.stones.description': 'A ogni mossa, anche quelle dell’avversario.',
	'settings.sounds.gameStart.name': 'Inizio partita',
	'settings.sounds.gameStart.description':
		'Un suono chiaro appena inizia la tua partita: scelta automatica, sfida accettata, partita ripresa.',
	'settings.sounds.countdown.name': 'Tempo in esaurimento',
	'settings.sounds.countdown.description':
		'Un bip per ciascuno degli ultimi 10 secondi del tuo orologio, gli ultimi 3 più acuti.',
	'settings.sounds.messages.name': 'Messaggio di chat',
	'settings.sounds.messages.description':
		'Quando qualcuno ti scrive: un messaggio privato o la chat della tua partita in corso.',
	'settings.sounds.variant': 'Suono: {sound}',
	'settings.sounds.variant.kaya': 'Goban in kaya',
	'settings.sounds.variant.thick': 'Goban spesso',
	'settings.sounds.variant.table': 'Goban da tavolo',
	'settings.sounds.variant.room': 'Goban in una stanza',
	'settings.sounds.variant.gongChord': 'Gong con accordo',
	'settings.sounds.variant.deepGong': 'Gong profondo',
	'settings.sounds.variant.bowl': 'Campana tibetana',
	'settings.sounds.variant.bassPulse': 'Impulso di basso',
	'settings.sounds.variant.ebowl': 'Campana elettronica',
	'settings.sounds.variant.pulse': 'Impulso grave',
	'settings.sounds.variant.katrain': 'Orologio (KaTrain)',
	'settings.sounds.variant.dingDong': 'Din-don',
	'settings.sounds.variant.smallBowl': 'Campana piccola',
	'settings.sounds.variant.twoBowls': 'Due campane',
	'settings.sounds.variant.drop': 'Goccia',
	'settings.sounds.sample': 'Ascolta',
	'settings.streamOnLeave': 'Stream live al cambio di pagina',
	'settings.streamOnLeave.hint':
		'Cosa succede a uno stream live in corso quando cambi pagina nella barra in alto.',
	'settings.streamOnLeave.window': 'In una finestra propria',
	'settings.streamOnLeave.window.description':
		'Una finestra propria con video e goban, che puoi disporre o spostare su un altro schermo. Il player riparte una volta.',
	'settings.streamOnLeave.mini': 'Piccola finestra in GoTV',
	'settings.streamOnLeave.mini.description':
		'Continua senza interruzioni in un angolo di GoTV e torna nel suo riquadro sulla sua pagina.',
	'settings.gameWindows': 'Finestre delle partite',
	'settings.gameWindows.name': 'Apri le partite in una finestra propria',
	'settings.gameWindows.description':
		'Come in CGoban: ogni partita che clicchi ha una finestra propria; se è già aperta, passa in primo piano. La finestra principale mantiene gli elenchi e le chat.'
};
