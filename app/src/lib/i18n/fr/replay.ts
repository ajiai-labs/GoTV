import type { replay as de } from '../de/replay.ts';
import type { PartialTranslation } from '../types.ts';

// French, machine-translated from en/replay.ts (not proofread).
export const replay: PartialTranslation<typeof de> = {
	// shared
	'replay.black': 'Noir',
	'replay.white': 'Blanc',
	'replay.pass': 'Passe',
	'replay.move': 'Coup {move}',
	'replay.cancel': 'Annuler',

	// SgfReplayView
	'replay.view.koNotice':
		'Ko : vous ne pouvez pas reprendre tout de suite – jouez d’abord ailleurs.',
	'replay.view.suicideNotice': 'Suicide : la pierre n’aurait aucune liberté.',
	'replay.view.corsError':
		'Impossible de charger le SGF. Le serveur bloque probablement les requêtes directes (CORS). Téléversez plutôt le fichier ou collez le texte SGF.',
	'replay.view.exampleError':
		'Impossible de charger la partie finale. Fermez l’exemple et rouvrez-le.',
	'replay.view.parseError': 'Impossible de lire le SGF : {error}',
	'replay.view.untitled': 'Partie SGF',
	'replay.view.continuationGame': 'Partie {point}',
	'replay.view.continuationKataGo': 'KataGo {point}',
	'replay.view.continuationVariation': 'Variante {point}',
	'replay.view.boardLabel': 'Plateau après le coup {move}',
	'replay.view.boardLabelPlayers': '{black} contre {white}, plateau après le coup {move}',
	'replay.view.colorInParens': '({color})',
	'replay.view.versus': 'contre',
	'replay.view.captures': 'Coup {move} · Prisonniers : Noir {black}, Blanc {white}',
	'replay.view.variation': 'Variante à partir du coup {move} · {color} joue',
	'replay.view.backToGame': 'Retour à la partie',
	'replay.view.removeVariation': 'Supprimer la variante',
	'replay.view.continueWith': 'Continuer avec :',
	'replay.view.chatLog': 'Chat de la partie ({count})',
	'replay.view.chatMove': 'Coup {move}',
	'replay.winBar.black': 'Noir',
	'replay.winBar.white': 'Blanc',
	'replay.winBar.lead': '{leader} +{points}',
	'replay.winBar.label': 'Noir {black} %, Blanc {white} % – {leader} mène de {points} points',
	'replay.katago.settings': 'Réglages (visites, réseau, affichage)',
	'replay.mode.label': 'Vue',
	'replay.mode.analysis': 'Analyse',
	'replay.mode.training': 'Trouver les coups',
	'replay.tree.kataGo': 'Suggestions de KataGo dans l’arbre',
	'replay.view.otherGame': 'Autre partie …',
	'replay.view.comment': 'Commentaire :',
	'replay.view.resumed': 'Reprise au coup {move} – là où vous vous étiez arrêté la dernière fois.',
	'replay.view.restart': 'Depuis le début',
	'replay.view.bookmarks': 'Signets',
	'replay.view.bookmarkNote': 'Coup {move} : {note}',
	'replay.view.removeBookmark': 'Supprimer le signet au coup {move}',
	'replay.view.exportBlocked':
		'Seulement une fois la partie terminée sur KGS – aucune aide pendant une partie en cours.',
	'replay.view.exportSgf': 'Enregistrer en SGF',
	'replay.view.copyLink': 'Copier le lien',
	'replay.view.linkCopied': 'Lien copié',
	'replay.view.linkField': 'Lien vers cette partie au coup {move}',
	'replay.view.linkSelect': 'Le lien est sélectionné : copiez-le avec Ctrl+C ou via Partager.',
	'replay.view.linkNoFile':
		'Le partage ne fonctionne que pour les parties chargées depuis une adresse, pas pour les fichiers ou le SGF collé.',
	'replay.view.linkNoKgs': 'Partage impossible : les parties KGS n’ont pas d’adresse publique.',
	'replay.view.linkNotPublic': 'Partage impossible : cette adresse n’est pas publique.',
	'replay.view.addBookmark': 'Mettre un signet au coup {move}',
	'replay.view.notePlaceholder': 'p. ex. je ne comprends pas ce combat',
	'replay.view.noteLabel': 'Note sur le coup {move}',
	'replay.view.save': 'Enregistrer',
	'replay.view.loadOther': 'Charger une autre partie',
	'replay.view.load': 'Charger une partie',
	'replay.view.sgfFile': 'Fichier SGF :',
	'replay.view.pasteSgf': 'Coller un SGF :',
	'replay.view.loadButton': 'Charger',
	'replay.view.loadingExample': 'Chargement de la partie finale …',
	'replay.view.unknownError': 'Erreur inconnue',

	// KataGoPanel
	'replay.katago.percent': '{value} %',
	'replay.katago.even': 'égal',
	'replay.katago.lead': '{color} mène de {points} points',
	'replay.katago.lineComment': 'Variante KataGo : {point} · Noir {winRate} · {lead}',
	'replay.katago.compareSame':
		'La partie a joué {played} – c’est aussi le premier choix de KataGo.',
	'replay.katago.compareWorse':
		'La partie a joué {played} : {points} points de moins que {best}, selon KataGo.',
	'replay.katago.compareNotListed':
		'La partie a joué {played} – absent des {count} meilleurs coups de KataGo ; KataGo préfère {best}.',
	'replay.katago.title': 'Analyse KataGo',
	'replay.katago.blockedRunning':
		'KataGo n’est disponible qu’après la partie – cette partie est encore en cours sur KGS. Variantes et signets fonctionnent déjà.',
	'replay.katago.visits': 'Visites',
	'replay.katago.visitCount': '{visits} visites',
	'replay.katago.visitsExplain':
		'profondeur de calcul : nombre de positions que KataGo examine – plus c’est précis, plus c’est long',
	'replay.katago.visitCountTotal': '{visits} visites = profondeur de calcul',
	'replay.katago.visitsHint':
		'Nombre de fois où KataGo a examiné ce coup – plus il y en a, plus les valeurs sont fiables',
	'replay.katago.network': 'Réseau : {name}',
	'replay.katago.smallNetwork': 'petit (b6, inclus)',
	'replay.swing.toggle': 'Où se perdent les points ?',
	'replay.swing.running': 'KataGo compare les territoires …',
	'replay.swing.failed': 'La comparaison a échoué.',
	'replay.swing.result':
		'Rouge : ici {game} perd du territoire par rapport à {best}. Vert : ici {game} en gagne.',
	'replay.swing.none': '{game} et {best} mènent presque aux mêmes territoires.',
	'replay.swing.optionGame': 'Partie {point}',
	'replay.swing.compareWith': 'Comparer au meilleur coup de KataGo :',
	'replay.swing.updating': '(mise à jour avec la recherche plus profonde …)',
	'replay.swing.same': 'La partie a joué le premier choix de KataGo – rien à comparer ici.',
	'replay.katago.savedEvaluation': 'Analyse du {date} · réseau : {net}',
	'replay.katago.evaluateAgain': 'Analyser à nouveau',
	'replay.katago.loadNetwork': 'Charger un réseau plus fort …',
	'replay.katago.offHint':
		'tourne dans le navigateur, rien n’est envoyé ; n’affiche l’évaluation et les meilleurs coups qu’une fois activé',
	'replay.katago.evaluating': 'Évaluation de la partie … coup {done} sur {total}',
	'replay.katago.checking':
		'Vérification des coups suspects par une recherche KataGo … {done} sur {total}',
	'replay.katago.evaluateGame': 'Évaluer toute la partie',
	'replay.katago.evaluationFailed': 'L’évaluation a échoué : {error}',
	'replay.katago.evaluateHint':
		'Courbe de probabilité de victoire et plus grosses erreurs ; révèle le déroulement de la partie',
	'replay.katago.failed': 'KataGo n’a pas pu analyser : {error}',
	'replay.katago.unknownError': 'erreur inconnue',
	'replay.katago.running': 'KataGo réfléchit … (le réseau se charge la première fois)',
	'replay.katago.expected': 'suite attendue {line}',
	'replay.katago.layLine': 'Ajouter comme variante',
	'replay.katago.startFailed': 'KataGo n’a pas pu démarrer',
	'replay.katago.analysisFailed': 'L’analyse a échoué',

	// GameGraph
	'replay.graph.label': 'Probabilité de victoire de Noir sur toute la partie',
	'replay.graph.valueText': 'Coup {move}, Noir {percent} pour cent',
	'replay.graph.legend':
		'Noir en tête en haut, Blanc en bas · cliquez sur la courbe pour aller à un coup · erreurs selon la probabilité de victoire perdue, points vérifiés par une recherche KataGo ; le petit réseau inclus est imprécis dans les combats de ko',
	'replay.graph.mistakesTitle': 'Erreurs décisives :',
	'replay.graph.mistakeTitle':
		'Afficher la position avant le coup – KataGo y montre le meilleur coup',
	'replay.graph.mistake': 'Coup {move} · {color} {point} : −{winRate} % · −{points} points',

	// RecentReplays
	'replay.recent.justEnded': 'Tout juste terminé – rejouer les parties',
	'replay.recent.title': 'Parties de tournoi des {months} derniers mois',
	'replay.recent.replaySgf': 'Rejouer le SGF',
	'replay.recent.empty': 'Aucune partie de tournoi ces derniers mois.',

	// RecentlyReplayed
	'replay.recently.title': 'Rejouées récemment',
	'replay.classics.historyTitle': 'Classiques de l’époque d’Edo',
	'replay.classics.alphagoNote':
		'Les parties où un programme a battu les meilleurs joueurs du monde.',
	'replay.classics.historyNote': 'Parties célèbres des maîtres japonais du XVIIe au XIXe siècle.',
	'replay.classics.source': 'Coups seulement, de la collection d’Andries Brouwer (CWI Amsterdam) :',
	'replay.classics.atMove': 'Coup {move}',
	'replay.classics.openAt': 'Ouvrir au coup {move}',
	'replay.classics.openAtGame': 'Ouvrir {game} au coup {move}',
	'replay.classics.aboutFanHui': 'première victoire d’un programme contre un professionnel',
	'replay.classics.aboutLeeSedol': 'DeepMind Challenge Match, partie {game}',
	'replay.classics.aboutKeJie': 'Future of Go Summit, partie {game}',
	'replay.classics.aboutZero': 'de la publication de DeepMind dans Nature',
	'replay.classics.aboutCastle': 'partie du château',
	'replay.classics.aboutHikaru': 'la partie de « Hikaru no Go »',
	'replay.classics.aboutBlood': 'la « partie où l’on crache du sang »',
	'replay.classics.aboutEars': 'la « partie des oreilles rouges »',
	'replay.classics.aboutOta': 'du match en 30 parties',
	'replay.recently.resume': 'reprendre au coup {move}',
	'replay.recently.bookmarks': { one: '{count} signet', other: '{count} signets' },

	// ReplayGameList
	'replay.archive.download': {
		one: 'Télécharger la partie (ZIP)',
		other: 'Télécharger les {count} parties (ZIP)'
	},
	'replay.archive.loading': 'Chargement de la partie {done} sur {total} …',
	'replay.archive.done': 'Téléchargé : fichiers SGF et liste des parties dans un seul fichier ZIP.',
	'replay.archive.doneMissing':
		'Téléchargé – il manque {games}, OGS ne les a pas fournies pour l’instant.',
	'replay.archive.error': 'OGS n’a fourni aucune partie. Veuillez réessayer plus tard.',
	'replay.archive.source': 'Parties d’OGS (online-go.com), téléchargées avec GoTV.',
	'replay.archive.missingList': 'Non chargées : {games}',
	'replay.games.ogsUnreachable': 'OGS injoignable',
	'replay.games.hide': 'Masquer les parties',
	'replay.games.replayCount': {
		one: 'Rejouer {count} partie',
		other: 'Rejouer {count} parties'
	},
	'replay.games.replay': 'Rejouer les parties',
	'replay.games.loading': 'Recherche des parties sur OGS …',
	'replay.games.error': 'Impossible de charger les parties ({error}).',
	'replay.games.retry': 'Réessayer',
	'replay.games.none': 'Aucune partie terminée trouvée pour l’instant.',

	// BackupPanel
	'replay.backup.favoriteChannels': {
		one: '{count} chaîne favorite',
		other: '{count} chaînes favorites'
	},
	'replay.backup.favoriteEvents': {
		one: '{count} tournoi favori',
		other: '{count} tournois favoris'
	},
	'replay.backup.games': { one: '{count} partie rejouée', other: '{count} parties rejouées' },
	'replay.backup.bookmarks': { one: '{count} signet', other: '{count} signets' },
	'replay.backup.variationMoves': {
		one: '{count} coup de variante',
		other: '{count} coups de variante'
	},
	'replay.backup.settings': { one: '{count} paramètre', other: '{count} paramètres' },
	'replay.backup.setting.design': 'apparence',
	'replay.backup.setting.tone': 'teinte',
	'replay.backup.setting.font': 'police',
	'replay.backup.setting.language': 'langue',
	'replay.backup.setting.navOrder': 'menu',
	'replay.backup.setting.sounds': 'sons',
	'replay.backup.setting.stoneSound': 'son de la pierre',
	'replay.backup.setting.startSound': 'son de début de partie',
	'replay.backup.setting.messageSound': 'son des messages de chat',
	'replay.backup.setting.countdownSound': 'son des dernières secondes',
	'replay.backup.setting.gameWindows': 'fenêtres de partie',
	'replay.backup.setting.katago': 'KataGo',
	'replay.backup.noData': 'aucune donnée',
	'replay.backup.unknownDate': 'une date inconnue',
	'replay.backup.dateTime': '{date}, {time}',
	'replay.backup.noStorage': 'Ce navigateur n’enregistre aucune donnée.',
	'replay.backup.saved': 'Sauvegarde enregistrée : {summary}.',
	'replay.backup.unreadable': 'Impossible de lire le fichier.',
	'replay.backup.restored': 'Sauvegarde restaurée. GoTV se recharge …',
	'replay.backup.nothingNew': 'Rien à restaurer – ces données sont déjà présentes.',
	'replay.backup.title': 'Mes données',
	'replay.backup.hint':
		'Favoris, parties rejouées avec signets et variantes, paramètres – uniquement dans ce navigateur. Avec un fichier de sauvegarde, vous pouvez les emporter sur un autre appareil.',
	'replay.backup.save': 'Enregistrer une sauvegarde',
	'replay.backup.load': 'Restaurer une sauvegarde …',
	'replay.backup.pending': 'Sauvegarde du {date} : {summary}.',
	'replay.backup.restoreHint':
		'La restauration ne fait qu’ajouter : ce qui est déjà enregistré ici reste ; pour une même partie, l’état le plus récent l’emporte.',
	'replay.backup.restore': 'Restaurer',
	'replay.backup.fileName': 'gotv-backup-{date}.json',
	'replay.backup.errorNotJson': 'Le fichier n’est pas une sauvegarde GoTV (pas du JSON).',
	'replay.backup.errorFormat': 'Le fichier n’est pas une sauvegarde GoTV.',
	'replay.backup.errorVersion':
		'La sauvegarde provient d’une version plus récente de GoTV. Veuillez mettre GoTV à jour.',
	'replay.backup.errorEmpty': 'La sauvegarde ne contient aucune donnée.',
	'replay.backup.errorTooBig': 'La sauvegarde est trop volumineuse.',
	'replay.train.title': 'Trouver les coups',
	'replay.train.introEvery':
		'Devinez chaque coup du camp choisi, l’autre camp joue tout seul. KataGo évalue chacun de vos coups.',
	'replay.train.introKey':
		'KataGo cherche les positions où un coup était nettement le meilleur – tout autre coup vérifié au moins 3 points moins bon. Puis vous le trouvez vous-même.',
	'replay.train.sourceLabel': 'Mode',
	'replay.train.source.every': 'Chaque coup',
	'replay.train.source.key': 'Coups clés',
	'replay.train.targetLabel': 'Un coup compte si c’est',
	'replay.train.target.game': 'Le coup de la partie',
	'replay.train.target.kataGo': 'Le coup de KataGo',
	'replay.train.target.either': 'L’un des deux',
	'replay.train.sideLabel': 'Camp',
	'replay.train.side.black': 'Noir',
	'replay.train.side.white': 'Blanc',
	'replay.train.side.both': 'Les deux',
	'replay.train.startHere': 'S’entraîner à partir d’ici',
	'replay.train.fromStart': 'S’entraîner depuis le début',
	'replay.train.search': 'Chercher des exercices',
	'replay.train.paused': 'Votre partie a commencé – l’entraînement est terminé. Bonne chance !',
	'replay.train.blocked': 'Pas pour une partie encore en cours.',
	'replay.train.empty': 'Cette partie n’a aucun coup dans cette phase.',
	'replay.train.searching':
		'KataGo cherche des exercices … {done} sur {total} positions, {found} trouvés',
	'replay.train.ask': 'Coup {move} : {color} au trait – posez votre coup sur le goban.',
	'replay.train.askTask':
		'Exercice {number} · coup {move} : {color} au trait – trouvez le meilleur coup.',
	'replay.train.black': 'Noir',
	'replay.train.white': 'Blanc',
	'replay.train.skip': 'Passer',
	'replay.train.skippedAnswer': 'Passé – la partie a joué {game}.',
	'replay.train.judging': 'KataGo vérifie si votre coup compte …',
	'replay.train.hitGame': 'Trouvé – {point} est le coup de la partie !',
	'replay.train.hitKataGo': 'Trouvé – {point} vaut le meilleur coup de KataGo !',
	'replay.train.miss': 'Manqué – la partie a joué {game}.',
	'replay.train.missKataGo': 'Manqué – KataGo recommande {best}, la partie a joué {game}.',
	'replay.train.ratingPending': 'KataGo évalue votre coup …',
	'replay.train.ratingFailed': 'KataGo n’a pas pu évaluer votre coup.',
	'replay.train.retry': 'Évaluer à nouveau',
	'replay.train.ratingBest':
		'Votre coup {point} est le meilleur coup de KataGo – chance de gain {win} %.',
	'replay.train.rating':
		'Votre coup {point} : chance de gain {win} % ({drop} points de pourcentage de moins), {points} points derrière le meilleur coup de KataGo {best}.',
	'replay.train.vsGameBetter': '{points} points de mieux que le coup de la partie {game} !',
	'replay.train.vsGameWorse': '{points} points de moins que le coup de la partie {game}.',
	'replay.train.vsGameEqual': 'À peu près aussi bon que le coup de la partie {game}.',
	'replay.train.showLine': 'Montrer la suite :',
	'replay.train.line.own': 'Votre coup',
	'replay.train.line.game': 'Partie',
	'replay.train.line.best': 'KataGo',
	'replay.train.estimate':
		'Valeurs issues de recherches séparées – elles peuvent varier d’environ un point.',
	'replay.train.next': 'Suivant',
	'replay.train.nextTask': 'Exercice suivant',
	'replay.train.waiting': 'L’autre camp joue …',
	'replay.train.done': 'Terminé – fin de cette phase.',
	'replay.train.noTasks': 'KataGo n’a trouvé ici aucune position avec un coup nettement meilleur.',
	'replay.train.waitTask': 'Le prochain exercice arrive dès que KataGo le trouve …',
	'replay.train.score': '{hits} sur {total} trouvés ({percent} %)',
	'replay.train.skipped': '{count} passés',
	'replay.train.again': 'Encore',
	'replay.train.stop': 'Terminer l’entraînement',
	'replay.train.eta': '· encore environ {minutes} min',
	'replay.train.noQuestion':
		'Pas encore d’exercice – KataGo cherche encore (progression dans « Trouver les coups »). Pour deviner tout de suite, choisissez « Chaque coup ».',
	'replay.train.pressNext': 'Le bouton dans « Trouver les coups » mène à la question suivante.',
	'replay.train.concealed':
		'Pendant l’exercice, KataGo reste masqué pour ne pas trahir la réponse.',
	'replay.drill.start': 'S’exercer sur les erreurs ({count})',
	'replay.drill.startHint':
		'GoTV affiche la position avant chaque erreur – vous cherchez le meilleur coup.',
	'replay.drill.title': 'Exercice {number} sur {count}',
	'replay.drill.task':
		'{color} joue (coup {move}). La partie a perdu {lost} points ici – trouvez un meilleur coup et posez-le sur le plateau.',
	'replay.drill.back': 'Retour à l’exercice',
	'replay.drill.revealButton': 'Afficher la solution',
	'replay.drill.checking': 'KataGo vérifie votre coup …',
	'replay.drill.verdict.best': 'Excellent – aussi bon que le meilleur coup de KataGo !',
	'replay.drill.verdict.good':
		'Bien – seulement {points} points de moins que le meilleur coup de KataGo.',
	'replay.drill.verdict.better': 'Mieux que la partie : {points} points perdus au lieu de {lost}.',
	'replay.drill.verdict.notBetter':
		'Pas mieux que la partie : {points} points perdus (partie : {lost}).',
	'replay.drill.verdict.gameMove': 'C’était le coup de la partie – {lost} points perdus.',
	'replay.drill.reveal': 'La partie a joué {played}, KataGo propose {best}.',
	'replay.drill.revealPlayed': 'La partie a joué {played}.',
	'replay.drill.again': 'Recommencer',
	'replay.drill.next': 'Exercice suivant',
	'replay.drill.end': 'Arrêter l’exercice',
	'replay.katago.boardValues': 'Valeurs sur le plateau',
	'replay.katago.boardValuesHint':
		'Affiche dans les cercles le taux de victoire et l’avance du joueur au trait ; désactivé : les rangs 1–5',
	'replay.katago.winRateFor': 'Taux de victoire {color} {winRate}',
	'replay.katago.ownership': 'Carte du territoire',
	'replay.katago.ownershipHint':
		'Colore chaque point selon qui le possède à la fin d’après KataGo – plus le carré est grand, plus c’est sûr ; les pierres mortes ont un carré au bord rouge',
	'replay.katago.tool': 'Clic sur le plateau :',
	'replay.katago.toolPlay': 'Jouer un coup',
	'replay.katago.toolRate': 'Évaluer un coup',
	'replay.katago.toolRegion': 'Choisir une zone',
	'replay.katago.toolRateHint': 'Cliquez sur un point libre : KataGo évalue exactement ce coup.',
	'replay.katago.toolRegionHint':
		'Cliquez sur deux coins opposés : KataGo ne cherche alors que dans cette zone.',
	'replay.katago.region': 'Zone {from}–{to} seulement',
	'replay.katago.regionClear': 'Annuler la zone ×',
	'replay.katago.regionRunning': 'Analyse de la zone …',
	'replay.katago.rated': 'Évalué : {point} · {color} {winRate} · {points} points derrière {best}',
	'replay.katago.continue': 'Continuer à calculer',
	'replay.katago.continueHint':
		'KataGo continue d’analyser la position affichée (jusqu’à 12 800 visites) ; les valeurs deviennent plus précises. Occupe l’ordinateur.',
	'replay.katago.continuing': 'calcule encore …',
	'replay.katago.continuePaused': 'en pause tant que GoTV est en arrière-plan',
	'replay.katago.networkKept': '(conservé dans ce navigateur)',
	'replay.katago.networkNotKept': '(impossible à conserver – valable jusqu’à la fermeture)',
	'replay.katago.useSmallNetwork': 'Utiliser le petit réseau',
	'replay.graph.summary': {
		one: '{count} erreur, {points} points au total',
		other: '{count} erreurs, {points} points au total'
	},
	'replay.graph.previousMistake': '‹ Erreur précédente',
	'replay.graph.nextMistake': 'Erreur suivante ›',
	'replay.graph.previousMistakeKey': 'Touche Page préc.',
	'replay.graph.nextMistakeKey': 'Touche Page suiv.',
	'replay.tree.label': 'Arbre de la partie : partie et variantes',
	'replay.tree.suggestion': 'Suggestion KataGo {rank}, coup {move} – un clic pose la variante',
	'replay.tree.resize': 'Hauteur de l’arbre – tirer ou touches fléchées',
	'replay.katago.layLineAt': 'Poser la variante {rank} ({point})',
	'replay.katago.split': 'Largeur de la liste KataGo et de l’arbre – tirer ou touches fléchées',
	'replay.katago.splitValue': 'Liste {percent} %',
	'replay.tree.zoomSlider': 'Taille des pierres dans l’arbre',
	'replay.tree.heightPx': '{height} pixels',
	'replay.tree.heightLevel': '{height} pixels, aligné sur le goban',
	'replay.tree.resizeHint': 'Tirer : hauteur de l’arbre – s’aligne sur le bas du goban',
	'replay.tree.zoom': 'Taille des pierres dans l’arbre',
	'replay.tree.zoomIn': 'Agrandir l’arbre (aussi Ctrl + molette)',
	'replay.tree.zoomOut': 'Réduire l’arbre (aussi Ctrl + molette)',
	'replay.tree.keys':
		'Arbre de la partie – Tab pour entrer, ↑/↓ change de variante, ←/→ coup précédent/suivant',
	'replay.tree.markMistake': 'erreur confirmée',
	'replay.tree.markComment': 'commentaire',
	'replay.tree.markBookmark': 'marque-page',
	'replay.tree.start': 'Début',
	'replay.tree.move': 'Coup {move}, {color}',
	'replay.graph.confirmedTitle': {
		one: 'Erreurs confirmées (KataGo a vérifié le coup le plus suspect par une recherche) :',
		other:
			'Erreurs confirmées (KataGo a vérifié les {count} coups les plus suspects par une recherche) :'
	},
	'replay.graph.checkedNone': {
		one: 'Le coup vérifié n’a pas perdu 2 points ou plus.',
		other: 'Aucune perte de 2 points ou plus confirmée parmi les {count} coups vérifiés.'
	},
	'replay.graph.nothingChecked': 'Aucun coup ne se distingue – KataGo n’avait rien à vérifier.',
	'replay.moments.title': 'Moment d’apprentissage {number} sur {count}',
	'replay.moments.start': 'Revue – 3 moments d’apprentissage :',
	'replay.moments.side.black': {
		one: 'Noir ({count})',
		other: 'Noir ({count})'
	},
	'replay.moments.side.white': {
		one: 'Blanc ({count})',
		other: 'Blanc ({count})'
	},
	'replay.moments.side.both': {
		one: 'Les deux ({count})',
		other: 'Les deux ({count})'
	},
	'replay.moments.startHint':
		'les erreurs confirmées les plus coûteuses : jouez d’abord votre coup, puis comparez la partie et KataGo, puis gardez-la pour la revoir',
	'replay.moments.compare': 'Comparer :',
	'replay.moments.showGame': 'Montrer la partie',
	'replay.moments.showKataGo': 'Montrer KataGo',
	'replay.moments.gameLine': 'Partie : {moves}',
	'replay.moments.kataGoLine': 'KataGo : {moves}',
	'replay.moments.keep': 'Garder pour revoir',
	'replay.moments.kept': 'Gardé ✓ – ne plus garder',
	'replay.moments.done': {
		one: 'Revue terminée : {count} moment d’apprentissage, {kept} gardé(s).',
		other: 'Revue terminée : {count} moments d’apprentissage, {kept} gardé(s).'
	},
	'replay.moments.keptTitle': 'Gardé pour revoir :',
	'replay.moments.keptEntry': 'Coup {move} · {color} · −{points}',
	'replay.moments.forget': 'Ne plus garder le coup {move}',
	'replay.repeat.title': 'Réviser aujourd’hui',
	'replay.repeat.info': 'Tes erreurs gardées · trouve le coup de KataGo',
	'replay.repeat.ask':
		'Exercice {number} sur {total} : coup {move}, {color} joue – trouves-tu mieux que la partie ?',
	'replay.repeat.how': 'Comment ça s’est passé ?',
	'replay.repeat.again': 'Encore',
	'replay.repeat.known': 'Acquis',
	'replay.repeat.start': {
		one: 'Réviser {count} exercice',
		other: 'Réviser {count} exercices'
	},
	'replay.repeat.due': {
		one: '{count} à revoir',
		other: '{count} à revoir'
	},
	'replay.repeat.noneDue': 'Rien à revoir aujourd’hui.',
	'replay.repeat.progress': 'Exercice {number} sur {total}',
	'replay.repeat.finished': 'Terminé.',
	'replay.repeat.summary': 'Acquis : {known} · à revoir : {again}',
	'replay.repeat.end': 'Retour à la liste',
	'replay.moments.listTitle': 'Gardé pour revoir',
	'replay.moments.noAddress':
		'Cette partie n’a pas d’adresse – elle ne s’ouvre que si vous la rechargez ; la position figure alors dans son panneau KataGo.',
	'replay.moments.next': 'Moment suivant',
	'replay.moments.end': 'Terminer la revue',
	'replay.graph.mode': 'La courbe montre',
	'replay.graph.modeWinRate': 'Taux de victoire',
	'replay.graph.modePoints': 'Points',
	'replay.graph.legendPoints':
		'Avance en points : Noir devant en haut, Blanc en bas, échelle ±{scale} · un clic va au coup · moyenne sur deux coups, car le réseau seul surestime le camp au trait dans les combats',
	'replay.tablet.tree': 'Arbre de la partie',
	'replay.tablet.tapAgain':
		'C’est la suite attendue par KataGo – touchez encore pour jouer le coup.',
	'replay.tablet.options': 'Réglages (visites, réseau, clic sur le plateau)'
};
