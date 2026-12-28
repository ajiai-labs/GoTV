import type { replay as de } from '../de/replay.ts';
import type { PartialTranslation } from '../types.ts';

// Spanish, machine-translated from en/replay.ts (not proofread).
export const replay: PartialTranslation<typeof de> = {
	// shared
	'replay.black': 'Negro',
	'replay.white': 'Blanco',
	'replay.pass': 'Pasar',
	'replay.move': 'Jugada {move}',
	'replay.cancel': 'Cancelar',

	// SgfReplayView
	'replay.view.koNotice': 'Ko: no puedes recapturar enseguida; juega primero en otro lugar.',
	'replay.view.suicideNotice': 'Suicidio: la piedra no tendría libertades.',
	'replay.view.corsError':
		'No se pudo cargar el SGF. Probablemente el servidor bloquea las peticiones directas (CORS). Sube el archivo o pega el texto SGF.',
	'replay.view.exampleError':
		'No se pudo cargar la partida final. Cierra el ejemplo y vuelve a abrirlo.',
	'replay.view.parseError': 'No se pudo leer el SGF: {error}',
	'replay.view.untitled': 'Partida SGF',
	'replay.view.continuationGame': 'Partida {point}',
	'replay.view.continuationKataGo': 'KataGo {point}',
	'replay.view.continuationVariation': 'Variante {point}',
	'replay.view.boardLabel': 'Tablero tras la jugada {move}',
	'replay.view.boardLabelPlayers': '{black} contra {white}, tablero tras la jugada {move}',
	'replay.view.colorInParens': '({color})',
	'replay.view.versus': 'contra',
	'replay.view.captures': 'Jugada {move} · Capturas: Negro {black}, Blanco {white}',
	'replay.view.variation': 'Variante desde la jugada {move} · juega {color}',
	'replay.view.backToGame': 'Volver a la partida',
	'replay.view.removeVariation': 'Borrar variante',
	'replay.view.continueWith': 'Continuar con:',
	'replay.view.chatLog': 'Chat de la partida ({count})',
	'replay.view.chatMove': 'Jugada {move}',
	'replay.winBar.black': 'Negro',
	'replay.winBar.white': 'Blanco',
	'replay.winBar.lead': '{leader} +{points}',
	'replay.winBar.label':
		'Negro {black} %, Blanco {white} % – {leader} va {points} puntos por delante',
	'replay.katago.settings': 'Ajustes (visitas, modelo, vista)',
	'replay.mode.label': 'Vista',
	'replay.mode.analysis': 'Análisis',
	'replay.mode.training': 'Encontrar las jugadas',
	'replay.mode.locked': 'Después de tu jugada; si no, KataGo revela la solución.',
	'replay.tree.kataGo': 'Sugerencias de KataGo en el árbol',
	'replay.view.otherGame': 'Otra partida …',
	'replay.view.comment': 'Comentario:',
	'replay.view.resumed': 'Continúas en la jugada {move}, donde lo dejaste la última vez.',
	'replay.view.restart': 'Desde el principio',
	'replay.view.bookmarks': 'Marcadores',
	'replay.view.bookmarkNote': 'Jugada {move}: {note}',
	'replay.view.removeBookmark': 'Borrar el marcador de la jugada {move}',
	'replay.view.exportBlocked':
		'Solo cuando la partida haya terminado en KGS: ninguna ayuda durante una partida en curso.',
	'replay.view.exportSgf': 'Guardar como SGF',
	'replay.view.copyLink': 'Copiar enlace',
	'replay.view.linkCopied': 'Enlace copiado',
	'replay.view.linkField': 'Enlace a esta partida en la jugada {move}',
	'replay.view.linkSelect': 'El enlace está seleccionado: cópialo con Ctrl+C o con Compartir.',
	'replay.view.linkNoFile':
		'Compartir solo funciona con partidas cargadas desde una dirección, no con archivos ni con SGF pegado.',
	'replay.view.linkNoKgs':
		'No se puede compartir: las partidas de KGS no tienen dirección pública.',
	'replay.view.linkNotPublic': 'No se puede compartir: esta dirección no es pública.',
	'replay.view.addBookmark': 'Marcar la jugada {move}',
	'replay.view.notePlaceholder': 'p. ej., no entiendo esta lucha',
	'replay.view.noteLabel': 'Nota sobre la jugada {move}',
	'replay.view.save': 'Guardar',
	'replay.view.loadOther': 'Cargar otra partida',
	'replay.view.load': 'Cargar una partida',
	'replay.view.sgfFile': 'Archivo SGF:',
	'replay.view.pasteSgf': 'Pegar SGF:',
	'replay.view.loadButton': 'Cargar',
	'replay.view.more': 'Más',
	'replay.view.loading': 'Cargando la partida …',
	'replay.view.loadingExample': 'Cargando la partida final …',
	'replay.view.unknownError': 'Error desconocido',

	// KataGoPanel
	'replay.katago.percent': '{value}%',
	'replay.katago.even': 'igualada',
	'replay.katago.lead': '{color} va por delante por {points} puntos',
	'replay.katago.lineComment': 'Variante de KataGo: {point} · Negro {winRate} · {lead}',
	'replay.katago.compareSame':
		'En la partida se jugó {played}, también la primera opción de KataGo.',
	'replay.katago.compareWorse':
		'En la partida se jugó {played}: {points} puntos peor que {best}, según KataGo.',
	'replay.katago.compareNotListed':
		'En la partida se jugó {played}, que no está entre las {count} mejores jugadas de KataGo; KataGo prefiere {best}.',
	'replay.katago.title': 'Análisis de KataGo',
	'replay.katago.blockedRunning':
		'KataGo solo está disponible después de la partida: esta partida sigue en curso en KGS. Las variantes y los marcadores ya funcionan.',
	'replay.katago.visits': 'Visitas',
	'replay.katago.visitCount': '{visits} visitas',
	'replay.katago.visitsExplain':
		'profundidad de cálculo: cuántas posiciones examina KataGo – más es más preciso, tarda más',
	'replay.katago.netTipTitle': 'Mejores valoraciones con el modelo fuerte.',
	'replay.katago.netTip':
		'KataGo funciona en tu tarjeta gráfica. El modelo b18 ve mucho más que el que trae GoTV, sobre todo en las luchas.',
	'replay.katago.netTipClose': 'No volver a mostrar',
	'replay.katago.onGpu': 'tarjeta gráfica',
	'replay.katago.onCpu': 'procesador',
	'replay.katago.visitCountTotal': '{visits} visitas = profundidad de cálculo',
	'replay.katago.visitsHint':
		'Cuántas veces examinó KataGo esta jugada – cuantas más, más fiables los valores',
	'replay.model.title': 'Modelo de KataGo',
	'replay.model.small': 'Estándar (b6)',
	'replay.model.smallHint': 'incluido en GoTV, rápido',
	'replay.model.strong': 'Fuerte (b18)',
	'replay.model.strongHint': 'más preciso, sobre todo en las luchas – tarda más',
	'replay.model.strongSlow': 'más preciso, pero muy lento sin tarjeta gráfica',
	'replay.model.needs': 'Requisitos del sistema',
	'replay.model.needsSmall':
		'Estándar (b6): funciona en cualquier equipo, incluso sin tarjeta gráfica: unos 250 MB de memoria gráfica y 100 MB de RAM mientras KataGo calcula.',
	'replay.model.needsStrong':
		'Fuerte (b18): una tarjeta gráfica con WebGPU (por ejemplo en Chrome o Edge) y aproximadamente 1 GB de memoria gráfica libre, además de unos 400 MB de RAM y una descarga única de 98 MB.',
	'replay.model.needsCpu':
		'Sin tarjeta gráfica, KataGo calcula en el procesador: la red estándar sigue funcionando, la fuerte tarda entonces minutos en vez de segundos; mejor quédate con la estándar.',
	'replay.model.needsMeasured':
		'Medido en una AMD RX 7600 (8 GB): evaluar una partida entera 0,4 s con b6, 2 s con b18; 3.200 visitas 3 s y 23 s. En cuanto KataGo no tiene nada más que hacer, GoTV libera de nuevo la memoria gráfica.',
	'replay.model.own': 'Archivo propio',
	'replay.model.ownHint': 'una red de KataGo que ya tienes',
	'replay.model.chooseOwn': 'Elegir un archivo …',
	'replay.model.get': 'Descargar y usar · {size} MB',
	'replay.model.loading': 'Descargando el modelo',
	'replay.model.received': '{done} de {total} MB',
	'replay.model.cancel': 'Cancelar',
	'replay.model.failed': 'La descarga ha fallado. Inténtalo de nuevo o descarga el archivo a mano:',
	'replay.model.download': '1. Descargar ({size} MB)',
	'replay.model.choose': '2. Elegir el archivo …',
	'replay.model.active': 'En uso: {what}',
	'replay.model.kept': 'guardado en este dispositivo',
	'replay.model.saving': 'guardando – deja la ventana abierta …',
	'replay.model.opening': 'Abriendo el modelo guardado …',
	'replay.model.notKept': 'no guardado – solo hasta que cierres la página',
	'replay.model.remove': 'Borrar de este dispositivo',
	'replay.model.removeThis': 'Borrar {name} de este dispositivo',
	'replay.model.change': 'Cambiar el modelo',
	'replay.model.fold': 'Plegar',
	'replay.swing.toggle': '¿Dónde se pierden los puntos?',
	'replay.swing.running': 'KataGo compara los territorios …',
	'replay.swing.failed': 'La comparación ha fallado.',
	'replay.swing.result':
		'Rojo: aquí {game} pierde territorio frente a {best}. Verde: aquí {game} gana.',
	'replay.swing.none': '{game} y {best} llevan casi a los mismos territorios.',
	'replay.swing.optionGame': 'Partida {point}',
	'replay.swing.compareWith': 'Comparar con la mejor jugada de KataGo:',
	'replay.swing.updating': '(se actualiza con la búsqueda más profunda …)',
	'replay.swing.same':
		'La partida jugó la primera opción de KataGo: aquí no hay nada que comparar.',
	'replay.katago.savedEvaluation': 'Evaluación del {date} · modelo: {net}',
	'replay.katago.evaluateAgain': 'Evaluar de nuevo',
	'replay.katago.offHint':
		'funciona en el navegador, no se envía nada; muestra la evaluación y mejores jugadas solo cuando está activado',
	'replay.katago.evaluating': 'Evaluando la partida … jugada {done} de {total}',
	'replay.katago.checking':
		'Comprobando jugadas sospechosas con una búsqueda de KataGo … {done} de {total}',
	'replay.katago.evaluateGame': 'Evaluar toda la partida',
	'replay.katago.evaluationFailed': 'La evaluación falló: {error}',
	'replay.katago.evaluateHint':
		'Gráfico de probabilidad de victoria y los errores más graves; revela cómo fue la partida',
	'replay.katago.failed': 'KataGo no pudo analizar: {error}',
	'replay.katago.unknownError': 'error desconocido',
	'replay.katago.running': 'KataGo está pensando … (la primera vez se carga la red)',
	'replay.katago.expected': 'secuencia esperada {line}',
	'replay.katago.layLine': 'Añadir como variante',
	'replay.katago.startFailed': 'KataGo no pudo iniciarse',
	'replay.katago.analysisFailed': 'El análisis falló',

	// GameGraph
	'replay.graph.label': 'Probabilidad de victoria de Negro a lo largo de la partida',
	'replay.graph.valueText': 'Jugada {move}, Negro {percent} por ciento',
	'replay.graph.legend':
		'Negro por delante arriba, Blanco abajo · haz clic en el gráfico para saltar a una jugada · errores según la probabilidad de victoria perdida, puntos comprobados con una búsqueda de KataGo; la pequeña red incluida es imprecisa en las luchas de ko',
	'replay.graph.mistakesTitle': 'Errores decisivos:',
	'replay.graph.mistakeTitle':
		'Mostrar la posición antes de la jugada: allí KataGo muestra la mejor jugada',
	'replay.graph.mistake': 'Jugada {move} · {color} {point}: −{winRate}% · −{points} puntos',

	// RecentReplays
	'replay.recent.justEnded': 'Recién terminado: repasa las partidas',
	'replay.recent.title': 'Partidas de torneo de los últimos {months} meses',
	'replay.recent.replaySgf': 'Repasar SGF',
	'replay.recent.empty': 'No hay partidas de torneo de los últimos meses.',
	'replay.myKgs.title': 'Mis partidas en KGS',
	'replay.myKgs.note':
		'Tus últimas partidas terminadas – un clic abre una para analizarla con KataGo.',
	'replay.myKgs.against': 'contra {name}',
	'replay.myKgs.evaluated': {
		one: 'evaluada · 1 error tuyo',
		other: 'evaluada · {count} errores tuyos'
	},
	'replay.myKgs.colorBlack': 'con Negro',
	'replay.myKgs.all': 'Todas las partidas ({count})',
	'replay.myKgs.colorWhite': 'con Blanco',

	// RecentlyReplayed
	'replay.recently.title': 'Repasadas recientemente',
	'replay.classics.alphagoTitle': 'AlphaGo (2015–2017)',
	'replay.classics.historyTitle': 'Clásicos del período Edo',
	'replay.classics.alphagoNote':
		'Las partidas en las que un programa venció a los mejores jugadores del mundo.',
	'replay.classics.historyNote':
		'Partidas famosas de maestros japoneses de los siglos XVII al XIX.',
	'replay.classics.source': 'Solo las jugadas, de la colección de Andries Brouwer (CWI Ámsterdam):',
	'replay.classics.atMove': 'Jugada {move}',
	'replay.classics.openAt': 'Abrir en la jugada {move}',
	'replay.classics.openAtGame': 'Abrir {game} en la jugada {move}',
	'replay.classics.aboutFanHui': 'primera victoria de un programa contra un profesional',
	'replay.classics.aboutLeeSedol': 'DeepMind Challenge Match, partida {game}',
	'replay.classics.aboutKeJie': 'Future of Go Summit, partida {game}',
	'replay.classics.aboutZero': 'de la publicación de DeepMind en Nature',
	'replay.classics.aboutCastle': 'partida del castillo',
	'replay.classics.aboutHikaru': 'la partida de «Hikaru no Go»',
	'replay.classics.aboutBlood': 'la «partida del vómito de sangre»',
	'replay.classics.aboutEars': 'la «partida de las orejas rojas»',
	'replay.classics.aboutOta': 'del match a 30 partidas',
	'replay.recently.resume': 'continuar en la jugada {move}',
	'replay.recently.bookmarks': { one: '{count} marcador', other: '{count} marcadores' },

	// ReplayGameList
	'replay.archive.download': {
		one: 'Descargar la partida (ZIP)',
		other: 'Descargar las {count} partidas (ZIP)'
	},
	'replay.archive.loading': 'Cargando la partida {done} de {total} …',
	'replay.archive.done': 'Descargado: archivos SGF y la lista de partidas en un archivo ZIP.',
	'replay.archive.doneMissing': 'Descargado: faltan {games}, OGS no las entregó en este momento.',
	'replay.archive.error': 'OGS no entregó ninguna partida. Inténtalo de nuevo más tarde.',
	'replay.archive.source': 'Partidas de OGS (online-go.com), descargadas con GoTV.',
	'replay.archive.missingList': 'No cargadas: {games}',
	'replay.games.ogsUnreachable': 'OGS no disponible',
	'replay.games.hide': 'Ocultar partidas',
	'replay.games.replayCount': {
		one: 'Repasar {count} partida',
		other: 'Repasar {count} partidas'
	},
	'replay.games.replay': 'Repasar partidas',
	'replay.games.loading': 'Buscando las partidas en OGS …',
	'replay.games.error': 'No se pudieron cargar las partidas ({error}).',
	'replay.games.retry': 'Reintentar',
	'replay.games.none': 'Aún no se ha encontrado ninguna partida terminada.',

	// BackupPanel
	'replay.backup.favoriteChannels': {
		one: '{count} canal favorito',
		other: '{count} canales favoritos'
	},
	'replay.backup.favoriteEvents': {
		one: '{count} torneo favorito',
		other: '{count} torneos favoritos'
	},
	'replay.backup.games': { one: '{count} partida repasada', other: '{count} partidas repasadas' },
	'replay.backup.bookmarks': { one: '{count} marcador', other: '{count} marcadores' },
	'replay.backup.variationMoves': {
		one: '{count} jugada de variante',
		other: '{count} jugadas de variante'
	},
	'replay.backup.settings': { one: '{count} ajuste', other: '{count} ajustes' },
	'replay.backup.setting.design': 'diseño',
	'replay.backup.setting.tone': 'tono',
	'replay.backup.setting.font': 'fuente',
	'replay.backup.setting.language': 'idioma',
	'replay.backup.setting.countries': 'Países en el calendario',
	'replay.backup.setting.navOrder': 'menú',
	'replay.backup.setting.learnMenu': '«Aprender Go» en el menú',
	'replay.backup.setting.sounds': 'sonidos',
	'replay.backup.setting.stoneSound': 'sonido del clic de piedra',
	'replay.backup.setting.startSound': 'sonido de inicio de partida',
	'replay.backup.setting.messageSound': 'sonido de mensaje de chat',
	'replay.backup.setting.countdownSound': 'sonido de los últimos segundos',
	'replay.backup.setting.gameWindows': 'ventanas de partida',
	'replay.backup.setting.katago': 'KataGo',
	'replay.backup.noData': 'sin datos',
	'replay.backup.unknownDate': 'una fecha desconocida',
	'replay.backup.dateTime': '{date}, {time}',
	'replay.backup.noStorage': 'Este navegador no guarda ningún dato.',
	'replay.backup.saved': 'Copia de seguridad guardada: {summary}.',
	'replay.backup.unreadable': 'No se pudo leer el archivo.',
	'replay.backup.full':
		'El almacenamiento de este navegador está lleno. No se ha restaurado nada, tus datos de aquí no han cambiado.',
	'replay.backup.restored': 'Copia de seguridad restaurada. GoTV se está recargando …',
	'replay.backup.nothingNew': 'No hay nada que restaurar: estos datos ya están aquí.',
	'replay.backup.title': 'Mis datos',
	'replay.backup.hint':
		'Favoritos, partidas repasadas con marcadores y variantes, ajustes: solo en este navegador. Con un archivo de copia de seguridad puedes llevarlos a otro dispositivo.',
	'replay.backup.save': 'Guardar copia de seguridad',
	'replay.backup.load': 'Restaurar copia de seguridad …',
	'replay.backup.skipped': 'No restaurado (dañado o demasiado grande): {keys}',
	'replay.backup.pending': 'Copia de seguridad del {date}: {summary}.',
	'replay.backup.restoreHint':
		'Restaurar solo añade: lo que ya está guardado aquí se mantiene; para la misma partida gana el estado más reciente.',
	'replay.backup.restore': 'Restaurar',
	'replay.backup.fileName': 'gotv-backup-{date}.json',
	'replay.backup.errorNotJson': 'El archivo no es una copia de seguridad de GoTV (no es JSON).',
	'replay.backup.errorFormat': 'El archivo no es una copia de seguridad de GoTV.',
	'replay.backup.errorVersion':
		'La copia de seguridad procede de una versión más reciente de GoTV. Actualiza GoTV.',
	'replay.backup.errorEmpty': 'La copia de seguridad no contiene datos.',
	'replay.backup.errorTooBig': 'La copia de seguridad es demasiado grande.',
	'replay.train.title': 'Encontrar las jugadas',
	'replay.train.introEvery':
		'Adivina cada jugada del bando elegido, el otro bando juega solo. KataGo valora cada una de tus jugadas.',
	'replay.train.introKey':
		'KataGo busca las posiciones donde una jugada fue claramente la mejor – cualquier otra comprobada al menos 3 puntos peor. Luego la encuentras tú.',
	'replay.train.sourceLabel': 'Modo',
	'replay.train.source.every': 'Cada jugada',
	'replay.train.source.key': 'Jugadas clave',
	'replay.train.targetLabel': 'Acierto si es',
	'replay.train.target.game': 'La jugada de la partida',
	'replay.train.target.kataGo': 'La jugada de KataGo',
	'replay.train.target.either': 'Cualquiera de las dos',
	'replay.train.sideLabel': 'Bando',
	'replay.train.side.black': 'Negro',
	'replay.train.side.white': 'Blanco',
	'replay.train.side.both': 'Ambos',
	'replay.train.startHere': 'Practicar desde aquí',
	'replay.train.fromStart': 'Practicar desde el principio',
	'replay.train.search': 'Buscar ejercicios',
	'replay.train.paused': 'Tu partida ha comenzado – el entrenamiento ha terminado. ¡Suerte!',
	'replay.train.blocked': 'No para una partida que sigue en curso.',
	'replay.train.empty': 'Esta partida no tiene jugadas.',
	'replay.train.searching':
		'KataGo busca ejercicios … {done} de {total} posiciones, {found} encontrados',
	'replay.train.ask': 'Jugada {move}: juega {color} – pon tu jugada en el tablero.',
	'replay.train.askTask':
		'Ejercicio {number} · jugada {move}: juega {color} – encuentra la mejor jugada.',
	'replay.train.black': 'Negro',
	'replay.train.white': 'Blanco',
	'replay.train.skip': 'Saltar',
	'replay.train.skippedAnswer': 'Saltado – la partida jugó {game}.',
	'replay.train.judging': 'KataGo comprueba si tu jugada cuenta …',
	'replay.train.hitGame': '¡Acierto – {point} es la jugada de la partida!',
	'replay.train.hitKataGo': '¡Acierto – {point} es tan buena como la mejor jugada de KataGo!',
	'replay.train.hitNear': 'Acierto – {point} es casi tan buena como la mejor jugada de KataGo.',
	'replay.train.beatsGame': 'Mejor que en la partida – KataGo conoce una jugada aún más fuerte.',
	'replay.train.miss': 'Fallo – la partida jugó {game}.',
	'replay.train.missKataGo': 'Fallo – KataGo recomienda {best}, la partida jugó {game}.',
	'replay.train.ratingPending': 'KataGo valora tu jugada …',
	'replay.train.ratingFailed': 'KataGo no pudo valorar tu jugada.',
	'replay.train.retry': 'Valorar de nuevo',
	'replay.train.ratingBest':
		'Tu jugada {point} es la mejor jugada de KataGo – probabilidad de ganar {win} %.',
	'replay.train.rating':
		'Tu jugada {point}: probabilidad de ganar {win} % ({drop} puntos porcentuales menos), {points} puntos por detrás de la mejor jugada de KataGo {best}.',
	'replay.train.vsGameBetter': '¡{points} puntos mejor que la jugada de la partida {game}!',
	'replay.train.vsGameWorse': '{points} puntos peor que la jugada de la partida {game}.',
	'replay.train.vsGameEqual': 'Más o menos tan buena como la jugada de la partida {game}.',
	'replay.train.showLine': 'Mostrar la secuencia:',
	'replay.train.line.own': 'Tu jugada',
	'replay.train.line.game': 'Partida',
	'replay.train.line.best': 'KataGo',
	'replay.train.estimate': 'Valores de búsquedas separadas – pueden variar alrededor de un punto.',
	'replay.train.next': 'Siguiente',
	'replay.train.nextTask': 'Siguiente ejercicio',
	'replay.train.waiting': 'El otro bando juega …',
	'replay.train.done': 'Hecho – fin de esta fase.',
	'replay.train.noTasks':
		'KataGo no encontró aquí ninguna posición con una jugada claramente mejor.',
	'replay.train.waitTask': 'El siguiente ejercicio llega en cuanto KataGo lo encuentre …',
	'replay.train.score': '{hits} de {total} acertadas ({percent} %)',
	'replay.train.skipped': '{count} saltadas',
	'replay.train.again': 'Otra vez',
	'replay.train.stop': 'Terminar el entrenamiento',
	'replay.train.eta': '· quedan unos {minutes} min',
	'replay.train.noQuestion':
		'Aún no hay ejercicio – KataGo sigue buscando (progreso en «Encontrar las jugadas»). Para adivinar ya, elige «Cada jugada».',
	'replay.train.backFirst':
		'Prueba más jugadas en la posición del ejercicio: «Volver a la posición inicial».',
	'replay.train.tryMore':
		'¿Encuentras una jugada aún mejor? Haz clic en el tablero, KataGo valora cada una. Solo cuenta tu primera respuesta.',
	'replay.train.tries': 'Tus jugadas',
	'replay.train.tryLine': 'Mostrar la secuencia de esta jugada',
	'replay.train.tryBetterThanGame': 'mejor que la partida',
	'replay.train.found': 'Encontrada: {point} es tan buena como la mejor jugada de KataGo.',
	'replay.train.foundChecked':
		'Encontrada: {point} – comprobada con más profundidad de cálculo, tan buena como la mejor jugada de KataGo o mejor.',
	'replay.train.hintArea': 'Pista: zona',
	'replay.train.hintCandidates': 'Pista: tres candidatas',
	'replay.train.reveal': 'Mostrar la solución',
	'replay.train.backToQuestion': 'Volver a la posición inicial',
	'replay.train.ratingHidden':
		'Tu jugada {point}: probabilidad de ganar {win} % ({drop} puntos porcentuales menos), {points} puntos por detrás de la mejor jugada de KataGo.',
	'replay.train.pressNext': 'El botón en «Encontrar las jugadas» lleva a la siguiente pregunta.',
	'replay.train.concealed': 'Mientras practicas, KataGo queda oculto para no delatar la respuesta.',
	'replay.drill.start': 'Practicar los errores ({count})',
	'replay.drill.startHint':
		'GoTV muestra la posición antes de cada error: tú buscas la mejor jugada.',
	'replay.drill.title': 'Ejercicio {number} de {count}',
	'replay.drill.task':
		'Juega {color} (jugada {move}). Aquí la partida perdió {lost} puntos: busca una jugada mejor y colócala en el tablero.',
	'replay.drill.back': 'Volver al ejercicio',
	'replay.drill.revealButton': 'Mostrar la solución',
	'replay.drill.checking': 'KataGo está comprobando tu jugada …',
	'replay.drill.verdict.best': '¡Muy bien: tan buena como la mejor jugada de KataGo!',
	'replay.drill.verdict.good': 'Bien: solo {points} puntos peor que la mejor jugada de KataGo.',
	'replay.drill.verdict.better':
		'Mejor que en la partida: {points} puntos perdidos en lugar de {lost}.',
	'replay.drill.verdict.notBetter':
		'No es mejor que en la partida: {points} puntos perdidos (partida: {lost}).',
	'replay.drill.verdict.gameMove': 'Esa fue la jugada de la partida: {lost} puntos perdidos.',
	'replay.drill.reveal': 'En la partida se jugó {played}, KataGo propone {best}.',
	'replay.drill.revealPlayed': 'En la partida se jugó {played}.',
	'replay.drill.again': 'Otra vez',
	'replay.drill.next': 'Siguiente ejercicio',
	'replay.drill.end': 'Dejar de practicar',
	'replay.katago.boardValues': 'Valores en el tablero',
	'replay.katago.boardValuesHint':
		'Muestra en los círculos la probabilidad de ganar y la ventaja del jugador que mueve; desactivado: los puestos 1–5',
	'replay.katago.winRateFor': 'Probabilidad de ganar de {color} {winRate}',
	'replay.katago.ownership': 'Mapa de territorio',
	'replay.katago.ownershipHint':
		'Sombrea cada punto según quién lo posee al final según KataGo – cuanto mayor el cuadrado, más seguro; las piedras muertas llevan un cuadrado con borde rojo',
	'replay.katago.tool': 'Clic en el tablero:',
	'replay.katago.toolPlay': 'Jugar una jugada',
	'replay.katago.toolRate': 'Evaluar una jugada',
	'replay.katago.toolRegion': 'Elegir una zona',
	'replay.katago.toolRateHint': 'Haz clic en un punto libre: KataGo evalúa exactamente esa jugada.',
	'replay.katago.toolRegionHint':
		'Haz clic en dos esquinas opuestas: KataGo busca solo dentro de esa zona.',
	'replay.katago.region': 'Solo la zona {from}–{to}',
	'replay.katago.regionClear': 'Quitar zona ×',
	'replay.katago.regionRunning': 'Analizando la zona …',
	'replay.katago.rated':
		'Evaluada: {point} · {color} {winRate} · {points} puntos por detrás de {best}',
	'replay.katago.continue': 'Seguir calculando',
	'replay.katago.continueHint':
		'KataGo sigue analizando la posición mostrada (hasta 12 800 visitas); los valores se vuelven más precisos. Mantiene ocupado el ordenador.',
	'replay.katago.continuing': 'sigue calculando …',
	'replay.katago.continuePaused': 'en pausa mientras GoTV está en segundo plano',
	'replay.katago.continuePausedOwnGame': 'en pausa mientras dure tu partida',
	'replay.graph.summary': {
		one: '{count} error, {points} puntos en total',
		other: '{count} errores, {points} puntos en total'
	},
	'replay.graph.previousMistake': '‹ Error anterior',
	'replay.graph.nextMistake': 'Error siguiente ›',
	'replay.graph.previousMistakeKey': 'Tecla Re Pág',
	'replay.graph.nextMistakeKey': 'Tecla Av Pág',
	'replay.tree.label': 'Árbol de la partida: partida y variantes',
	'replay.tree.suggestion':
		'Sugerencia de KataGo {rank}, jugada {move} – un clic coloca la variante',
	'replay.tree.resize':
		'Altura del árbol – arrastra o usa las flechas, Fin = alineado con el tablero',
	'replay.katago.layLineAt': 'Colocar la variante {rank} ({point})',
	'replay.katago.split': 'Ancho de la lista de KataGo y del árbol – arrastra o usa las flechas',
	'replay.katago.splitValue': 'Lista {percent} %',
	'replay.tree.zoomSlider': 'Tamaño de las piedras en el árbol',
	'replay.tree.heightPx': '{height} píxeles',
	'replay.tree.heightLevel': '{height} píxeles, alineado con el tablero',
	'replay.tree.resizeHint': 'Arrastrar: altura del árbol – se ajusta al borde inferior del tablero',
	'replay.tree.zoom': 'Tamaño de las piedras en el árbol',
	'replay.tree.zoomIn': 'Árbol más grande (también Ctrl + rueda)',
	'replay.tree.zoomOut': 'Árbol más pequeño (también Ctrl + rueda)',
	'replay.tree.keys':
		'Árbol de la partida – Tab para entrar, ↑/↓ cambia de variante, ←/→ jugada anterior/siguiente',
	'replay.tree.markMistake': 'error confirmado',
	'replay.tree.markComment': 'comentario',
	'replay.tree.markBookmark': 'marcador',
	'replay.tree.start': 'Inicio',
	'replay.tree.move': 'Jugada {move}, {color}',
	'replay.graph.confirmedTitle': {
		one: 'Errores confirmados (KataGo revisó con búsqueda la jugada más sospechosa):',
		other: 'Errores confirmados (KataGo revisó con búsqueda las {count} jugadas más sospechosas):'
	},
	'replay.graph.checkedNone': {
		one: 'La jugada revisada no perdió 2 puntos o más.',
		other: 'Ninguna pérdida de 2 puntos o más confirmada entre las {count} jugadas revisadas.'
	},
	'replay.graph.nothingChecked': 'Ninguna jugada destacó: KataGo no tuvo nada que revisar.',
	'replay.moments.title': 'Momento de aprendizaje {number} de {count}',
	'replay.moments.start': 'Repaso – 3 momentos de aprendizaje:',
	'replay.moments.side.black': {
		one: 'Negras ({count})',
		other: 'Negras ({count})'
	},
	'replay.moments.side.white': {
		one: 'Blancas ({count})',
		other: 'Blancas ({count})'
	},
	'replay.moments.side.both': {
		one: 'Ambos ({count})',
		other: 'Ambos ({count})'
	},
	'replay.moments.startHint':
		'los errores confirmados más costosos: primero juega tu jugada, luego compara la partida y KataGo, luego guárdala para repetirla',
	'replay.moments.compare': 'Comparar:',
	'replay.moments.showGame': 'Mostrar la partida',
	'replay.moments.showKataGo': 'Mostrar KataGo',
	'replay.moments.gameLine': 'Partida: {moves}',
	'replay.moments.kataGoLine': 'KataGo: {moves}',
	'replay.moments.keep': 'Guardar para repetir',
	'replay.moments.kept': 'Guardado ✓ – dejar de guardar',
	'replay.moments.done': {
		one: 'Repaso terminado: {count} momento de aprendizaje, {kept} guardado(s).',
		other: 'Repaso terminado: {count} momentos de aprendizaje, {kept} guardado(s).'
	},
	'replay.moments.keptTitle': 'Guardado para repetir:',
	'replay.moments.keptEntry': 'Jugada {move} · {color} · −{points}',
	'replay.moments.forget': 'Dejar de guardar la jugada {move}',
	'replay.training.dueCounts': 'los números: pendientes hoy',
	'replay.training.startRound': 'Empezar a practicar',
	'replay.training.roundAll': {
		one: 'Esta sesión: 1 ejercicio pendiente de todas las fases.',
		other: 'Esta sesión: {count} ejercicios pendientes de todas las fases.'
	},
	'replay.training.roundOpening': {
		one: 'Esta sesión: 1 ejercicio de apertura pendiente.',
		other: 'Esta sesión: {count} ejercicios de apertura pendientes.'
	},
	'replay.training.roundMiddle': {
		one: 'Esta sesión: 1 ejercicio de medio juego pendiente.',
		other: 'Esta sesión: {count} ejercicios de medio juego pendientes.'
	},
	'replay.training.roundEndgame': {
		one: 'Esta sesión: 1 ejercicio de yose pendiente.',
		other: 'Esta sesión: {count} ejercicios de yose pendientes.'
	},
	'replay.training.stateLabel': 'Progreso',
	'replay.training.state.all': 'Todos',
	'replay.training.state.new': 'Nuevo',
	'replay.training.state.repeat': 'Repetir',
	'replay.training.state.known': 'Lo sé',
	'replay.training.dueOn': 'otra vez el {day}',
	'replay.training.practiseSelection': {
		one: 'Practicar este ejercicio',
		other: 'Practicar estos {count} ejercicios'
	},
	'replay.training.record': 'practicado {practised}× · acertado {hits}×',
	'replay.training.teacherPick': 'Practicar: {phase}',
	'replay.training.roundPhase': '{phase}: {hits} de {total} acertados',
	'replay.training.teacher':
		'Entrenador – tu fase más floja: {phase}. Últimamente, {hits} de {practised} posiciones resueltas a la primera.',
	'replay.training.unrated': '{count}× sin valorar',
	'replay.import.title': 'Partidas importadas',
	'replay.import.hint':
		'Archivos SGF de tus partidas en OGS, Fox o en el club, o una partida de KGS terminada de otro jugador para aprender. Los archivos se quedan en tu dispositivo.',
	'replay.import.files': 'Elegir archivos …',
	'replay.import.folder': 'Elegir una carpeta …',
	'replay.import.drop': 'o arrástralos aquí',
	'replay.import.reading': 'Leyendo los archivos …',
	'replay.import.files.count': { one: '1 archivo', other: '{count} archivos' },
	'replay.import.ready': '{count} evaluable(s)',
	'replay.import.done': '{count} ya evaluado(s)',
	'replay.import.twice': '{count} repetido(s)',
	'replay.import.unfinished': '{count} sin resultado final',
	'replay.import.broken': '{count} ilegible(s)',
	'replay.import.choice': '¿Qué tipo de partida es {game}?',
	'replay.import.choice.mine-black': 'Mi partida – yo era Negro ({black})',
	'replay.import.choice.mine-white': 'Mi partida – yo era Blanco ({white})',
	'replay.import.choice.study-both': 'Material de estudio – ambos colores',
	'replay.import.choice.study-black': 'Material de estudio – Negro ({black})',
	'replay.import.choice.study-white': 'Material de estudio – Blanco ({white})',
	'replay.import.choiceHint':
		'Tus partidas cuentan en «Adónde van tus puntos», el material de estudio solo como ejercicios. GoTV recuerda tus nombres y te reconoce la próxima vez.',
	'replay.import.start': { one: 'Evaluar 1 partida', other: 'Evaluar {count} partidas' },
	'replay.import.cancel': 'Cancelar',
	'replay.import.running': 'Partida {game} de {total}: {name}',
	'replay.import.evaluated': {
		one: '1 partida importada evaluada.',
		other: '{count} partidas importadas evaluadas.'
	},
	'replay.import.sourceLabel': 'Origen',
	'replay.import.source.own': 'Partidas propias',
	'replay.import.source.material': 'Material de estudio',
	'replay.import.empty': '{count} sin jugadas',
	'replay.import.skippedList': 'Archivos omitidos',
	'replay.import.why.unfinished': 'sin resultado final en el archivo (RE: {result})',
	'replay.import.why.empty': 'sin jugadas – nada que evaluar (resultado: {result})',
	'replay.import.why.broken': 'archivo SGF ilegible',
	'replay.import.why.twice': 'elegido dos veces',
	'replay.import.why.done': 'ya evaluado',
	'replay.import.why.ready': 'evaluable',
	'replay.import.confirm': 'La partida ha terminado – evaluarla de todos modos',
	'replay.import.limit':
		'Se evalúan los primeros {count} de {total}; después vuelve a elegir los archivos, GoTV se salta los ya evaluados.',
	'replay.import.large': '{count} demasiado grande(s)',
	'replay.import.unread': '{count} sin leer (máximo 200 a la vez)',
	'replay.import.why.large': 'demasiado grande para una partida (más de 1 MB)',
	'replay.import.source': 'importación SGF',
	'replay.import.list.title': 'Partidas importadas ({count})',
	'replay.import.list.own': 'Partida propia ({color}) · importación SGF',
	'replay.import.list.material': 'Material de estudio · importación SGF',
	'replay.import.list.open': 'Abrir',
	'replay.import.list.save': 'Guardar SGF',
	'replay.import.list.noCopy': 'No hay copia en GoTV: vuelve a elegir el archivo y se añadirá.',
	'replay.import.list.remove': 'Quitar del entrenamiento …',
	'replay.import.list.removeWhat':
		'Se quitarán: {count} ejercicio(s) de esta partida con su progreso, su evaluación y su línea en «Adónde van tus puntos». Se conservan las posiciones guardadas a mano, la copia de GoTV y el archivo de tu ordenador.',
	'replay.import.list.removeYes': 'Quitar',
	'replay.import.takeOver': { one: 'Solo añadir', other: 'Solo añadir ({count})' },
	'replay.import.openFolder': 'Abrir la carpeta de importación',
	'replay.import.folderHint':
		'Aquí están tus partidas importadas. Los archivos SGF que copies tú mismo en ella aparecen en la lista de abajo.',
	'replay.import.folderFailed': 'No se pudo abrir la carpeta.',
	'replay.import.list.notYet': 'Aún sin evaluar · importación SGF',
	'replay.import.list.noCopyShort': 'sin copia en GoTV',
	'replay.import.list.exercises': { one: '1 ejercicio', other: '{count} ejercicios' },
	'replay.import.list.evaluateNew': {
		one: 'Evaluar 1 partida aún sin evaluar …',
		other: 'Evaluar {count} partidas aún sin evaluar …'
	},
	'replay.import.list.delete': 'Borrar la copia SGF …',
	'replay.import.list.deleteWhat':
		'Se borrará la copia de esta partida en GoTV. La evaluación y los ejercicios siguen en el entrenamiento; un archivo en otro lugar de tu ordenador también se conserva.',
	'replay.import.list.deleteYes': 'Borrar la copia',
	'replay.import.adopt.button': 'Añadir a las partidas importadas',
	'replay.import.adopt.what': '¿Qué tipo de partida es?',
	'replay.import.adopt.confirm': 'Añadir',
	'replay.import.adopt.done': 'Añadida como «{name}».',
	'replay.import.adopt.already': 'Ya importada («{name}»).',
	'replay.import.adopt.toList': 'Ir a las partidas importadas',
	'replay.import.adopt.failed': 'No se pudo guardar la copia.',
	'replay.train.stepLabel': 'Jugada a jugada',
	'replay.train.stepBack': 'Una jugada menos',
	'replay.train.stepNext': 'Una jugada más',
	'replay.train.stepOf': '{shown} de {total}',
	'replay.train.stepAll': 'Secuencia completa',
	'replay.train.swing': '¿Dónde gana territorio la mejor jugada?',
	'replay.train.swingRunning': 'KataGo compara los territorios …',
	'replay.train.swingReady':
		'Rojo: aquí tu jugada pierde territorio frente a la mejor de KataGo, verde: aquí gana.',
	'replay.train.swingNone':
		'Casi no hay diferencia de territorio: la mejor jugada actúa en otro aspecto (fuerza, sente).',
	'replay.train.swingFailed': 'La comparación ha fallado.',
	'replay.training.roundMix':
		'Esta sesión · {parts} – primero los que llevan más tiempo pendientes.',
	'replay.training.roundPart': '{count}× {phase}',
	'replay.import.list.deleteFailed': 'No se pudo borrar la copia.',
	'replay.import.notKept': {
		one: 'No se pudo guardar 1 archivo (¿almacenamiento lleno?).',
		other: 'No se pudieron guardar {count} archivos (¿almacenamiento lleno?).'
	},
	'replay.train.unratedSelf':
		'KataGo no pudo valorarla: «Lo sé» o «Repetir más tarde», ahora decides tú.',
	'replay.repeat.notSaved': {
		one: 'No se pudo guardar 1 respuesta (¿almacenamiento lleno?): ese ejercicio vuelve como antes.',
		other:
			'No se pudieron guardar {count} respuestas (¿almacenamiento lleno?): esos ejercicios vuelven como antes.'
	},
	'replay.import.inFolder': 'ya en «Partidas importadas»',
	'replay.train.removeTry': 'Quitar el intento {point}',
	'replay.train.continueTry': 'Seguir con {point}',
	'replay.train.labMove': 'Laboratorio',
	'replay.train.labUnrated': 'sin valorar',
	'replay.train.labRating':
		'probabilidad de ganar {percent} %, {points} puntos por detrás de la mejor jugada de KataGo',
	'replay.train.hintsHide': 'Ocultar la pista',
	'replay.train.hintsShow': 'Mostrar la pista',
	'replay.train.undo': 'Deshacer la jugada',
	'replay.train.restart': 'Reiniciar los intentos',
	'replay.train.prevTask': '‹ Ejercicio anterior',
	'replay.training.pageTitle': 'Entrenar con KataGo – GoTV',
	'replay.training.intro':
		'Aprende de tus propias partidas: KataGo busca tus errores, tú encuentras la mejor jugada.',
	'replay.training.mixed': 'Todas las fases',
	'replay.training.phase': 'Fase de la partida',
	'replay.training.noTasks':
		'Aún no hay ejercicios. Créalos a partir de tus partidas o guarda una posición para repetir al repasar una partida.',
	'replay.training.noneInPhase': 'Aquí no hay nada pendiente hoy.',
	'replay.training.how':
		'Ves la posición antes de tu error y buscas la mejor jugada. Lo que ya sabes queda hecho; el resto vuelve a aparecer.',
	'replay.training.makeTitle': 'Mis partidas en KGS',
	'replay.training.makeHint':
		'KataGo busca los errores en tus últimas partidas de KGS terminadas. Los más costosos se convierten en ejercicios, tres como máximo por partida. Cada partida se descarga una vez, se evalúa una vez y se guarda. Solo empieza cuando haces clic.',
	'replay.training.make': 'Crear ejercicios con mis partidas',
	'replay.training.allDone': 'Todo evaluado',
	'replay.training.noGames': 'En tu archivo de KGS aún no hay ninguna partida pública terminada.',
	'replay.training.login': 'Inicia sesión en KGS para ver aquí tus partidas nuevas.',
	'replay.training.desktopOnly':
		'Los ejercicios de tus partidas de KGS están en la app de escritorio. Las posiciones guardadas al repasar también puedes practicarlas aquí.',
	'replay.training.running': 'Partida {game} de {total}: contra {name}',
	'replay.training.stop': 'Detener',
	'replay.training.stopHint': 'Las partidas ya evaluadas se conservan, el resto sigue más tarde.',
	'replay.training.stopped': 'Detenido.',
	'replay.training.stoppedOwnGame': 'Detenido porque ha empezado tu propia partida.',
	'replay.training.ownGame': 'KataGo no calcula durante tu propia partida.',
	'replay.training.netHint':
		'Cada partida se evalúa una sola vez. El modelo fuerte encuentra tus errores con más fiabilidad: mejor cárgalo antes.',
	'replay.training.folder': 'Abrir la carpeta',
	'replay.training.folderHint': 'Aquí están tus partidas descargadas como archivos SGF.',
	'replay.training.folderFailed': 'No se pudo abrir la carpeta.',
	'replay.training.statsTitle': 'Adónde van tus puntos',
	'replay.training.perGame': 'Partida a partida',
	'replay.training.gameRow': '{date} · {name}',
	'replay.training.trend':
		'Pérdida en una partida típica: {recent} puntos últimamente, {before} antes (cada vez {count} partidas en 19×19 con la misma red).',
	'replay.training.statsNote':
		'Solo cuentan los errores de 2 puntos o más que KataGo confirmó con una búsqueda.',
	'replay.training.toGame': 'Ir a la partida',
	'replay.training.more': {
		one: 'Evaluar 1 partida nueva',
		other: 'Evaluar {count} partidas nuevas'
	},
	'replay.training.otherNet': {
		one: 'Evaluar de nuevo 1 partida con {net}',
		other: 'Evaluar de nuevo {count} partidas con {net}'
	},
	'replay.training.added': { one: '1 ejercicio nuevo.', other: '{count} ejercicios nuevos.' },
	'replay.training.statsOf': { one: '1 partida evaluada.', other: '{count} partidas evaluadas.' },
	'replay.training.allTasks': {
		one: 'Todos los ejercicios ({count})',
		other: 'Todos los ejercicios ({count})'
	},
	'replay.training.today': 'última vez hoy a las {time}',
	'replay.training.onDay': 'última vez el {day} a las {time}',
	'replay.training.howMany': 'Últimas partidas:',
	'replay.training.state': '{done} de {total} partidas evaluadas',
	'replay.training.noPace': 'GoTV muestra cuánto tarda después de la primera partida.',
	'replay.training.stopping': 'Deteniendo …',
	'replay.training.elsewhere': 'Otra ventana de GoTV está evaluando partidas.',
	'replay.training.thisPractise': 'Practicar mis errores',
	'replay.training.thisPractiseCount': 'Practicar mis errores ({count})',
	'replay.training.thisNone': 'Ningún error de 2 puntos o más',
	'replay.training.thisRunning': 'KataGo busca tus errores …',
	'replay.training.thisDone': 'En el entrenamiento',
	'replay.training.thisFailed': 'Ahora no ha funcionado: inténtalo más tarde.',
	'replay.training.fetching': 'descargando de KGS …',
	'replay.training.evaluating': 'KataGo está calculando …',
	'replay.training.seconds': 'unos {count} segundos',
	'replay.training.secondsLeft': 'quedan unos {count} segundos',
	'replay.training.minutes': { one: 'alrededor de 1 minuto', other: 'unos {count} minutos' },
	'replay.training.left': {
		one: 'queda alrededor de 1 minuto',
		other: 'quedan unos {count} minutos'
	},
	'replay.training.newsGames': {
		one: '1 partida nueva por evaluar',
		other: '{count} partidas nuevas por evaluar'
	},
	'replay.training.newsDue': {
		one: '1 ejercicio pendiente',
		other: '{count} ejercicios pendientes'
	},
	'replay.training.phaseTasks': 'Ejercicios: {phase} ({count})',
	'replay.training.cpuHint':
		'Aquí KataGo funciona en el procesador. Quédate con el modelo estándar: b18 sería demasiado lento.',
	'replay.training.full':
		'El almacenamiento del navegador está lleno. Esta partida no se ha guardado, las anteriores sí. Borra ejercicios antiguos o haz una copia de seguridad de tus datos.',
	'replay.repeat.skip': 'Siguiente ejercicio ›',
	'replay.repeat.title': 'Practicar hoy',
	'replay.repeat.info': 'Tus errores guardados · busca la jugada de KataGo',
	'replay.repeat.ask':
		'Ejercicio {number} de {total}: jugada {move}, juega {color} – ¿encuentras algo mejor que la partida?',
	'replay.repeat.how': 'Al siguiente ejercicio – esta jugada:',
	'replay.repeat.howLast': 'Terminar la ronda – esta jugada:',
	'replay.repeat.hits': '{hits} de {total} aciertos hasta ahora',
	'replay.repeat.again': 'Repetir más tarde',
	'replay.repeat.known': 'Lo sé',
	'replay.repeat.start': {
		one: 'Practicar {count} ejercicio',
		other: 'Practicar {count} ejercicios'
	},
	'replay.repeat.due': {
		one: '{count} pendiente',
		other: '{count} pendientes'
	},
	'replay.repeat.noneDue': 'Hoy no hay nada pendiente.',
	'replay.repeat.progress': 'Ejercicio {number} de {total}',
	'replay.repeat.finished': 'Hecho.',
	'replay.repeat.summary': 'Lo sé: {known} · vuelve: {again}',
	'replay.repeat.end': 'Volver a la lista',
	'replay.moments.listTitle': 'Todos los ejercicios',
	'replay.moments.noAddress':
		'Esta entrada antigua no tiene dirección ni posición guardada: solo se abre si vuelves a cargar tú mismo la partida.',
	'replay.moments.next': 'Siguiente momento',
	'replay.moments.end': 'Terminar el repaso',
	'replay.graph.mode': 'La curva muestra',
	'replay.graph.modeWinRate': 'Probabilidad de ganar',
	'replay.graph.modePoints': 'Puntos',
	'replay.graph.legendPoints':
		'Ventaja en puntos: arriba Negras por delante, abajo Blancas, escala ±{scale} · un clic salta a la jugada · media de dos jugadas, porque la red sola sobrevalora al bando que mueve en los combates',
	'replay.tablet.tree': 'Árbol de la partida',
	'replay.tablet.tapAgain':
		'Esta es la secuencia esperada de KataGo: toca otra vez para jugar la jugada.',
	'replay.tablet.options': 'Ajustes (visitas, red, clic en el tablero)'
};
