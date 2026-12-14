import type { tv as de } from '../de/tv.ts';
import type { PartialTranslation } from '../types.ts';

// Spanish, machine-translated from en/tv.ts (not proofread).
export const tv: PartialTranslation<typeof de> = {
	// Shared
	'tv.cancel': 'Cancelar',
	'tv.onAirPlanned': 'en emisión ahora (previsto)',

	// BroadcastCard: status line of the boards (list metadata)
	'tv.status.oneRunning': 'Partida en curso',
	'tv.status.onePaused': 'Partida en pausa',
	'tv.status.oneAdjourned': 'Partida aplazada',
	'tv.status.oneOver': 'Partida terminada',
	'tv.status.running': {
		one: '{count} partida en curso',
		other: '{count} partidas en curso'
	},
	'tv.status.paused': { one: '{count} partida en pausa', other: '{count} partidas en pausa' },
	'tv.status.adjourned': {
		one: '{count} partida aplazada',
		other: '{count} partidas aplazadas'
	},
	'tv.status.over': { one: '{count} partida terminada', other: '{count} partidas terminadas' },
	'tv.status.move': 'Jugada {move}',

	// BroadcastCard: title above the boards
	'tv.broadcast.recordingTitle': 'Partida final para repasar · grabación',
	'tv.broadcast.boardsKgsOgs': 'Tableros de la retransmisión (KGS + OGS)',
	'tv.broadcast.boardsOn': {
		one: 'Tablero en {source}',
		other: '{count} tableros en {source}'
	},
	'tv.broadcast.ogsOnStreamOpen': 'Tablero de OGS disponible al abrir el stream',
	'tv.broadcast.ogsAvailable': 'Tablero de OGS disponible',
	'tv.broadcast.ogsLoading': 'Cargando el tablero de OGS …',
	'tv.broadcast.ogsAppears': 'El tablero de OGS aparece en cuanto empiece la partida',
	'tv.broadcast.noKgsStreamOnly': 'Sin tablero de KGS: solo stream',
	'tv.broadcast.noKgsBoard': 'Ahora no hay ningún tablero de KGS correspondiente en línea',
	'tv.broadcast.boardOnly': 'Solo tablero',
	'tv.broadcast.showVideo': 'Mostrar vídeo',
	'tv.broadcast.close': 'Cerrar retransmisión',
	'tv.broadcast.openBoard': 'Abrir tablero',
	'tv.broadcast.openBoards': 'Abrir tableros',
	'tv.broadcast.ogsFailed': 'No se pudo cargar el tablero de OGS: {error}',
	'tv.broadcast.recordingHint': 'El tablero aparece junto al vídeo tras “Cargar stream”.',

	// BroadcastCard: how fresh the OGS board is
	'tv.ogsStatus.staleSince':
		'Conexión con OGS perdida: última actualización a las {time} ({error})',
	'tv.ogsStatus.stale': 'Conexión con OGS perdida ({error})',
	'tv.ogsStatus.over':
		'Partida terminada: otra partida entre los mismos jugadores aparecerá automáticamente',
	'tv.ogsStatus.liveDelayed': 'En directo: tablero con {seconds} s de retraso',
	'tv.ogsStatus.live': 'En directo: las jugadas aparecen al instante',
	'tv.ogsStatus.polling': 'El tablero se consulta cada pocos segundos',

	// BroadcastCard: board delay
	'tv.delay.label': 'Retraso del tablero',
	'tv.delay.off': 'desactivado',
	'tv.delay.earlier': 'Tablero {seconds} segundos antes',
	'tv.delay.later': 'Tablero {seconds} segundos después',
	'tv.delay.sync': 'Ahora en el vídeo: jugada {move}',
	'tv.delay.syncWait': 'Sincronizar: esperando la siguiente jugada …',
	'tv.delay.syncHint':
		'Haz clic justo cuando esta jugada se juegue en el vídeo: GoTV ajusta el retraso en consecuencia.',
	'tv.delay.syncOther': 'Otra jugada …',
	'tv.delay.syncPick': '¿Qué jugada se ve ahora en el vídeo?',
	'tv.delay.syncMove': 'Jugada {move}',
	'tv.delay.synced': 'Retraso ajustado a {seconds} s',

	// BroadcastCard: assigning an OGS game link
	'tv.link.assign': 'Asignar enlace de partida de OGS',
	'tv.link.remove': 'Quitar enlace',
	'tv.link.inputLabel': 'Enlace de partida de OGS',
	'tv.link.submit': 'Asignar',
	'tv.link.invalid':
		'Eso no es un enlace de partida de OGS. Se esperaba: https://online-go.com/game/…',

	// BroadcastCard: divider and Kinomodus
	'tv.split.resize': 'Cambiar el tamaño del vídeo y del tablero',
	'tv.split.valueText': 'Vídeo {percent} por ciento',
	'tv.split.label': 'Reparto entre stream y tablero',
	'tv.split.stream': 'Stream',
	'tv.split.board': 'Tablero',
	'tv.cinema.enter': 'Modo cine',
	'tv.cinema.exit': 'Salir del modo cine (Esc)',
	'tv.cinema.showChat': 'Mostrar chat',
	'tv.cinema.hideChat': 'Ocultar chat',

	// CinemaExample
	'tv.example.title': 'Prueba GoTV',
	'tv.example.subtitle': 'Ejemplo · grabación, no es una partida en directo',
	'tv.example.eventName': 'Final del Campeonato de Europa 2026 · Andrii Kravets contra Ali Jabarin',
	'tv.example.eventNotes':
		'El canal de la EGF muestra su programación actual o su imagen fuera de emisión. El tablero de repaso muestra la final histórica y funciona independientemente del vídeo.',
	'tv.example.sourceBefore': 'Partida del',
	'tv.example.sourceLink': 'archivo oficial de la EGF',

	// StreamEmbed
	'tv.stream.noVideo': 'No hay ningún stream de vídeo para este torneo.',
	'tv.stream.cannotEmbedOn': 'Este stream no se puede insertar directamente ({platform}).',
	'tv.stream.cannotEmbed': 'Este stream no se puede insertar directamente.',
	'tv.stream.openTournamentPage': 'Abrir la página del torneo',
	'tv.stream.openExternally': 'Abrir fuera',
	'tv.stream.placeholder':
		'El stream se inserta con el reproductor oficial de {platform}. GoTV solo se conecta a {platform} después de que hagas clic.',
	'tv.stream.channelHint':
		'Si el canal no está en directo ahora, el reproductor indica que está desconectado.',
	'tv.mini.board': 'Tablero',
	'tv.mini.boardWaiting': 'El tablero aparece en cuanto empiece la partida.',
	'tv.mini.boardDelayed': 'El tablero sigue con el retraso ajustado …',
	'tv.mini.popOut': 'En su propia ventana',
	'tv.mini.popOutHint':
		'Abre el stream en su propia ventana, que también puedes mover a otra pantalla. El reproductor se reinicia una vez.',
	'tv.mini.window': 'Stream',
	'tv.mini.windowGone': 'Esta retransmisión ya no existe.',
	'tv.mini.delay': 'Tablero {seconds} s por detrás del servidor',
	'tv.mini.gameAt': 'partida en la jugada {move}',
	'tv.mini.delayLess': '−5 s',
	'tv.mini.delayMore': '+5 s',
	'tv.mini.load': 'Cargar stream',
	'tv.mini.loadHint': 'El stream viene de {platform}: solo se carga después de que hagas clic.',
	'tv.stream.loadInWindow': 'Cargar en su propia ventana',
	'tv.mini.back': 'Volver al stream',
	'tv.mini.close': 'Detener el stream',
	'tv.mini.move': 'Mover el stream (arrastra o usa las flechas)',
	'tv.mini.resize': 'Cambiar el tamaño (arrastra o usa las flechas)',
	'tv.stream.load': 'Cargar stream',

	// StreamChat
	'tv.streamChat.show': 'Mostrar chat de {platform}',
	'tv.streamChat.hide': 'Ocultar chat de {platform}',
	'tv.streamChat.hint':
		'carga el chat de {platform}; para escribir hace falta iniciar sesión en {platform}',
	'tv.streamChat.frameTitle': 'Chat: {title}',

	// TvSourceBadge
	'tv.source.ogs': 'Tablero de online-go.com (OGS)',
	'tv.source.kgs': 'Tablero del KGS Go Server',

	// TvGamePanel
	'tv.panel.over': 'Partida terminada',
	'tv.panel.overWithScore': 'Partida terminada: {score}',
	'tv.panel.loading': 'Cargando el tablero de {source} …',
	'tv.panel.delayWaiting':
		'El tablero empieza en {seconds} s, para no adelantarse al vídeo retrasado.',
	'tv.panel.tabs': 'Partida',
	'tv.panel.chat': 'Chat',
	'tv.panel.info': 'Info',
	'tv.panel.observerCount': { one: '{count} observador', other: '{count} observadores' },
	'tv.panel.gameInfo': 'Información de la partida',
	'tv.panel.observers': 'Observadores',
	'tv.panel.gameChat': 'Chat de la partida en {source}',
	'tv.panel.noMessages': 'Todavía no hay mensajes de chat.',
	'tv.panel.chatLoading': 'Cargando chat …',

	// BoardPreviewGrid
	'tv.preview.boardAfterClick': 'Tablero tras hacer clic',
	'tv.preview.over': 'terminada',
	'tv.preview.move': 'Jugada {move}',
	'tv.preview.running': 'en curso',

	// OfflineNotice
	'tv.offline':
		'Sin conexión · El repaso y KataGo siguen funcionando, también con las partidas de torneo abiertas antes. Los streams, los tableros en directo y los nuevos datos del calendario necesitan internet.',

	// FavoriteStar
	'tv.favorite.remove': 'Quitar {name} de Mi GoTV',
	'tv.favorite.add': 'Añadir {name} a Mi GoTV',

	// MyGoTv
	'tv.my.title': 'Mi GoTV',
	'tv.my.blocked': 'Los recordatorios están bloqueados en el navegador',
	'tv.my.remind': 'Avisarme 10 min antes (mientras GoTV esté abierto)',
	'tv.my.hint': 'Marca canales y torneos con ☆: aparecerán aquí con su próxima fecha.',
	'tv.my.toChannels': 'Ir a los canales',
	'tv.my.kindChannel': 'Canal',
	'tv.my.kindEvent': 'Torneo',
	'tv.my.now': 'en emisión ahora',
	'tv.my.nextPlanned': 'próxima emisión {when} (prevista)',
	'tv.my.noTime': 'sin horario fijo',
	'tv.my.today': 'hoy {time}',
	'tv.my.dayTime': '{day} {time}',

	// reminders.ts (browser notification)
	'tv.reminder.planned': 'Horario fijo {time} (previsto)',
	'tv.reminder.starts': 'Empieza a las {time}',

	// ChannelsView
	'tv.channels.favorites': '★ Favoritos',
	'tv.channels.players': 'Jugadores',
	'tv.channels.organizations': 'Federaciones y torneos',
	'tv.channels.loading': 'Cargando canales …',
	'tv.channels.error': 'No se pudieron cargar los canales (events.json no disponible).',
	'tv.channels.retry': 'Reintentar',
	'tv.channels.empty': 'No hay canales.',

	// ChannelCard
	'tv.channel.schedule': 'Horario fijo: {schedule} (hora alemana)',
	'tv.channel.openOn': 'Abrir en {platform} (con chat)',
	'tv.channel.youtubeHint': 'Chatea, da “me gusta” y suscríbete directamente en YouTube.',

	// ChannelWeek
	'tv.week.title': 'Programación semanal · horarios fijos (hora alemana, previstos)',
	'tv.week.today': '{day} (hoy)',
	'tv.week.running': '(en emisión ahora)',
	'tv.weekday.1': 'Lunes',
	'tv.weekday.2': 'Martes',
	'tv.weekday.3': 'Miércoles',
	'tv.weekday.4': 'Jueves',
	'tv.weekday.5': 'Viernes',
	'tv.weekday.6': 'Sábado',
	'tv.weekday.7': 'Domingo',

	// model/tvChannels.ts: week plan and fixed air times ("Sundays 10:30")
	'tv.weekdayShort.1': 'Lun',
	'tv.weekdayShort.2': 'Mar',
	'tv.weekdayShort.3': 'Mié',
	'tv.weekdayShort.4': 'Jue',
	'tv.weekdayShort.5': 'Vie',
	'tv.weekdayShort.6': 'Sáb',
	'tv.weekdayShort.7': 'Dom',
	'tv.weekdays.1': 'los lunes',
	'tv.weekdays.2': 'los martes',
	'tv.weekdays.3': 'los miércoles',
	'tv.weekdays.4': 'los jueves',
	'tv.weekdays.5': 'los viernes',
	'tv.weekdays.6': 'los sábados',
	'tv.weekdays.7': 'los domingos',
	'tv.schedule.slot': '{weekdays} a las {time}',

	// model/OgsTvSource.ts: errors shown at the OGS board
	'tv.ogs.playerNotFound': 'Jugador de OGS no encontrado: {name}',
	'tv.ogs.unreachable': 'OGS no disponible',
	'tv.ogs.boardUnreachable': 'Tablero de OGS no disponible',
	'tv.videos.title': 'Vídeos nuevos de los canales',
	'tv.videos.onYouTube': 'En YouTube',
	'tv.kgsNow.title': 'Ahora en KGS',
	'tv.kgsNow.hint':
		'Partidas de torneo de KGS en curso y partidas retransmitidas por KGS, también sin stream ni entrada en el calendario.',
	'tv.kgsNow.tournament': 'Torneo',
	'tv.kgsNow.broadcast': 'Retransmisión',
	'tv.kgsNow.unknownRoom': 'sala desconocida',
	'tv.kgsNow.boards': { one: '{count} tablero', other: '{count} tableros' },
	'tv.kgsNow.toBoards': 'A la vista de tableros',
	'tv.kgsNow.boardsAdded': {
		one: '{count} tablero en la vista de tableros.',
		other: '{count} tableros en la vista de tableros.'
	},
	'tv.kgsNow.boardsFull': {
		one: 'La vista de tableros está llena: solo cupo {count} tablero.',
		other: 'La vista de tableros está llena: solo cupieron {count} tableros.'
	},
	'tv.broadcast.analyse': 'Ocultar el vídeo – analizar con KataGo'
};
