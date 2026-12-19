import type { learn as de } from '../de/learn.ts';
import type { PartialTranslation } from '../types.ts';

// Spanish, machine-translated from en/learn.ts (not proofread).
export const learn: PartialTranslation<typeof de> = {
	'learn.title': 'Aprender Go',
	'learn.pageTitle': 'Aprender Go – GoTV',
	'learn.intro':
		'¿Cómo funciona el Go? Coloca tú mismo las piedras: después de cada jugada ves qué pasa y por qué.',
	'learn.progress': '{done} de {total} hechos',
	'learn.start': '¡Vamos!',
	'learn.continue': 'Seguir aprendiendo',
	'learn.again': 'Empezar de nuevo',
	'learn.chapter.1': 'Piedras y libertades',
	'learn.chapter.2': 'Conectar y ko',
	'learn.chapter.3': 'Vida y muerte',
	'learn.chapter.4': 'Territorio y recuento',
	'learn.chapter.5': 'Territorio e influencia',
	'learn.chapter.6': 'Por tu cuenta',
	'learn.taskOf': '{number} de {total}',
	'learn.overview': 'Resumen',
	'learn.prev': 'Atrás',
	'learn.forward': 'Adelante',
	'learn.prevTask': 'Ejercicio anterior',
	'learn.nextTask': 'Siguiente ejercicio',
	'learn.steps': 'Recorrer los ejercicios',
	'learn.boardLabel': 'Tablero de Go, {size} por {size}. {ask}',
	'learn.next': 'Siguiente',
	'learn.retry': 'Intentar de nuevo',
	'learn.showMe': 'Muéstramelo',
	'learn.hint': 'Pista',
	'learn.showing': 'Mira …',
	'learn.shown': '¡Te toca!',
	'learn.taskName': 'Ejercicio {number}: {ask}',
	'learn.cardSolved': 'Resuelto',
	'learn.cardOpen': 'Pendiente',
	'learn.taskDone': 'hecho',
	'learn.taskOpen': 'pendiente',
	'learn.illegal.taken': 'Ahí ya hay una piedra. Elige un punto libre.',
	'learn.illegal.suicide': 'No puedes jugar aquí: tu piedra no tendría ninguna libertad.',
	'learn.illegal.ko': 'Aquí no puedes recapturar enseguida. Juega primero en otro lugar.',
	'learn.why.placed':
		'¡Eso es! Las piedras van en los cruces de las líneas, no dentro de los cuadrados. Después se quedan donde están.',
	'learn.why.captured': {
		one: '¡Capturada! La piedra blanca no tenía ninguna libertad y sale del tablero.',
		other:
			'¡Capturadas! Las {count} piedras blancas no tenían ninguna libertad entre todas y salen del tablero.'
	},
	'learn.why.away': {
		one: 'Tu piedra tiene ahora una libertad.',
		other: '¡Fuera del atari! Tus dos piedras tienen juntas {count} libertades.'
	},
	'learn.why.stillFree': {
		one: 'Blanco se escapó y ahora tiene una libertad. Mejor: juega enseguida en la última libertad.',
		other:
			'Blanco se escapó y ahora tiene {count} libertades. Tenías que jugar en la última libertad antes que Blanco.'
	},
	'learn.why.leftAlone': 'Blanco jugó en la última libertad de tu piedra. Está capturada.',
	'learn.why.leftInAtari': 'Tu piedra estaba en atari y Blanco la capturó. Dale más libertades.',
	'learn.why.lastLiberty': {
		one: 'Todavía no: las piedras blancas aún tienen una libertad. Juega justo ahí.',
		other: 'Todavía no: las piedras blancas aún tienen {count} libertades.'
	},
	'learn.why.notYet': 'Eso todavía no lo resuelve. Mira cómo se hace.',
	'learn.show.stone': 'Esa es la propia piedra. Busca los puntos libres justo a su lado.',
	'learn.show.diagonal':
		'En diagonal no cuenta. Solo en línea recta: arriba, abajo, izquierda y derecha.',
	'learn.show.far': 'Eso está demasiado lejos. Una libertad está justo al lado de la piedra.',
	'learn.show.left': { one: 'Falta una.', other: 'Faltan {count}.' },
	'learn.show.allOf': {
		one: 'Todas encontradas: una libertad.',
		other: 'Todas encontradas: {count} libertades.'
	},
	'learn.1-1.ask': 'Coloca una piedra negra en el tablero.',
	'learn.1-1.intro':
		'Juegan dos personas: Negro y Blanco colocan por turnos una piedra cada uno. Tú eres Negro.',
	'learn.1-1.tip': 'Haz clic donde se cruzan dos líneas.',
	'learn.1-2.ask': 'Muestra todas las libertades de la piedra negra.',
	'learn.1-2.intro':
		'Cada piedra necesita aire. Los puntos libres justo a su lado se llaman libertades.',
	'learn.1-2.tip': 'Desde la piedra, avanza un paso por cada línea.',
	'learn.1-2.end':
		'4 libertades en el centro, 3 en el borde, solo 2 en la esquina. ¡El borde es un sitio estrecho!',
	'learn.1-3.ask': 'Captura la piedra blanca.',
	'learn.1-3.intro':
		'Una piedra que ya no tiene ninguna libertad queda capturada y sale del tablero.',
	'learn.1-3.tip': '¿Dónde tiene todavía aire la piedra blanca?',
	'learn.1-4.ask': 'Captura las dos piedras blancas.',
	'learn.1-4.intro':
		'Las piedras que están una al lado de otra van juntas. Comparten sus libertades.',
	'learn.1-4.tip': 'Entre las dos solo les queda una libertad.',
	'learn.1-5.ask': 'Salva tu piedra: dale 3 libertades.',
	'learn.1-5.intro':
		'Una piedra a la que solo le queda una libertad está en atari. Se puede capturar con la siguiente jugada.',
	'learn.1-5.tip': 'Juega en su última libertad. Así las dos piedras van juntas.',
	'learn.1-6.ask': 'Las dos están en atari y te toca a ti. ¡Captura la piedra blanca!',
	'learn.1-6.intro':
		'Capturar a menudo también salva: donde estaba la piedra blanca, tu piedra vuelve a tener espacio.',
	'learn.1-6.tip': 'Busca la última libertad de la piedra que está entre tus piedras.',
	'learn.1-6.ran':
		'Tu piedra ha salido del atari, pero ahora Blanco también ha salvado la suya. Capturar consigue las dos cosas a la vez.',
	'learn.yes': 'Sí',
	'learn.no': 'No',
	'learn.black': 'Negro',
	'learn.white': 'Blanco',
	'learn.points': '{n} puntos',
	'learn.pass': 'Pasar',
	'learn.whitePassed': 'Blanco pasa.',
	'learn.thinking': 'KataGo está pensando …',
	'learn.noKataGo':
		'KataGo no está calculando ahora, por ejemplo porque tu partida de KGS está en curso. Por eso falta el mapa.',
	'learn.why.cutBoth':
		'¡Cortado! Blanco solo pudo salvar una piedra. La que brilla solo tiene una libertad. Captúrala.',
	'learn.why.joined':
		'Blanco ha conectado las dos piedras. Juega justo entre ellas antes que Blanco.',
	'learn.why.connected':
		'¡Conectadas! Tus piedras son ahora un solo grupo y comparten todas las libertades.',
	'learn.why.cutOff': 'Blanco jugó en medio. Tus dos piedras están ahora cortadas.',
	'learn.why.lives': '¡Lo lograste! Tu grupo consigue dos ojos haga lo que haga Blanco. Está vivo.',
	'learn.why.killed':
		'¡Muy bien! Ya no queda sitio para dos ojos haga lo que haga Blanco. El grupo blanco está muerto.',
	'learn.why.died':
		'Blanco jugó dentro. Ahora no hay sitio suficiente para dos ojos y tu grupo está muerto.',
	'learn.why.itLives': 'Blanco tomó el punto clave y ahora consigue dos ojos. El grupo está vivo.',
	'learn.why.closed': {
		one: '¡Cerrado! La frontera ya no tiene ningún hueco. Tienes {count} punto de territorio.',
		other: '¡Cerrado! La frontera ya no tiene ningún hueco. Tienes {count} puntos de territorio.'
	},
	'learn.why.cameIn':
		'Blanco está ahora en el hueco de tu frontera. Desde ahí Blanco entra en tu territorio.',
	'learn.why.closedSmall': {
		one: 'También está cerrado, pero con un punto de territorio menos. Juega justo en el hueco.',
		other:
			'También está cerrado, pero con {count} puntos de territorio menos. Juega justo en el hueco.'
	},
	'learn.2-1.ask': 'Conecta tus dos piedras.',
	'learn.2-1.intro':
		'Las piedras conectadas se mantienen unidas. Separadas son más fáciles de capturar.',
	'learn.2-1.tip': 'Entre las dos hay exactamente un punto libre.',
	'learn.2-2.ask': 'Corta las dos piedras blancas y captura una.',
	'learn.2-2.intro':
		'Las piedras que están en diagonal todavía no están conectadas. Ahí es donde puedes cortar.',
	'learn.2-2.tip': 'Hay un punto que toca las dos piedras blancas.',
	'learn.2-3.ask': 'Intenta jugar en medio de las piedras blancas.',
	'learn.2-3.intro': 'Hay un tipo de jugada que está prohibida. ¡Pruébala!',
	'learn.2-3.tip': 'Ese punto está rodeado de Blanco por todos lados.',
	'learn.2-3.done':
		'¡No se puede! Ahí tu piedra no tendría ninguna libertad. Esas jugadas están prohibidas.',
	'learn.2-3.wrong': 'Ahí sí podrías jugar. Busca el punto rodeado de Blanco por todos lados.',
	'learn.2-4.ask': 'Captura las tres piedras blancas de la esquina.',
	'learn.2-4.intro':
		'Una excepción: cuando tu jugada captura, también puedes jugar en un punto sin libertades.',
	'learn.2-4.tip': 'A las piedras blancas solo les queda el punto de la esquina.',
	'learn.2-5.ask': 'Blanco acaba de capturar ahí una piedra tuya. ¡Recaptura enseguida!',
	'learn.2-5.intro':
		'Aquí dos piedras podrían capturarse una a otra una y otra vez. Esto se llama ko.',
	'learn.2-5.tip': 'Juega en el punto vacío entre las cuatro piedras blancas.',
	'learn.2-5.done':
		'¡Enseguida no! En un ko primero tienes que jugar en otro lugar. Si no, se repetiría para siempre.',
	'learn.2-5.wrong': 'Pruébalo justo donde estaba tu piedra.',
	'learn.2-6.ask': '¡Ko! Juega primero en otro lugar: amenaza la piedra blanca de abajo.',
	'learn.2-6.intro':
		'Si amenazas algo en otro lugar, Blanco suele responder allí. Después puedes recapturar en el ko.',
	'learn.2-6.tip': 'Quítale una libertad a la piedra blanca de abajo.',
	'learn.2-6.threat':
		'¡Atari! Blanco salva la piedra. Ahora el tablero es distinto: puedes recapturar.',
	'learn.2-6.wrong': 'Eso todavía no amenaza la piedra blanca de abajo. Juega justo a su lado.',
	'learn.2-6.back': 'Ahora recaptura en el ko.',
	'learn.2-6.done':
		'¡Recapturado! Ahora Blanco no puede recapturar enseguida y primero tiene que buscar una amenaza.',
	'learn.2-6.wrongBack': 'Juega en el punto vacío entre las cuatro piedras blancas de arriba.',
	'learn.3-1.ask': 'Haz clic en el ojo del grupo negro.',
	'learn.3-1.intro': 'Un punto libre rodeado por completo de tus piedras conectadas se llama ojo.',
	'learn.3-1.tip': 'El ojo está en el centro del grupo.',
	'learn.3-1.wrong': 'Eso no es un ojo. Busca el punto libre que Negro rodea por todos lados.',
	'learn.3-1.end':
		'Correcto. Blanco no puede jugar dentro de un ojo mientras el grupo tenga libertades fuera.',
	'learn.3-1a.ask': 'Captura el grupo blanco. Solo tiene un ojo.',
	'learn.3-1a.intro':
		'Ahora atacas tú. Al principio las piedras blancas tienen un ojo y dos libertades fuera. Los puntos que brillan son sus libertades.',
	'learn.3-1a.tip': 'Cierra primero las libertades de fuera.',
	'learn.3-1a.one': 'Bien. Ahora a Blanco solo le queda una libertad fuera.',
	'learn.3-1a.more': 'Cierra también la última libertad de fuera.',
	'learn.3-1a.two': 'Ahora a las piedras blancas solo les queda su ojo.',
	'learn.3-1a.last': 'Ahora juega dentro del ojo.',
	'learn.3-1a.end':
		'¡Capturado! Al final un ojo es solo una libertad. Quien lo llena captura el grupo.',
	'learn.3-1a.wrong':
		'Eso no le quita ninguna libertad a las piedras blancas. Juega justo a su lado.',
	'learn.3-1a.tip2': 'Todavía queda una libertad libre fuera.',
	'learn.3-1a.tip3': 'Todo lo de fuera está cerrado. La última libertad es el ojo.',
	'learn.3-1a.wrongLast': 'A las piedras blancas solo les queda una libertad: su ojo.',
	'learn.3-1a.early': {
		one: 'Demasiado pronto: ahí tu piedra no tendría ninguna libertad, y las piedras blancas aún tienen una fuera.',
		other:
			'Demasiado pronto: ahí tu piedra no tendría ninguna libertad, y las piedras blancas aún tienen {count} fuera.'
	},
	'learn.3-1b.ask': 'Juega dentro del ojo de la esquina.',
	'learn.3-1b.intro':
		'Este grupo blanco tiene dos ojos. Un grupo que ya nadie puede capturar está vivo. Prueba si puedes entrar.',
	'learn.3-1b.tip': 'El ojo de la esquina está arriba a la izquierda.',
	'learn.3-1b.first':
		'Prohibido: ahí tu piedra no tendría ninguna libertad y no captura nada; el grupo todavía tiene su otro ojo.',
	'learn.3-1b.wrong': 'Juega dentro del ojo de la esquina, arriba del todo a la izquierda.',
	'learn.3-1b.second': 'Ahora prueba el otro ojo.',
	'learn.3-1b.end':
		'También prohibido. No puedes jugar en ninguno de los dos ojos por separado, y en los dos a la vez es imposible. Por eso el grupo está vivo para siempre.',
	'learn.3-1b.tip2': 'El otro ojo está justo al lado del primero.',
	'learn.3-1b.wrongSecond': 'Juega dentro del otro ojo, justo a la derecha.',
	'learn.3-2.ask': '¿Está vivo este grupo negro?',
	'learn.3-2.intro':
		'Por fuera está completamente rodeado. Por dentro tiene dos ojos. Un grupo que ya nadie puede capturar está vivo.',
	'learn.3-2.tip': 'Blanco tendría que llenar los dos ojos a la vez.',
	'learn.3-2.yes':
		'¡Correcto! Blanco no puede jugar en ninguno de los dos ojos: el otro siempre queda libre. El grupo está vivo.',
	'learn.3-2.no':
		'¡Sí lo está! Si Blanco juega en un ojo, Negro todavía tiene el otro. Por eso Blanco no puede jugar ahí en absoluto.',
	'learn.3-3.ask': '¿Es el punto que brilla un ojo verdadero?',
	'learn.3-3.intro':
		'Un ojo solo es verdadero si las piedras que lo rodean están realmente unidas.',
	'learn.3-3.tip': '¿Está la piedra negra de arriba a la izquierda conectada con las demás?',
	'learn.3-3.real': 'Ojo verdadero',
	'learn.3-3.false': 'Ojo falso',
	'learn.3-3.yes':
		'Correcto, es falso. La piedra de la izquierda no está conectada con las demás, y Blanco puede capturarla ahí.',
	'learn.3-3.no':
		'Mira lo que hace Blanco: la piedra de la izquierda no está conectada con las demás y queda capturada. El ojo es falso.',
	'learn.3-3a.ask': '¿Está vivo?',
	'learn.3-3a.intro':
		'Mira las piedras negras de tres esquinas. En cada pregunta juega Blanco. Fíjate en los ojos: ¿qué grupo está vivo y cuál está muerto?',
	'learn.3-3a.tip': 'Cuenta los ojos verdaderos de cada grupo.',
	'learn.3-3a.lives': 'Vivo',
	'learn.3-3a.dead': 'Muerto',
	'learn.3-3a.q1': 'Arriba a la izquierda – juega Blanco. ¿Está vivo este grupo?',
	'learn.3-3a.yes1':
		'Correcto, está vivo: tiene dos ojos verdaderos y Blanco no puede jugar en ninguno.',
	'learn.3-3a.no1': 'Está vivo: tiene dos ojos verdaderos y Blanco no puede jugar en ninguno.',
	'learn.3-3a.q2': 'Arriba a la derecha – juega Blanco. ¿Está vivo este grupo?',
	'learn.3-3a.yes2':
		'Correcto, está muerto: solo tiene un ojo. Blanco juega primero por fuera y luego dentro del ojo.',
	'learn.3-3a.no2':
		'Está muerto: con un solo ojo, Blanco juega primero por fuera y luego dentro del ojo.',
	'learn.3-3a.q3': 'Abajo a la derecha – juega Blanco. ¿Está vivo este grupo?',
	'learn.3-3a.yes3':
		'Correcto, está muerto: el ojo de la izquierda es falso; las dos piedras de al lado no forman parte del grupo. Blanco juega dentro, captura las dos y entonces solo queda un ojo.',
	'learn.3-3a.no3':
		'Está muerto: el ojo de la izquierda es falso; las dos piedras de al lado no forman parte del grupo. Blanco juega dentro, captura las dos y entonces solo queda un ojo.',
	'learn.nextMove': 'Siguiente jugada ›',
	'learn.3-4.ask': 'Salva tu grupo: haz dos ojos.',
	'learn.3-4.intro':
		'Un espacio de tres puntos en fila. Quien juegue primero en el punto correcto gana.',
	'learn.3-4.tip': 'Solo uno de los tres puntos divide el espacio en dos ojos.',
	'learn.3-5.ask': 'Ahora al revés: impide que Blanco haga dos ojos.',
	'learn.3-5.intro': 'Juega en el punto que Blanco querría tener.',
	'learn.3-5.tip': '¿Dónde jugaría Blanco para dividir el espacio?',
	'learn.3-6.ask': '¿Tiene Negro que jugar todavía aquí para estar vivo?',
	'learn.3-6.intro':
		'Cuatro puntos en fila. Para no desperdiciar nada, juega solo donde haga falta.',
	'learn.3-6.tip': '¿Qué haces si Blanco juega en uno de los dos puntos del medio?',
	'learn.3-6.yes':
		'¡Correcto! Si Blanco juega en un punto del medio, tú tomas el otro. El grupo ya está vivo.',
	'learn.3-6.no':
		'No hace falta: si Blanco juega en un punto del medio, tú tomas el otro. El grupo ya está vivo.',
	'learn.3-7.ask': '¿Puede Negro salvar todavía este grupo?',
	'learn.3-7.intro': 'Otra vez cuatro puntos, pero esta vez formando un cuadrado.',
	'learn.3-7.tip': 'Pruébalo mentalmente: ¿hay dos ojos separados después de tu jugada?',
	'learn.3-7.yes':
		'Correcto, está muerto. Juegue donde juegue Negro, Blanco toma el punto opuesto en diagonal.',
	'learn.3-7.no':
		'Por desgracia no. Juegue donde juegue Negro, Blanco toma el punto opuesto en diagonal. El cuadrado está muerto.',
	'learn.3-8.ask': 'Salva el grupo rodeado.',
	'learn.3-8.intro':
		'Un tablero más grande, la misma idea: un punto divide el espacio mejor que los demás.',
	'learn.3-8.tip': '¿Qué punto toca más puntos libres?',
	'learn.4-1.ask': 'Haz clic en todos los territorios de Negro.',
	'learn.4-1.intro':
		'Los puntos libres rodeados de un solo color son territorio. Al final cada uno cuenta un punto.',
	'learn.4-1.tip': 'Negro tiene dos territorios: uno arriba y otro abajo.',
	'learn.4-1.wrong':
		'Este punto no es de Negro. Busca puntos libres que solo tocan piedras negras.',
	'learn.4-1.end': 'Correcto. Negro tiene aquí 9 y 15 puntos, 24 en total.',
	'learn.4-2.ask': 'Cierra tu frontera.',
	'learn.4-2.intro':
		'Tu territorio está a la izquierda y el de Blanco a la derecha. Pero tu muro todavía tiene un hueco.',
	'learn.4-2.tip': 'Sigue el muro negro de arriba abajo.',
	'learn.4-3.ask': 'Haz clic en todas las piedras muertas.',
	'learn.4-3.intro':
		'Las piedras dentro del territorio del otro que ya no pueden vivir están muertas. Al final simplemente se retiran.',
	'learn.4-3.tip': 'Una piedra de cada color está completamente sola en el territorio del otro.',
	'learn.4-3.wrong':
		'Esa no es una piedra muerta. Busca piedras que estén solas en el territorio del otro.',
	'learn.4-3.end':
		'Correcto. Las piedras muertas cuentan como las capturadas: un punto para el otro lado.',
	'learn.fill.tapDead': 'Retira del tablero las piedras muertas: tócalas.',
	'learn.fill.placeBlack': {
		one: 'Pon el prisionero de Negro en el territorio de Blanco.',
		other: 'Pon los {count} prisioneros de Negro en el territorio de Blanco, uno tras otro.'
	},
	'learn.fill.placeWhite': {
		one: 'Pon el prisionero de Blanco en el territorio de Negro.',
		other: 'Pon los {count} prisioneros de Blanco en el territorio de Negro, uno tras otro.'
	},
	'learn.fill.count':
		'Puntos libres en el territorio – Negro: {black} puntos, Blanco: {white} puntos',
	'learn.fill.notTheirs':
		'Aquí no: los prisioneros van al territorio del otro lado. Busca allí un punto libre.',
	'learn.fill.taken': 'Ahí ya hay una piedra. Busca un punto libre.',
	'learn.fill.notDead':
		'Esta piedra no está muerta. Las piedras muertas están solas en el territorio del otro lado.',
	'learn.fill.dead': 'Fuera: la piedra muerta se une a los prisioneros.',
	'learn.fill.placed': 'Bien.',
	'learn.prisoners.black': {
		one: 'Capturadas por Negro: 1',
		other: 'Capturadas por Negro: {count}'
	},
	'learn.prisoners.white': {
		one: 'Capturadas por Blanco: 1',
		other: 'Capturadas por Blanco: {count}'
	},
	'learn.4-3a.ask': 'Pon los prisioneros en el territorio de Blanco.',
	'learn.4-3a.intro':
		'Las piedras capturadas están junto al tablero. Al final las pones en el territorio del otro lado. Cada una llena allí un punto libre.',
	'learn.4-3a.tip': 'El territorio de Blanco está a la derecha.',
	'learn.4-3a.end':
		'Hecho. Blanco tiene ahora {white} puntos en vez de {before}, Negro {black}. Si Negro hubiera sumado en cambio los {count} prisioneros a sus puntos – {blackSum} contra {whiteSum} –, la diferencia sería la misma: {lead} puntos.',
	'learn.4-4.ask': 'Juega la partida hasta el final.',
	'learn.4-4.intro':
		'Arriba y abajo las fronteras todavía están abiertas. Ciérralas. Cuando una jugada ya no gana nada, pasas. Cuando los dos pasan, se acabó.',
	'learn.4-4.tip': 'Juega en el borde de arriba o de abajo, donde se encuentran Negro y Blanco.',
	'learn.4-4.done':
		'Fin: los dos han pasado. En el tablero Negro tiene {black} puntos, Blanco {white}.',
	'learn.4-4.end':
		'En partidas reales, a menudo quedan vacíos algunos puntos sueltos entre Negro y Blanco. No son de nadie y no cuentan.',
	'learn.4-4.open':
		'Los dos han pasado, pero todavía queda algo abierto: una frontera o una piedra que se puede capturar.',
	'learn.4-5.ask': 'Cuenta: ¿cuántos puntos tiene Negro?',
	'learn.4-5.intro':
		'El territorio y las piedras capturadas cuentan juntos. Blanco recibe 6,5 puntos extra porque Negro pudo empezar. Esto se llama komi.',
	'learn.4-5.tip': 'Cuenta primero los puntos libres de Negro y luego suma las piedras capturadas.',
	'learn.4-5.count': 'Negro ha capturado {black}, Blanco {white}. Komi para Blanco: {komi}.',
	'learn.4-5.yes': 'Correcto: 25 puntos de territorio y 2 piedras capturadas, 27 en total.',
	'learn.4-5.no': 'No del todo. Son 25 puntos de territorio y 2 piedras capturadas, 27 en total.',
	'learn.4-5.who':
		'Blanco tiene 20 puntos de territorio y 1 piedra capturada. ¿Quién gana con el komi?',
	'learn.4-5.yesWho': '¡Correcto! Blanco obtiene 21 + 6,5 = 27,5 y gana por medio punto.',
	'learn.4-5.noWho': 'No olvides el komi: 21 + 6,5 = 27,5. Blanco gana por medio punto.',
	'learn.4-5a.ask': 'Todos los prisioneros están puestos. ¿Cuántos puntos libres tiene Negro?',
	'learn.4-5a.intro':
		'Así se cuenta en un tablero real: primero se retiran las piedras muertas, luego cada lado pone sus prisioneros en el territorio del otro y después se cuentan los puntos libres.',
	'learn.4-5a.tip': 'Las piedras muertas están solas en el territorio del otro lado.',
	'learn.4-5a.yes': 'Correcto.',
	'learn.4-5a.no': 'Vuelve a contar, solo los puntos libres del territorio de Negro.',
	'learn.4-5a.who': 'Blanco recibe además {komi} puntos de komi. ¿Quién gana?',
	'learn.4-5a.yesWho': 'Correcto, gana Blanco.',
	'learn.4-5a.noWho': 'Gana Blanco: suma los {komi} puntos de komi a los puntos libres de Blanco.',
	'learn.4-5a.end':
		'Blanco gana por {lead} puntos. Sale lo mismo que en el ejercicio 4-5 con territorio y prisioneros: Negro {blackSum}, Blanco {whiteSum} con komi. Una piedra capturada es un punto. Una piedra muerta aporta su punto en el territorio y además se une a los prisioneros.',
	'learn.5-1.ask': 'Encierra los 9 puntos que brillan con el menor número de piedras posible.',
	'learn.5-1.intro':
		'¿Dónde es más fácil hacer territorio? Prueba en la esquina, en el lateral y en el centro. Haz clic en una de tus piedras para quitarla de nuevo.',
	'learn.5-1.tip': 'El borde te ayuda: ahí no hace falta valla.',
	'learn.5-1.used': { one: '{count} piedra', other: '{count} piedras' },
	'learn.5-1.best': {
		one: 'Encerrado con {count} piedra: no se puede con menos.',
		other: 'Encerrado con {count} piedras: no se puede con menos.'
	},
	'learn.5-1.more': {
		one: 'Encerrado con {count} piedra. También se puede con {best}.',
		other: 'Encerrado con {count} piedras. También se puede con {best}.'
	},
	'learn.5-1.end':
		'Para los mismos 9 puntos: 6 piedras en la esquina, 9 en el lateral, 12 en el centro. Por eso las partidas suelen empezar en las esquinas.',
	'learn.5-2.ask': '¿Dónde ayuda más este muro negro?',
	'learn.5-2.intro': 'Un muro actúa mucho más allá de sus piedras. Esto se llama influencia.',
	'learn.5-2.tip': 'Por un lado hay mucho espacio abierto; por el otro, Blanco ya ocupa el borde.',
	'learn.5-2.left': 'A la izquierda, hacia el borde',
	'learn.5-2.right': 'A la derecha, hacia el centro',
	'learn.5-2.yes':
		'¡Correcto! A la izquierda Blanco ya está en el borde. A la derecha hay mucho espacio abierto: ahí es donde más ayuda el muro.',
	'learn.5-2.no':
		'Más bien a la derecha: a la izquierda Blanco ya está en el borde. A la derecha hay mucho espacio abierto: ahí es donde más ayuda el muro.',
	'learn.5-3.ask': '¿Borde o centro? Haz clic en A o en B y compara.',
	'learn.5-3.intro':
		'A está en el borde, B en el centro. En el borde el territorio llega más fácilmente; en el centro, más bien la influencia. No hay respuesta incorrecta.',
	'learn.5-3.tip': 'Haz clic en los dos, uno tras otro, y mira cómo cambia el mapa.',
	'learn.5-3.a':
		'Así valora KataGo el tablero después de A: el borde izquierdo se vuelve más bien negro.',
	'learn.5-3.b':
		'Así valora KataGo el tablero después de B: el centro se vuelve más bien negro, pero todavía poco de él es seguro.',
	'learn.5-3.even': 'A KataGo le parecen los dos más o menos igual de buenos.',
	'learn.5-3.aBetter': {
		one: 'KataGo ve A aproximadamente {count} punto mejor.',
		other: 'KataGo ve A aproximadamente {count} puntos mejor.'
	},
	'learn.5-3.bBetter': {
		one: 'KataGo ve B aproximadamente {count} punto mejor.',
		other: 'KataGo ve B aproximadamente {count} puntos mejor.'
	},
	'learn.finished':
		'¡Lo has conseguido! Conoces las reglas y puedes jugar tu primera partida. ¡Que te diviertas!',
	'learn.goReplay': 'Ver partidas famosas',
	'learn.goPlay': 'Jugar en KGS',
	'learn.2-2.tip2': 'Juega en la última libertad de la piedra que brilla.',
	'learn.2-6.tip2': 'Juega en el punto que brilla: antes estaba allí tu piedra.',
	'learn.4-5.tip2': 'Para Blanco suma territorio, la piedra capturada y el komi.',
	'learn.4-4.more': 'Blanco ha respondido. Mira si todavía queda algo abierto arriba o abajo.',
	'learn.4-4.shut':
		'Todas las fronteras están cerradas. Ninguna jugada gana ya puntos: puedes pasar.',
	'learn.map': 'Así valora KataGo el tablero. Los cuadrados más grandes son más seguros.',
	'learn.cursor': 'Columna {x}, fila {y}: {what}',
	'learn.cursor.empty': 'libre',
	'learn.cursor.lit': 'libre, brillando',
	'learn.cursor.black': 'piedra negra',
	'learn.cursor.white': 'piedra blanca',
	'learn.keys': 'Tablero de Go. Muévete con las flechas, juega con Intro.',
	'learn.word.liberty': 'Libertad: un punto libre justo al lado de una piedra.',
	'learn.word.captured': 'Capturada: una piedra sin libertades sale del tablero.',
	'learn.word.atari': 'Atari: solo queda una libertad.',
	'learn.word.ko': 'Ko: una piedra no se puede recapturar enseguida.',
	'learn.word.eye': 'Ojo: un punto libre rodeado por completo de piedras de un mismo grupo.',
	'learn.word.alive': 'Un grupo está vivo cuando ya nadie puede capturarlo. Si no, está muerto.',
	'learn.word.territory': 'Territorio: puntos libres rodeados de un solo color.',
	'learn.word.komi': 'Komi: 6,5 puntos extra para Blanco.',
	'learn.word.influence': 'Influencia: el efecto de las piedras sobre el tablero vacío.',
	'learn.6-1.ask': '¿Capturar o salvar?',
	'learn.6-1.intro':
		'Dos grupos están en peligro: dos piedras negras y dos blancas. Tienes una jugada.',
	'learn.6-1.tip': 'Una jugada puede hacer las dos cosas: capturar y salvar.',
	'learn.6-1.ran':
		'Salvada, pero ahora Blanco también salva sus piedras. Capturar habría conseguido las dos cosas.',
	'learn.6-2.ask': '¿Puede vivir este grupo?',
	'learn.6-2.intro':
		'El grupo negro del borde tiene sitio para dos ojos, si encuentras el punto correcto.',
	'learn.6-2.tip': 'Divide el espacio libre en dos ojos.',
	'learn.6-2.again': '¿Y aquí, en otro lado?',
	'learn.6-3.ask': '¿Seguir jugando o pasar?',
	'learn.6-3.intro':
		'Dos tableros casi terminados. En uno Blanco todavía puede entrar; en el otro todo está cerrado.',
	'learn.6-3.tip': 'Busca un agujero en el muro negro.',
	'learn.6-3.board': 'Tablero {n}',
	'learn.6-3.pick': '¿En qué tablero todavía tienes que jugar?',
	'learn.6-3.closed': 'Aquí todo está cerrado: Blanco no entra por ningún lado. Aquí pasarías.',
	'learn.6-3.close': 'Correcto, aquí todavía hay un agujero. Cierra la frontera.',
	'learn.6-4.ask': 'Juega la partida hasta el final y cuenta.',
	'learn.6-4.intro':
		'Una partida casi terminada. Cierra los sitios abiertos de la frontera y luego pasan los dos. Después retiras las piedras muertas, pones los prisioneros y cuentas, con komi.',
	'learn.6-4.tip': 'Mira el borde: ¿dónde tiene un agujero el muro negro?',
	'learn.6-4.count': 'Todos los prisioneros están puestos. ¿Cuántos puntos libres tiene Negro?',
	'learn.6-4.yes': 'Correcto.',
	'learn.6-4.no': 'Vuelve a contar, solo los puntos libres del territorio de Negro.',
	'learn.6-4.who': 'Blanco recibe además {komi} puntos de komi. ¿Quién gana?',
	'learn.6-4.yesWho': 'Correcto, gana Blanco, por muy poco.',
	'learn.6-4.noWho': 'Gana Blanco: suma los {komi} puntos de komi a los puntos libres de Blanco.',
	'learn.6-4.end':
		'¡Hecho! Blanco gana por {lead} puntos. Contado con territorio y prisioneros: Negro {blackSum}, Blanco {whiteSum} con komi. Ya puedes jugar una partida hasta el final y contarla.',
	'learn.exam.ownTerritory':
		'Eso es tu propio territorio: una piedra aquí te cuesta un punto. Retírala.',
	'learn.exam.notHere':
		'Esta jugada no cierra nada. Retírala y cierra los sitios abiertos de la frontera.',
	'learn.exam.takeBack': 'Primero deshaz tu última jugada.',
	'learn.exam.stillOpen': 'No pases todavía: aún queda algo abierto en la frontera.',
	'learn.exam.bothPassed': 'Los dos han pasado. Ahora contamos.',
	'learn.exam.closed': 'Bien, eso está cerrado.',
	'learn.exam.whiteIn': 'Blanco entra por el otro sitio abierto. ¿Y ahora?',
	'learn.exam.undone': 'Deshecho.',
	'learn.exam.over': 'La partida ha terminado.',
	'learn.exam.pass': 'Pasar',
	'learn.exam.undo': 'Deshacer',
	'learn.new': 'Nuevo',
	'learn.pool.capture.ask': 'Captura la piedra blanca.',
	'learn.pool.capture.intro': 'A una piedra blanca solo le queda una libertad.',
	'learn.pool.capture.tip': 'Quítale su última libertad.',
	'learn.pool.save.ask': 'Salva tu piedra.',
	'learn.pool.save.intro': 'A tu piedra solo le queda una libertad: está en atari.',
	'learn.pool.save.tip': 'Alárgala hacia donde consiga nuevas libertades.',
	'learn.pool.connect.ask': 'Conecta tus dos piedras.',
	'learn.pool.connect.intro':
		'Dos piedras negras están muy cerca la una de la otra. Blanco quiere cortarlas.',
	'learn.pool.connect.tip': 'Juega entre ellas.',
	'learn.pool.cut.ask': 'Captura una de las piedras blancas.',
	'learn.pool.cut.intro':
		'Dos piedras blancas solo están unidas en diagonal. Si las cortas, Blanco solo puede salvar una.',
	'learn.pool.cut.tip': 'Juega en el punto donde se conectarían.',
	'learn.pool.both.ask': '¿Capturar o salvar?',
	'learn.pool.both.intro':
		'Dos grupos están en peligro: dos piedras negras y dos blancas. Tienes una jugada.',
	'learn.pool.both.tip': 'Una jugada puede hacer las dos cosas: capturar y salvar.',
	'learn.pool.live.ask': 'Haz dos ojos.',
	'learn.pool.live.intro':
		'Tu grupo está rodeado. Dentro hay sitio para dos ojos, si encuentras el punto correcto.',
	'learn.pool.live.tip': 'Juega en el punto que toca todos los demás puntos libres.',
	'learn.pool.kill.ask': 'Impide los dos ojos.',
	'learn.pool.kill.intro':
		'El grupo blanco está rodeado. Dentro tiene sitio para ojos: toma su punto más importante.',
	'learn.pool.kill.tip': 'Juega en el punto que toca todos los demás puntos libres.',
	'learn.pool.close.ask': 'Cierra tu frontera.',
	'learn.pool.close.intro':
		'Tu territorio está casi terminado. Pero el muro negro todavía tiene un agujero.',
	'learn.pool.close.tip': 'Recorre el muro negro piedra a piedra.',
	'learn.pool.countEasy.ask': '¿Cuántos puntos de territorio tiene Negro?',
	'learn.pool.countEasy.intro':
		'Las fronteras están cerradas. Cuenta los puntos libres que solo rodea Negro.',
	'learn.pool.countEasy.tip': 'Cuenta fila por fila.',
	'learn.pool.countEasy.no': 'Vuelve a contar: solo los puntos libres del territorio de Negro.',
	'learn.pool.countEasy.end': 'Bien contado: Negro tiene {black} puntos de territorio.',
	'learn.pool.countMedium.ask':
		'Todos los prisioneros están puestos. ¿Cuántos puntos libres tiene Negro?',
	'learn.pool.countMedium.intro':
		'Primero cada lado pone sus prisioneros en el territorio del otro y después se cuentan los puntos libres.',
	'learn.pool.countMedium.tip': 'Cuenta fila por fila.',
	'learn.pool.countMedium.no': 'Vuelve a contar: solo los puntos libres del territorio de Negro.',
	'learn.pool.countMedium.end': 'Correcto: Negro tiene {black} puntos libres, Blanco {white}.',
	'learn.pool.countHard.ask':
		'Todos los prisioneros están puestos. ¿Cuántos puntos libres tiene Negro?',
	'learn.pool.countHard.intro':
		'Retira las piedras muertas, pon los prisioneros, cuenta… y no olvides el komi.',
	'learn.pool.countHard.tip': 'Las piedras muertas están solas en el territorio del otro lado.',
	'learn.pool.countHard.no': 'Vuelve a contar: solo los puntos libres del territorio de Negro.',
	'learn.pool.countHard.end': 'Hecho: Blanco gana por {lead} puntos.',
	'learn.pool.yes': 'Correcto.',
	'learn.pool.who': 'Blanco recibe además {komi} puntos de komi. ¿Quién gana?',
	'learn.pool.yesWho': 'Correcto, gana Blanco.',
	'learn.pool.noWho': 'Gana Blanco: suma los {komi} puntos de komi a los puntos libres de Blanco.',
	'learn.round.title': 'Todo mezclado',
	'learn.round.intro':
		'Cinco posiciones de todo lo que has aprendido, sin decir de qué se trata. No cuenta para tu progreso.',
	'learn.round.easy': 'Fácil',
	'learn.round.medium': 'Medio',
	'learn.round.hard': 'Difícil',
	'learn.round.summary': '{solved} de {total} hechos, {clean} sin pista',
	'learn.round.missed': 'Vuelve a mirar estas:',
	'learn.round.again': 'Volver a mirar',
	'learn.round.more': 'Otra ronda',
	'learn.round.goOn': 'Cómo seguir:',
	'learn.fill.noStone':
		'Aquí no hay ninguna piedra. Las piedras muertas están solas en el territorio del otro lado.',
	'learn.fill.tipDead': 'Las piedras muertas están solas en el territorio del otro lado.',
	'learn.fill.tipPlace':
		'Los prisioneros van al territorio del otro lado, a un punto libre de allí.',
	'learn.fill.exam.ask': 'Cuéntala.',
	'learn.fill.exam.intro':
		'Los dos han pasado. Ahora retiras las piedras muertas, pones los prisioneros y cuentas, con komi.',
	'learn.fill.exam.tip': 'Las piedras muertas están solas en el territorio del otro lado.',
	'learn.fill.exam.end':
		'¡Hecho! Blanco gana por {lead} puntos. Contado con territorio y prisioneros: Negro {blackSum}, Blanco {whiteSum} con komi. Ya puedes jugar una partida hasta el final y contarla.'
};
