import type { app as de } from '../de/app.ts';
import type { PartialTranslation } from '../types.ts';

// Italian, machine-translated from en/app.ts (not proofread).
export const app: PartialTranslation<typeof de> = {
	// Navigation (routes/+layout.svelte)
	'app.nav.live': 'Live',
	'app.nav.calendar': 'Calendario',
	'app.nav.channels': 'Canali',
	'app.nav.replay': 'Rivedi',
	'app.nav.training': 'Allenamento KataGo',
	'app.nav.learn': 'Impara il Go',
	'app.nav.watch': 'Osserva',
	'app.nav.play': 'Gioca',
	'app.nav.chat': 'Chat',
	'app.nav.search': 'Cerca',
	'app.nav.liveNow': 'c’è una trasmissione in corso',
	'app.layout.home': 'GoTV, vai a Live',
	'app.layout.areas': 'Sezioni',
	'app.layout.login': 'Accedi',
	'app.layout.settings': 'Impostazioni',
	'app.layout.github': 'GoTV su GitHub',
	'app.layout.mainGone': 'La finestra principale di GoTV è chiusa – la tua partita continua qui.',
	'app.layout.openMain': 'Apri la finestra principale',
	'app.layout.openProject': 'Un progetto aperto – segnalazioni di errori e idee sono benvenute lì.',

	// HomeScreenHint (web version on iPad and iPhone)
	'app.homeHint.title': 'GoTV come app',
	'app.homeHint.text':
		'Tocca Condividi {icon}, poi “Aggiungi alla schermata Home”. GoTV si aprirà come un’app, senza barra degli indirizzi.',
	'app.homeHint.close': 'Chiudi il suggerimento',

	// Live (routes/+page.svelte)
	'app.live.pageTitle': 'Live – GoTV',
	'app.live.streamFromChat': 'Stream dalla chat',
	'app.live.closeStream': 'Chiudi lo stream',
	'app.live.noKgsBoard': 'A questo stream non è collegato nessun goban KGS.',
	'app.live.loading': 'Caricamento delle trasmissioni …',
	'app.live.runningNow': 'In onda ora',
	'app.live.countdown': 'tra {clock}',
	'app.live.beginsAt': 'Inizia alle {time}',
	'app.refresh.button': 'Aggiorna',
	'app.refresh.hint': 'Ricarica le date e chiede la programmazione direttamente a Twitch',
	'app.refresh.daily': 'Date dalla raccolta quotidiana',
	'app.refresh.busy': 'Caricamento delle date …',
	'app.refresh.state': 'Aggiornato: {day}, {time}',
	'app.refresh.today': 'oggi',
	'app.refresh.nothingNew': 'niente di nuovo',
	'app.refresh.someTwitch': 'non tutti i canali Twitch hanno risposto',
	'app.refresh.noTwitch': 'Twitch non risponde – date dalla raccolta quotidiana',
	'app.refresh.failed': 'Non ha funzionato. Sei online?',
	'app.refresh.added': { one: '{count} nuova data', other: '{count} nuove date' },
	'app.live.noBroadcast': 'Nessuna trasmissione in questo momento.',
	'app.live.calendarError': 'Impossibile caricare il calendario (events.json non raggiungibile).',
	'app.live.nextEvent': 'Prossimo evento:',
	'app.live.toCalendar': 'Vai al calendario',
	'app.live.onAirNow': 'Ora sui canali (in programma):',
	'app.live.toChannels': 'Vai ai canali',

	// Kanäle, Nachspielen, Beobachten (pages)
	'app.channels.pageTitle': 'Canali – GoTV',
	'app.channels.title': 'Canali',
	'app.replay.pageTitle': 'Rivedi – GoTV',
	'app.replay.title': 'Rivedi',
	'app.replay.back': 'Indietro',
	'app.watch.pageTitle': 'Osserva – GoTV',
	'app.watch.title': 'Osserva partite',
	'app.myTeam.title': 'La mia squadra',
	'app.myTeam.howTo': 'Come funziona',
	'app.myTeam.howTo1': 'Spunta “Attiva la funzione squadra”.',
	'app.myTeam.howTo2':
		'Aggiungi i giocatori: in Gioca clicca una sfida → “Aggiungi NOME alla mia squadra”, oppure clicca un nome (profilo) → “Aggiungi alla mia squadra”. I compagni non online si inseriscono a mano qui sotto.',
	'app.myTeam.howTo3':
		'Anche il tuo nome ne fa parte – l’account KGS con cui giochi per la squadra. Quattro nomi in tutto, in qualsiasi ordine.',
	'app.myTeam.howTo4':
		'Nella giornata di gara attiva “Giornata di gara” qui sotto: GoTV porta allora le partite dei tuoi compagni nella panoramica goban appena iniziano – solo finché sei connesso con uno dei quattro nomi.',
	'app.myTeam.enable': 'Attiva la funzione squadra',
	'app.myTeam.enableHint':
		'Mostra “Aggiungi alla mia squadra” nelle sfide e nei profili dei giocatori e qui l’interruttore “Giornata di gara”. Se disattivata, i nomi restano salvati.',
	'app.myTeam.add': 'Aggiungi alla mia squadra',
	'app.myTeam.remove': 'Rimuovi dalla mia squadra',
	'app.myTeam.addName': 'Aggiungi {name} alla mia squadra',
	'app.myTeam.removeName': 'Rimuovi {name} dalla mia squadra',
	'app.myTeam.notMine':
		'Non sei connesso con un nome della tua squadra – in questo caso GoTV non porta partite.',
	'app.myTeam.player': 'Giocatore {number}',
	'app.myTeam.invalid': 'Nome KGS non valido (lettere e cifre, al massimo 10): {names}',
	'app.myTeam.matchDay':
		'Giornata di gara – porta automaticamente le partite nella panoramica goban',
	'app.myTeam.matchDayHint':
		'Solo per oggi. Se la panoramica goban è chiusa, basta un clic sull’avviso in alto.',
	'app.myTeam.needsWindows':
		'Richiede “Apri le partite in una finestra propria” (impostazioni, più in basso).',
	'app.myTeam.matchDayOn': 'Giornata di gara',
	'app.myTeam.waiting': {
		one: 'La tua squadra sta giocando: 1 nuovo goban',
		other: 'La tua squadra sta giocando: {count} nuovi goban'
	},
	'app.myTeam.open': 'Alla panoramica goban',
	'app.myTeam.dismiss': 'Non portare',
	'app.myTeam.full': {
		one: 'La panoramica goban è piena – manca 1 goban.',
		other: 'La panoramica goban è piena – mancano {count} goban.'
	},
	'app.myTeam.notifyTitle': '{name} sta giocando ora su KGS',
	'app.myTeam.notifyBody': 'La tua squadra – clicca “Alla panoramica goban” in GoTV',

	// Spielen (routes/spielen)
	'app.play.pageTitle': 'Gioca – GoTV',
	'app.play.title': 'Gioca',
	'app.play.createChallenge': 'Crea una sfida',
	'app.play.challenge': 'Sfida',
	'app.play.loadingChallenge': 'Caricamento della sfida …',
	'app.play.unfinished': 'Partite non finite',
	'app.play.resumeTitle': 'Partita non finita',
	'app.play.openChallenges': 'Sfide aperte',

	// Konto (routes/konto)
	'app.account.pageTitle': 'Account – GoTV',
	'app.account.title': 'Account',
	'app.account.loggedIn': 'Connesso a KGS',
	'app.account.viewProfile': 'Vedi profilo',
	'app.account.logout': 'Esci',
	'app.account.about': 'Informazioni su GoTV',
	'app.account.version': 'Versione {version}',
	'app.account.sendFeedback': 'Invia un feedback',
	'app.account.kgsWebsite': 'Sito ufficiale di KGS',
	'app.account.origin':
		'GoTV nasce da Shin KGS di Justin Kramer (licenza MIT). Non è un client KGS ufficiale e non fa parte del KGS Go Server.',

	// Suche (routes/suche)
	'app.search.pageTitle': 'Cerca – GoTV',
	'app.search.title': 'Cerca',
	'app.search.userName': 'Nome utente',
	'app.search.found': 'Giocatori trovati',

	// KGS login (LoginForm, KgsGate, OfflineAlert, kgsText.ts)
	'app.login.title': 'Accedi a KGS',
	'app.login.unreachable':
		'KGS non è raggiungibile. Riprova o controlla la connessione a Internet.',
	'app.login.password': 'Password',
	'app.login.savePassword': 'Ricorda la password in questo browser',
	'app.login.loggingIn': 'Accesso in corso …',
	'app.login.register': 'Registrati su KGS',
	'app.login.forgotPassword': 'Password dimenticata',
	'app.gameWindow.title': 'Partita',
	'app.boards.title': 'Panoramica goban',
	'app.boards.open': 'Panoramica goban',
	'app.boards.openHint':
		'Più partite in una finestra propria – per un incontro a squadre o per le partite che vuoi seguire',
	'app.boards.add': 'Alla panoramica goban',
	'app.boards.added':
		'La partita ora è nella panoramica goban. La sua finestra è già aperta – “Panoramica goban” la porta in primo piano.',
	'app.boards.own': 'La tua partita',
	'app.boards.ownHint': 'Clic: torna alla finestra della tua partita',
	'app.boards.showOwn': 'Mostra la tua partita',
	'app.boards.mode': 'Porta le partite nella panoramica goban',
	'app.boards.modeHint':
		'Finché questa casella è spuntata, ogni partita che clicchi qui va nella panoramica goban – una finestra con fino a sei goban, ad es. per un incontro a squadre.',
	'app.boards.playingNow': 'In gioco ora: {white} – {black} · mossa {move}',
	'app.boards.watch': 'Osserva',
	'app.boards.full':
		'Tutti e sei i goban sono occupati – prima rimuovine uno nella panoramica goban.',
	'app.boards.fullOpened':
		'La panoramica goban è piena (6 goban), quindi la partita si è aperta in una finestra propria. Togli un goban con × nella panoramica goban o togli la spunta dalla casella qui sopra.',
	'app.boards.board': 'Goban {board}',
	'app.boards.move': 'Mossa {move}',
	'app.boards.loading': 'Caricamento del goban …',
	'app.boards.gone':
		'Questa partita non c’è più (una sessione KGS precedente). Togli il goban con ×.',
	'app.boards.all': 'Tutti i goban',
	'app.boards.remove': 'Togli il goban',
	'app.boards.clear': 'Rimuovi tutti',
	'app.boards.askClose':
		'Non restano goban – solo la tua partita. Chiudere la panoramica goban? La tua partita continua nella sua finestra.',
	'app.boards.close': 'Chiudi',
	'app.boards.keepOpen': 'Lascia aperta',
	'app.boards.empty':
		'Ancora nessun goban. Porta qui le partite da Osserva o dal profilo di un giocatore con “Alla panoramica goban” – ad esempio le partite della tua squadra.',
	'app.gameWindow.missing': 'Questa partita non esiste (più).',
	'app.gate.otherWindowTitle': 'KGS è in uso in un’altra finestra di GoTV',
	'app.gate.otherWindowText':
		'GoTV è già aperto in un’altra finestra o scheda, e solo una di esse può essere connessa a KGS – altrimenti mosse e messaggi finiscono nella finestra sbagliata. Continua lì o chiudila: questa finestra subentrerà da sola. Live, calendario, canali e Rivedi funzionano qui come al solito.',
	'app.gate.title': 'KGS solo nell’app desktop',
	'app.gate.text':
		'KGS risponde solo alle richieste dal proprio sito web, quindi osservare, giocare e chattare su KGS è possibile nell’app desktop di GoTV. Trasmissioni, calendario, canali e Rivedi funzionano qui senza accesso.',
	'app.downloads.title': 'Scarica l’app desktop di GoTV',
	'app.downloads.intro':
		'L’app desktop aggiunge KGS: osservare, giocare, chattare, scelta automatica dell’avversario. Gratuita, nessun account presso di noi.',
	'app.downloads.mobile':
		'Per iPad e iPhone non esiste un’app desktop – usa questa versione web (Condividi → “Aggiungi alla schermata Home”).',
	'app.downloads.os.windows': 'Windows',
	'app.downloads.os.macos': 'macOS',
	'app.downloads.os.linux': 'Linux',
	'app.downloads.kind.exe': 'Programma di installazione (.exe)',
	'app.downloads.kind.msi': '.msi',
	'app.downloads.kind.dmg': 'Apple Silicon e Intel (.dmg)',
	'app.downloads.kind.appimage': 'AppImage',
	'app.downloads.kind.deb': '.deb (Debian, Ubuntu)',
	'app.downloads.unsigned':
		'Le app non sono firmate: Windows e macOS mostrano un avviso al primo avvio.',
	'app.downloads.help': 'Come aprirle',
	'app.downloads.allVersions': 'Tutte le versioni',
	'app.offline.disconnected': 'Disconnesso da KGS',
	'app.offline.retrying': 'Riconnessione …',
	'app.offline.loginAgain': 'Accedi di nuovo.',
	'app.offline.autoRelogin':
		'KGS ha chiuso la sessione con un errore interno. GoTV ti sta facendo accedere di nuovo e riapre la tua partita in corso …',
	// The original texts of the session logic (src/lib/model/session.ts).
	'app.kgs.enterLogin': 'Inserisci nome utente e password',
	'app.kgs.noSuchUser': 'Accesso non riuscito – utente inesistente',
	'app.kgs.banned': 'Accesso non riuscito – sei temporaneamente bandito',
	'app.kgs.badPassword': 'Accesso non riuscito – password errata',
	'app.kgs.userExists': 'Accesso non riuscito – l’utente esiste già',
	'app.kgs.loggedInElsewhere':
		'Disconnesso automaticamente perché il tuo account ha effettuato l’accesso da un altro sistema',
	'app.kgs.sessionExpired': 'La sessione precedente è scaduta o non è più valida',

	// Dialogs (Modal, FeedbackModal, UnderConstructionModal)
	'app.modal.close': 'Chiudi',
	'app.modal.fullOn': 'Schermo intero',
	'app.modal.fullOff': 'Esci da schermo intero',
	'app.feedback.title': 'Feedback',
	'app.feedback.text':
		'Hai trovato un errore o hai un desiderio per GoTV? GoTV è sviluppato su GitHub. Lì trovi il progetto e come metterti in contatto.',
	'app.feedback.kgsName': 'Indica pure il tuo nome KGS ({name}) se si tratta di KGS.',
	'app.feedback.openGithub': 'Apri GoTV su GitHub',
	'app.underConstruction.title': 'Non ancora disponibile',
	'app.underConstruction.text': 'GoTV non ha ancora questa funzione.',
	'app.underConstruction.helpBefore': 'Vuoi aiutare? GoTV è sviluppato su',
	'app.underConstruction.helpAfter': 'come progetto aperto.',

	// Small parts (Spinner, UnseenBadge, UserName, Board, BoardNav)
	'app.spinner.loading': 'Caricamento …',
	'app.badge.unseen': '{count} nuovi',
	'app.user.bot': 'Bot',
	'app.user.selfish': 'non gioca partite con sconosciuti',
	'app.user.guest': 'Ospite',
	'app.user.unknown': 'sconosciuto',
	'app.board.label': 'Goban',
	'app.board.zoomReset': 'Mostra tutto il goban',
	'app.board.tapAgain': 'Tocca di nuovo lo stesso punto per giocare la pietra.',
	'app.boardNav.moves': 'Mosse',
	'app.boardNav.first': 'All’inizio',
	'app.boardNav.back': 'Una mossa indietro',
	'app.boardNav.choose': 'Scegli la mossa',
	'app.boardNav.valuetext': 'Mossa {move} di {last}',
	'app.boardNav.forward': 'Una mossa avanti',
	'app.boardNav.current': 'Alla mossa attuale',
	'app.boardNav.last': 'All’ultima mossa',

	// Kalender (routes/kalender, CalendarView, CalendarMonth)
	'app.calendar.pageTitle': 'Calendario – GoTV',
	'app.calendar.title': 'Calendario',
	'app.calendar.view': 'Vista',
	'app.calendar.month': 'Mese',
	'app.calendar.list': 'Elenco',
	'app.calendar.regionDe': 'Germania',
	'app.calendar.regionIntl': 'Internazionale',
	'app.calendar.archive': 'Archivio · {region}',
	'app.calendar.loading': 'Caricamento del calendario …',
	'app.calendar.error': 'Impossibile caricare il calendario (events.json non raggiungibile).',
	'app.calendar.retry': 'Riprova',
	'app.calendar.empty': 'Nessun evento nel calendario.',
	'app.calendar.countries.label': 'Paesi: {countries}',
	'app.calendar.countries.all': 'tutti',
	'app.calendar.countries.reset': 'Tutti i paesi',
	'app.calendar.countries.hint':
		'Scegli il tuo paese: vedrai i suoi tornei, compresi quelli dal vivo vicino a te. I tornei online e le trasmissioni restano sempre visibili.',
	'app.calendar.subscribe.all': 'Tutti i tornei',
	'app.calendar.subscribe.online': 'Tornei online e trasmissioni',
	'app.calendar.subscribe.choose':
		'Scegli il tuo paese qui sopra per avere qui un abbonamento dedicato.',
	'app.calendar.subscribe.title': 'Tutti i tornei nel tuo calendario',
	'app.calendar.subscribe.text':
		'Abbonati una volta sola: i tornei nuovi e modificati compaiono da soli e la tua app del calendario ti ricorda gli appuntamenti, anche quando GoTV è chiuso. Google aggiorna gli abbonamenti circa ogni 12-24 ore.',
	'app.calendar.subscribe.google': 'Abbonati in Google Calendar',
	'app.calendar.subscribe.app': 'Apri nell’app del calendario',
	'app.calendar.subscribe.byHand':
		'In Google Calendar a mano: «Altri calendari» → «Da URL», incolla l’indirizzo.',
	'app.calendar.subscribe.copy': 'Copia indirizzo',
	'app.calendar.subscribe.copied': 'Copiato',
	'app.calendar.prevMonth': 'Mese precedente',
	'app.calendar.today': 'Oggi',
	'app.calendar.nextMonth': 'Mese successivo',
	'app.calendar.legend': 'Legenda',
	'app.calendar.withStream': 'con stream',
	'app.calendar.withoutStream': 'senza stream',
	'app.calendar.gamesToReplay': 'partite da rivedere',
	'app.calendar.weekday.mon': 'Lun',
	'app.calendar.weekday.tue': 'Mar',
	'app.calendar.weekday.wed': 'Mer',
	'app.calendar.weekday.thu': 'Gio',
	'app.calendar.weekday.fri': 'Ven',
	'app.calendar.weekday.sat': 'Sab',
	'app.calendar.weekday.sun': 'Dom',
	'app.calendar.more': '+{count} altri',
	'app.calendar.noTournaments': 'Nessun torneo in questo giorno.',

	// Calendar card (CalendarEventCard)
	'app.calendarCard.boardsKgs': { one: '{count} goban KGS', other: '{count} goban KGS' },
	'app.calendarCard.boardsOgs': { one: '{count} goban OGS', other: '{count} goban OGS' },
	'app.calendarCard.boardsMixed': {
		one: '{count} goban (KGS + OGS)',
		other: '{count} goban (KGS + OGS)'
	},
	'app.calendarCard.liveBoards': '{boards} · mosse in diretta e chat della partita',
	'app.calendarCard.liveStreamBoards': 'Stream + {boards} · mosse in diretta e chat della partita',
	'app.calendarCard.sgfAvailable': 'Goban SGF disponibile da rivedere',
	'app.calendarCard.overReplay': 'Evento concluso · partite da rivedere',
	'app.calendarCard.overNoBoard': 'Evento concluso · nessun goban live disponibile',
	'app.calendarCard.bothLinked': 'Goban KGS/OGS collegati · al momento nessun goban caricato',
	'app.calendarCard.ogsLinked': 'Goban OGS collegato',
	'app.calendarCard.ogsLinkedWithStream': 'Goban OGS collegato · si carica quando apri lo stream',
	'app.calendarCard.ogsLinkedOnOpen': 'Goban OGS collegato · si carica quando lo apri',
	'app.calendarCard.kgsLinked': 'Goban KGS collegato',
	'app.calendarCard.kgsLinkedNone':
		'Goban KGS collegato · al momento nessun goban corrispondente online',
	'app.calendarCard.streamOnly': 'Solo stream · nessun goban collegato',
	'app.calendarCard.showWinner': 'Mostra il risultato',
	'app.calendarCard.winner': 'Vincitore: {winner}',
	'app.calendarCard.results': 'Risultati',
	'app.calendarCard.onSite': 'Dal vivo · {place}',
	'app.calendarCard.online': 'Torneo online',
	'app.calendarCard.addLabel': 'Aggiungi al mio calendario:',
	'app.calendarCard.addGoogle': 'Google Calendar',
	'app.calendarCard.addFile': 'File del calendario (.ics)',
	'app.calendarCard.replaySgf': 'Rivedi SGF',
	'app.update.about': 'Informazioni su GoTV',
	'app.update.version': 'GoTV Desktop, versione {version}',
	'app.update.check': 'Cerca aggiornamenti',
	'app.update.checking': 'Verifica in corso …',
	'app.update.upToDate': 'Hai la versione più recente.',
	'app.update.error': 'GitHub non è raggiungibile al momento. Riprova più tardi.',
	'app.update.available': 'È disponibile la nuova versione {version}',
	'app.update.current': 'Hai la versione {version}.',
	'app.update.howTo':
		'Il download si apre nel browser – poi chiudi GoTV ed esegui il programma di installazione.',
	'app.update.download': 'Scarica: {kind}',
	'app.update.opened': 'Il download è stato aperto nel browser.',
	'app.update.failed': 'Impossibile aprire il browser. I file sono qui:',
	'app.update.later': 'Più tardi',
	'app.update.script':
		'GoTV Desktop per Linux (installazione tramite script dalla cartella di GoTV).',
	'app.update.scriptAvailable': 'Nuove modifiche su GitHub: {count}.',
	'app.update.scriptRun': 'Aggiorna ora',
	'app.update.scriptRunning':
		'Aggiornamento di GoTV (scaricare, compilare, installare) – ci vogliono da 1 a 3 minuti. Nel frattempo puoi continuare a giocare.',
	'app.update.scriptDone': 'Aggiornato.',
	'app.update.scriptReload': 'Ricarica',
	'app.update.scriptRestarting':
		'Aggiornato – il servizio GoTV si riavvia, la pagina si ricarica tra un attimo …',
	'app.update.scriptDirty':
		'La cartella di GoTV contiene modifiche tue – aggiorna a mano: “git pull” e “sh desktop/install.sh”.',
	'app.update.scriptNoGit':
		'La cartella di GoTV non è un clone git o non segue nessun ramo su GitHub – aggiorna a mano.',
	'app.update.scriptPullFailed': 'Il download da GitHub (“git pull”) non è riuscito.',
	'app.update.scriptInstallFailed': 'Compilazione o installazione non riuscita.',
	'app.update.scriptTimeout': 'L’aggiornamento ha richiesto troppo tempo ed è stato interrotto.',
	'app.update.scriptServer':
		'Questo servizio GoTV non può ancora aggiornarsi da solo. Una volta a mano nella cartella di GoTV: “git pull” e “sh desktop/install.sh”, poi riavvia GoTV – da allora in poi lo fa il pulsante.',
	'app.update.yourVersion': 'La tua versione: {version}',
	'app.update.versionLine': '{name} · del {date} ({commit})',
	'app.update.versionHint':
		'“+{count}” significa: {count} modifiche dopo la versione pubblicata {base}.',
	'app.update.newVersion': 'Nuova versione: {version}',
	'app.update.installing': 'Installazione: {version}',
	'app.update.step': 'Passo {n} di 3: {name}',
	'app.update.stepPull': 'Download da GitHub',
	'app.update.stepBuild': 'Compilazione (la parte più lunga, da 1 a 2 minuti)',
	'app.update.stepInstall': 'Installazione',
	'app.update.scriptPlaying':
		'Stai giocando una partita – aggiorna dopo, così la connessione a KGS non si interrompe.',
	'app.update.scriptWaitGame':
		'Aggiornato. GoTV riavvia il suo servizio e ricarica la pagina appena la tua partita è finita – prima la connessione a KGS si interromperebbe.',
	'app.update.scriptReloadLater': 'La ricarica è possibile dopo la tua partita.',
	'app.update.scriptBanner': 'Aggiornamento disponibile: GoTV {version}',
	'app.update.scriptBannerGo': 'A “Informazioni su GoTV”',
	'app.update.scriptBannerAfterGame':
		'Stai giocando – aggiorna dopo la partita in Impostazioni → “Informazioni su GoTV”.',
	'app.update.whatsNew': 'Novità',
	'app.update.kindFeat': 'Nuovo:',
	'app.update.kindFix': 'Corretto:',
	'app.update.countFeat': { one: '1 nuova funzione', other: '{count} nuove funzioni' },
	'app.update.countFix': { one: '1 correzione', other: '{count} correzioni' },
	'app.update.scriptDetails': 'Dettagli',
	'app.update.sources': 'Dati e fonti',
	'app.update.sourcesText':
		'Date, partite e video in GoTV provengono dai rispettivi organizzatori e piattaforme: KGS, OGS (online-go.com), la European Go Federation, la Federazione tedesca di Go (DGoB), la Speed Go Championship, YouTube e Twitch. GoTV li mostra e rimanda alle fonti; i diritti restano a loro.',
	'app.update.noAiTraining':
		'La lettura automatizzata di GoTV e del suo file di calendario per l’addestramento di modelli di IA (estrazione di testo e di dati) non è consentita – riserva dei diritti ai sensi dell’art. 4 della direttiva (UE) 2019/790 (§ 44b UrhG).',
	'app.update.web': 'Versione web – sempre aggiornata.',
	'app.boards.teamScore': 'Squadra {wins} : {losses}',
	'app.boards.teamRunning': {
		one: '1 partita in corso',
		other: '{count} partite in corso'
	},
	'app.boards.saveFinished': {
		one: 'Salva la partita finita (ZIP)',
		other: 'Salva {count} partite finite (ZIP)'
	},
	'app.boards.archiveFolder': 'Giornata {date}',
	'app.boards.archiveList': 'Risultati',
	'app.boards.ownGame': 'La mia partita'
};
