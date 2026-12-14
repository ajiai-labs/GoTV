import type { game as de } from '../de/game.ts';
import type { PartialTranslation } from '../types.ts';

// French, machine-translated from en/game.ts (not proofread).
export const game: PartialTranslation<typeof de> = {
	// Shared
	'game.move': 'Coup {move}',
	'game.more': 'Plus',
	'game.color.white': 'Blanc',
	'game.color.black': 'Noir',

	// GameScreen
	'game.screen.over': 'Partie terminée',
	'game.screen.overWithScore': 'Partie terminée : {score}',
	'game.screen.closeWindow': 'Fermer la fenêtre',
	'game.screen.ownWindow': 'Fenêtre séparée',
	'game.screen.ownWindowHint': 'Afficher la partie dans sa propre fenêtre, comme dans CGoban',
	'game.screen.ownWindowRefused':
		'Le navigateur n’a pas ouvert la fenêtre. Autorisez les fenêtres pop-up pour GoTV et réessayez.',
	'game.screen.back': 'Retour',
	'game.screen.board': 'Plateau',
	'game.screen.broadcast': 'Retransmission',
	'game.screen.live': 'En direct : {name}',
	'game.screen.analyze': 'Analyser avec KataGo',
	'game.screen.splitter': 'Agrandir ou réduire le plateau',
	'game.screen.splitterValue': 'Largeur du plateau {width} pixels',
	'game.replay.discuss': 'Discuter avec l’adversaire',
	'game.review.tools': 'Outil',
	'game.review.toolStone': 'Poser une pierre',
	'game.review.toolTriangle': 'Triangle',
	'game.review.toolSquare': 'Carré',
	'game.review.toolCircle': 'Cercle',
	'game.review.toolCross': 'Croix',
	'game.review.toolLabel': 'Lettres',
	'game.review.giveTo': 'Donner le contrôle à …',
	'game.review.give': 'Donner le contrôle',
	'game.review.takeBack': 'Reprendre le contrôle',
	'game.review.save': 'Enregistrer dans les archives KGS',
	'game.review.saved': 'Enregistré dans les archives KGS',
	'game.review.saving': 'Enregistrement …',
	'game.review.saveAgain': 'Enregistrer à nouveau',
	'game.review.saveFailed': 'Non enregistré – KGS n’a pas confirmé.',
	'game.review.youControl':
		'Vous avez le contrôle : tout le monde ici voit vos coups et votre navigation.',
	'game.review.control': 'Contrôle : {name}',
	'game.screen.waiting':
		'En attente de {name}. Si votre adversaire est en ligne, KGS l’a prévenu et la partie reprend ici. S’il ne vient pas, fermez-la et réessayez plus tard.',
	'game.screen.closeWaiting': 'Fermer la partie …',
	'game.screen.adjourned':
		'Partie ajournée – KGS l’a interrompue après la coupure de connexion. « Reprendre » la recharge et prévient votre adversaire.',
	'game.screen.resume': 'Reprendre',
	'game.screen.moveFailed':
		'Le coup n’est pas parvenu à KGS – veuillez le rejouer une fois la connexion rétablie.',
	'game.screen.splitterFitValue': 'Largeur du plateau {width} pixels, barre latérale {side} pixels',
	'game.screen.tabs': 'Affichage',
	'game.screen.tabChat': 'Chat',
	'game.screen.tabInfo': 'Infos',
	'game.screen.observers': { one: '{count} observateur', other: '{count} observateurs' },

	// GameMoreMenu
	'game.moreMenu.downloadSgf': 'Télécharger le SGF',
	'game.moreMenu.openEidoGo': 'Ouvrir dans EidoGo',
	'game.moreMenu.gameInfo': 'Infos sur la partie',
	'game.estimate.title': 'Estimer le score',
	'game.estimate.boardLabel': 'Plateau avec territoire estimé',
	'game.estimate.working': 'Estimation …',
	'game.estimate.even': 'À peu près égal',
	'game.estimate.leads': '{color} mène d’environ {points} points',
	'game.estimate.points': '{points} points',
	'game.estimate.pointsKomi': '{points} points (avec {komi} de komi)',
	'game.estimate.noBoard': 'Cette partie n’a pas encore de plateau.',
	'game.estimate.note':
		'Estimation grossière à partir de nombreuses parties aléatoires, sans IA. Petites pierres : à qui le point appartient probablement ; les pierres pâles semblent mortes. Les zones ouvertes ne comptent qu’en partie. Souvent faux dans les grands combats de vie et de mort.',
	'game.moreMenu.localCopy': 'Examiner en local',
	'game.moreMenu.copyToRoom': 'Copier la partie dans …',
	'game.moreMenu.copyText':
		'KGS crée une copie de la partie sous forme de revue dans l’un de vos salons. Vous pouvez y essayer des coups et en discuter avec d’autres.',
	'game.moreMenu.copyRoom': 'Salon',
	'game.moreMenu.copySend': 'Copier',
	'game.moreMenu.copySent':
		'La copie est en cours de création et s’ouvre sous « Observer » dans un instant.',
	'game.moreMenu.copyNoRoom':
		'Vous n’êtes dans aucun salon. Rejoignez d’abord un salon sous « Chat ».',
	'game.moreMenu.size': 'Taille',
	'game.moreMenu.id': 'ID',
	'game.moreMenu.date': 'Date',
	'game.moreMenu.result': 'Résultat',
	'game.moreMenu.propBlack': '{label} (Noir)',
	'game.moreMenu.propWhite': '{label} (Blanc)',
	'game.moreMenu.annotator': 'Commentée par',
	'game.moreMenu.copyright': 'Copyright',
	'game.moreMenu.event': 'Événement',
	'game.moreMenu.place': 'Lieu',
	'game.moreMenu.playerTeam': 'Équipe',
	'game.moreMenu.round': 'Ronde',
	'game.moreMenu.source': 'Source',
	'game.moreMenu.transcriber': 'Transcrite par',

	// GamePlayActions
	'game.play.group': 'Partie',
	'game.play.done': 'Terminé',
	'game.play.pass': 'Passer',
	'game.play.undoTitle': 'Demander à votre adversaire de reprendre le dernier coup',
	'game.play.undo': 'Annuler le coup',
	'game.play.confirmResign': 'Vraiment abandonner ?',
	'game.play.resignYes': 'Oui, abandonner',
	'game.play.keepPlaying': 'Continuer à jouer',
	'game.play.resign': 'Abandonner',
	'game.play.addOneMinute': 'Donner 1 minute',
	'game.play.addFiveMinutes': 'Donner 5 minutes',
	'game.play.leave': 'Quitter la partie',
	'game.play.leaveTitle': 'Partie non terminée',
	'game.play.leaveText':
		'La partie n’est pas encore terminée. Si vous partez maintenant, votre adversaire vous attend – vous pourrez la reprendre plus tard sous « Jouer ».',
	'game.play.leaveAdjourned':
		'Votre adversaire n’est pas là pour le moment. « Quitter » ferme la partie ; elle reste sous « Parties non terminées » et vous pourrez réessayer plus tard. « Abandonner » y met fin définitivement.',
	'game.play.leaveYes': 'Quitter',
	'game.play.leaveBack': 'Retour à la partie',

	// GamePlayersInfo, GamePlayersList
	'game.players.owner': 'Propriétaire de la partie',
	'game.players.captures': { one: '{count} prisonnier', other: '{count} prisonniers' },
	'game.players.winnerBadge': '✓ Vainqueur',
	'game.players.winnerPrefix': 'Vainqueur : ',

	// GameChat
	'game.chat.start': 'Début de la partie',

	// GameInfo
	'game.info.name': 'Nom',
	'game.info.type': 'Type',
	'game.info.handicap': 'Handicap',
	'game.info.komi': 'Komi',
	'game.info.time': 'Temps',
	'game.info.rules': 'Règles',
	'game.info.room': 'Salon',

	// BoardContainer (the board's text for screen readers)
	'game.board.labelPlayers': 'Plateau {white} (Blanc) contre {black} (Noir), coup {move}',
	'game.board.labelOne': 'Plateau {name}, coup {move}',
	'game.board.label': 'Plateau, coup {move}',

	// GameRulesDisplay, GameTimeSystem
	'game.rules.komi': 'Komi {komi}',
	'game.time.seconds': '{n} s',
	'game.time.minutes': '{n} min',
	'game.time.minutesSeconds': '{m}:{s} min',
	'game.time.hours': '{n} h',
	'game.time.canadian': '{stones} pierres en {time}',
	'game.access.private': 'Partie privée – observateurs invités uniquement',
	'game.access.subscribers': 'Réservé aux abonnés KGS Plus',
	'game.time.none': 'Sans limite de temps',
	'game.time.absolute': 'absolu',
	'game.time.veryFast': 'très rapide',
	'game.time.fast': 'rapide',
	'game.time.slow': 'lent',

	// GameUndoPrompt
	'game.undo.request': 'Annulation du coup demandée.',
	'game.undo.allow': 'Accepter',
	'game.undo.decline': 'Refuser',

	// GameReplaySuggestion
	'game.replay.over': 'Partie terminée.',
	'game.replay.replay': 'Rejouer',
	'game.replay.review': 'Analyser avec KataGo',
	'game.replay.close': 'Fermer',

	// GameTypeIcon
	'game.typeIcon.free': 'Partie libre',
	'game.typeIcon.ranked': 'Partie classée',
	'game.typeIcon.tournament': 'Partie de tournoi',
	'game.typeIcon.subscribers': 'Réservé aux abonnés KGS Plus',
	'game.typeIcon.private': 'Partie privée',

	// gameText.ts: the original English texts of the game logic
	'game.result.black': 'N',
	'game.result.white': 'B',
	'game.result.resign': 'Abandon',
	'game.result.time': 'Temps',
	'game.result.forfeit': 'Forfait',
	'game.result.unknown': 'Inconnu',
	'game.result.unfinished': 'Non terminée',
	'game.result.noResult': 'Sans résultat',
	'game.type.challenge': 'Défi',
	'game.type.demonstration': 'Démonstration',
	'game.type.review': 'Revue',
	'game.type.rengoReview': 'Revue rengo',
	'game.type.teaching': 'Enseignement',
	'game.type.simul': 'Simultanée',
	'game.type.rengo': 'Rengo',
	'game.type.free': 'Libre',
	'game.type.ranked': 'Classée',
	'game.type.tournament': 'Tournoi',
	'game.ruleset.japanese': 'Japonaises',
	'game.ruleset.chinese': 'Chinoises',
	'game.ruleset.aga': 'AGA',
	'game.ruleset.newZealand': 'Néo-zélandaises',
	'game.action.blackPassed': 'Noir a passé',
	'game.action.whitePassed': 'Blanc a passé',
	'game.action.gameOver': 'Partie terminée : {result}'
};
