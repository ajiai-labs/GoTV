import type { settings as de } from '../de/settings.ts';
import type { PartialTranslation } from '../types.ts';

// Spanish, machine-translated from en/settings.ts (not proofread).
export const settings: PartialTranslation<typeof de> = {
	'settings.pageTitle': 'Ajustes – GoTV',
	'settings.title': 'Ajustes',
	'settings.language': 'Idioma / Language',
	'settings.languageHint': 'Se aplica al instante y se recuerda en este navegador.',
	'settings.languageSystem': 'Predeterminado del sistema ({name})',
	'settings.machineTranslated':
		'Este idioma está traducido automáticamente y aún no se ha revisado. Los textos que faltan se muestran en inglés. Las mejoras son bienvenidas en GitHub.',
	'settings.design': 'Diseño',
	'settings.connection.title': 'Conexión con KGS',
	'settings.connection.today': { one: 'Hoy 1 corte', other: 'Hoy {count} cortes' },
	'settings.connection.week': { one: '1 en 7 días', other: '{count} en 7 días' },
	'settings.connection.recent': 'Últimos',
	'settings.connection.none': 'Sin cortes: la conexión funcionó sin problemas.',
	'settings.connection.clear': 'Borrar el informe',
	'settings.connection.relogin': '✓ sesión iniciada de nuevo',
	'settings.connection.seconds': ' ({seconds} s)',
	'settings.connection.note':
		'Se guarda solo en este navegador, 30 días. “Sesión iniciada en otro lugar” no cuenta como corte.',
	'settings.connection.kind.unknownChannel': 'Error de KGS “Unknown channel”',
	'settings.connection.kind.internalError': 'otro error de KGS (“Internal error”)',
	'settings.connection.kind.closed': 'conexión cerrada por KGS',
	'settings.connection.kind.elsewhere': 'sesión iniciada en otro lugar',
	'settings.connection.kind.otherLogout': 'sesión cerrada por KGS',
	'settings.connection.kind.network': 'red interrumpida',
	'settings.font': 'Fuente:',
	'settings.font.noto': 'Noto Sans',
	'settings.font.bricolage': 'Bricolage',
	'settings.font.classic': 'Clásica (Tahoma)',
	'settings.tone': 'Tono:',
	'settings.tone.paper': 'Papel cálido',
	'settings.tone.yellow': 'Amarillo',
	'settings.tone.red': 'Rojo',
	'settings.tone.blue': 'Azul',
	'settings.tone.green': 'Verde (anterior)',
	'settings.designHint': 'Se aplica al instante y se recuerda en este navegador.',
	'settings.navOrder': 'Orden del menú',
	'settings.navOrderHint':
		'Lo que aparece primero arriba. Mientras hay una retransmisión, “En directo” se ilumina; en el orden de KGS pasa entonces al principio.',
	'settings.navOrder.gotv.name': 'GoTV',
	'settings.navOrder.gotv.description': 'Primero las retransmisiones, luego KGS.',
	'settings.navOrder.kgs.name': 'KGS',
	'settings.navOrder.kgs.description':
		'Como un cliente de KGS: primero Observar, Jugar, Chat, Buscar. Mientras hay una retransmisión, En directo va primero.',
	'settings.myData': 'Mis datos',
	'settings.design.modern.name': 'Moderno',
	'settings.design.modern.description':
		'Claro y tranquilo, con el tablero y el stream en el centro.',
	'settings.design.modernDark.name': 'Moderno oscuro',
	'settings.design.modernDark.description':
		'El diseño moderno en oscuro: descansa la vista por la noche y en el modo cine.',
	'settings.design.oldschoolDark.name': 'Clásico oscuro',
	'settings.design.oldschoolDark.description':
		'Clásico para la noche: ventanas oscuras con los mismos marcos y botones; el tablero sigue siendo de madera.',
	'settings.design.oldschool.name': 'Clásico',
	'settings.design.oldschool.description':
		'Como los programas de Go clásicos: ventanas grises, un tablero de madera con piedras sombreadas.',
	'settings.learnMenu.name': 'Mostrar «Aprender Go» en el menú',
	'settings.learnMenu.description':
		'El curso para principiantes. Si ya conoces las reglas, desmárcalo: tu progreso sigue guardado.',
	'settings.sounds': 'Sonidos al jugar',
	'settings.soundsHint':
		'Para tus propias partidas en KGS: así oyes cuándo sigue la partida, incluso lejos de la pantalla.',
	'settings.sounds.stones.name': 'Clic de piedra',
	'settings.sounds.stones.description': 'En cada jugada, también en las de tu rival.',
	'settings.sounds.gameStart.name': 'Inicio de partida',
	'settings.sounds.gameStart.description':
		'Un toque claro en cuanto empieza tu partida: emparejamiento automático, desafío aceptado, partida reanudada.',
	'settings.sounds.countdown.name': 'Se acaba el tiempo',
	'settings.sounds.countdown.description':
		'Un pitido por cada uno de los últimos 10 segundos de tu reloj; los 3 últimos más agudos.',
	'settings.sounds.messages.name': 'Mensaje de chat',
	'settings.sounds.messages.description':
		'Cuando alguien te escribe: un mensaje privado o el chat de tu partida en curso.',
	'settings.sounds.variant': 'Sonido: {sound}',
	'settings.sounds.variant.kaya': 'Tablero de kaya',
	'settings.sounds.variant.thick': 'Tablero grueso',
	'settings.sounds.variant.table': 'Tablero de mesa',
	'settings.sounds.variant.room': 'Tablero en una sala',
	'settings.sounds.variant.gongChord': 'Gong con acorde',
	'settings.sounds.variant.deepGong': 'Gong grave',
	'settings.sounds.variant.bowl': 'Cuenco tibetano',
	'settings.sounds.variant.bassPulse': 'Pulso de bajo',
	'settings.sounds.variant.ebowl': 'Cuenco electrónico',
	'settings.sounds.variant.pulse': 'Pulso grave',
	'settings.sounds.variant.katrain': 'Reloj (KaTrain)',
	'settings.sounds.variant.dingDong': 'Ding-dong',
	'settings.sounds.variant.smallBowl': 'Cuenco pequeño',
	'settings.sounds.variant.twoBowls': 'Dos cuencos',
	'settings.sounds.variant.drop': 'Gota',
	'settings.sounds.sample': 'Escuchar',
	'settings.streamOnLeave': 'Stream en directo al cambiar de página',
	'settings.streamOnLeave.hint':
		'Qué pasa con un stream en directo en curso cuando cambias de página en la barra superior.',
	'settings.streamOnLeave.window': 'En su propia ventana',
	'settings.streamOnLeave.window.description':
		'Una ventana propia con vídeo y tablero que puedes colocar a tu gusto o mover a otra pantalla. El reproductor se reinicia una vez.',
	'settings.streamOnLeave.mini': 'Ventana pequeña en GoTV',
	'settings.streamOnLeave.mini.description':
		'Sigue sin interrupción en una esquina de GoTV y, al volver a su página, regresa a su tarjeta.',
	'settings.gameWindows': 'Ventanas de partida',
	'settings.gameWindows.name': 'Abrir las partidas en su propia ventana',
	'settings.gameWindows.description':
		'Como en CGoban: cada partida en la que haces clic tiene su propia ventana; si ya está abierta, pasa al frente. La ventana principal conserva las listas y los chats.'
};
