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
	'replay.katago.network': 'Réseau : {name}',
	'replay.katago.smallNetwork': 'petit (b6, inclus)',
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
	'replay.katago.expected': '· suite attendue {line}',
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
	'replay.katago.regionClear': 'Plateau entier',
	'replay.katago.rated': 'Évalué : {point} · {color} {winRate} · {points} points derrière {best}',
	'replay.katago.continue': 'Continuer à calculer',
	'replay.katago.continueHint':
		'KataGo continue d’analyser la position affichée (jusqu’à 12 800 visites) ; les valeurs deviennent plus précises. Occupe l’ordinateur.',
	'replay.katago.continuing': 'calcule encore …',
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
	'replay.guess.title': 'Deviner le coup suivant',
	'replay.guess.intro':
		'Rejouez la partie et devinez où se joue chaque coup – à la fin, vous voyez combien de fois vous avez joué comme la partie (et comme KataGo, s’il est activé).',
	'replay.guess.side': 'Je devine :',
	'replay.guess.sides.black': 'Noir',
	'replay.guess.sides.white': 'Blanc',
	'replay.guess.sides.both': 'Les deux camps',
	'replay.guess.start': 'Deviner à partir d’ici',
	'replay.guess.fromStart': 'Deviner depuis le début',
	'replay.guess.onlyGame': 'seulement sur la ligne de la partie, pas dans une variante',
	'replay.guess.ask': 'Coup {move} : où joue {color} ? Cliquez sur le plateau.',
	'replay.guess.waiting': 'L’autre camp joue …',
	'replay.guess.hit': 'Trouvé – {point} !',
	'replay.guess.miss': 'Manqué – la partie a joué {played}, vous {guess}.',
	'replay.guess.kataGo': 'Votre coup est la suggestion {rank} de KataGo.',
	'replay.guess.score': '{hits} sur {total} trouvés ({percent} %)',
	'replay.guess.scoreKataGo': '{count} parmi les {top} meilleurs de KataGo',
	'replay.guess.done': 'Fin de la partie.',
	'replay.guess.again': 'Recommencer depuis le début',
	'replay.guess.stop': 'Arrêter de deviner',
	'replay.guess.concealed':
		'Masqué pendant la devinette – KataGo continue de calculer pour comparer vos coups.',
	'replay.tablet.tree': 'Arbre de la partie',
	'replay.tablet.tapAgain':
		'C’est la suite attendue par KataGo – touchez encore pour jouer le coup.',
	'replay.tablet.options': 'Réglages (visites, réseau, clic sur le plateau)',
	'replay.pro.title': 'Trouver le coup pro',
	'replay.pro.intro':
		'KataGo cherche dans cette partie les positions où le coup joué était le meilleur et tout le reste nettement moins bon – puis vous le trouvez vous-même. Idéal aussi pendant la recherche automatique d’adversaire.',
	'replay.pro.search': 'Chercher des exercices',
	'replay.pro.searching': 'KataGo cherche des exercices … coup {done} sur {total}, {found} trouvés',
	'replay.pro.none': 'Aucune position avec un coup nettement meilleur pour l’instant.',
	'replay.pro.start': {
		one: 'S’entraîner ({count} exercice)',
		other: 'S’entraîner ({count} exercices)'
	},
	'replay.pro.taskTitle': 'Exercice {number} sur {count}',
	'replay.pro.ask':
		'Coup {move} : {color} a ici un coup nettement meilleur que tous les autres. Cliquez sur le plateau.',
	'replay.pro.found': 'Trouvé – {point} est le coup pro !',
	'replay.pro.good': 'Bien aussi : seulement {points} points derrière le coup pro {point}.',
	'replay.pro.worse': 'Pas tout à fait – {points} points de moins que le coup pro {point}.',
	'replay.pro.unlisted':
		'Pas trouvé – le pro a joué {point}, selon KataGo au moins {gap} points de mieux que tout autre coup vérifié.',
	'replay.pro.score': '{found} trouvés, {good} bien aussi, sur {total}',
	'replay.pro.next': 'Exercice suivant',
	'replay.pro.waitMore': 'KataGo cherche encore d’autres exercices …',
	'replay.pro.done': 'Tous les exercices de cette partie sont faits.',
	'replay.pro.stop': 'Arrêter l’entraînement',
	'replay.pro.paused': 'Votre partie a commencé – l’entraînement est terminé. Bonne chance !',
	'replay.pro.blocked': 'Pas pour une partie encore en cours.',
	'replay.pro.phase.label': 'S’entraîner :',
	'replay.pro.phase.all': 'Toute la partie',
	'replay.pro.phase.opening': 'Ouverture',
	'replay.pro.phase.middle': 'Milieu de partie',
	'replay.pro.phase.endgame': 'Fin de partie'
};
