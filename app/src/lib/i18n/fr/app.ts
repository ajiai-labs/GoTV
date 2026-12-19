import type { app as de } from '../de/app.ts';
import type { PartialTranslation } from '../types.ts';

// French, machine-translated from en/app.ts (not proofread).
export const app: PartialTranslation<typeof de> = {
	// Navigation (routes/+layout.svelte)
	'app.nav.live': 'Direct',
	'app.nav.calendar': 'Calendrier',
	'app.nav.channels': 'Chaînes',
	'app.nav.replay': 'Rejouer',
	'app.nav.training': 'Entraînement KataGo',
	'app.nav.learn': 'Apprendre le go',
	'app.nav.watch': 'Observer',
	'app.nav.play': 'Jouer',
	'app.nav.chat': 'Chat',
	'app.nav.search': 'Recherche',
	'app.nav.liveNow': 'une retransmission est en cours',
	'app.layout.home': 'GoTV, vers Direct',
	'app.layout.areas': 'Rubriques',
	'app.layout.login': 'Se connecter',
	'app.layout.settings': 'Paramètres',
	'app.layout.github': 'GoTV sur GitHub',
	'app.layout.mainGone': 'La fenêtre principale de GoTV est fermée – votre partie continue ici.',
	'app.layout.openMain': 'Ouvrir la fenêtre principale',
	'app.layout.openProject':
		'Un projet ouvert – signalements de bugs et idées y sont les bienvenus.',

	// HomeScreenHint (web version on iPad and iPhone)
	'app.homeHint.title': 'GoTV comme application',
	'app.homeHint.text':
		'Touchez Partager {icon}, puis « Sur l’écran d’accueil ». GoTV s’ouvre alors comme une application, sans barre d’adresse.',
	'app.homeHint.close': 'Fermer l’astuce',

	// Live (routes/+page.svelte)
	'app.live.pageTitle': 'Direct – GoTV',
	'app.live.streamFromChat': 'Stream depuis le chat',
	'app.live.closeStream': 'Fermer le stream',
	'app.live.noKgsBoard': 'Aucun plateau KGS n’est lié à ce stream.',
	'app.live.loading': 'Chargement des retransmissions …',
	'app.live.runningNow': 'En ce moment',
	'app.live.countdown': 'dans {clock}',
	'app.live.beginsAt': 'Commence à {time}',
	'app.refresh.button': 'Actualiser',
	'app.refresh.hint':
		'Recharge les dates et demande directement à Twitch les programmes de diffusion',
	'app.refresh.daily': 'Dates issues de la collecte quotidienne',
	'app.refresh.busy': 'Chargement des dates …',
	'app.refresh.state': 'Actualisé : {day}, {time}',
	'app.refresh.today': 'aujourd’hui',
	'app.refresh.nothingNew': 'rien de nouveau',
	'app.refresh.someTwitch': 'certaines chaînes Twitch n’ont pas répondu',
	'app.refresh.noTwitch': 'Twitch ne répond pas – dates issues de la collecte quotidienne',
	'app.refresh.failed': 'Cela n’a pas fonctionné. Êtes-vous en ligne ?',
	'app.refresh.added': { one: '{count} nouvelle date', other: '{count} nouvelles dates' },
	'app.live.noBroadcast': 'Aucune retransmission en ce moment.',
	'app.live.calendarError': 'Impossible de charger le calendrier (events.json inaccessible).',
	'app.live.nextEvent': 'Prochain événement :',
	'app.live.toCalendar': 'Vers le calendrier',
	'app.live.onAirNow': 'En ce moment sur les chaînes (prévu) :',
	'app.live.toChannels': 'Vers les chaînes',

	// Channels, replay, watch (pages)
	'app.channels.pageTitle': 'Chaînes – GoTV',
	'app.channels.title': 'Chaînes',
	'app.replay.pageTitle': 'Rejouer – GoTV',
	'app.replay.title': 'Rejouer',
	'app.replay.back': 'Retour',
	'app.watch.pageTitle': 'Observer – GoTV',
	'app.watch.title': 'Observer des parties',
	'app.myTeam.title': 'Mon équipe',
	'app.myTeam.howTo': 'Mode d’emploi',
	'app.myTeam.howTo1': 'Cochez « Activer la fonction équipe ».',
	'app.myTeam.howTo2':
		'Ajouter des joueurs : sous Jouer, cliquez sur un défi → « Ajouter NOM à mon équipe », ou cliquez sur un nom (profil) → « Ajouter à mon équipe ». Les coéquipiers qui ne sont pas en ligne s’ajoutent à la main ci-dessous.',
	'app.myTeam.howTo3':
		'Votre propre nom en fait partie – le compte KGS avec lequel vous jouez pour l’équipe. Quatre noms en tout, dans n’importe quel ordre.',
	'app.myTeam.howTo4':
		'Le jour du match, activez « Jour de match » ci-dessous : GoTV amène alors les parties de vos coéquipiers dans la vue des plateaux dès qu’elles commencent – seulement si vous êtes connecté avec l’un des quatre noms.',
	'app.myTeam.enable': 'Activer la fonction équipe',
	'app.myTeam.enableHint':
		'Affiche « Ajouter à mon équipe » dans les défis et les profils de joueurs, ainsi que l’interrupteur « Jour de match » ici. Désactivée, les noms restent enregistrés.',
	'app.myTeam.add': 'Ajouter à mon équipe',
	'app.myTeam.remove': 'Retirer de mon équipe',
	'app.myTeam.addName': 'Ajouter {name} à mon équipe',
	'app.myTeam.removeName': 'Retirer {name} de mon équipe',
	'app.myTeam.notMine':
		'Vous n’êtes pas connecté avec un nom de votre équipe – GoTV n’amène alors aucune partie.',
	'app.myTeam.player': 'Joueur {number}',
	'app.myTeam.invalid': 'Nom KGS non valide (lettres et chiffres, 10 au maximum) : {names}',
	'app.myTeam.matchDay':
		'Jour de match – amener automatiquement les parties dans la vue des plateaux',
	'app.myTeam.matchDayHint':
		'Pour aujourd’hui seulement. Si la vue des plateaux est fermée, un clic sur l’avis en haut suffit.',
	'app.myTeam.needsWindows':
		'Nécessite « Ouvrir les parties dans leur propre fenêtre » (paramètres, plus bas).',
	'app.myTeam.matchDayOn': 'Jour de match',
	'app.myTeam.waiting': {
		one: 'Votre équipe joue : {count} nouveau plateau',
		other: 'Votre équipe joue : {count} nouveaux plateaux'
	},
	'app.myTeam.open': 'Vers la vue des plateaux',
	'app.myTeam.dismiss': 'Ne pas amener',
	'app.myTeam.full': {
		one: 'La vue des plateaux est pleine – il manque {count} plateau.',
		other: 'La vue des plateaux est pleine – il manque {count} plateaux.'
	},
	'app.myTeam.notifyTitle': '{name} joue en ce moment sur KGS',
	'app.myTeam.notifyBody': 'Votre équipe – cliquez sur « Vers la vue des plateaux » dans GoTV',

	// Play (routes/spielen)
	'app.play.pageTitle': 'Jouer – GoTV',
	'app.play.title': 'Jouer',
	'app.play.createChallenge': 'Créer un défi',
	'app.play.challenge': 'Défi',
	'app.play.loadingChallenge': 'Chargement du défi …',
	'app.play.unfinished': 'Parties non terminées',
	'app.play.resumeTitle': 'Partie non terminée',
	'app.play.openChallenges': 'Défis ouverts',

	// Account (routes/konto)
	'app.account.pageTitle': 'Compte – GoTV',
	'app.account.title': 'Compte',
	'app.account.loggedIn': 'Connecté à KGS',
	'app.account.viewProfile': 'Voir le profil',
	'app.account.logout': 'Se déconnecter',
	'app.account.about': 'À propos de GoTV',
	'app.account.version': 'Version {version}',
	'app.account.sendFeedback': 'Envoyer un retour',
	'app.account.kgsWebsite': 'Site officiel de KGS',
	'app.account.origin':
		'GoTV est issu de Shin KGS de Justin Kramer (licence MIT). Ce n’est pas un client KGS officiel et il ne fait pas partie du KGS Go Server.',

	// Search (routes/suche)
	'app.search.pageTitle': 'Recherche – GoTV',
	'app.search.title': 'Recherche',
	'app.search.userName': 'Nom d’utilisateur',
	'app.search.found': 'Joueurs trouvés',

	// KGS login (LoginForm, KgsGate, OfflineAlert, kgsText.ts)
	'app.login.title': 'Se connecter à KGS',
	'app.login.unreachable': 'KGS est injoignable. Réessayez ou vérifiez votre connexion Internet.',
	'app.login.password': 'Mot de passe',
	'app.login.savePassword': 'Mémoriser le mot de passe dans ce navigateur',
	'app.login.loggingIn': 'Connexion …',
	'app.login.register': 'S’inscrire sur KGS',
	'app.login.forgotPassword': 'Mot de passe oublié',
	'app.gameWindow.title': 'Partie',
	'app.boards.title': 'Vue des plateaux',
	'app.boards.open': 'Vue des plateaux',
	'app.boards.openHint':
		'Plusieurs parties dans une fenêtre à part – pour un match par équipes ou des parties que vous voulez suivre',
	'app.boards.add': 'Vers la vue des plateaux',
	'app.boards.added':
		'La partie est maintenant dans la vue des plateaux. Sa fenêtre est déjà ouverte – « Vue des plateaux » la ramène au premier plan.',
	'app.boards.own': 'Votre partie',
	'app.boards.ownHint': 'Clic : retour à la fenêtre de votre partie',
	'app.boards.showOwn': 'Afficher ma partie',
	'app.boards.mode': 'Amener les parties dans la vue des plateaux',
	'app.boards.modeHint':
		'Tant que cette case est cochée, chaque partie sur laquelle vous cliquez ici va dans la vue des plateaux – une fenêtre avec jusqu’à six plateaux, par exemple pour un match par équipes.',
	'app.boards.playingNow': 'Joue en ce moment : {white} – {black} · coup {move}',
	'app.boards.watch': 'Observer',
	'app.boards.full':
		'Les six plateaux sont occupés – retirez-en d’abord un dans la vue des plateaux.',
	'app.boards.fullOpened':
		'La vue des plateaux est pleine (6 plateaux), la partie s’est donc ouverte dans sa propre fenêtre. Retirez un plateau avec × dans la vue des plateaux ou décochez la case ci-dessus.',
	'app.boards.board': 'Plateau {board}',
	'app.boards.move': 'Coup {move}',
	'app.boards.loading': 'Chargement du plateau …',
	'app.boards.gone':
		'Cette partie n’existe plus (une session KGS précédente). Retirez le plateau avec ×.',
	'app.boards.all': 'Tous les plateaux',
	'app.boards.remove': 'Retirer le plateau',
	'app.boards.clear': 'Tout retirer',
	'app.boards.askClose':
		'Plus aucun plateau – seulement votre propre partie. Fermer la vue des plateaux ? Votre partie continue dans sa propre fenêtre.',
	'app.boards.close': 'Fermer',
	'app.boards.keepOpen': 'Garder ouverte',
	'app.boards.empty':
		'Pas encore de plateau. Amenez ici des parties depuis Observer ou le profil d’un joueur avec « Vers la vue des plateaux » – par exemple les parties de votre équipe.',
	'app.gameWindow.missing': 'Cette partie n’existe pas (ou plus).',
	'app.gate.otherWindowTitle': 'KGS tourne dans une autre fenêtre GoTV',
	'app.gate.otherWindowText':
		'GoTV est déjà ouvert dans une autre fenêtre ou un autre onglet, et un seul peut être connecté à KGS – sinon les coups et les messages arrivent dans la mauvaise fenêtre. Continuez là-bas ou fermez-la : cette fenêtre prend alors le relais d’elle-même. Direct, calendrier, chaînes et rejouer fonctionnent ici comme d’habitude.',
	'app.gate.title': 'KGS uniquement dans l’application de bureau',
	'app.gate.text':
		'KGS ne répond qu’aux requêtes de son propre site web ; observer, jouer et discuter sur KGS est donc possible dans l’application de bureau GoTV. Retransmissions, calendrier, chaînes et rejouer fonctionnent ici sans connexion.',
	'app.downloads.title': 'Télécharger l’application de bureau GoTV',
	'app.downloads.intro':
		'L’application de bureau ajoute KGS : observer, jouer, discuter, appariement automatique. Gratuite, sans compte chez nous.',
	'app.downloads.mobile':
		'Il n’y a pas d’application de bureau pour iPad et iPhone – utilisez cette version web (Partager → « Sur l’écran d’accueil »).',
	'app.downloads.os.windows': 'Windows',
	'app.downloads.os.macos': 'macOS',
	'app.downloads.os.linux': 'Linux',
	'app.downloads.kind.exe': 'Installateur (.exe)',
	'app.downloads.kind.msi': '.msi',
	'app.downloads.kind.dmg': 'Apple Silicon et Intel (.dmg)',
	'app.downloads.kind.appimage': 'AppImage',
	'app.downloads.kind.deb': '.deb (Debian, Ubuntu)',
	'app.downloads.unsigned':
		'Les applications ne sont pas signées : Windows et macOS affichent un avertissement au premier lancement.',
	'app.downloads.help': 'Comment les ouvrir',
	'app.downloads.allVersions': 'Toutes les versions',
	'app.offline.disconnected': 'Déconnecté de KGS',
	'app.offline.retrying': 'Reconnexion …',
	'app.offline.loginAgain': 'Veuillez vous reconnecter.',
	'app.offline.autoRelogin':
		'KGS a mis fin à la session à cause d’une erreur interne. GoTV vous reconnecte et rouvre votre partie en cours …',
	// The original texts of the session logic (src/lib/model/session.ts).
	'app.kgs.enterLogin': 'Saisissez le nom d’utilisateur et le mot de passe',
	'app.kgs.noSuchUser': 'Échec de la connexion – utilisateur inconnu',
	'app.kgs.banned': 'Échec de la connexion – vous êtes temporairement banni',
	'app.kgs.badPassword': 'Échec de la connexion – mot de passe incorrect',
	'app.kgs.userExists': 'Échec de la connexion – l’utilisateur existe déjà',
	'app.kgs.loggedInElsewhere':
		'Déconnecté automatiquement car votre compte s’est connecté depuis un autre système',
	'app.kgs.sessionExpired': 'La session précédente a expiré ou n’est plus valide',

	// Dialogs (Modal, FeedbackModal, UnderConstructionModal)
	'app.modal.close': 'Fermer',
	'app.modal.fullOn': 'Plein écran',
	'app.modal.fullOff': 'Quitter le plein écran',
	'app.feedback.title': 'Retour',
	'app.feedback.text':
		'Vous avez trouvé un bug ou avez un souhait pour GoTV ? GoTV est développé sur GitHub. Vous y trouverez le projet et le moyen de nous contacter.',
	'app.feedback.kgsName': 'N’hésitez pas à indiquer votre nom KGS ({name}) s’il s’agit de KGS.',
	'app.feedback.openGithub': 'Ouvrir GoTV sur GitHub',
	'app.underConstruction.title': 'Pas encore disponible',
	'app.underConstruction.text': 'GoTV n’a pas encore cette fonction.',
	'app.underConstruction.helpBefore': 'Envie d’aider ? GoTV est développé sur',
	'app.underConstruction.helpAfter': 'en tant que projet ouvert.',

	// Small parts (Spinner, UnseenBadge, UserName, Board, BoardNav)
	'app.spinner.loading': 'Chargement …',
	'app.badge.unseen': '{count} nouveau(x)',
	'app.user.bot': 'Bot',
	'app.user.selfish': 'ne joue pas contre des inconnus',
	'app.user.guest': 'Invité',
	'app.user.unknown': 'inconnu',
	'app.board.label': 'Goban',
	'app.board.zoomReset': 'Afficher tout le goban',
	'app.board.tapAgain': 'Touchez à nouveau le même point pour jouer la pierre.',
	'app.boardNav.moves': 'Coups',
	'app.boardNav.first': 'Au début',
	'app.boardNav.back': 'Un coup en arrière',
	'app.boardNav.choose': 'Choisir le coup',
	'app.boardNav.valuetext': 'Coup {move} sur {last}',
	'app.boardNav.forward': 'Un coup en avant',
	'app.boardNav.current': 'Au coup actuel',
	'app.boardNav.last': 'Au dernier coup',

	// Calendar (routes/kalender, CalendarView, CalendarMonth)
	'app.calendar.pageTitle': 'Calendrier – GoTV',
	'app.calendar.title': 'Calendrier',
	'app.calendar.view': 'Affichage',
	'app.calendar.month': 'Mois',
	'app.calendar.list': 'Liste',
	'app.calendar.regionDe': 'Allemagne',
	'app.calendar.regionIntl': 'International',
	'app.calendar.archive': 'Archives · {region}',
	'app.calendar.loading': 'Chargement du calendrier …',
	'app.calendar.error': 'Impossible de charger le calendrier (events.json inaccessible).',
	'app.calendar.retry': 'Réessayer',
	'app.calendar.empty': 'Aucun événement dans le calendrier.',
	'app.calendar.countries.label': 'Pays : {countries}',
	'app.calendar.countries.all': 'tous',
	'app.calendar.countries.reset': 'Tous les pays',
	'app.calendar.countries.hint':
		'Choisissez votre pays – vous verrez alors ses tournois, y compris ceux sur place près de chez vous. Les tournois en ligne et les retransmissions restent toujours visibles.',
	'app.calendar.subscribe.all': 'Tous les tournois',
	'app.calendar.subscribe.online': 'Tournois en ligne et retransmissions',
	'app.calendar.subscribe.choose':
		'Choisissez votre pays ci-dessus pour obtenir ici son propre abonnement.',
	'app.calendar.subscribe.title': 'Tous les tournois dans votre agenda',
	'app.calendar.subscribe.text':
		'Abonnez-vous une seule fois : les tournois nouveaux ou modifiés apparaissent alors d’eux-mêmes, et votre application d’agenda vous les rappelle – même quand GoTV est fermé. Google actualise les abonnements environ toutes les 12 à 24 heures.',
	'app.calendar.subscribe.google': 'S’abonner dans Google Agenda',
	'app.calendar.subscribe.app': 'Ouvrir dans l’application d’agenda',
	'app.calendar.subscribe.byHand':
		'À la main dans Google Agenda : « Autres agendas » → « À partir de l’URL », puis collez l’adresse.',
	'app.calendar.subscribe.copy': 'Copier l’adresse',
	'app.calendar.subscribe.copied': 'Copiée',
	'app.calendar.prevMonth': 'Mois précédent',
	'app.calendar.today': 'Aujourd’hui',
	'app.calendar.nextMonth': 'Mois suivant',
	'app.calendar.legend': 'Légende',
	'app.calendar.withStream': 'avec stream',
	'app.calendar.withoutStream': 'sans stream',
	'app.calendar.gamesToReplay': 'parties à rejouer',
	'app.calendar.weekday.mon': 'Lun',
	'app.calendar.weekday.tue': 'Mar',
	'app.calendar.weekday.wed': 'Mer',
	'app.calendar.weekday.thu': 'Jeu',
	'app.calendar.weekday.fri': 'Ven',
	'app.calendar.weekday.sat': 'Sam',
	'app.calendar.weekday.sun': 'Dim',
	'app.calendar.more': '+{count} de plus',
	'app.calendar.noTournaments': 'Aucun tournoi ce jour-là.',

	// Calendar card (CalendarEventCard)
	'app.calendarCard.boardsKgs': { one: '{count} plateau KGS', other: '{count} plateaux KGS' },
	'app.calendarCard.boardsOgs': { one: '{count} plateau OGS', other: '{count} plateaux OGS' },
	'app.calendarCard.boardsMixed': {
		one: '{count} plateau (KGS + OGS)',
		other: '{count} plateaux (KGS + OGS)'
	},
	'app.calendarCard.liveBoards': '{boards} · coups en direct et chat de partie',
	'app.calendarCard.liveStreamBoards': 'Stream + {boards} · coups en direct et chat de partie',
	'app.calendarCard.sgfAvailable': 'Plateau SGF disponible pour rejouer',
	'app.calendarCard.overReplay': 'Événement terminé · parties à rejouer',
	'app.calendarCard.overNoBoard': 'Événement terminé · aucun plateau en direct disponible',
	'app.calendarCard.bothLinked': 'Plateaux KGS/OGS liés · aucun plateau chargé pour l’instant',
	'app.calendarCard.ogsLinked': 'Plateau OGS lié',
	'app.calendarCard.ogsLinkedWithStream': 'Plateau OGS lié · se charge à l’ouverture du stream',
	'app.calendarCard.ogsLinkedOnOpen': 'Plateau OGS lié · se charge à l’ouverture',
	'app.calendarCard.kgsLinked': 'Plateau KGS lié',
	'app.calendarCard.kgsLinkedNone':
		'Plateau KGS lié · aucun plateau correspondant en ligne pour l’instant',
	'app.calendarCard.streamOnly': 'Stream seulement · aucun plateau lié',
	'app.calendarCard.showWinner': 'Afficher le résultat',
	'app.calendarCard.winner': 'Vainqueur : {winner}',
	'app.calendarCard.results': 'Résultats',
	'app.calendarCard.onSite': 'Sur place · {place}',
	'app.calendarCard.online': 'Tournoi en ligne',
	'app.calendarCard.addLabel': 'Ajouter à mon agenda :',
	'app.calendarCard.addGoogle': 'Google Agenda',
	'app.calendarCard.addFile': 'Fichier d’agenda (.ics)',
	'app.calendarCard.replaySgf': 'Rejouer le SGF',
	'app.update.about': 'À propos de GoTV',
	'app.update.version': 'GoTV Desktop, version {version}',
	'app.update.check': 'Rechercher des mises à jour',
	'app.update.checking': 'Vérification …',
	'app.update.upToDate': 'Vous avez la version la plus récente.',
	'app.update.error': 'GitHub est injoignable pour l’instant. Réessayez plus tard.',
	'app.update.available': 'La nouvelle version {version} est disponible',
	'app.update.current': 'Vous avez la version {version}.',
	'app.update.howTo':
		'Le téléchargement s’ouvre dans votre navigateur – fermez ensuite GoTV et lancez l’installateur.',
	'app.update.download': 'Télécharger : {kind}',
	'app.update.opened': 'Le téléchargement a été ouvert dans votre navigateur.',
	'app.update.failed': 'Impossible d’ouvrir le navigateur. Les fichiers sont ici :',
	'app.update.later': 'Plus tard',
	'app.update.script': 'GoTV Desktop pour Linux (installation par script depuis le dossier GoTV).',
	'app.update.scriptAvailable': 'Nouvelles modifications sur GitHub : {count}.',
	'app.update.scriptRun': 'Mettre à jour maintenant',
	'app.update.scriptRunning':
		'Mise à jour de GoTV (récupérer, construire, installer) – cela prend 1 à 3 minutes. Vous pouvez continuer à jouer pendant ce temps.',
	'app.update.scriptDone': 'Mis à jour.',
	'app.update.scriptReload': 'Recharger',
	'app.update.scriptRestarting':
		'Mis à jour – le service GoTV redémarre, la page se recharge dans un instant …',
	'app.update.scriptDirty':
		'Le dossier GoTV contient vos propres modifications – veuillez mettre à jour à la main : « git pull » et « sh desktop/install.sh ».',
	'app.update.scriptNoGit':
		'Le dossier GoTV n’est pas un clone git ou ne suit aucune branche sur GitHub – veuillez mettre à jour à la main.',
	'app.update.scriptPullFailed': 'La récupération depuis GitHub (« git pull ») a échoué.',
	'app.update.scriptInstallFailed': 'La construction ou l’installation a échoué.',
	'app.update.scriptTimeout': 'La mise à jour a pris trop de temps et a été interrompue.',
	'app.update.scriptServer':
		'Ce service GoTV ne peut pas encore se mettre à jour lui-même. Une fois à la main dans le dossier GoTV : « git pull » et « sh desktop/install.sh », puis redémarrez GoTV – ensuite, le bouton s’en charge.',
	'app.update.yourVersion': 'Votre version : {version}',
	'app.update.versionLine': '{name} · état du {date} ({commit})',
	'app.update.versionHint':
		'« +{count} » signifie : {count} modifications après la version publiée {base}.',
	'app.update.newVersion': 'Nouvelle version : {version}',
	'app.update.installing': 'Installation : {version}',
	'app.update.step': 'Étape {n} sur 3 : {name}',
	'app.update.stepPull': 'Téléchargement depuis GitHub',
	'app.update.stepBuild': 'Construction (le plus long, 1 à 2 minutes)',
	'app.update.stepInstall': 'Installation',
	'app.update.scriptPlaying':
		'Vous jouez une partie – mettez à jour après, pour que la connexion à KGS ne soit pas coupée.',
	'app.update.scriptWaitGame':
		'Mis à jour. GoTV redémarre son service et recharge la page dès que votre partie est terminée – avant, la connexion à KGS serait coupée.',
	'app.update.scriptReloadLater': 'Le rechargement sera possible après votre partie.',
	'app.update.scriptBanner': 'Mise à jour disponible : GoTV {version}',
	'app.update.scriptBannerGo': 'Vers « À propos de GoTV »',
	'app.update.scriptBannerAfterGame':
		'Vous jouez – mettez à jour après votre partie sous Paramètres → « À propos de GoTV ».',
	'app.update.whatsNew': 'Nouveautés',
	'app.update.kindFeat': 'Nouveau :',
	'app.update.kindFix': 'Corrigé :',
	'app.update.countFeat': {
		one: '{count} nouvelle fonction',
		other: '{count} nouvelles fonctions'
	},
	'app.update.countFix': { one: '{count} correction', other: '{count} corrections' },
	'app.update.scriptDetails': 'Détails',
	'app.update.sources': 'Données et sources',
	'app.update.sourcesText':
		'Les dates, parties et vidéos de GoTV proviennent de leurs organisateurs et plateformes : KGS, OGS (online-go.com), la Fédération européenne de go, la Fédération allemande de go, la Speed Go Championship, YouTube et Twitch. GoTV les affiche et renvoie vers les sources ; les droits leur appartiennent.',
	'app.update.noAiTraining':
		'La lecture automatisée de GoTV et de son fichier de calendrier pour l’entraînement de modèles d’IA (fouille de textes et de données) n’est pas autorisée – réserve de droits au titre de l’art. 4 de la directive (UE) 2019/790 (§ 44b UrhG).',
	'app.update.web': 'Version web – toujours à jour.',
	'app.boards.teamScore': 'Équipe {wins} : {losses}',
	'app.boards.teamRunning': {
		one: '1 partie en cours',
		other: '{count} parties en cours'
	},
	'app.boards.saveFinished': {
		one: 'Enregistrer la partie terminée (ZIP)',
		other: 'Enregistrer {count} parties terminées (ZIP)'
	},
	'app.boards.archiveFolder': 'Journée {date}',
	'app.boards.archiveList': 'Résultats',
	'app.boards.ownGame': 'Ma partie'
};
