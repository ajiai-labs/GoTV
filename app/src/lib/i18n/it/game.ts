import type { game as de } from '../de/game.ts';
import type { PartialTranslation } from '../types.ts';

// Italian, machine-translated from en/game.ts (not proofread).
export const game: PartialTranslation<typeof de> = {
	// Shared
	'game.move': 'Mossa {move}',
	'game.more': 'Altro',
	'game.color.white': 'Bianco',
	'game.color.black': 'Nero',

	// GameScreen
	'game.screen.over': 'Partita finita',
	'game.screen.overWithScore': 'Partita finita: {score}',
	'game.screen.closeWindow': 'Chiudi la finestra',
	'game.screen.ownWindow': 'Finestra propria',
	'game.screen.ownWindowHint': 'Mostra la partita in una finestra propria, come in CGoban',
	'game.screen.ownWindowRefused':
		'Il browser non ha aperto la finestra. Consenti i pop-up per GoTV e riprova.',
	'game.screen.back': 'Indietro',
	'game.screen.board': 'Goban',
	'game.screen.broadcast': 'Trasmissione',
	'game.screen.live': 'Live: {name}',
	'game.screen.analyze': 'Analizza con KataGo',
	'game.screen.splitter': 'Ingrandisci o rimpicciolisci il goban',
	'game.screen.splitterValue': 'Larghezza del goban {width} pixel',
	'game.replay.discuss': 'Discuti con l’avversario',
	'game.review.tools': 'Strumento',
	'game.review.toolStone': 'Posa una pietra',
	'game.review.toolTriangle': 'Triangolo',
	'game.review.toolSquare': 'Quadrato',
	'game.review.toolCircle': 'Cerchio',
	'game.review.toolCross': 'Croce',
	'game.review.toolLabel': 'Lettere',
	'game.review.giveTo': 'Dai il controllo a …',
	'game.review.give': 'Dai il controllo',
	'game.review.takeBack': 'Riprendi il controllo',
	'game.review.save': 'Salva nell’archivio KGS',
	'game.review.saved': 'Salvata nell’archivio KGS',
	'game.review.saving': 'Salvataggio …',
	'game.review.saveAgain': 'Salva di nuovo',
	'game.review.saveFailed': 'Non salvata – KGS non ha confermato.',
	'game.review.youControl': 'Hai il controllo: tutti qui vedono le tue mosse e la tua navigazione.',
	'game.review.control': 'Controllo: {name}',
	'game.screen.waiting':
		'In attesa di {name}. Se l’avversario è online, KGS lo ha avvisato e la partita continua qui. Se non arriva, chiudila e riprova più tardi.',
	'game.screen.closeWaiting': 'Chiudi la partita …',
	'game.screen.adjourned':
		'Partita aggiornata – KGS l’ha interrotta dopo la caduta della connessione. «Riprendi» la ricarica e avvisa l’avversario.',
	'game.screen.resume': 'Riprendi',
	'game.screen.moveFailed':
		'La mossa non è arrivata a KGS – giocala di nuovo quando la connessione è tornata.',
	'game.screen.splitterFitValue': 'Larghezza del goban {width} pixel, barra laterale {side} pixel',
	'game.screen.tabs': 'Vista',
	'game.screen.tabChat': 'Chat',
	'game.screen.tabInfo': 'Info',
	'game.screen.observers': { one: '{count} spettatore', other: '{count} spettatori' },

	// GameMoreMenu
	'game.moreMenu.downloadSgf': 'Scarica SGF',
	'game.moreMenu.openEidoGo': 'Apri in EidoGo',
	'game.moreMenu.gameInfo': 'Info partita',
	'game.estimate.title': 'Stima del punteggio',
	'game.estimate.boardLabel': 'Goban con il territorio stimato',
	'game.estimate.working': 'Stima in corso …',
	'game.estimate.even': 'Circa pari',
	'game.estimate.leads': '{color} è avanti di circa {points} punti',
	'game.estimate.points': '{points} punti',
	'game.estimate.pointsKomi': '{points} punti (con {komi} di komi)',
	'game.estimate.noBoard': 'Questa partita non ha ancora un goban.',
	'game.estimate.note':
		'Stima approssimativa da molte partite casuali, senza IA. Pietre piccole: a chi appartiene probabilmente il punto; le pietre sbiadite sembrano morte. Le aree aperte contano solo in parte. Spesso sbaglia nei grandi combattimenti di vita e morte.',
	'game.moreMenu.localCopy': 'Esamina in locale',
	'game.moreMenu.copyToRoom': 'Copia la partita in …',
	'game.moreMenu.copyText':
		'KGS crea una copia della partita come revisione in una delle tue stanze. Lì puoi provare mosse e discuterle con altri.',
	'game.moreMenu.copyRoom': 'Stanza',
	'game.moreMenu.copySend': 'Copia',
	'game.moreMenu.copySent': 'La copia è in creazione e tra un attimo si apre in “Osserva”.',
	'game.moreMenu.copyNoRoom': 'Non sei in nessuna stanza. Entra prima in una stanza in “Chat”.',
	'game.moreMenu.size': 'Dimensione',
	'game.moreMenu.id': 'ID',
	'game.moreMenu.date': 'Data',
	'game.moreMenu.result': 'Risultato',
	'game.moreMenu.propBlack': '{label} (Nero)',
	'game.moreMenu.propWhite': '{label} (Bianco)',
	'game.moreMenu.annotator': 'Commentata da',
	'game.moreMenu.copyright': 'Copyright',
	'game.moreMenu.event': 'Evento',
	'game.moreMenu.place': 'Luogo',
	'game.moreMenu.playerTeam': 'Squadra',
	'game.moreMenu.round': 'Turno',
	'game.moreMenu.source': 'Fonte',
	'game.moreMenu.transcriber': 'Trascritta da',

	// GamePlayActions
	'game.play.group': 'Partita',
	'game.play.done': 'Fatto',
	'game.play.pass': 'Passa',
	'game.play.undoTitle': 'Chiedi all’avversario di annullare l’ultima mossa',
	'game.play.undo': 'Annulla mossa',
	'game.play.confirmResign': 'Abbandonare davvero?',
	'game.play.resignYes': 'Sì, abbandono',
	'game.play.keepPlaying': 'Continua a giocare',
	'game.play.resign': 'Abbandona',
	'game.play.addOneMinute': 'Concedi 1 minuto',
	'game.play.addFiveMinutes': 'Concedi 5 minuti',
	'game.play.leave': 'Lascia la partita',
	'game.play.leaveTitle': 'Partita non finita',
	'game.play.leaveText':
		'La partita non è ancora finita. Se la lasci ora, l’avversario ti aspetta – potrai riprenderla più tardi in “Gioca”.',
	'game.play.leaveAdjourned':
		'L’avversario al momento non c’è. «Lascia» chiude la partita: resta in «Partite non finite» e puoi riprovare più tardi. «Abbandona» la termina definitivamente.',
	'game.play.leaveYes': 'Lascia',
	'game.play.leaveBack': 'Torna alla partita',

	// GamePlayersInfo, GamePlayersList
	'game.players.owner': 'Proprietario della partita',
	'game.players.captures': { one: '{count} prigioniero', other: '{count} prigionieri' },
	'game.players.winnerBadge': '✓ Vincitore',
	'game.players.winnerPrefix': 'Vincitore: ',

	// GameChat
	'game.chat.start': 'Inizio partita',

	// GameInfo
	'game.info.name': 'Nome',
	'game.info.type': 'Tipo',
	'game.info.handicap': 'Handicap',
	'game.info.komi': 'Komi',
	'game.info.time': 'Tempo',
	'game.info.rules': 'Regole',
	'game.info.room': 'Stanza',

	// BoardContainer (the board's text for screen readers)
	'game.board.labelPlayers': 'Goban {white} (Bianco) contro {black} (Nero), mossa {move}',
	'game.board.labelOne': 'Goban {name}, mossa {move}',
	'game.board.label': 'Goban, mossa {move}',

	// GameRulesDisplay, GameTimeSystem
	'game.rules.komi': 'Komi {komi}',
	'game.time.seconds': '{n} s',
	'game.time.minutes': '{n} min',
	'game.time.minutesSeconds': '{m}:{s} min',
	'game.time.hours': '{n} h',
	'game.time.canadian': '{stones} pietre in {time}',
	'game.access.private': 'Partita privata – solo spettatori invitati',
	'game.access.subscribers': 'Solo per abbonati KGS Plus',
	'game.time.none': 'Senza limite di tempo',
	'game.time.absolute': 'assoluto',
	'game.time.veryFast': 'molto veloce',
	'game.time.fast': 'veloce',
	'game.time.slow': 'lento',

	// GameUndoPrompt
	'game.undo.request': 'Richiesta di annullare la mossa.',
	'game.undo.allow': 'Consenti',
	'game.undo.decline': 'Rifiuta',

	// GameReplaySuggestion
	'game.replay.over': 'Partita finita.',
	'game.replay.replay': 'Rivedi',
	'game.replay.review': 'Analizza con KataGo',
	'game.replay.close': 'Chiudi',

	// GameTypeIcon
	'game.typeIcon.free': 'Partita libera',
	'game.typeIcon.ranked': 'Partita valida per il ranking',
	'game.typeIcon.tournament': 'Partita di torneo',
	'game.typeIcon.subscribers': 'Solo per abbonati KGS Plus',
	'game.typeIcon.private': 'Partita privata',

	// gameText.ts: the original English texts of the game logic
	'game.result.black': 'N',
	'game.result.white': 'B',
	'game.result.resign': 'Abbandono',
	'game.result.time': 'Tempo',
	'game.result.forfeit': 'A tavolino',
	'game.result.unknown': 'Sconosciuto',
	'game.result.unfinished': 'Non finita',
	'game.result.noResult': 'Nessun risultato',
	'game.type.challenge': 'Sfida',
	'game.type.demonstration': 'Dimostrazione',
	'game.type.review': 'Revisione',
	'game.type.rengoReview': 'Revisione rengo',
	'game.type.teaching': 'Didattica',
	'game.type.simul': 'Simultanea',
	'game.type.rengo': 'Rengo',
	'game.type.free': 'Libera',
	'game.type.ranked': 'Valida per il ranking',
	'game.type.tournament': 'Torneo',
	'game.ruleset.japanese': 'Giapponesi',
	'game.ruleset.chinese': 'Cinesi',
	'game.ruleset.aga': 'AGA',
	'game.ruleset.newZealand': 'Neozelandesi',
	'game.action.blackPassed': 'Il Nero ha passato',
	'game.action.whitePassed': 'Il Bianco ha passato',
	'game.action.gameOver': 'Partita finita: {result}'
};
