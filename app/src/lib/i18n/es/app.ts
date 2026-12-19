import type { app as de } from '../de/app.ts';
import type { PartialTranslation } from '../types.ts';

// Spanish, machine-translated from en/app.ts (not proofread).
export const app: PartialTranslation<typeof de> = {
	// Navigation (routes/+layout.svelte)
	'app.nav.live': 'En directo',
	'app.nav.calendar': 'Calendario',
	'app.nav.channels': 'Canales',
	'app.nav.replay': 'Repasar',
	'app.nav.training': 'Entrenar con KataGo',
	'app.nav.learn': 'Aprender Go',
	'app.nav.watch': 'Observar',
	'app.nav.play': 'Jugar',
	'app.nav.chat': 'Chat',
	'app.nav.search': 'Buscar',
	'app.nav.liveNow': 'hay una retransmisión en este momento',
	'app.layout.home': 'GoTV, a En directo',
	'app.layout.areas': 'Secciones',
	'app.layout.login': 'Iniciar sesión',
	'app.layout.settings': 'Ajustes',
	'app.layout.github': 'GoTV en GitHub',
	'app.layout.mainGone': 'La ventana principal de GoTV está cerrada: tu partida continúa aquí.',
	'app.layout.openMain': 'Abrir ventana principal',
	'app.layout.openProject':
		'Un proyecto abierto: allí son bienvenidos los informes de errores y las ideas.',

	// HomeScreenHint (web version on iPad and iPhone)
	'app.homeHint.title': 'GoTV como app',
	'app.homeHint.text':
		'Toca Compartir {icon} y luego “Añadir a pantalla de inicio”. GoTV se abrirá entonces como una app, sin barra de direcciones.',
	'app.homeHint.close': 'Cerrar aviso',

	// Live (routes/+page.svelte)
	'app.live.pageTitle': 'En directo – GoTV',
	'app.live.streamFromChat': 'Stream desde el chat',
	'app.live.closeStream': 'Cerrar stream',
	'app.live.noKgsBoard': 'No hay ningún tablero de KGS vinculado a este stream.',
	'app.live.loading': 'Cargando retransmisiones …',
	'app.live.runningNow': 'Ahora en emisión',
	'app.live.countdown': 'en {clock}',
	'app.live.beginsAt': 'Empieza a las {time}',
	'app.refresh.button': 'Actualizar',
	'app.refresh.hint':
		'Vuelve a cargar las fechas y consulta la programación directamente en Twitch',
	'app.refresh.daily': 'Fechas de la recopilación diaria',
	'app.refresh.busy': 'Cargando las fechas …',
	'app.refresh.state': 'Actualizado: {day}, {time}',
	'app.refresh.today': 'hoy',
	'app.refresh.nothingNew': 'nada nuevo',
	'app.refresh.someTwitch': 'no todos los canales de Twitch han respondido',
	'app.refresh.noTwitch': 'Twitch no responde: fechas de la recopilación diaria',
	'app.refresh.failed': 'No ha funcionado. ¿Tienes conexión?',
	'app.refresh.added': { one: '{count} fecha nueva', other: '{count} fechas nuevas' },
	'app.live.noBroadcast': 'Ahora no hay ninguna retransmisión.',
	'app.live.calendarError': 'No se pudo cargar el calendario (events.json no disponible).',
	'app.live.nextEvent': 'Próximo evento:',
	'app.live.toCalendar': 'Ir al calendario',
	'app.live.onAirNow': 'Ahora en los canales (previsto):',
	'app.live.toChannels': 'Ir a los canales',

	// Kanäle, Nachspielen, Beobachten (pages)
	'app.channels.pageTitle': 'Canales – GoTV',
	'app.channels.title': 'Canales',
	'app.replay.pageTitle': 'Repasar – GoTV',
	'app.replay.title': 'Repasar',
	'app.replay.back': 'Volver',
	'app.watch.pageTitle': 'Observar – GoTV',
	'app.watch.title': 'Observar partidas',
	'app.myTeam.title': 'Mi equipo',
	'app.myTeam.howTo': 'Cómo funciona',
	'app.myTeam.howTo1': 'Marca “Activar la función de equipo”.',
	'app.myTeam.howTo2':
		'Añade jugadores: en Jugar haz clic en un desafío → “Añadir a NOMBRE a mi equipo”, o haz clic en un nombre (perfil) → “Añadir a mi equipo”. Los compañeros que no estén conectados se añaden a mano abajo.',
	'app.myTeam.howTo3':
		'Tu propio nombre forma parte: la cuenta de KGS con la que juegas para el equipo. Cuatro nombres en total, en cualquier orden.',
	'app.myTeam.howTo4':
		'El día de la jornada activa “Jornada” abajo: GoTV lleva entonces las partidas de tus compañeros a la vista de tableros en cuanto empiezan, solo mientras hayas iniciado sesión con uno de los cuatro nombres.',
	'app.myTeam.enable': 'Activar la función de equipo',
	'app.myTeam.enableHint':
		'Muestra “Añadir a mi equipo” en los desafíos y perfiles de jugadores, y aquí el interruptor “Jornada”. Si se desactiva, los nombres siguen guardados.',
	'app.myTeam.add': 'Añadir a mi equipo',
	'app.myTeam.remove': 'Quitar de mi equipo',
	'app.myTeam.addName': 'Añadir a {name} a mi equipo',
	'app.myTeam.removeName': 'Quitar a {name} de mi equipo',
	'app.myTeam.notMine':
		'No has iniciado sesión con un nombre de tu equipo: en ese caso GoTV no trae partidas.',
	'app.myTeam.player': 'Jugador {number}',
	'app.myTeam.invalid': 'No es un nombre de KGS válido (letras y cifras, como máximo 10): {names}',
	'app.myTeam.matchDay': 'Jornada: llevar las partidas a la vista de tableros automáticamente',
	'app.myTeam.matchDayHint':
		'Solo para hoy. Si la vista de tableros está cerrada, basta un clic en el aviso de arriba.',
	'app.myTeam.needsWindows':
		'Requiere “Abrir las partidas en su propia ventana” (ajustes, más abajo).',
	'app.myTeam.matchDayOn': 'Jornada',
	'app.myTeam.waiting': {
		one: 'Tu equipo está jugando: 1 tablero nuevo',
		other: 'Tu equipo está jugando: {count} tableros nuevos'
	},
	'app.myTeam.open': 'A la vista de tableros',
	'app.myTeam.dismiss': 'No traer',
	'app.myTeam.full': {
		one: 'La vista de tableros está llena: falta 1 tablero.',
		other: 'La vista de tableros está llena: faltan {count} tableros.'
	},
	'app.myTeam.notifyTitle': '{name} está jugando ahora en KGS',
	'app.myTeam.notifyBody': 'Tu equipo: haz clic en “A la vista de tableros” en GoTV',

	// Spielen (routes/spielen)
	'app.play.pageTitle': 'Jugar – GoTV',
	'app.play.title': 'Jugar',
	'app.play.createChallenge': 'Crear desafío',
	'app.play.challenge': 'Desafío',
	'app.play.loadingChallenge': 'Cargando desafío …',
	'app.play.unfinished': 'Partidas sin terminar',
	'app.play.resumeTitle': 'Partida sin terminar',
	'app.play.openChallenges': 'Desafíos abiertos',

	// Konto (routes/konto)
	'app.account.pageTitle': 'Cuenta – GoTV',
	'app.account.title': 'Cuenta',
	'app.account.loggedIn': 'Sesión iniciada en KGS',
	'app.account.viewProfile': 'Ver perfil',
	'app.account.logout': 'Cerrar sesión',
	'app.account.about': 'Acerca de GoTV',
	'app.account.version': 'Versión {version}',
	'app.account.sendFeedback': 'Enviar comentarios',
	'app.account.kgsWebsite': 'Web oficial de KGS',
	'app.account.origin':
		'GoTV surgió de Shin KGS de Justin Kramer (licencia MIT). No es un cliente oficial de KGS ni forma parte del KGS Go Server.',

	// Suche (routes/suche)
	'app.search.pageTitle': 'Buscar – GoTV',
	'app.search.title': 'Buscar',
	'app.search.userName': 'Nombre de usuario',
	'app.search.found': 'Jugadores encontrados',

	// KGS login (LoginForm, KgsGate, OfflineAlert, kgsText.ts)
	'app.login.title': 'Iniciar sesión en KGS',
	'app.login.unreachable':
		'No se puede conectar con KGS. Inténtalo de nuevo o comprueba tu conexión a internet.',
	'app.login.password': 'Contraseña',
	'app.login.savePassword': 'Recordar la contraseña en este navegador',
	'app.login.loggingIn': 'Iniciando sesión …',
	'app.login.register': 'Registrarse en KGS',
	'app.login.forgotPassword': 'He olvidado la contraseña',
	'app.gameWindow.title': 'Partida',
	'app.boards.title': 'Vista de tableros',
	'app.boards.open': 'Vista de tableros',
	'app.boards.openHint':
		'Varias partidas en una ventana propia: para un encuentro por equipos o partidas que quieras seguir',
	'app.boards.add': 'A la vista de tableros',
	'app.boards.added':
		'La partida ya está en la vista de tableros. Su ventana ya está abierta: “Vista de tableros” la trae al frente.',
	'app.boards.own': 'Tu partida',
	'app.boards.ownHint': 'Clic: volver a la ventana de tu partida',
	'app.boards.showOwn': 'Mostrar tu partida',
	'app.boards.mode': 'Llevar las partidas a la vista de tableros',
	'app.boards.modeHint':
		'Mientras esté marcado, cada partida en la que hagas clic aquí va a la vista de tableros: una ventana con hasta seis tableros, p. ej. para un encuentro por equipos.',
	'app.boards.playingNow': 'Jugando ahora: {white} – {black} · jugada {move}',
	'app.boards.watch': 'Observar',
	'app.boards.full': 'Los seis tableros están ocupados: primero quita uno en la vista de tableros.',
	'app.boards.fullOpened':
		'La vista de tableros está llena (6 tableros), así que la partida se abrió en su propia ventana. Quita un tablero con × en la vista de tableros o desmarca la casilla de arriba.',
	'app.boards.board': 'Tablero {board}',
	'app.boards.move': 'Jugada {move}',
	'app.boards.loading': 'Cargando tablero …',
	'app.boards.gone':
		'Esta partida ya no está (una sesión anterior de KGS). Quita el tablero con ×.',
	'app.boards.all': 'Todos los tableros',
	'app.boards.remove': 'Quitar el tablero',
	'app.boards.clear': 'Quitar todos',
	'app.boards.askClose':
		'No quedan tableros, solo tu propia partida. ¿Cerrar la vista de tableros? Tu partida continúa en su propia ventana.',
	'app.boards.close': 'Cerrar',
	'app.boards.keepOpen': 'Dejar abierta',
	'app.boards.empty':
		'Todavía no hay tableros. Trae partidas aquí desde Observar o desde el perfil de un jugador con “A la vista de tableros”, por ejemplo las partidas de tu equipo.',
	'app.gameWindow.missing': 'Esta partida no existe (o ya no existe).',
	'app.gate.otherWindowTitle': 'KGS está funcionando en otra ventana de GoTV',
	'app.gate.otherWindowText':
		'GoTV ya está abierto en otra ventana o pestaña, y solo una de ellas puede estar conectada a KGS; si no, las jugadas y los mensajes acaban en la ventana equivocada. Sigue allí o ciérrala: esta ventana tomará el relevo por sí sola. En directo, calendario, canales y repaso funcionan aquí como siempre.',
	'app.gate.title': 'KGS solo en la app de escritorio',
	'app.gate.text':
		'KGS solo responde a peticiones de su propia web, así que observar, jugar y chatear en KGS está disponible en la app de escritorio de GoTV. Las retransmisiones, el calendario, los canales y el repaso funcionan aquí sin iniciar sesión.',
	'app.downloads.title': 'Descargar la app de escritorio de GoTV',
	'app.downloads.intro':
		'La app de escritorio añade KGS: observar, jugar, chatear, emparejamiento automático. Gratis, sin cuenta con nosotros.',
	'app.downloads.mobile':
		'No hay app de escritorio para iPad ni iPhone: usa esta versión web (Compartir → “Añadir a pantalla de inicio”).',
	'app.downloads.os.windows': 'Windows',
	'app.downloads.os.macos': 'macOS',
	'app.downloads.os.linux': 'Linux',
	'app.downloads.kind.exe': 'Instalador (.exe)',
	'app.downloads.kind.msi': '.msi',
	'app.downloads.kind.dmg': 'Apple Silicon e Intel (.dmg)',
	'app.downloads.kind.appimage': 'AppImage',
	'app.downloads.kind.deb': '.deb (Debian, Ubuntu)',
	'app.downloads.unsigned':
		'Las apps no están firmadas: Windows y macOS muestran una advertencia en el primer inicio.',
	'app.downloads.help': 'Cómo abrirlas',
	'app.downloads.allVersions': 'Todas las versiones',
	'app.offline.disconnected': 'Desconectado de KGS',
	'app.offline.retrying': 'Reconectando …',
	'app.offline.loginAgain': 'Vuelve a iniciar sesión.',
	'app.offline.autoRelogin':
		'KGS cerró la sesión con un error interno. GoTV está volviendo a iniciar tu sesión y reabriendo tu partida en curso …',
	// The original texts of the session logic (src/lib/model/session.ts).
	'app.kgs.enterLogin': 'Introduce el nombre de usuario y la contraseña',
	'app.kgs.noSuchUser': 'Error al iniciar sesión: el usuario no existe',
	'app.kgs.banned': 'Error al iniciar sesión: estás expulsado temporalmente',
	'app.kgs.badPassword': 'Error al iniciar sesión: contraseña incorrecta',
	'app.kgs.userExists': 'Error al iniciar sesión: el usuario ya existe',
	'app.kgs.loggedInElsewhere':
		'Sesión cerrada automáticamente porque tu cuenta ha iniciado sesión en otro sistema',
	'app.kgs.sessionExpired': 'La sesión anterior ha caducado o ya no es válida',

	// Dialogs (Modal, FeedbackModal, UnderConstructionModal)
	'app.modal.close': 'Cerrar',
	'app.modal.fullOn': 'Pantalla completa',
	'app.modal.fullOff': 'Salir de pantalla completa',
	'app.feedback.title': 'Comentarios',
	'app.feedback.text':
		'¿Has encontrado un error o tienes un deseo para GoTV? GoTV se desarrolla en GitHub. Allí encontrarás el proyecto y cómo ponerte en contacto.',
	'app.feedback.kgsName': 'Si se trata de KGS, menciona sin problema tu nombre de KGS ({name}).',
	'app.feedback.openGithub': 'Abrir GoTV en GitHub',
	'app.underConstruction.title': 'Aún no disponible',
	'app.underConstruction.text': 'GoTV todavía no tiene esta función.',
	'app.underConstruction.helpBefore': '¿Quieres ayudar? GoTV se desarrolla en',
	'app.underConstruction.helpAfter': 'como proyecto abierto.',

	// Small parts (Spinner, UnseenBadge, UserName, Board, BoardNav)
	'app.spinner.loading': 'Cargando …',
	'app.badge.unseen': '{count} nuevos',
	'app.user.bot': 'Bot',
	'app.user.selfish': 'no juega partidas contra desconocidos',
	'app.user.guest': 'Invitado',
	'app.user.unknown': 'desconocido',
	'app.board.label': 'Tablero de Go',
	'app.board.zoomReset': 'Mostrar todo el tablero',
	'app.board.tapAgain': 'Toca de nuevo el mismo punto para jugar la piedra.',
	'app.boardNav.moves': 'Jugadas',
	'app.boardNav.first': 'Al principio',
	'app.boardNav.back': 'Una jugada atrás',
	'app.boardNav.choose': 'Elegir jugada',
	'app.boardNav.valuetext': 'Jugada {move} de {last}',
	'app.boardNav.forward': 'Una jugada adelante',
	'app.boardNav.current': 'A la jugada actual',
	'app.boardNav.last': 'A la última jugada',

	// Kalender (routes/kalender, CalendarView, CalendarMonth)
	'app.calendar.pageTitle': 'Calendario – GoTV',
	'app.calendar.title': 'Calendario',
	'app.calendar.view': 'Vista',
	'app.calendar.month': 'Mes',
	'app.calendar.list': 'Lista',
	'app.calendar.regionDe': 'Alemania',
	'app.calendar.regionIntl': 'Internacional',
	'app.calendar.archive': 'Archivo · {region}',
	'app.calendar.loading': 'Cargando calendario …',
	'app.calendar.error': 'No se pudo cargar el calendario (events.json no disponible).',
	'app.calendar.retry': 'Reintentar',
	'app.calendar.empty': 'No hay eventos en el calendario.',
	'app.calendar.countries.label': 'Países: {countries}',
	'app.calendar.countries.all': 'todos',
	'app.calendar.countries.reset': 'Todos los países',
	'app.calendar.countries.hint':
		'Elige tu país: verás sus torneos, también los presenciales cerca de ti. Los torneos en línea y las retransmisiones siempre siguen visibles.',
	'app.calendar.subscribe.all': 'Todos los torneos',
	'app.calendar.subscribe.online': 'Torneos en línea y retransmisiones',
	'app.calendar.subscribe.choose': 'Elige tu país arriba para obtener aquí su propia suscripción.',
	'app.calendar.subscribe.title': 'Todos los torneos en tu calendario',
	'app.calendar.subscribe.text':
		'Suscríbete una vez: los torneos nuevos y modificados aparecerán solos, y tu aplicación de calendario te avisará, incluso con GoTV cerrado. Google actualiza las suscripciones cada 12 a 24 horas aproximadamente.',
	'app.calendar.subscribe.google': 'Suscribirse en Google Calendar',
	'app.calendar.subscribe.app': 'Abrir en la aplicación de calendario',
	'app.calendar.subscribe.byHand':
		'En Google Calendar a mano: «Otros calendarios» → «Desde URL», pega la dirección.',
	'app.calendar.subscribe.copy': 'Copiar dirección',
	'app.calendar.subscribe.copied': 'Copiada',
	'app.calendar.prevMonth': 'Mes anterior',
	'app.calendar.today': 'Hoy',
	'app.calendar.nextMonth': 'Mes siguiente',
	'app.calendar.legend': 'Leyenda',
	'app.calendar.withStream': 'con stream',
	'app.calendar.withoutStream': 'sin stream',
	'app.calendar.gamesToReplay': 'partidas para repasar',
	'app.calendar.weekday.mon': 'Lun',
	'app.calendar.weekday.tue': 'Mar',
	'app.calendar.weekday.wed': 'Mié',
	'app.calendar.weekday.thu': 'Jue',
	'app.calendar.weekday.fri': 'Vie',
	'app.calendar.weekday.sat': 'Sáb',
	'app.calendar.weekday.sun': 'Dom',
	'app.calendar.more': '+{count} más',
	'app.calendar.noTournaments': 'No hay torneos este día.',

	// Calendar card (CalendarEventCard)
	'app.calendarCard.boardsKgs': { one: '{count} tablero de KGS', other: '{count} tableros de KGS' },
	'app.calendarCard.boardsOgs': { one: '{count} tablero de OGS', other: '{count} tableros de OGS' },
	'app.calendarCard.boardsMixed': {
		one: '{count} tablero (KGS + OGS)',
		other: '{count} tableros (KGS + OGS)'
	},
	'app.calendarCard.liveBoards': '{boards} · jugadas en directo y chat de la partida',
	'app.calendarCard.liveStreamBoards':
		'Stream + {boards} · jugadas en directo y chat de la partida',
	'app.calendarCard.sgfAvailable': 'Tablero SGF disponible para repasar',
	'app.calendarCard.overReplay': 'Evento terminado · partidas para repasar',
	'app.calendarCard.overNoBoard': 'Evento terminado · no hay tablero en directo',
	'app.calendarCard.bothLinked':
		'Tableros de KGS/OGS vinculados · ahora no hay ningún tablero cargado',
	'app.calendarCard.ogsLinked': 'Tablero de OGS vinculado',
	'app.calendarCard.ogsLinkedWithStream': 'Tablero de OGS vinculado · se carga al abrir el stream',
	'app.calendarCard.ogsLinkedOnOpen': 'Tablero de OGS vinculado · se carga al abrirlo',
	'app.calendarCard.kgsLinked': 'Tablero de KGS vinculado',
	'app.calendarCard.kgsLinkedNone':
		'Tablero de KGS vinculado · ahora no hay ningún tablero correspondiente en línea',
	'app.calendarCard.streamOnly': 'Solo stream · ningún tablero vinculado',
	'app.calendarCard.showWinner': 'Mostrar resultado',
	'app.calendarCard.winner': 'Ganador: {winner}',
	'app.calendarCard.results': 'Resultados',
	'app.calendarCard.onSite': 'Presencial · {place}',
	'app.calendarCard.online': 'Torneo en línea',
	'app.calendarCard.addLabel': 'Añadir a mi calendario:',
	'app.calendarCard.addGoogle': 'Google Calendar',
	'app.calendarCard.addFile': 'Archivo de calendario (.ics)',
	'app.calendarCard.replaySgf': 'Repasar SGF',
	'app.update.about': 'Acerca de GoTV',
	'app.update.version': 'GoTV Desktop, versión {version}',
	'app.update.check': 'Buscar actualizaciones',
	'app.update.checking': 'Comprobando …',
	'app.update.upToDate': 'Tienes la versión más reciente.',
	'app.update.error': 'Ahora no se puede acceder a GitHub. Inténtalo más tarde.',
	'app.update.available': 'Está disponible la nueva versión {version}',
	'app.update.current': 'Tienes la versión {version}.',
	'app.update.howTo':
		'La descarga se abre en tu navegador; después cierra GoTV y ejecuta el instalador.',
	'app.update.download': 'Descargar: {kind}',
	'app.update.opened': 'La descarga se ha abierto en tu navegador.',
	'app.update.failed': 'No se pudo abrir el navegador. Los archivos están aquí:',
	'app.update.later': 'Más tarde',
	'app.update.script': 'GoTV Desktop para Linux (instalación por script desde la carpeta de GoTV).',
	'app.update.scriptAvailable': 'Cambios nuevos en GitHub: {count}.',
	'app.update.scriptRun': 'Actualizar ahora',
	'app.update.scriptRunning':
		'Actualizando GoTV (descargar, compilar, instalar): tarda de 1 a 3 minutos. Mientras tanto puedes seguir jugando.',
	'app.update.scriptDone': 'Actualizado.',
	'app.update.scriptReload': 'Recargar',
	'app.update.scriptRestarting':
		'Actualizado: el servicio de GoTV se reinicia y la página se recargará en un momento …',
	'app.update.scriptDirty':
		'La carpeta de GoTV tiene cambios tuyos: actualiza a mano con “git pull” y “sh desktop/install.sh”.',
	'app.update.scriptNoGit':
		'La carpeta de GoTV no es un clon de git o no sigue ninguna rama en GitHub: actualiza a mano.',
	'app.update.scriptPullFailed': 'Falló la descarga desde GitHub (“git pull”).',
	'app.update.scriptInstallFailed': 'Falló la compilación o la instalación.',
	'app.update.scriptTimeout': 'La actualización tardó demasiado y se detuvo.',
	'app.update.scriptServer':
		'Este servicio de GoTV aún no puede actualizarse solo. Una vez a mano en la carpeta de GoTV: “git pull” y “sh desktop/install.sh”, luego reinicia GoTV; a partir de entonces lo hace el botón.',
	'app.update.yourVersion': 'Tu versión: {version}',
	'app.update.versionLine': '{name} · del {date} ({commit})',
	'app.update.versionHint':
		'“+{count}” significa: {count} cambios después de la versión publicada {base}.',
	'app.update.newVersion': 'Nueva versión: {version}',
	'app.update.installing': 'Instalando: {version}',
	'app.update.step': 'Paso {n} de 3: {name}',
	'app.update.stepPull': 'Descargando desde GitHub',
	'app.update.stepBuild': 'Compilando (lo que más tarda, de 1 a 2 minutos)',
	'app.update.stepInstall': 'Instalando',
	'app.update.scriptPlaying':
		'Estás jugando una partida: actualiza después, para que no se corte la conexión con KGS.',
	'app.update.scriptWaitGame':
		'Actualizado. GoTV reiniciará su servicio y recargará la página en cuanto termine tu partida; antes se cortaría la conexión con KGS.',
	'app.update.scriptReloadLater': 'Podrás recargar después de tu partida.',
	'app.update.scriptBanner': 'Actualización disponible: GoTV {version}',
	'app.update.scriptBannerGo': 'Ir a “Acerca de GoTV”',
	'app.update.scriptBannerAfterGame':
		'Estás jugando: actualiza después de tu partida en Ajustes → “Acerca de GoTV”.',
	'app.update.whatsNew': 'Novedades',
	'app.update.kindFeat': 'Nuevo:',
	'app.update.kindFix': 'Corregido:',
	'app.update.countFeat': { one: '1 función nueva', other: '{count} funciones nuevas' },
	'app.update.countFix': { one: '1 corrección', other: '{count} correcciones' },
	'app.update.scriptDetails': 'Detalles',
	'app.update.sources': 'Datos y fuentes',
	'app.update.sourcesText':
		'Las fechas, partidas y vídeos de GoTV proceden de sus organizadores y plataformas: KGS, OGS (online-go.com), la European Go Federation, la Federación Alemana de Go (DGoB), el Speed Go Championship, YouTube y Twitch. GoTV los muestra y enlaza a las fuentes; los derechos siguen siendo suyos.',
	'app.update.noAiTraining':
		'No está permitida la lectura automatizada de GoTV y de su archivo de calendario para entrenar modelos de IA (minería de textos y datos): reserva de derechos conforme al art. 4 de la Directiva (UE) 2019/790 (§ 44b UrhG).',
	'app.update.web': 'Versión web: siempre actualizada.',
	'app.boards.teamScore': 'Equipo {wins} : {losses}',
	'app.boards.teamRunning': {
		one: '1 partida en curso',
		other: '{count} partidas en curso'
	},
	'app.boards.saveFinished': {
		one: 'Guardar la partida terminada (ZIP)',
		other: 'Guardar {count} partidas terminadas (ZIP)'
	},
	'app.boards.archiveFolder': 'Jornada {date}',
	'app.boards.archiveList': 'Resultados',
	'app.boards.ownGame': 'Mi partida'
};
