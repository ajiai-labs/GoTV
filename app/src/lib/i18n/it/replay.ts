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
	'replay.katago.settings': 'Impostazioni (visite, rete, vista)',
	'replay.mode.label': 'Vista',
	'replay.mode.analysis': 'Analisi',
	'replay.mode.training': 'Trova le mosse',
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
	'replay.katago.visitCountTotal': '{visits} visite = profondità di calcolo',
	'replay.katago.visitsHint':
		'Quante volte KataGo ha esaminato questa mossa – più sono, più affidabili i valori',
	'replay.katago.network': 'Rete: {name}',
	'replay.katago.smallNetwork': 'piccola (b6, inclusa)',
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
	'replay.katago.savedEvaluation': 'Valutazione del {date} · rete: {net}',
	'replay.katago.evaluateAgain': 'Valuta di nuovo',
	'replay.katago.loadNetwork': 'Carica una rete più forte …',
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

	// RecentlyReplayed
	'replay.recently.title': 'Riviste di recente',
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
	'replay.backup.setting.navOrder': 'menu',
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
	'replay.backup.restored': 'Backup ripristinato. GoTV si sta ricaricando …',
	'replay.backup.nothingNew': 'Niente da ripristinare – questi dati ci sono già.',
	'replay.backup.title': 'I miei dati',
	'replay.backup.hint':
		'Preferiti, partite riviste con segnalibri e varianti, impostazioni – solo in questo browser. Con un file di backup puoi portarli su un altro dispositivo.',
	'replay.backup.save': 'Salva il backup',
	'replay.backup.load': 'Ripristina un backup …',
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
	'replay.train.empty': 'Questa partita non ha mosse in questa fase.',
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
	'replay.katago.networkKept': '(conservata in questo browser)',
	'replay.katago.networkNotKept': '(impossibile conservarla – vale fino alla chiusura)',
	'replay.katago.useSmallNetwork': 'Usa la rete piccola',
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
	'replay.tree.resize': 'Altezza dell’albero – trascina o usa le frecce',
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
	'replay.repeat.title': 'Esercitati oggi',
	'replay.repeat.info': 'I tuoi errori salvati · trova la mossa di KataGo',
	'replay.repeat.ask':
		'Esercizio {number} di {total}: mossa {move}, tocca al {color} – trovi di meglio della partita?',
	'replay.repeat.how': 'Com’è andata?',
	'replay.repeat.again': 'Ancora',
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
	'replay.moments.listTitle': 'Conservate da ripetere',
	'replay.moments.noAddress':
		'Questa partita non ha un indirizzo: si apre solo se la ricarichi tu; la posizione compare poi nel suo pannello KataGo.',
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
