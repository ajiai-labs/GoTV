import type { replay as de } from '../de/replay.ts';
import type { PartialTranslation } from '../types.ts';

// Italian, machine-translated from en/replay.ts (not proofread).
export const replay: PartialTranslation<typeof de> = {
	// shared
	'replay.black': 'Nero',
	'replay.white': 'Bianco',
	'replay.pass': 'Passa',
	'replay.move': 'Mossa {move}',
	'replay.cancel': 'Annulla',

	// SgfReplayView
	'replay.view.koNotice': 'Ko: non puoi riprendere subito – gioca prima altrove.',
	'replay.view.suicideNotice': 'Suicidio: la pietra non avrebbe libertà.',
	'replay.view.corsError':
		'Impossibile caricare l’SGF. Probabilmente il server blocca le richieste dirette (CORS). Carica invece il file o incolla il testo SGF.',
	'replay.view.exampleError':
		'Impossibile caricare la partita finale. Chiudi l’esempio e aprilo di nuovo.',
	'replay.view.parseError': 'Impossibile leggere l’SGF: {error}',
	'replay.view.untitled': 'Partita SGF',
	'replay.view.continuationGame': 'Partita {point}',
	'replay.view.continuationKataGo': 'KataGo {point}',
	'replay.view.continuationVariation': 'Variante {point}',
	'replay.view.boardLabel': 'Goban dopo la mossa {move}',
	'replay.view.boardLabelPlayers': '{black} contro {white}, goban dopo la mossa {move}',
	'replay.view.colorInParens': '({color})',
	'replay.view.versus': 'contro',
	'replay.view.captures': 'Mossa {move} · Prigionieri: Nero {black}, Bianco {white}',
	'replay.view.variation': 'Variante dalla mossa {move} · tocca al {color}',
	'replay.view.backToGame': 'Torna alla partita',
	'replay.view.removeVariation': 'Elimina la variante',
	'replay.view.continueWith': 'Continua con:',
	'replay.view.chatLog': 'Chat della partita ({count})',
	'replay.view.chatMove': 'Mossa {move}',
	'replay.winBar.black': 'Nero',
	'replay.winBar.white': 'Bianco',
	'replay.winBar.lead': '{leader} +{points}',
	'replay.winBar.label': 'Nero {black} %, Bianco {white} % – {leader} è avanti di {points} punti',
	'replay.katago.settings': 'Impostazioni (visite, modello, vista)',
	'replay.mode.label': 'Vista',
	'replay.mode.analysis': 'Analisi',
	'replay.mode.training': 'Trova le mosse',
	'replay.mode.locked': 'Dopo la tua mossa – altrimenti KataGo svela la soluzione.',
	'replay.tree.kataGo': 'Suggerimenti di KataGo nell’albero',
	'replay.view.otherGame': 'Altra partita …',
	'replay.view.comment': 'Commento:',
	'replay.view.resumed': 'Si riprende dalla mossa {move} – dove ti eri fermato l’ultima volta.',
	'replay.view.restart': 'Dall’inizio',
	'replay.view.bookmarks': 'Segnalibri',
	'replay.view.bookmarkNote': 'Mossa {move}: {note}',
	'replay.view.removeBookmark': 'Elimina il segnalibro alla mossa {move}',
	'replay.view.exportBlocked':
		'Solo quando la partita su KGS è finita – nessun aiuto durante una partita in corso.',
	'replay.view.exportSgf': 'Salva come SGF',
	'replay.view.copyLink': 'Copia il link',
	'replay.view.linkCopied': 'Link copiato',
	'replay.view.linkField': 'Link a questa partita alla mossa {move}',
	'replay.view.linkSelect': 'Il link è selezionato: copialo con Ctrl+C o tramite Condividi.',
	'replay.view.linkNoFile':
		'La condivisione funziona solo per partite caricate da un indirizzo, non per file o SGF incollati.',
	'replay.view.linkNoKgs':
		'Condivisione non possibile: le partite KGS non hanno un indirizzo pubblico.',
	'replay.view.linkNotPublic': 'Condivisione non possibile: questo indirizzo non è pubblico.',
	'replay.view.addBookmark': 'Segnalibro alla mossa {move}',
	'replay.view.notePlaceholder': 'ad es. non capisco questo combattimento',
	'replay.view.noteLabel': 'Nota alla mossa {move}',
	'replay.view.save': 'Salva',
	'replay.view.loadOther': 'Carica un’altra partita',
	'replay.view.load': 'Carica una partita',
	'replay.view.sgfFile': 'File SGF:',
	'replay.view.pasteSgf': 'Incolla SGF:',
	'replay.view.loadButton': 'Carica',
	'replay.view.more': 'Altro',
	'replay.view.loading': 'Caricamento della partita …',
	'replay.view.loadingExample': 'Caricamento della partita finale …',
	'replay.view.unknownError': 'Errore sconosciuto',

	// KataGoPanel
	'replay.katago.percent': '{value}%',
	'replay.katago.even': 'pari',
	'replay.katago.lead': '{color} è avanti di {points} punti',
	'replay.katago.lineComment': 'Variante KataGo: {point} · Nero {winRate} · {lead}',
	'replay.katago.compareSame':
		'Nella partita si è giocato {played} – anche la prima scelta di KataGo.',
	'replay.katago.compareWorse':
		'Nella partita si è giocato {played}: {points} punti peggio di {best}, secondo KataGo.',
	'replay.katago.compareNotListed':
		'Nella partita si è giocato {played} – non tra le {count} mosse migliori di KataGo; KataGo preferisce {best}.',
	'replay.katago.title': 'Analisi KataGo',
	'replay.katago.blockedRunning':
		'KataGo è disponibile solo dopo la partita – questa partita è ancora in corso su KGS. Varianti e segnalibri funzionano già.',
	'replay.katago.visits': 'Visite',
	'replay.katago.visitCount': '{visits} visite',
	'replay.katago.visitsExplain':
		'profondità di calcolo: quante posizioni esamina KataGo – di più è più preciso, ma più lento',
	'replay.katago.netTipTitle': 'Giudizi migliori con il modello forte.',
	'replay.katago.netTip':
		'KataGo gira sulla tua scheda grafica. Il modello b18 vede molto di più di quello incluso in GoTV, soprattutto nei combattimenti.',
	'replay.katago.netTipClose': 'Non mostrare più',
	'replay.katago.onGpu': 'scheda grafica',
	'replay.katago.onCpu': 'processore',
	'replay.katago.visitCountTotal': '{visits} visite = profondità di calcolo',
	'replay.katago.visitsHint':
		'Quante volte KataGo ha esaminato questa mossa – più sono, più affidabili i valori',
	'replay.model.title': 'Modello di KataGo',
	'replay.model.small': 'Standard (b6)',
	'replay.model.smallHint': 'incluso in GoTV, veloce',
	'replay.model.strong': 'Forte (b18)',
	'replay.model.strongHint': 'più preciso, soprattutto nei combattimenti – richiede più tempo',
	'replay.model.strongSlow': 'più preciso, ma molto lento senza scheda grafica',
	'replay.model.needs': 'Requisiti di sistema',
	'replay.model.needsSmall':
		'Standard (b6): funziona ovunque, anche senza scheda grafica: circa 250 MB di memoria grafica e 100 MB di RAM mentre KataGo calcola.',
	'replay.model.needsStrong':
		'Forte (b18): una scheda grafica con WebGPU (ad es. in Chrome o Edge) e circa 1 GB di memoria grafica libera, più circa 400 MB di RAM e un download unico di 98 MB.',
	'replay.model.needsCpu':
		'Senza scheda grafica KataGo calcola sul processore: la rete standard funziona ancora, quella forte richiede allora minuti invece di secondi – meglio restare con quella standard.',
	'replay.model.needsMeasured':
		'Misurato su una AMD RX 7600 (8 GB): valutare un’intera partita 0,4 s con b6, 2 s con b18; 3.200 visite 3 s e 23 s. Quando KataGo non ha più nulla da fare, GoTV libera di nuovo la memoria grafica.',
	'replay.model.own': 'File personale',
	'replay.model.ownHint': 'una rete KataGo che hai già',
	'replay.model.chooseOwn': 'Scegli un file …',
	'replay.model.get': 'Scarica e usa · {size} MB',
	'replay.model.loading': 'Download del modello',
	'replay.model.received': '{done} di {total} MB',
	'replay.model.cancel': 'Annulla',
	'replay.model.failed': 'Il download non è riuscito. Riprova o scarica il file a mano:',
	'replay.model.download': '1. Scarica ({size} MB)',
	'replay.model.choose': '2. Scegli il file …',
	'replay.model.active': 'In uso: {what}',
	'replay.model.kept': 'salvato su questo dispositivo',
	'replay.model.saving': 'salvataggio in corso – lascia aperta la finestra …',
	'replay.model.opening': 'Apertura del modello salvato …',
	'replay.model.notKept': 'non salvato – vale finché non chiudi la pagina',
	'replay.model.remove': 'Elimina da questo dispositivo',
	'replay.model.removeThis': 'Elimina {name} da questo dispositivo',
	'replay.model.change': 'Cambia modello',
	'replay.model.fold': 'Comprimi',
	'replay.swing.toggle': 'Dove si perdono i punti?',
	'replay.swing.running': 'KataGo confronta i territori …',
	'replay.swing.failed': 'Il confronto non è riuscito.',
	'replay.swing.result':
		'Rosso: qui {game} perde territorio rispetto a {best}. Verde: qui {game} guadagna.',
	'replay.swing.none': '{game} e {best} portano quasi agli stessi territori.',
	'replay.swing.optionGame': 'Partita {point}',
	'replay.swing.compareWith': 'Confronta con la mossa migliore di KataGo:',
	'replay.swing.updating': '(aggiornamento con la ricerca più profonda …)',
	'replay.swing.same':
		'La partita ha giocato la prima scelta di KataGo: qui non c’è niente da confrontare.',
	'replay.katago.savedEvaluation': 'Valutazione del {date} · modello: {net}',
	'replay.katago.evaluateAgain': 'Valuta di nuovo',
	'replay.katago.offHint':
		'gira nel browser, non viene inviato nulla; mostra la valutazione e le mosse migliori solo quando è attivato',
	'replay.katago.evaluating': 'Valutazione della partita … mossa {done} di {total}',
	'replay.katago.checking':
		'Verifica delle mosse sospette con una ricerca KataGo … {done} di {total}',
	'replay.katago.evaluateGame': 'Valuta l’intera partita',
	'replay.katago.evaluationFailed': 'Valutazione non riuscita: {error}',
	'replay.katago.evaluateHint':
		'Grafico della probabilità di vittoria e gli errori più grandi; rivela come è andata la partita',
	'replay.katago.failed': 'KataGo non è riuscito ad analizzare: {error}',
	'replay.katago.unknownError': 'errore sconosciuto',
	'replay.katago.running': 'KataGo sta pensando … (la prima volta si carica la rete)',
	'replay.katago.expected': 'previsto {line}',
	'replay.katago.layLine': 'Aggiungi come variante',
	'replay.katago.startFailed': 'Impossibile avviare KataGo',
	'replay.katago.analysisFailed': 'Analisi non riuscita',

	// GameGraph
	'replay.graph.label': 'Probabilità di vittoria del Nero nel corso dell’intera partita',
	'replay.graph.valueText': 'Mossa {move}, Nero {percent} per cento',
	'replay.graph.legend':
		'Nero in vantaggio in alto, Bianco in basso · clicca il grafico per saltare a una mossa · errori in base alla probabilità di vittoria persa, punti verificati con una ricerca KataGo; la piccola rete inclusa è imprecisa nei combattimenti di ko',
	'replay.graph.mistakesTitle': 'Errori decisivi:',
	'replay.graph.mistakeTitle':
		'Mostra la posizione prima della mossa – lì KataGo mostra la mossa migliore',
	'replay.graph.mistake': 'Mossa {move} · {color} {point}: −{winRate}% · −{points} punti',

	// RecentReplays
	'replay.recent.justEnded': 'Appena concluso – rivedi le partite',
	'replay.recent.title': 'Partite di torneo degli ultimi {months} mesi',
	'replay.recent.replaySgf': 'Rivedi SGF',
	'replay.recent.empty': 'Nessuna partita di torneo negli ultimi mesi.',
	'replay.myKgs.title': 'Le mie partite su KGS',
	'replay.myKgs.note':
		'Le tue ultime partite finite – un clic ne apre una da analizzare con KataGo.',
	'replay.myKgs.against': 'contro {name}',
	'replay.myKgs.evaluated': {
		one: 'valutata · 1 tuo errore',
		other: 'valutata · {count} tuoi errori'
	},
	'replay.myKgs.colorBlack': 'con il Nero',
	'replay.myKgs.all': 'Tutte le partite ({count})',
	'replay.myKgs.colorWhite': 'con il Bianco',

	// RecentlyReplayed
	'replay.recently.title': 'Riviste di recente',
	'replay.classics.alphagoTitle': 'AlphaGo (2015–2017)',
	'replay.classics.historyTitle': 'Classici del periodo Edo',
	'replay.classics.alphagoNote':
		'Le partite in cui un programma batté i migliori giocatori del mondo.',
	'replay.classics.historyNote': 'Partite famose dei maestri giapponesi dal XVII al XIX secolo.',
	'replay.classics.source': 'Solo le mosse, dalla raccolta di Andries Brouwer (CWI Amsterdam):',
	'replay.classics.atMove': 'Mossa {move}',
	'replay.classics.openAt': 'Apri alla mossa {move}',
	'replay.classics.openAtGame': 'Apri {game} alla mossa {move}',
	'replay.classics.aboutFanHui': 'prima vittoria di un programma contro un professionista',
	'replay.classics.aboutLeeSedol': 'DeepMind Challenge Match, partita {game}',
	'replay.classics.aboutKeJie': 'Future of Go Summit, partita {game}',
	'replay.classics.aboutZero': 'dalla pubblicazione di DeepMind su Nature',
	'replay.classics.aboutCastle': 'partita del castello',
	'replay.classics.aboutHikaru': 'la partita di «Hikaru no Go»',
	'replay.classics.aboutBlood': 'la «partita del sangue vomitato»',
	'replay.classics.aboutEars': 'la «partita delle orecchie rosse»',
	'replay.classics.aboutOta': 'dal match di 30 partite',
	'replay.recently.resume': 'continua dalla mossa {move}',
	'replay.recently.bookmarks': { one: '{count} segnalibro', other: '{count} segnalibri' },

	// ReplayGameList
	'replay.archive.download': {
		one: 'Scarica la partita (ZIP)',
		other: 'Scarica tutte le {count} partite (ZIP)'
	},
	'replay.archive.loading': 'Caricamento della partita {done} di {total} …',
	'replay.archive.done': 'Scaricato: file SGF e l’elenco delle partite in un unico file ZIP.',
	'replay.archive.doneMissing': 'Scaricato – mancano {games}, OGS al momento non le ha fornite.',
	'replay.archive.error': 'OGS non ha fornito nessuna partita. Riprova più tardi.',
	'replay.archive.source': 'Partite da OGS (online-go.com), scaricate con GoTV.',
	'replay.archive.missingList': 'Non caricate: {games}',
	'replay.games.ogsUnreachable': 'OGS non raggiungibile',
	'replay.games.hide': 'Nascondi le partite',
	'replay.games.replayCount': { one: 'Rivedi {count} partita', other: 'Rivedi {count} partite' },
	'replay.games.replay': 'Rivedi le partite',
	'replay.games.loading': 'Ricerca delle partite su OGS …',
	'replay.games.error': 'Impossibile caricare le partite ({error}).',
	'replay.games.retry': 'Riprova',
	'replay.games.none': 'Ancora nessuna partita finita trovata.',

	// BackupPanel
	'replay.backup.favoriteChannels': {
		one: '{count} canale preferito',
		other: '{count} canali preferiti'
	},
	'replay.backup.favoriteEvents': {
		one: '{count} torneo preferito',
		other: '{count} tornei preferiti'
	},
	'replay.backup.games': { one: '{count} partita rivista', other: '{count} partite riviste' },
	'replay.backup.bookmarks': { one: '{count} segnalibro', other: '{count} segnalibri' },
	'replay.backup.variationMoves': {
		one: '{count} mossa di variante',
		other: '{count} mosse di variante'
	},
	'replay.backup.settings': { one: '{count} impostazione', other: '{count} impostazioni' },
	'replay.backup.setting.design': 'design',
	'replay.backup.setting.tone': 'tonalità',
	'replay.backup.setting.font': 'carattere',
	'replay.backup.setting.language': 'lingua',
	'replay.backup.setting.countries': 'paesi nel calendario',
	'replay.backup.setting.navOrder': 'menu',
	'replay.backup.setting.learnMenu': '«Impara il Go» nel menu',
	'replay.backup.setting.sounds': 'suoni',
	'replay.backup.setting.stoneSound': 'suono della pietra',
	'replay.backup.setting.startSound': 'suono di inizio partita',
	'replay.backup.setting.messageSound': 'suono dei messaggi di chat',
	'replay.backup.setting.countdownSound': 'suono degli ultimi secondi',
	'replay.backup.setting.gameWindows': 'finestre delle partite',
	'replay.backup.setting.katago': 'KataGo',
	'replay.backup.noData': 'nessun dato',
	'replay.backup.unknownDate': 'una data sconosciuta',
	'replay.backup.dateTime': '{date}, {time}',
	'replay.backup.noStorage': 'Questo browser non memorizza alcun dato.',
	'replay.backup.saved': 'Backup salvato: {summary}.',
	'replay.backup.unreadable': 'Impossibile leggere il file.',
	'replay.backup.full':
		'La memoria di questo browser è piena. Non è stato ripristinato nulla, i tuoi dati qui sono invariati.',
	'replay.backup.restored': 'Backup ripristinato. GoTV si sta ricaricando …',
	'replay.backup.nothingNew': 'Niente da ripristinare – questi dati ci sono già.',
	'replay.backup.title': 'I miei dati',
	'replay.backup.hint':
		'Preferiti, partite riviste con segnalibri e varianti, impostazioni – solo in questo browser. Con un file di backup puoi portarli su un altro dispositivo.',
	'replay.backup.save': 'Salva il backup',
	'replay.backup.load': 'Ripristina un backup …',
	'replay.backup.skipped': 'Non ripristinato (danneggiato o troppo grande): {keys}',
	'replay.backup.pending': 'Backup del {date}: {summary}.',
	'replay.backup.restoreHint':
		'Il ripristino aggiunge soltanto: ciò che è già memorizzato qui resta; per la stessa partita vince lo stato più recente.',
	'replay.backup.restore': 'Ripristina',
	'replay.backup.fileName': 'gotv-backup-{date}.json',
	'replay.backup.errorNotJson': 'Il file non è un backup di GoTV (non è JSON).',
	'replay.backup.errorFormat': 'Il file non è un backup di GoTV.',
	'replay.backup.errorVersion':
		'Il backup proviene da una versione più recente di GoTV. Aggiorna GoTV.',
	'replay.backup.errorEmpty': 'Il backup non contiene dati.',
	'replay.backup.errorTooBig': 'Il backup è troppo grande.',
	'replay.train.title': 'Trova le mosse',
	'replay.train.introEvery':
		'Indovina ogni mossa del colore scelto, l’altro colore gioca da solo. KataGo valuta ogni tua mossa.',
	'replay.train.introKey':
		'KataGo cerca le posizioni in cui una mossa era chiaramente la migliore – ogni altra verificata almeno 3 punti peggio. Poi la trovi tu.',
	'replay.train.sourceLabel': 'Modalità',
	'replay.train.source.every': 'Ogni mossa',
	'replay.train.source.key': 'Mosse chiave',
	'replay.train.targetLabel': 'Vale come colpo',
	'replay.train.target.game': 'La mossa della partita',
	'replay.train.target.kataGo': 'La mossa di KataGo',
	'replay.train.target.either': 'Una delle due',
	'replay.train.sideLabel': 'Colore',
	'replay.train.side.black': 'Nero',
	'replay.train.side.white': 'Bianco',
	'replay.train.side.both': 'Entrambi',
	'replay.train.startHere': 'Allenati da qui',
	'replay.train.fromStart': 'Allenati dall’inizio',
	'replay.train.search': 'Cerca esercizi',
	'replay.train.paused': 'La tua partita è iniziata – l’allenamento è finito. Buona fortuna!',
	'replay.train.blocked': 'Non per una partita ancora in corso.',
	'replay.train.empty': 'Questa partita non ha mosse.',
	'replay.train.searching': 'KataGo cerca esercizi … {done} di {total} posizioni, {found} trovati',
	'replay.train.ask': 'Mossa {move}: tocca a {color} – metti la tua mossa sul goban.',
	'replay.train.askTask':
		'Esercizio {number} · mossa {move}: tocca a {color} – trova la mossa migliore.',
	'replay.train.black': 'Nero',
	'replay.train.white': 'Bianco',
	'replay.train.skip': 'Salta',
	'replay.train.skippedAnswer': 'Saltata – la partita ha giocato {game}.',
	'replay.train.judging': 'KataGo verifica se la tua mossa vale …',
	'replay.train.hitGame': 'Colpito – {point} è la mossa della partita!',
	'replay.train.hitKataGo': 'Colpito – {point} vale quanto la mossa migliore di KataGo!',
	'replay.train.hitNear': 'Colpito – {point} è quasi buona quanto la mossa migliore di KataGo.',
	'replay.train.beatsGame': 'Meglio che nella partita – KataGo conosce una mossa ancora più forte.',
	'replay.train.miss': 'Mancato – la partita ha giocato {game}.',
	'replay.train.missKataGo': 'Mancato – KataGo consiglia {best}, la partita ha giocato {game}.',
	'replay.train.ratingPending': 'KataGo valuta la tua mossa …',
	'replay.train.ratingFailed': 'KataGo non è riuscito a valutare la tua mossa.',
	'replay.train.retry': 'Valuta di nuovo',
	'replay.train.ratingBest':
		'La tua mossa {point} è la mossa migliore di KataGo – probabilità di vittoria {win} %.',
	'replay.train.rating':
		'La tua mossa {point}: probabilità di vittoria {win} % ({drop} punti percentuali in meno), {points} punti dietro la mossa migliore di KataGo {best}.',
	'replay.train.vsGameBetter': '{points} punti meglio della mossa della partita {game}!',
	'replay.train.vsGameWorse': '{points} punti peggio della mossa della partita {game}.',
	'replay.train.vsGameEqual': 'Più o meno buona quanto la mossa della partita {game}.',
	'replay.train.showLine': 'Mostra la sequenza:',
	'replay.train.line.own': 'La tua mossa',
	'replay.train.line.game': 'Partita',
	'replay.train.line.best': 'KataGo',
	'replay.train.estimate': 'Valori da ricerche separate – possono variare di circa un punto.',
	'replay.train.next': 'Avanti',
	'replay.train.nextTask': 'Esercizio successivo',
	'replay.train.waiting': 'L’altro colore gioca …',
	'replay.train.done': 'Fatto – fine di questa fase.',
	'replay.train.noTasks':
		'KataGo non ha trovato qui nessuna posizione con una mossa chiaramente migliore.',
	'replay.train.waitTask': 'Il prossimo esercizio arriva appena KataGo lo trova …',
	'replay.train.score': '{hits} su {total} colpite ({percent} %)',
	'replay.train.skipped': '{count} saltate',
	'replay.train.again': 'Ancora',
	'replay.train.stop': 'Termina l’allenamento',
	'replay.train.eta': '· ancora circa {minutes} min',
	'replay.train.noQuestion':
		'Ancora nessun esercizio – KataGo sta ancora cercando (avanzamento in «Trova le mosse»). Per indovinare subito, scegli «Ogni mossa».',
	'replay.train.backFirst':
		'Prova altre mosse nella posizione dell’esercizio – «Torna alla posizione iniziale».',
	'replay.train.tryMore':
		'Trovi una mossa ancora migliore? Fai clic sul goban, KataGo le valuta tutte. Conta solo la tua prima risposta.',
	'replay.train.tries': 'Le tue mosse',
	'replay.train.tryLine': 'Mostra la sequenza di questa mossa',
	'replay.train.tryBetterThanGame': 'meglio della partita',
	'replay.train.found': 'Trovata: {point} vale quanto la mossa migliore di KataGo.',
	'replay.train.foundChecked':
		'Trovata: {point} – verificata con una maggiore profondità di calcolo, buona quanto la mossa migliore di KataGo o migliore.',
	'replay.train.hintArea': 'Indizio: zona',
	'replay.train.hintCandidates': 'Indizio: tre candidate',
	'replay.train.reveal': 'Mostra la soluzione',
	'replay.train.backToQuestion': 'Torna alla posizione iniziale',
	'replay.train.ratingHidden':
		'La tua mossa {point}: probabilità di vittoria {win} % ({drop} punti percentuali in meno), {points} punti dietro la mossa migliore di KataGo.',
	'replay.train.pressNext': 'Il pulsante in «Trova le mosse» porta alla domanda successiva.',
	'replay.train.concealed':
		'Durante l’esercizio KataGo resta nascosto, così niente svela la risposta.',
	'replay.drill.start': 'Esercitati sugli errori ({count})',
	'replay.drill.startHint':
		'GoTV mostra la posizione prima di ogni errore – tu cerchi la mossa migliore.',
	'replay.drill.title': 'Esercizio {number} di {count}',
	'replay.drill.task':
		'Tocca al {color} (mossa {move}). Qui la partita ha perso {lost} punti – trova una mossa migliore e posala sul goban.',
	'replay.drill.back': 'Torna all’esercizio',
	'replay.drill.revealButton': 'Mostra la soluzione',
	'replay.drill.checking': 'KataGo sta verificando la tua mossa …',
	'replay.drill.verdict.best': 'Ottimo – buona quanto la mossa migliore di KataGo!',
	'replay.drill.verdict.good': 'Bene – solo {points} punti peggio della mossa migliore di KataGo.',
	'replay.drill.verdict.better': 'Meglio della partita: {points} punti persi invece di {lost}.',
	'replay.drill.verdict.notBetter':
		'Non meglio della partita: {points} punti persi (partita: {lost}).',
	'replay.drill.verdict.gameMove': 'Era la mossa della partita – {lost} punti persi.',
	'replay.drill.reveal': 'Nella partita si è giocato {played}, KataGo suggerisce {best}.',
	'replay.drill.revealPlayed': 'Nella partita si è giocato {played}.',
	'replay.drill.again': 'Di nuovo',
	'replay.drill.next': 'Esercizio successivo',
	'replay.drill.end': 'Termina l’esercitazione',
	'replay.katago.boardValues': 'Valori sul goban',
	'replay.katago.boardValuesHint':
		'Mostra nei cerchi la probabilità di vittoria e il vantaggio di chi muove; disattivato: le posizioni 1–5',
	'replay.katago.winRateFor': 'Probabilità di vittoria {color} {winRate}',
	'replay.katago.ownership': 'Mappa del territorio',
	'replay.katago.ownershipHint':
		'Colora ogni punto secondo chi lo possiede alla fine per KataGo – più grande il quadrato, più è sicuro; le pietre morte hanno un quadrato con bordo rosso',
	'replay.katago.tool': 'Clic sul goban:',
	'replay.katago.toolPlay': 'Gioca una mossa',
	'replay.katago.toolRate': 'Valuta una mossa',
	'replay.katago.toolRegion': 'Scegli una zona',
	'replay.katago.toolRateHint':
		'Clicca su un punto libero: KataGo valuta esattamente quella mossa.',
	'replay.katago.toolRegionHint': 'Clicca due angoli opposti: KataGo cerca solo all’interno.',
	'replay.katago.region': 'Solo la zona {from}–{to}',
	'replay.katago.regionClear': 'Rimuovi zona ×',
	'replay.katago.regionRunning': 'Analisi della zona …',
	'replay.katago.rated': 'Valutata: {point} · {color} {winRate} · {points} punti dietro {best}',
	'replay.katago.continue': 'Continua a calcolare',
	'replay.katago.continueHint':
		'KataGo continua ad analizzare la posizione mostrata (fino a 12.800 visite); i valori diventano più precisi. Tiene occupato il computer.',
	'replay.katago.continuing': 'continua a calcolare …',
	'replay.katago.continuePaused': 'in pausa mentre GoTV è in background',
	'replay.katago.continuePausedOwnGame': 'in pausa durante la tua partita',
	'replay.graph.summary': {
		one: '{count} errore, {points} punti in tutto',
		other: '{count} errori, {points} punti in tutto'
	},
	'replay.graph.previousMistake': '‹ Errore precedente',
	'replay.graph.nextMistake': 'Errore successivo ›',
	'replay.graph.previousMistakeKey': 'Tasto Pag su',
	'replay.graph.nextMistakeKey': 'Tasto Pag giù',
	'replay.tree.label': 'Albero della partita: partita e varianti',
	'replay.tree.suggestion':
		'Suggerimento di KataGo {rank}, mossa {move} – un clic inserisce la variante',
	'replay.tree.resize': 'Altezza dell’albero – trascina o usa le frecce, Fine = allineato al goban',
	'replay.katago.layLineAt': 'Inserisci la variante {rank} ({point})',
	'replay.katago.split': 'Larghezza dell’elenco KataGo e dell’albero – trascina o usa le frecce',
	'replay.katago.splitValue': 'Elenco {percent} %',
	'replay.tree.zoomSlider': 'Dimensione delle pietre nell’albero',
	'replay.tree.heightPx': '{height} pixel',
	'replay.tree.heightLevel': '{height} pixel, allineato al goban',
	'replay.tree.resizeHint':
		'Trascina: altezza dell’albero – si aggancia al bordo inferiore del goban',
	'replay.tree.zoom': 'Dimensione delle pietre nell’albero',
	'replay.tree.zoomIn': 'Albero più grande (anche Ctrl + rotellina)',
	'replay.tree.zoomOut': 'Albero più piccolo (anche Ctrl + rotellina)',
	'replay.tree.keys':
		'Albero della partita – Tab per entrare, ↑/↓ cambia variante, ←/→ mossa indietro/avanti',
	'replay.tree.markMistake': 'errore confermato',
	'replay.tree.markComment': 'commento',
	'replay.tree.markBookmark': 'segnalibro',
	'replay.tree.start': 'Inizio',
	'replay.tree.move': 'Mossa {move}, {color}',
	'replay.graph.confirmedTitle': {
		one: 'Errori confermati (KataGo ha verificato con una ricerca la mossa più sospetta):',
		other: 'Errori confermati (KataGo ha verificato con una ricerca le {count} mosse più sospette):'
	},
	'replay.graph.checkedNone': {
		one: 'La mossa verificata non ha perso 2 punti o più.',
		other: 'Nessuna perdita di 2 punti o più confermata tra le {count} mosse verificate.'
	},
	'replay.graph.nothingChecked': 'Nessuna mossa spicca – KataGo non aveva nulla da verificare.',
	'replay.moments.title': 'Momento di apprendimento {number} di {count}',
	'replay.moments.start': 'Revisione – 3 momenti di apprendimento:',
	'replay.moments.side.black': {
		one: 'Nero ({count})',
		other: 'Nero ({count})'
	},
	'replay.moments.side.white': {
		one: 'Bianco ({count})',
		other: 'Bianco ({count})'
	},
	'replay.moments.side.both': {
		one: 'Entrambi ({count})',
		other: 'Entrambi ({count})'
	},
	'replay.moments.startHint':
		'gli errori confermati più costosi: prima gioca la tua mossa, poi confronta partita e KataGo, poi conservala da ripetere',
	'replay.moments.compare': 'Confronta:',
	'replay.moments.showGame': 'Mostra la partita',
	'replay.moments.showKataGo': 'Mostra KataGo',
	'replay.moments.gameLine': 'Partita: {moves}',
	'replay.moments.kataGoLine': 'KataGo: {moves}',
	'replay.moments.keep': 'Conserva da ripetere',
	'replay.moments.kept': 'Conservata ✓ – non conservare più',
	'replay.moments.done': {
		one: 'Revisione finita: {count} momento di apprendimento, {kept} conservato/i.',
		other: 'Revisione finita: {count} momenti di apprendimento, {kept} conservato/i.'
	},
	'replay.moments.keptTitle': 'Conservate da ripetere:',
	'replay.moments.keptEntry': 'Mossa {move} · {color} · −{points}',
	'replay.moments.forget': 'Non conservare più la mossa {move}',
	'replay.training.dueCounts': 'i numeri: da ripassare oggi',
	'replay.training.startRound': 'Inizia a esercitarti',
	'replay.training.roundAll': {
		one: 'Questa sessione: 1 esercizio da ripassare da tutte le fasi.',
		other: 'Questa sessione: {count} esercizi da ripassare da tutte le fasi.'
	},
	'replay.training.roundOpening': {
		one: 'Questa sessione: 1 esercizio di apertura da ripassare.',
		other: 'Questa sessione: {count} esercizi di apertura da ripassare.'
	},
	'replay.training.roundMiddle': {
		one: 'Questa sessione: 1 esercizio di mediogioco da ripassare.',
		other: 'Questa sessione: {count} esercizi di mediogioco da ripassare.'
	},
	'replay.training.roundEndgame': {
		one: 'Questa sessione: 1 esercizio di yose da ripassare.',
		other: 'Questa sessione: {count} esercizi di yose da ripassare.'
	},
	'replay.training.stateLabel': 'Progressi',
	'replay.training.state.all': 'Tutti',
	'replay.training.state.new': 'Nuovo',
	'replay.training.state.repeat': 'Da ripetere',
	'replay.training.state.known': 'Fatto',
	'replay.training.dueOn': 'di nuovo {day}',
	'replay.training.practiseSelection': {
		one: 'Esercitati su questo esercizio',
		other: 'Esercitati su questi {count} esercizi'
	},
	'replay.training.record': 'fatto {practised}× · risolto {hits}×',
	'replay.training.teacherPick': 'Esercitati: {phase}',
	'replay.training.roundPhase': '{phase}: {hits} di {total} risolti',
	'replay.training.teacher':
		'Allenatore – la tua fase più debole: {phase}. Di recente {hits} posizioni su {practised} risolte al primo colpo.',
	'replay.training.unrated': '{count}× non valutato',
	'replay.import.title': 'Partite importate',
	'replay.import.hint':
		'File SGF delle tue partite su OGS, Fox o al club – oppure una partita KGS finita di un altro giocatore, per imparare. I file restano sul tuo dispositivo.',
	'replay.import.files': 'Scegli i file …',
	'replay.import.folder': 'Scegli una cartella …',
	'replay.import.drop': 'o trascinali qui',
	'replay.import.reading': 'Lettura dei file …',
	'replay.import.files.count': { one: '1 file', other: '{count} file' },
	'replay.import.ready': '{count} valutabile/i',
	'replay.import.done': '{count} già valutato/i',
	'replay.import.twice': '{count} doppio/i',
	'replay.import.unfinished': '{count} senza risultato finale',
	'replay.import.broken': '{count} illeggibile/i',
	'replay.import.choice': 'Che tipo di partita è {game}?',
	'replay.import.choice.mine-black': 'La mia partita – ero il Nero ({black})',
	'replay.import.choice.mine-white': 'La mia partita – ero il Bianco ({white})',
	'replay.import.choice.study-both': 'Materiale di studio – entrambi i colori',
	'replay.import.choice.study-black': 'Materiale di studio – Nero ({black})',
	'replay.import.choice.study-white': 'Materiale di studio – Bianco ({white})',
	'replay.import.choiceHint':
		'Le tue partite contano in «Dove finiscono i tuoi punti», il materiale di studio solo come esercizi. GoTV ricorda i tuoi nomi e la prossima volta ti riconosce.',
	'replay.import.start': { one: 'Valuta 1 partita', other: 'Valuta {count} partite' },
	'replay.import.cancel': 'Annulla',
	'replay.import.running': 'Partita {game} di {total}: {name}',
	'replay.import.evaluated': {
		one: '1 partita importata valutata.',
		other: '{count} partite importate valutate.'
	},
	'replay.import.sourceLabel': 'Origine',
	'replay.import.source.own': 'Partite proprie',
	'replay.import.source.material': 'Materiale di studio',
	'replay.import.empty': '{count} senza mosse',
	'replay.import.skippedList': 'File tralasciati',
	'replay.import.why.unfinished': 'nessun risultato finale nel file (RE: {result})',
	'replay.import.why.empty': 'nessuna mossa – niente da valutare (risultato: {result})',
	'replay.import.why.broken': 'file SGF illeggibile',
	'replay.import.why.twice': 'scelto due volte',
	'replay.import.why.done': 'già valutato',
	'replay.import.why.ready': 'valutabile',
	'replay.import.confirm': 'La partita è finita – valutala comunque',
	'replay.import.limit':
		'Vengono valutati i primi {count} di {total} – poi scegli di nuovo i file, GoTV salta quelli già valutati.',
	'replay.import.large': '{count} troppo grande/i',
	'replay.import.unread': '{count} non letto/i (al massimo 200 per volta)',
	'replay.import.why.large': 'troppo grande per una partita (oltre 1 MB)',
	'replay.import.source': 'importazione SGF',
	'replay.import.list.title': 'Partite importate ({count})',
	'replay.import.list.own': 'Partita propria ({color}) · importazione SGF',
	'replay.import.list.material': 'Materiale di studio · importazione SGF',
	'replay.import.list.open': 'Apri',
	'replay.import.list.save': 'Salva SGF',
	'replay.import.list.noCopy': 'Nessuna copia in GoTV – scegli di nuovo il file e verrà aggiunta.',
	'replay.import.list.remove': 'Rimuovi dall’allenamento …',
	'replay.import.list.removeWhat':
		'Verranno rimossi: {count} esercizio/i di questa partita con i relativi progressi, la sua valutazione e la sua riga in «Dove finiscono i tuoi punti». Restano le posizioni conservate a mano, la copia di GoTV e il file sul tuo computer.',
	'replay.import.list.removeYes': 'Rimuovi',
	'replay.import.takeOver': { one: 'Aggiungi soltanto', other: 'Aggiungi soltanto ({count})' },
	'replay.import.openFolder': 'Apri la cartella di importazione',
	'replay.import.folderHint':
		'Qui si trovano le tue partite importate. I file SGF che vi copi tu stesso appaiono nell’elenco qui sotto.',
	'replay.import.folderFailed': 'Impossibile aprire la cartella.',
	'replay.import.list.notYet': 'Non ancora valutata · importazione SGF',
	'replay.import.list.noCopyShort': 'nessuna copia in GoTV',
	'replay.import.list.exercises': { one: '1 esercizio', other: '{count} esercizi' },
	'replay.import.list.evaluateNew': {
		one: 'Valuta 1 partita non ancora valutata …',
		other: 'Valuta {count} partite non ancora valutate …'
	},
	'replay.import.list.delete': 'Elimina la copia SGF …',
	'replay.import.list.deleteWhat':
		'La copia di questa partita in GoTV verrà eliminata. La valutazione e gli esercizi restano nell’allenamento; resta anche un file altrove sul tuo computer.',
	'replay.import.list.deleteYes': 'Elimina la copia',
	'replay.import.adopt.button': 'Aggiungi alle partite importate',
	'replay.import.adopt.what': 'Che tipo di partita è?',
	'replay.import.adopt.confirm': 'Aggiungi',
	'replay.import.adopt.done': 'Aggiunta come «{name}».',
	'replay.import.adopt.already': 'Già importata («{name}»).',
	'replay.import.adopt.toList': 'Vai alle partite importate',
	'replay.import.adopt.failed': 'Impossibile salvare la copia.',
	'replay.train.stepLabel': 'Mossa per mossa',
	'replay.train.stepBack': 'Una mossa in meno',
	'replay.train.stepNext': 'Una mossa in più',
	'replay.train.stepOf': '{shown} di {total}',
	'replay.train.stepAll': 'Sequenza intera',
	'replay.train.swing': 'Dove guadagna territorio la mossa migliore?',
	'replay.train.swingRunning': 'KataGo confronta i territori …',
	'replay.train.swingReady':
		'Rosso: qui la tua mossa perde territorio rispetto alla migliore di KataGo, verde: qui guadagna.',
	'replay.train.swingNone':
		'Quasi nessuna differenza di territorio – la mossa migliore agisce altrove (forza, sente).',
	'replay.train.swingFailed': 'Il confronto non è riuscito.',
	'replay.training.roundMix': 'Questa sessione · {parts} – prima quelli in attesa da più tempo.',
	'replay.training.roundPart': '{count}× {phase}',
	'replay.import.list.deleteFailed': 'Impossibile eliminare la copia.',
	'replay.import.notKept': {
		one: 'Impossibile salvare 1 file (memoria piena?).',
		other: 'Impossibile salvare {count} file (memoria piena?).'
	},
	'replay.train.unratedSelf':
		'KataGo non è riuscito a valutarla – «Fatto» o «Ripeti più tardi», ora decidi tu.',
	'replay.repeat.notSaved': {
		one: 'Impossibile salvare 1 risposta (memoria piena?) – quell’esercizio torna come prima.',
		other:
			'Impossibile salvare {count} risposte (memoria piena?) – quegli esercizi tornano come prima.'
	},
	'replay.import.inFolder': 'già in «Partite importate»',
	'replay.train.removeTry': 'Rimuovi il tentativo {point}',
	'replay.train.continueTry': 'Continua con {point}',
	'replay.train.labMove': 'Laboratorio',
	'replay.train.labUnrated': 'non valutata',
	'replay.train.labRating':
		'probabilità di vittoria {percent} %, {points} punti dietro la mossa migliore di KataGo',
	'replay.train.hintsHide': 'Nascondi l’indizio',
	'replay.train.hintsShow': 'Mostra l’indizio',
	'replay.train.undo': 'Annulla la mossa',
	'replay.train.restart': 'Azzera i tentativi',
	'replay.train.prevTask': '‹ Esercizio precedente',
	'replay.training.pageTitle': 'Allenamento KataGo – GoTV',
	'replay.training.intro':
		'Impara dalle tue partite: KataGo cerca i tuoi errori, tu trovi la mossa migliore.',
	'replay.training.mixed': 'Tutte le fasi',
	'replay.training.phase': 'Fase della partita',
	'replay.training.noTasks':
		'Ancora nessun esercizio. Creane dalle tue partite oppure conserva una posizione da ripetere mentre rivedi una partita.',
	'replay.training.noneInPhase': 'Qui oggi non c’è niente da ripassare.',
	'replay.training.how':
		'Vedi la posizione prima del tuo errore e cerchi la mossa migliore. Ciò che sai è concluso, il resto ritorna.',
	'replay.training.makeTitle': 'Le mie partite su KGS',
	'replay.training.makeHint':
		'KataGo cerca gli errori nelle tue ultime partite KGS finite. I più costosi diventano esercizi, al massimo tre per partita. Ogni partita viene scaricata una volta, valutata una volta e salvata. Inizia solo quando clicchi.',
	'replay.training.make': 'Crea esercizi dalle mie partite',
	'replay.training.allDone': 'Tutto valutato',
	'replay.training.noGames': 'Nel tuo archivio KGS non c’è ancora nessuna partita pubblica finita.',
	'replay.training.login': 'Accedi a KGS per vedere qui le tue nuove partite.',
	'replay.training.desktopOnly':
		'Gli esercizi dalle tue partite KGS sono nell’app desktop. Le posizioni conservate rivedendo una partita puoi ripassarle anche qui.',
	'replay.training.running': 'Partita {game} di {total}: contro {name}',
	'replay.training.stop': 'Ferma',
	'replay.training.stopHint': 'Le partite già valutate restano, il resto continua più tardi.',
	'replay.training.stopped': 'Fermato.',
	'replay.training.stoppedOwnGame': 'Fermato perché è iniziata la tua partita.',
	'replay.training.ownGame': 'KataGo non calcola durante la tua partita.',
	'replay.training.netHint':
		'Ogni partita viene valutata una volta sola. Il modello forte trova i tuoi errori in modo più affidabile – meglio caricarlo prima.',
	'replay.training.folder': 'Apri la cartella',
	'replay.training.folderHint': 'Qui si trovano le tue partite scaricate come file SGF.',
	'replay.training.folderFailed': 'Impossibile aprire la cartella.',
	'replay.training.statsTitle': 'Dove finiscono i tuoi punti',
	'replay.training.perGame': 'Partita per partita',
	'replay.training.gameRow': '{date} · {name}',
	'replay.training.trend':
		'Perdita in una partita tipica: {recent} punti di recente, {before} prima (ogni volta {count} partite su 19×19 con la stessa rete).',
	'replay.training.statsNote':
		'Contano solo gli errori da 2 punti in su che KataGo ha confermato con una ricerca.',
	'replay.training.toGame': 'Vai alla partita',
	'replay.training.more': { one: 'Valuta 1 nuova partita', other: 'Valuta {count} nuove partite' },
	'replay.training.otherNet': {
		one: 'Valuta di nuovo 1 partita con {net}',
		other: 'Valuta di nuovo {count} partite con {net}'
	},
	'replay.training.added': { one: '1 nuovo esercizio.', other: '{count} nuovi esercizi.' },
	'replay.training.statsOf': { one: '1 partita valutata.', other: '{count} partite valutate.' },
	'replay.training.allTasks': {
		one: 'Tutti gli esercizi ({count})',
		other: 'Tutti gli esercizi ({count})'
	},
	'replay.training.today': 'ultima volta oggi alle {time}',
	'replay.training.onDay': 'ultima volta: {day}, {time}',
	'replay.training.howMany': 'Ultime partite:',
	'replay.training.state': '{done} partite su {total} valutate',
	'replay.training.noPace': 'GoTV mostra quanto ci vuole dopo la prima partita.',
	'replay.training.stopping': 'Arresto in corso …',
	'replay.training.elsewhere': 'Un’altra finestra di GoTV sta valutando delle partite.',
	'replay.training.thisPractise': 'Esercitarmi sui miei errori',
	'replay.training.thisPractiseCount': 'Esercitarmi sui miei errori ({count})',
	'replay.training.thisNone': 'Nessun errore da 2 punti in su',
	'replay.training.thisRunning': 'KataGo cerca i tuoi errori …',
	'replay.training.thisDone': 'Nell’allenamento',
	'replay.training.thisFailed': 'Al momento non ha funzionato – riprova più tardi.',
	'replay.training.fetching': 'download da KGS …',
	'replay.training.evaluating': 'KataGo sta calcolando …',
	'replay.training.seconds': 'circa {count} secondi',
	'replay.training.secondsLeft': 'ancora circa {count} secondi',
	'replay.training.minutes': { one: 'circa 1 minuto', other: 'circa {count} minuti' },
	'replay.training.left': { one: 'ancora circa 1 minuto', other: 'ancora circa {count} minuti' },
	'replay.training.newsGames': {
		one: '1 nuova partita da valutare',
		other: '{count} nuove partite da valutare'
	},
	'replay.training.newsDue': {
		one: '1 esercizio da ripassare',
		other: '{count} esercizi da ripassare'
	},
	'replay.training.phaseTasks': 'Esercizi: {phase} ({count})',
	'replay.training.cpuHint':
		'Qui KataGo gira sul processore. Resta al modello standard – b18 sarebbe troppo lento.',
	'replay.training.full':
		'La memoria del browser è piena. Questa partita non è salvata, le precedenti sì. Elimina vecchi esercizi o fai un backup dei tuoi dati.',
	'replay.repeat.skip': 'Esercizio successivo ›',
	'replay.repeat.title': 'Esercitati oggi',
	'replay.repeat.info': 'I tuoi errori salvati · trova la mossa di KataGo',
	'replay.repeat.ask':
		'Esercizio {number} di {total}: mossa {move}, tocca al {color} – trovi di meglio della partita?',
	'replay.repeat.how': 'Al prossimo esercizio – questa mossa:',
	'replay.repeat.howLast': 'Concludi il giro – questa mossa:',
	'replay.repeat.hits': 'finora {hits} su {total} colpite',
	'replay.repeat.again': 'Ripeti più tardi',
	'replay.repeat.known': 'Fatto',
	'replay.repeat.start': {
		one: 'Esercitati su {count} esercizio',
		other: 'Esercitati su {count} esercizi'
	},
	'replay.repeat.due': {
		one: '{count} da ripassare',
		other: '{count} da ripassare'
	},
	'replay.repeat.noneDue': 'Oggi non c’è niente da ripassare.',
	'replay.repeat.progress': 'Esercizio {number} di {total}',
	'replay.repeat.finished': 'Fatto.',
	'replay.repeat.summary': 'Fatto: {known} · torna: {again}',
	'replay.repeat.end': 'Torna alla lista',
	'replay.moments.listTitle': 'Tutti gli esercizi',
	'replay.moments.noAddress':
		'Questa voce più vecchia non ha né un indirizzo né una posizione salvata: si apre solo se ricarichi tu la partita.',
	'replay.moments.next': 'Momento successivo',
	'replay.moments.end': 'Termina la revisione',
	'replay.graph.mode': 'La curva mostra',
	'replay.graph.modeWinRate': 'Probabilità di vittoria',
	'replay.graph.modePoints': 'Punti',
	'replay.graph.legendPoints':
		'Vantaggio in punti: in alto avanti il Nero, in basso il Bianco, scala ±{scale} · un clic salta alla mossa · media su due mosse, perché la rete da sola sopravvaluta chi muove nei combattimenti',
	'replay.tablet.tree': 'Albero della partita',
	'replay.tablet.tapAgain':
		'Questa è la sequenza attesa da KataGo – tocca di nuovo per giocare la mossa.',
	'replay.tablet.options': 'Impostazioni (visite, rete, clic sul goban)'
};
