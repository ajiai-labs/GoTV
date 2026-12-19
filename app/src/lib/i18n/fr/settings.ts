import type { settings as de } from '../de/settings.ts';
import type { PartialTranslation } from '../types.ts';

// French, machine-translated from en/settings.ts (not proofread).
export const settings: PartialTranslation<typeof de> = {
	'settings.pageTitle': 'Paramètres – GoTV',
	'settings.title': 'Paramètres',
	'settings.language': 'Langue / Language',
	'settings.languageHint': 'S’applique immédiatement et est mémorisé dans ce navigateur.',
	'settings.languageSystem': 'Langue du système ({name})',
	'settings.machineTranslated':
		'Cette langue est traduite automatiquement et n’a pas encore été relue. Un texte manquant s’affiche en anglais. Les améliorations sont les bienvenues sur GitHub.',
	'settings.design': 'Apparence',
	'settings.connection.title': 'Connexion à KGS',
	'settings.connection.today': {
		one: 'Aujourd’hui {count} coupure',
		other: 'Aujourd’hui {count} coupures'
	},
	'settings.connection.week': { one: '{count} en 7 jours', other: '{count} en 7 jours' },
	'settings.connection.recent': 'Dernières',
	'settings.connection.none': 'Aucune coupure – la connexion a fonctionné sans problème.',
	'settings.connection.clear': 'Effacer le rapport',
	'settings.connection.relogin': '✓ reconnecté',
	'settings.connection.seconds': ' ({seconds} s)',
	'settings.connection.note':
		'Conservé uniquement dans ce navigateur, 30 jours. « Connecté ailleurs » ne compte pas comme une coupure.',
	'settings.connection.kind.unknownChannel': 'Erreur KGS « Unknown channel »',
	'settings.connection.kind.internalError': 'autre erreur KGS (« Internal error »)',
	'settings.connection.kind.closed': 'connexion fermée par KGS',
	'settings.connection.kind.elsewhere': 'connecté ailleurs',
	'settings.connection.kind.otherLogout': 'déconnecté par KGS',
	'settings.connection.kind.network': 'réseau interrompu',
	'settings.font': 'Police :',
	'settings.font.noto': 'Noto Sans',
	'settings.font.bricolage': 'Bricolage',
	'settings.font.classic': 'Classique (Tahoma)',
	'settings.tone': 'Teinte :',
	'settings.tone.paper': 'Papier chaud',
	'settings.tone.yellow': 'Jaune',
	'settings.tone.red': 'Rouge',
	'settings.tone.blue': 'Bleu',
	'settings.tone.green': 'Vert (ancien)',
	'settings.designHint': 'S’applique immédiatement et est mémorisé dans ce navigateur.',
	'settings.navOrder': 'Ordre du menu',
	'settings.navOrderHint':
		'Ce qui apparaît en premier en haut. Pendant une retransmission, « Direct » s’allume – dans l’ordre KGS, il passe alors en tête.',
	'settings.navOrder.gotv.name': 'GoTV',
	'settings.navOrder.gotv.description': 'Les retransmissions d’abord, puis KGS.',
	'settings.navOrder.kgs.name': 'KGS',
	'settings.navOrder.kgs.description':
		'Comme un client KGS : Observer, Jouer, Chat, Recherche d’abord. Pendant une retransmission, Direct passe en tête.',
	'settings.myData': 'Mes données',
	'settings.design.modern.name': 'Moderne',
	'settings.design.modern.description': 'Clair et calme, avec le plateau et le stream au centre.',
	'settings.design.modernDark.name': 'Moderne sombre',
	'settings.design.modernDark.description':
		'L’apparence moderne en sombre – reposante pour les yeux le soir et en mode cinéma.',
	'settings.design.oldschoolDark.name': 'Classique sombre',
	'settings.design.oldschoolDark.description':
		'Le classique pour le soir : fenêtres sombres avec les mêmes cadres et boutons, le plateau reste en bois.',
	'settings.design.oldschool.name': 'Classique',
	'settings.design.oldschool.description':
		'Comme les programmes de go classiques : fenêtres grises, plateau en bois avec des pierres ombrées.',
	'settings.learnMenu.name': 'Afficher « Apprendre le go » dans le menu',
	'settings.learnMenu.description':
		'Le cours pour débutants. Si vous connaissez déjà les règles, décochez-le – votre progression reste enregistrée.',
	'settings.sounds': 'Sons pendant la partie',
	'settings.soundsHint':
		'Pour vos propres parties KGS – pour entendre que la partie continue, même loin de l’écran.',
	'settings.sounds.stones.name': 'Clic de la pierre',
	'settings.sounds.stones.description': 'À chaque coup, aussi ceux de votre adversaire.',
	'settings.sounds.gameStart.name': 'Début de partie',
	'settings.sounds.gameStart.description':
		'Un carillon clair dès que votre partie commence : appariement automatique, défi accepté, partie reprise.',
	'settings.sounds.countdown.name': 'Temps qui s’écoule',
	'settings.sounds.countdown.description':
		'Un bip pour chacune des 10 dernières secondes de votre pendule, les 3 derniers plus aigus.',
	'settings.sounds.messages.name': 'Message de chat',
	'settings.sounds.messages.description':
		'Quand quelqu’un vous écrit : un message privé ou le chat de votre partie en cours.',
	'settings.sounds.variant': 'Son : {sound}',
	'settings.sounds.variant.kaya': 'Plateau en kaya',
	'settings.sounds.variant.thick': 'Plateau épais',
	'settings.sounds.variant.table': 'Plateau de table',
	'settings.sounds.variant.room': 'Plateau dans une pièce',
	'settings.sounds.variant.gongChord': 'Gong avec accord',
	'settings.sounds.variant.deepGong': 'Gong grave',
	'settings.sounds.variant.bowl': 'Bol chantant',
	'settings.sounds.variant.bassPulse': 'Pulsation de basse',
	'settings.sounds.variant.ebowl': 'Bol électronique',
	'settings.sounds.variant.pulse': 'Pulsation grave',
	'settings.sounds.variant.katrain': 'Pendule (KaTrain)',
	'settings.sounds.variant.dingDong': 'Ding-dong',
	'settings.sounds.variant.smallBowl': 'Petit bol',
	'settings.sounds.variant.twoBowls': 'Deux bols',
	'settings.sounds.variant.drop': 'Goutte',
	'settings.sounds.sample': 'Écouter',
	'settings.streamOnLeave': 'Stream en direct au changement de page',
	'settings.streamOnLeave.hint':
		'Ce que devient un stream en direct en cours quand vous changez de page dans la barre du haut.',
	'settings.streamOnLeave.window': 'Dans sa propre fenêtre',
	'settings.streamOnLeave.window.description':
		'Une fenêtre à part avec la vidéo et le plateau, que vous pouvez placer à votre guise ou déplacer sur un autre écran. Le lecteur redémarre alors une fois.',
	'settings.streamOnLeave.mini': 'Petite fenêtre dans GoTV',
	'settings.streamOnLeave.mini.description':
		'Continue sans interruption dans un coin de GoTV et revient à sa place sur sa page.',
	'settings.gameWindows': 'Fenêtres de partie',
	'settings.gameWindows.name': 'Ouvrir les parties dans leur propre fenêtre',
	'settings.gameWindows.description':
		'Comme dans CGoban : chaque partie sur laquelle vous cliquez a sa propre fenêtre ; si elle est déjà ouverte, elle passe au premier plan. La fenêtre principale garde les listes et les chats.'
};
