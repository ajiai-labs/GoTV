import type { game as de } from '../de/game.ts';
import type { PartialTranslation } from '../types.ts';

// Spanish, machine-translated from en/game.ts (not proofread).
export const game: PartialTranslation<typeof de> = {
	// Shared
	'game.move': 'Jugada {move}',
	'game.more': 'Más',
	'game.color.white': 'Blanco',
	'game.color.black': 'Negro',

	// GameScreen
	'game.screen.over': 'Partida terminada',
	'game.screen.overWithScore': 'Partida terminada: {score}',
	'game.screen.closeWindow': 'Cerrar ventana',
	'game.screen.ownWindow': 'Ventana propia',
	'game.screen.ownWindowHint': 'Mostrar la partida en su propia ventana, como en CGoban',
	'game.screen.ownWindowRefused':
		'El navegador no abrió la ventana. Permite las ventanas emergentes para GoTV e inténtalo de nuevo.',
	'game.screen.back': 'Volver',
	'game.screen.board': 'Tablero',
	'game.screen.broadcast': 'Retransmisión',
	'game.screen.live': 'En directo: {name}',
	'game.screen.analyze': 'Analizar con KataGo',
	'game.screen.splitter': 'Agrandar o reducir el tablero',
	'game.screen.splitterValue': 'Ancho del tablero {width} píxeles',
	'game.replay.discuss': 'Comentar con el rival',
	'game.review.tools': 'Herramienta',
	'game.review.toolStone': 'Colocar piedra',
	'game.review.toolTriangle': 'Triángulo',
	'game.review.toolSquare': 'Cuadrado',
	'game.review.toolCircle': 'Círculo',
	'game.review.toolCross': 'Cruz',
	'game.review.toolLabel': 'Letras',
	'game.review.giveTo': 'Dar el control a …',
	'game.review.give': 'Dar el control',
	'game.review.takeBack': 'Recuperar el control',
	'game.review.save': 'Guardar en el archivo de KGS',
	'game.review.saved': 'Guardada en el archivo de KGS',
	'game.review.saving': 'Guardando …',
	'game.review.saveAgain': 'Guardar de nuevo',
	'game.review.saveFailed': 'No guardada: KGS no lo confirmó.',
	'game.review.youControl':
		'Tienes el control: todos los presentes ven tus jugadas y tu navegación.',
	'game.review.control': 'Control: {name}',
	'game.screen.waiting':
		'Esperando a {name}. Si tu rival está conectado, KGS le ha avisado y la partida sigue aquí. Si no viene, ciérrala e inténtalo más tarde.',
	'game.screen.closeWaiting': 'Cerrar la partida …',
	'game.screen.adjourned':
		'Partida aplazada – KGS la interrumpió tras cortarse la conexión. «Continuar» la vuelve a cargar y avisa a tu rival.',
	'game.screen.resume': 'Continuar',
	'game.screen.moveFailed':
		'La jugada no llegó a KGS: vuelve a jugarla cuando se recupere la conexión.',
	'game.screen.splitterFitValue': 'Ancho del tablero {width} píxeles, barra lateral {side} píxeles',
	'game.screen.tabs': 'Vista',
	'game.screen.tabChat': 'Chat',
	'game.screen.tabInfo': 'Info',
	'game.screen.observers': { one: '{count} observador', other: '{count} observadores' },

	// GameMoreMenu
	'game.moreMenu.downloadSgf': 'Descargar SGF',
	'game.moreMenu.openEidoGo': 'Abrir en EidoGo',
	'game.moreMenu.gameInfo': 'Información de la partida',
	'game.estimate.title': 'Estimar puntuación',
	'game.estimate.boardLabel': 'Tablero con el territorio estimado',
	'game.estimate.working': 'Estimando …',
	'game.estimate.even': 'Más o menos igualada',
	'game.estimate.leads': '{color} va por delante por unos {points} puntos',
	'game.estimate.points': '{points} puntos',
	'game.estimate.pointsKomi': '{points} puntos (con {komi} de komi)',
	'game.estimate.noBoard': 'Esta partida aún no tiene tablero.',
	'game.estimate.note':
		'Estimación aproximada a partir de muchas partidas aleatorias, sin IA. Piedras pequeñas: a quién pertenece probablemente el punto; las piedras pálidas parecen muertas. Las zonas abiertas cuentan solo en parte. Suele fallar en grandes luchas de vida y muerte.',
	'game.moreMenu.localCopy': 'Ver en local',
	'game.moreMenu.copyToRoom': 'Copiar partida a …',
	'game.moreMenu.copyText':
		'KGS crea una copia de la partida como revisión en una de tus salas. Allí puedes probar jugadas y comentarlas con otros.',
	'game.moreMenu.copyRoom': 'Sala',
	'game.moreMenu.copySend': 'Copiar',
	'game.moreMenu.copySent': 'Se está creando la copia; se abrirá en “Observar” en un momento.',
	'game.moreMenu.copyNoRoom': 'No estás en ninguna sala. Entra primero en una sala en “Chat”.',
	'game.moreMenu.size': 'Tamaño',
	'game.moreMenu.id': 'ID',
	'game.moreMenu.date': 'Fecha',
	'game.moreMenu.result': 'Resultado',
	'game.moreMenu.propBlack': '{label} (Negro)',
	'game.moreMenu.propWhite': '{label} (Blanco)',
	'game.moreMenu.annotator': 'Comentada por',
	'game.moreMenu.copyright': 'Copyright',
	'game.moreMenu.event': 'Evento',
	'game.moreMenu.place': 'Lugar',
	'game.moreMenu.playerTeam': 'Equipo',
	'game.moreMenu.round': 'Ronda',
	'game.moreMenu.source': 'Fuente',
	'game.moreMenu.transcriber': 'Transcrita por',

	// GamePlayActions
	'game.play.group': 'Partida',
	'game.play.done': 'Hecho',
	'game.play.pass': 'Pasar',
	'game.play.undoTitle': 'Pedir a tu rival que deshaga la última jugada',
	'game.play.undo': 'Deshacer',
	'game.play.confirmResign': '¿Abandonar de verdad?',
	'game.play.resignYes': 'Sí, abandonar',
	'game.play.keepPlaying': 'Seguir jugando',
	'game.play.resign': 'Abandonar',
	'game.play.addOneMinute': 'Dar 1 minuto',
	'game.play.addFiveMinutes': 'Dar 5 minutos',
	'game.play.leave': 'Salir de la partida',
	'game.play.leaveTitle': 'Partida sin terminar',
	'game.play.leaveText':
		'La partida aún no ha terminado. Si sales ahora, tu rival te espera; puedes reanudarla más tarde en “Jugar”.',
	'game.play.leaveAdjourned':
		'Tu rival no está ahora mismo. «Salir» cierra la partida; sigue en «Partidas sin terminar» y puedes intentarlo más tarde. «Abandonar» la termina definitivamente.',
	'game.play.leaveYes': 'Salir',
	'game.play.leaveBack': 'Volver a la partida',

	// GamePlayersInfo, GamePlayersList
	'game.players.owner': 'Propietario de la partida',
	'game.players.captures': { one: '{count} captura', other: '{count} capturas' },
	'game.players.winnerBadge': '✓ Ganador',
	'game.players.winnerPrefix': 'Ganador: ',

	// GameChat
	'game.chat.start': 'Inicio de la partida',

	// GameInfo
	'game.info.name': 'Nombre',
	'game.info.type': 'Tipo',
	'game.info.handicap': 'Hándicap',
	'game.info.komi': 'Komi',
	'game.info.time': 'Tiempo',
	'game.info.rules': 'Reglas',
	'game.info.room': 'Sala',

	// BoardContainer (the board's text for screen readers)
	'game.board.labelPlayers': 'Tablero {white} (Blanco) contra {black} (Negro), jugada {move}',
	'game.board.labelOne': 'Tablero {name}, jugada {move}',
	'game.board.label': 'Tablero, jugada {move}',

	// GameRulesDisplay, GameTimeSystem
	'game.rules.komi': 'Komi {komi}',
	'game.time.seconds': '{n} s',
	'game.time.minutes': '{n} min',
	'game.time.minutesSeconds': '{m}:{s} min',
	'game.time.hours': '{n} h',
	'game.time.canadian': '{stones} piedras en {time}',
	'game.access.private': 'Partida privada: solo observadores invitados',
	'game.access.subscribers': 'Solo para suscriptores de KGS Plus',
	'game.time.none': 'Sin límite de tiempo',
	'game.time.absolute': 'absoluto',
	'game.time.veryFast': 'muy rápido',
	'game.time.fast': 'rápido',
	'game.time.slow': 'lento',

	// GameUndoPrompt
	'game.undo.request': 'Se ha pedido deshacer.',
	'game.undo.allow': 'Permitir',
	'game.undo.decline': 'Rechazar',

	// GameReplaySuggestion
	'game.replay.over': 'Partida terminada.',
	'game.replay.replay': 'Repasar',
	'game.replay.review': 'Revisar con KataGo',
	'game.replay.close': 'Cerrar',

	// GameTypeIcon
	'game.typeIcon.free': 'Partida libre',
	'game.typeIcon.ranked': 'Partida clasificatoria',
	'game.typeIcon.tournament': 'Partida de torneo',
	'game.typeIcon.subscribers': 'Solo para suscriptores de KGS Plus',
	'game.typeIcon.private': 'Partida privada',

	// gameText.ts: the original English texts of the game logic
	'game.result.black': 'N',
	'game.result.white': 'B',
	'game.result.resign': 'Abandono',
	'game.result.time': 'Tiempo',
	'game.result.forfeit': 'Incomparecencia',
	'game.result.unknown': 'Desconocido',
	'game.result.unfinished': 'Sin terminar',
	'game.result.noResult': 'Sin resultado',
	'game.type.challenge': 'Desafío',
	'game.type.demonstration': 'Demostración',
	'game.type.review': 'Revisión',
	'game.type.rengoReview': 'Revisión de rengo',
	'game.type.teaching': 'Didáctica',
	'game.type.simul': 'Simultánea',
	'game.type.rengo': 'Rengo',
	'game.type.free': 'Libre',
	'game.type.ranked': 'Clasificatoria',
	'game.type.tournament': 'Torneo',
	'game.ruleset.japanese': 'Japonesas',
	'game.ruleset.chinese': 'Chinas',
	'game.ruleset.aga': 'AGA',
	'game.ruleset.newZealand': 'Nueva Zelanda',
	'game.action.blackPassed': 'Negro ha pasado',
	'game.action.whitePassed': 'Blanco ha pasado',
	'game.action.gameOver': 'Partida terminada: {result}'
};
