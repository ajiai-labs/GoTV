import type { tv as de } from '../de/tv.ts';
import type { PartialTranslation } from '../types.ts';

// Italian, machine-translated from en/tv.ts (not proofread).
export const tv: PartialTranslation<typeof de> = {
	// Shared
	'tv.cancel': 'Annulla',
	'tv.onAirPlanned': 'in onda ora (in programma)',

	// BroadcastCard: status line of the boards (list metadata)
	'tv.status.oneRunning': 'Partita in corso',
	'tv.status.onePaused': 'Partita in pausa',
	'tv.status.oneAdjourned': 'Partita sospesa',
	'tv.status.oneOver': 'Partita finita',
	'tv.status.running': { one: '{count} partita in corso', other: '{count} partite in corso' },
	'tv.status.paused': { one: '{count} partita in pausa', other: '{count} partite in pausa' },
	'tv.status.adjourned': { one: '{count} partita sospesa', other: '{count} partite sospese' },
	'tv.status.over': { one: '{count} partita finita', other: '{count} partite finite' },
	'tv.status.move': 'Mossa {move}',

	// BroadcastCard: title above the boards
	'tv.broadcast.recordingTitle': 'Partita finale da rivedere · registrazione',
	'tv.broadcast.boardsKgsOgs': 'Goban della trasmissione (KGS + OGS)',
	'tv.broadcast.boardsOn': { one: 'Goban su {source}', other: '{count} goban su {source}' },
	'tv.broadcast.ogsOnStreamOpen': 'Goban OGS disponibile quando apri lo stream',
	'tv.broadcast.ogsAvailable': 'Goban OGS disponibile',
	'tv.broadcast.ogsLoading': 'Caricamento del goban OGS …',
	'tv.broadcast.ogsAppears': 'Il goban OGS appare appena inizia la partita',
	'tv.broadcast.noKgsStreamOnly': 'Nessun goban KGS – solo stream',
	'tv.broadcast.noKgsBoard': 'Al momento nessun goban KGS corrispondente online',
	'tv.broadcast.boardOnly': 'Solo goban',
	'tv.broadcast.showVideo': 'Mostra il video',
	'tv.broadcast.close': 'Chiudi la trasmissione',
	'tv.broadcast.openBoard': 'Apri il goban',
	'tv.broadcast.openBoards': 'Apri i goban',
	'tv.broadcast.ogsFailed': 'Impossibile caricare il goban OGS: {error}',
	'tv.broadcast.recordingHint': 'Il goban appare accanto al video dopo “Carica lo stream”.',

	// BroadcastCard: how fresh the OGS board is
	'tv.ogsStatus.staleSince': 'Connessione a OGS persa – ultimo aggiornamento alle {time} ({error})',
	'tv.ogsStatus.stale': 'Connessione a OGS persa ({error})',
	'tv.ogsStatus.over':
		'Partita finita – un’altra partita tra gli stessi giocatori appare automaticamente',
	'tv.ogsStatus.liveDelayed': 'Live – goban in ritardo di {seconds} s',
	'tv.ogsStatus.live': 'Live – le mosse appaiono subito',
	'tv.ogsStatus.polling': 'Il goban viene controllato ogni pochi secondi',

	// BroadcastCard: board delay
	'tv.delay.label': 'Ritardo del goban',
	'tv.delay.off': 'disattivato',
	'tv.delay.earlier': 'Goban {seconds} secondi prima',
	'tv.delay.later': 'Goban {seconds} secondi dopo',
	'tv.delay.sync': 'Nel video ora: mossa {move}',
	'tv.delay.syncWait': 'Sincronizzazione: in attesa della prossima mossa …',
	'tv.delay.syncHint':
		'Clicca proprio quando questa mossa viene giocata nel video – GoTV imposta il ritardo di conseguenza.',
	'tv.delay.syncOther': 'Altra mossa …',
	'tv.delay.syncPick': 'Quale mossa è adesso nel video?',
	'tv.delay.syncMove': 'Mossa {move}',
	'tv.delay.synced': 'Ritardo impostato a {seconds} s',

	// BroadcastCard: assigning an OGS game link
	'tv.link.assign': 'Assegna un link di partita OGS',
	'tv.link.remove': 'Rimuovi il link',
	'tv.link.inputLabel': 'Link della partita OGS',
	'tv.link.submit': 'Assegna',
	'tv.link.invalid': 'Questo non è un link di partita OGS. Previsto: https://online-go.com/game/…',

	// BroadcastCard: divider and Kinomodus
	'tv.split.resize': 'Ridimensiona video e goban',
	'tv.split.valueText': 'Video {percent} per cento',
	'tv.split.label': 'Divisione tra stream e goban',
	'tv.split.stream': 'Stream',
	'tv.split.board': 'Goban',
	'tv.cinema.enter': 'Modalità cinema',
	'tv.cinema.exit': 'Esci dalla modalità cinema (Esc)',
	'tv.cinema.showChat': 'Mostra la chat',
	'tv.cinema.hideChat': 'Nascondi la chat',

	// CinemaExample
	'tv.example.title': 'Prova GoTV',
	'tv.example.subtitle': 'Esempio · registrazione, non una partita in diretta',
	'tv.example.eventName': 'Finale del Campionato Europeo 2026 · Andrii Kravets contro Ali Jabarin',
	'tv.example.eventNotes':
		'Il canale EGF mostra il suo programma attuale o la sua immagine offline. Il goban di revisione mostra la finale storica e scorre indipendentemente dal video.',
	'tv.example.sourceBefore': 'Fonte della partita:',
	'tv.example.sourceLink': 'archivio ufficiale EGF',

	// StreamEmbed
	'tv.stream.noVideo': 'Per questo torneo non è indicato alcuno stream video.',
	'tv.stream.cannotEmbedOn': 'Questo stream non può essere incorporato direttamente ({platform}).',
	'tv.stream.cannotEmbed': 'Questo stream non può essere incorporato direttamente.',
	'tv.stream.openTournamentPage': 'Apri la pagina del torneo',
	'tv.stream.openExternally': 'Apri esternamente',
	'tv.stream.placeholder':
		'Lo stream viene incorporato con il player ufficiale di {platform}. GoTV si collega a {platform} solo dopo il tuo clic.',
	'tv.stream.channelHint':
		'Se il canale non è in diretta in questo momento, il player indica che è offline.',
	'tv.mini.board': 'Goban',
	'tv.mini.boardWaiting': 'Il goban appare appena inizia la partita.',
	'tv.mini.boardDelayed': 'Il goban segue con il ritardo impostato …',
	'tv.mini.popOut': 'In una finestra propria',
	'tv.mini.popOutHint':
		'Apre lo stream in una finestra propria, che puoi anche spostare su un altro schermo. Il player riparte una volta.',
	'tv.mini.window': 'Stream',
	'tv.mini.windowGone': 'Questa trasmissione non c’è più.',
	'tv.mini.delay': 'Goban {seconds} s dietro il server',
	'tv.mini.gameAt': 'partita alla mossa {move}',
	'tv.mini.delayLess': '−5 s',
	'tv.mini.delayMore': '+5 s',
	'tv.mini.load': 'Carica lo stream',
	'tv.mini.loadHint': 'Lo stream viene da {platform} – si carica solo dopo il tuo clic.',
	'tv.stream.loadInWindow': 'Carica in una finestra propria',
	'tv.mini.back': 'Torna allo stream',
	'tv.mini.close': 'Ferma lo stream',
	'tv.mini.move': 'Sposta lo stream (trascina o usa le frecce)',
	'tv.mini.resize': 'Cambia la dimensione (trascina o usa le frecce)',
	'tv.stream.load': 'Carica lo stream',

	// StreamChat
	'tv.streamChat.show': 'Mostra la chat di {platform}',
	'tv.streamChat.hide': 'Nascondi la chat di {platform}',
	'tv.streamChat.hint': 'carica la chat di {platform}; per scrivere serve un accesso a {platform}',
	'tv.streamChat.frameTitle': 'Chat: {title}',

	// TvSourceBadge
	'tv.source.ogs': 'Goban da online-go.com (OGS)',
	'tv.source.kgs': 'Goban dal KGS Go Server',

	// TvGamePanel
	'tv.panel.over': 'Partita finita',
	'tv.panel.overWithScore': 'Partita finita: {score}',
	'tv.panel.loading': 'Caricamento del goban da {source} …',
	'tv.panel.delayWaiting': 'Il goban parte tra {seconds} s, così non anticipa il video in ritardo.',
	'tv.panel.tabs': 'Partita',
	'tv.panel.chat': 'Chat',
	'tv.panel.info': 'Info',
	'tv.panel.observerCount': { one: '{count} spettatore', other: '{count} spettatori' },
	'tv.panel.gameInfo': 'Info partita',
	'tv.panel.observers': 'Spettatori',
	'tv.panel.gameChat': 'Chat della partita su {source}',
	'tv.panel.noMessages': 'Ancora nessun messaggio in chat.',
	'tv.panel.chatLoading': 'Caricamento della chat …',

	// BoardPreviewGrid
	'tv.preview.boardAfterClick': 'Goban dopo il clic',
	'tv.preview.over': 'finita',
	'tv.preview.move': 'Mossa {move}',
	'tv.preview.running': 'in corso',

	// OfflineNotice
	'tv.offline':
		'Offline · Rivedi e KataGo continuano a funzionare, comprese le partite di torneo aperte in precedenza. Stream, goban live e nuovi dati del calendario richiedono Internet.',

	// FavoriteStar
	'tv.favorite.remove': 'Rimuovi {name} da Il mio GoTV',
	'tv.favorite.add': 'Aggiungi {name} a Il mio GoTV',

	// MyGoTv
	'tv.my.title': 'Il mio GoTV',
	'tv.my.blocked': 'I promemoria sono bloccati nel browser',
	'tv.my.remind': 'Avvisami 10 min prima (mentre GoTV è aperto)',
	'tv.my.hint': 'Contrassegna canali e tornei con ☆ – appariranno qui con la loro prossima data.',
	'tv.my.toChannels': 'Vai ai canali',
	'tv.my.kindChannel': 'Canale',
	'tv.my.kindEvent': 'Torneo',
	'tv.my.now': 'in onda ora',
	'tv.my.nextPlanned': 'prossima trasmissione {when} (in programma)',
	'tv.my.noTime': 'nessun orario fisso',
	'tv.my.today': 'oggi {time}',
	'tv.my.dayTime': '{day} {time}',

	// reminders.ts (browser notification)
	'tv.reminder.planned': 'Orario fisso {time} (in programma)',
	'tv.reminder.starts': 'Inizia alle {time}',

	// ChannelsView
	'tv.channels.favorites': '★ Preferiti',
	'tv.channels.players': 'Giocatori',
	'tv.channels.organizations': 'Federazioni e tornei',
	'tv.channels.loading': 'Caricamento dei canali …',
	'tv.channels.error': 'Impossibile caricare i canali (events.json non raggiungibile).',
	'tv.channels.retry': 'Riprova',
	'tv.channels.empty': 'Nessun canale elencato.',

	// ChannelCard
	'tv.channel.schedule': 'Orario fisso: {schedule} (ora tedesca)',
	'tv.channel.openOn': 'Apri su {platform} (con chat)',
	'tv.channel.youtubeHint': 'Chat, mi piace e iscrizione direttamente su YouTube.',

	// ChannelWeek
	'tv.week.title': 'Programma settimanale · orari fissi (ora tedesca, in programma)',
	'tv.week.today': '{day} (oggi)',
	'tv.week.running': '(in onda ora)',
	'tv.weekday.1': 'Lunedì',
	'tv.weekday.2': 'Martedì',
	'tv.weekday.3': 'Mercoledì',
	'tv.weekday.4': 'Giovedì',
	'tv.weekday.5': 'Venerdì',
	'tv.weekday.6': 'Sabato',
	'tv.weekday.7': 'Domenica',

	// model/tvChannels.ts: week plan and fixed air times ("Sundays 10:30")
	'tv.weekdayShort.1': 'Lun',
	'tv.weekdayShort.2': 'Mar',
	'tv.weekdayShort.3': 'Mer',
	'tv.weekdayShort.4': 'Gio',
	'tv.weekdayShort.5': 'Ven',
	'tv.weekdayShort.6': 'Sab',
	'tv.weekdayShort.7': 'Dom',
	'tv.weekdays.1': 'il lunedì',
	'tv.weekdays.2': 'il martedì',
	'tv.weekdays.3': 'il mercoledì',
	'tv.weekdays.4': 'il giovedì',
	'tv.weekdays.5': 'il venerdì',
	'tv.weekdays.6': 'il sabato',
	'tv.weekdays.7': 'la domenica',
	'tv.schedule.slot': '{weekdays} alle {time}',

	// model/OgsTvSource.ts: errors shown at the OGS board
	'tv.ogs.playerNotFound': 'Giocatore OGS non trovato: {name}',
	'tv.ogs.unreachable': 'OGS non raggiungibile',
	'tv.ogs.boardUnreachable': 'Goban OGS non raggiungibile',
	'tv.videos.title': 'Nuovi video dei canali',
	'tv.videos.onYouTube': 'Su YouTube',
	'tv.kgsNow.title': 'Ora su KGS',
	'tv.kgsNow.hint':
		'Partite di torneo KGS in corso e partite trasmesse da KGS – anche senza stream o voce nel calendario.',
	'tv.kgsNow.tournament': 'Torneo',
	'tv.kgsNow.broadcast': 'Trasmissione',
	'tv.kgsNow.unknownRoom': 'stanza sconosciuta',
	'tv.kgsNow.boards': { one: '{count} goban', other: '{count} goban' },
	'tv.kgsNow.toBoards': 'Alla panoramica goban',
	'tv.kgsNow.boardsAdded': {
		one: '{count} goban nella panoramica goban.',
		other: '{count} goban nella panoramica goban.'
	},
	'tv.kgsNow.boardsFull': {
		one: 'La panoramica goban è piena – c’era ancora posto per {count} goban.',
		other: 'La panoramica goban è piena – c’era ancora posto per {count} goban.'
	},
	'tv.broadcast.analyse': 'Nascondi il video – analizza con KataGo'
};
