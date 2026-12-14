import type { tv as de } from '../de/tv.ts';
import type { PartialTranslation } from '../types.ts';

// French, machine-translated from en/tv.ts (not proofread).
export const tv: PartialTranslation<typeof de> = {
	// Shared
	'tv.cancel': 'Annuler',
	'tv.onAirPlanned': 'à l’antenne (prévu)',

	// BroadcastCard: status line of the boards (list metadata)
	'tv.status.oneRunning': 'Partie en cours',
	'tv.status.onePaused': 'Partie en pause',
	'tv.status.oneAdjourned': 'Partie ajournée',
	'tv.status.oneOver': 'Partie terminée',
	'tv.status.running': { one: '{count} partie en cours', other: '{count} parties en cours' },
	'tv.status.paused': { one: '{count} partie en pause', other: '{count} parties en pause' },
	'tv.status.adjourned': { one: '{count} partie ajournée', other: '{count} parties ajournées' },
	'tv.status.over': { one: '{count} partie terminée', other: '{count} parties terminées' },
	'tv.status.move': 'Coup {move}',

	// BroadcastCard: title above the boards
	'tv.broadcast.recordingTitle': 'Partie finale à rejouer · enregistrement',
	'tv.broadcast.boardsKgsOgs': 'Plateaux de la retransmission (KGS + OGS)',
	'tv.broadcast.boardsOn': {
		one: 'Plateau sur {source}',
		other: '{count} plateaux sur {source}'
	},
	'tv.broadcast.ogsOnStreamOpen': 'Plateau OGS disponible à l’ouverture du stream',
	'tv.broadcast.ogsAvailable': 'Plateau OGS disponible',
	'tv.broadcast.ogsLoading': 'Chargement du plateau OGS …',
	'tv.broadcast.ogsAppears': 'Le plateau OGS apparaît dès que la partie commence',
	'tv.broadcast.noKgsStreamOnly': 'Pas de plateau KGS – stream seulement',
	'tv.broadcast.noKgsBoard': 'Aucun plateau KGS correspondant en ligne pour l’instant',
	'tv.broadcast.boardOnly': 'Plateau seul',
	'tv.broadcast.showVideo': 'Afficher la vidéo',
	'tv.broadcast.close': 'Fermer la retransmission',
	'tv.broadcast.openBoard': 'Ouvrir le plateau',
	'tv.broadcast.openBoards': 'Ouvrir les plateaux',
	'tv.broadcast.ogsFailed': 'Impossible de charger le plateau OGS : {error}',
	'tv.broadcast.recordingHint':
		'Le plateau apparaît à côté de la vidéo après « Charger le stream ».',

	// BroadcastCard: how fresh the OGS board is
	'tv.ogsStatus.staleSince': 'Connexion à OGS perdue – dernière mise à jour à {time} ({error})',
	'tv.ogsStatus.stale': 'Connexion à OGS perdue ({error})',
	'tv.ogsStatus.over':
		'Partie terminée – une autre partie entre les mêmes joueurs apparaîtra automatiquement',
	'tv.ogsStatus.liveDelayed': 'En direct – plateau retardé de {seconds} s',
	'tv.ogsStatus.live': 'En direct – les coups apparaissent immédiatement',
	'tv.ogsStatus.polling': 'Le plateau est vérifié toutes les quelques secondes',

	// BroadcastCard: board delay
	'tv.delay.label': 'Retard du plateau',
	'tv.delay.off': 'désactivé',
	'tv.delay.earlier': 'Plateau {seconds} secondes plus tôt',
	'tv.delay.later': 'Plateau {seconds} secondes plus tard',
	'tv.delay.sync': 'Dans la vidéo maintenant : coup {move}',
	'tv.delay.syncWait': 'Synchronisation : en attente du prochain coup …',
	'tv.delay.syncHint':
		'Cliquez au moment où ce coup est joué dans la vidéo – GoTV ajuste le retard en conséquence.',
	'tv.delay.syncOther': 'Autre coup …',
	'tv.delay.syncPick': 'Quel coup est dans la vidéo en ce moment ?',
	'tv.delay.syncMove': 'Coup {move}',
	'tv.delay.synced': 'Retard réglé sur {seconds} s',

	// BroadcastCard: assigning an OGS game link
	'tv.link.assign': 'Associer un lien de partie OGS',
	'tv.link.remove': 'Supprimer le lien',
	'tv.link.inputLabel': 'Lien de partie OGS',
	'tv.link.submit': 'Associer',
	'tv.link.invalid': 'Ce n’est pas un lien de partie OGS. Attendu : https://online-go.com/game/…',

	// BroadcastCard: divider and cinema mode
	'tv.split.resize': 'Redimensionner la vidéo et le plateau',
	'tv.split.valueText': 'Vidéo {percent} pour cent',
	'tv.split.label': 'Répartition entre stream et plateau',
	'tv.split.stream': 'Stream',
	'tv.split.board': 'Plateau',
	'tv.cinema.enter': 'Mode cinéma',
	'tv.cinema.exit': 'Quitter le mode cinéma (Esc)',
	'tv.cinema.showChat': 'Afficher le chat',
	'tv.cinema.hideChat': 'Masquer le chat',

	// CinemaExample
	'tv.example.title': 'Essayer GoTV',
	'tv.example.subtitle': 'Exemple · enregistrement, pas une partie en direct',
	'tv.example.eventName': 'Finale du championnat d’Europe 2026 · Andrii Kravets contre Ali Jabarin',
	'tv.example.eventNotes':
		'La chaîne de l’EGF montre son programme actuel ou son image hors ligne. Le plateau de relecture montre la finale historique et fonctionne indépendamment de la vidéo.',
	'tv.example.sourceBefore': 'Partie issue des',
	'tv.example.sourceLink': 'archives officielles de l’EGF',

	// StreamEmbed
	'tv.stream.noVideo': 'Aucun stream vidéo n’est indiqué pour ce tournoi.',
	'tv.stream.cannotEmbedOn': 'Ce stream ne peut pas être intégré directement ({platform}).',
	'tv.stream.cannotEmbed': 'Ce stream ne peut pas être intégré directement.',
	'tv.stream.openTournamentPage': 'Ouvrir la page du tournoi',
	'tv.stream.openExternally': 'Ouvrir à l’extérieur',
	'tv.stream.placeholder':
		'Le stream est intégré avec le lecteur officiel de {platform}. GoTV ne se connecte à {platform} qu’après votre clic.',
	'tv.stream.channelHint':
		'Si la chaîne n’est pas en direct en ce moment, le lecteur indique qu’elle est hors ligne.',
	'tv.mini.board': 'Plateau',
	'tv.mini.boardWaiting': 'Le plateau apparaît dès que la partie commence.',
	'tv.mini.boardDelayed': 'Le plateau suit avec le retard réglé …',
	'tv.mini.popOut': 'Dans sa propre fenêtre',
	'tv.mini.popOutHint':
		'Ouvre le stream dans sa propre fenêtre, que vous pouvez aussi déplacer sur un autre écran. Le lecteur redémarre alors une fois.',
	'tv.mini.window': 'Stream',
	'tv.mini.windowGone': 'Cette retransmission n’existe plus.',
	'tv.mini.delay': 'Plateau {seconds} s derrière le serveur',
	'tv.mini.gameAt': 'partie au coup {move}',
	'tv.mini.delayLess': '−5 s',
	'tv.mini.delayMore': '+5 s',
	'tv.mini.load': 'Charger le stream',
	'tv.mini.loadHint': 'Le stream vient de {platform} – il n’est chargé qu’après votre clic.',
	'tv.stream.loadInWindow': 'Charger dans sa propre fenêtre',
	'tv.mini.back': 'Retour au stream',
	'tv.mini.close': 'Arrêter le stream',
	'tv.mini.move': 'Déplacer le stream (tirer ou touches fléchées)',
	'tv.mini.resize': 'Changer la taille (tirer ou touches fléchées)',
	'tv.stream.load': 'Charger le stream',

	// StreamChat
	'tv.streamChat.show': 'Afficher le chat {platform}',
	'tv.streamChat.hide': 'Masquer le chat {platform}',
	'tv.streamChat.hint': 'charge le chat {platform} ; pour écrire, il faut un compte {platform}',
	'tv.streamChat.frameTitle': 'Chat : {title}',

	// TvSourceBadge
	'tv.source.ogs': 'Plateau provenant de online-go.com (OGS)',
	'tv.source.kgs': 'Plateau provenant du KGS Go Server',

	// TvGamePanel
	'tv.panel.over': 'Partie terminée',
	'tv.panel.overWithScore': 'Partie terminée : {score}',
	'tv.panel.loading': 'Chargement du plateau depuis {source} …',
	'tv.panel.delayWaiting':
		'Le plateau démarre dans {seconds} s, pour ne pas devancer la vidéo retardée.',
	'tv.panel.tabs': 'Partie',
	'tv.panel.chat': 'Chat',
	'tv.panel.info': 'Infos',
	'tv.panel.observerCount': { one: '{count} observateur', other: '{count} observateurs' },
	'tv.panel.gameInfo': 'Infos sur la partie',
	'tv.panel.observers': 'Observateurs',
	'tv.panel.gameChat': 'Chat de partie {source}',
	'tv.panel.noMessages': 'Pas encore de messages.',
	'tv.panel.chatLoading': 'Chargement du chat …',

	// BoardPreviewGrid
	'tv.preview.boardAfterClick': 'Plateau après un clic',
	'tv.preview.over': 'terminée',
	'tv.preview.move': 'Coup {move}',
	'tv.preview.running': 'en cours',

	// OfflineNotice
	'tv.offline':
		'Hors ligne · Rejouer et KataGo continuent de fonctionner, y compris les parties de tournoi ouvertes auparavant. Les streams, les plateaux en direct et les nouvelles données du calendrier nécessitent Internet.',

	// FavoriteStar
	'tv.favorite.remove': 'Retirer {name} de Mon GoTV',
	'tv.favorite.add': 'Ajouter {name} à Mon GoTV',

	// MyGoTv
	'tv.my.title': 'Mon GoTV',
	'tv.my.blocked': 'Les rappels sont bloqués dans le navigateur',
	'tv.my.remind': 'Me le rappeler 10 min avant (tant que GoTV est ouvert)',
	'tv.my.hint':
		'Marquez des chaînes et des tournois avec ☆ – ils apparaissent alors ici avec leur prochaine date.',
	'tv.my.toChannels': 'Vers les chaînes',
	'tv.my.kindChannel': 'Chaîne',
	'tv.my.kindEvent': 'Tournoi',
	'tv.my.now': 'à l’antenne',
	'tv.my.nextPlanned': 'prochaine émission {when} (prévu)',
	'tv.my.noTime': 'pas d’horaire fixe',
	'tv.my.today': 'aujourd’hui {time}',
	'tv.my.dayTime': '{day} {time}',

	// reminders.ts (browser notification)
	'tv.reminder.planned': 'Horaire fixe {time} (prévu)',
	'tv.reminder.starts': 'Commence à {time}',

	// ChannelsView
	'tv.channels.favorites': '★ Favoris',
	'tv.channels.players': 'Joueurs',
	'tv.channels.organizations': 'Fédérations et tournois',
	'tv.channels.loading': 'Chargement des chaînes …',
	'tv.channels.error': 'Impossible de charger les chaînes (events.json inaccessible).',
	'tv.channels.retry': 'Réessayer',
	'tv.channels.empty': 'Aucune chaîne répertoriée.',

	// ChannelCard
	'tv.channel.schedule': 'Horaire fixe : {schedule} (heure allemande)',
	'tv.channel.openOn': 'Ouvrir sur {platform} (avec chat)',
	'tv.channel.youtubeHint': 'Chat, j’aime et abonnement directement sur YouTube.',

	// ChannelWeek
	'tv.week.title': 'Programme de la semaine · horaires fixes (heure allemande, prévu)',
	'tv.week.today': '{day} (aujourd’hui)',
	'tv.week.running': '(à l’antenne)',
	'tv.weekday.1': 'Lundi',
	'tv.weekday.2': 'Mardi',
	'tv.weekday.3': 'Mercredi',
	'tv.weekday.4': 'Jeudi',
	'tv.weekday.5': 'Vendredi',
	'tv.weekday.6': 'Samedi',
	'tv.weekday.7': 'Dimanche',

	// model/tvChannels.ts: week plan and fixed air times ("Sundays 10:30")
	'tv.weekdayShort.1': 'Lun',
	'tv.weekdayShort.2': 'Mar',
	'tv.weekdayShort.3': 'Mer',
	'tv.weekdayShort.4': 'Jeu',
	'tv.weekdayShort.5': 'Ven',
	'tv.weekdayShort.6': 'Sam',
	'tv.weekdayShort.7': 'Dim',
	'tv.weekdays.1': 'le lundi',
	'tv.weekdays.2': 'le mardi',
	'tv.weekdays.3': 'le mercredi',
	'tv.weekdays.4': 'le jeudi',
	'tv.weekdays.5': 'le vendredi',
	'tv.weekdays.6': 'le samedi',
	'tv.weekdays.7': 'le dimanche',
	'tv.schedule.slot': '{weekdays} à {time}',

	// model/OgsTvSource.ts: errors shown at the OGS board
	'tv.ogs.playerNotFound': 'Joueur OGS introuvable : {name}',
	'tv.ogs.unreachable': 'OGS injoignable',
	'tv.ogs.boardUnreachable': 'Plateau OGS injoignable',
	'tv.videos.title': 'Nouvelles vidéos des chaînes',
	'tv.videos.onYouTube': 'Sur YouTube',
	'tv.kgsNow.title': 'En ce moment sur KGS',
	'tv.kgsNow.hint':
		'Parties de tournoi KGS en cours et parties retransmises par KGS – même sans stream ni entrée au calendrier.',
	'tv.kgsNow.tournament': 'Tournoi',
	'tv.kgsNow.broadcast': 'Retransmission',
	'tv.kgsNow.unknownRoom': 'salon inconnu',
	'tv.kgsNow.boards': { one: '{count} plateau', other: '{count} plateaux' },
	'tv.kgsNow.toBoards': 'Vers la vue des plateaux',
	'tv.kgsNow.boardsAdded': {
		one: '{count} plateau dans la vue des plateaux.',
		other: '{count} plateaux dans la vue des plateaux.'
	},
	'tv.kgsNow.boardsFull': {
		one: 'La vue des plateaux est pleine – seul {count} plateau a pu y entrer.',
		other: 'La vue des plateaux est pleine – seuls {count} plateaux ont pu y entrer.'
	},
	'tv.broadcast.analyse': 'Masquer la vidéo – analyser avec KataGo'
};
