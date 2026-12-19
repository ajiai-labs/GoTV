import type { learn as de } from '../de/learn.ts';
import type { PartialTranslation } from '../types.ts';

// French, machine-translated from en/learn.ts (not proofread).
export const learn: PartialTranslation<typeof de> = {
	'learn.title': 'Apprendre le go',
	'learn.pageTitle': 'Apprendre le go – GoTV',
	'learn.intro':
		'Comment fonctionne le go ? Posez vous-même des pierres – après chaque coup, vous voyez ce qui se passe et pourquoi.',
	'learn.progress': '{done} sur {total} réussis',
	'learn.start': 'C’est parti',
	'learn.continue': 'Continuer à apprendre',
	'learn.again': 'Recommencer',
	'learn.chapter.1': 'Pierres et libertés',
	'learn.chapter.2': 'Connecter et ko',
	'learn.chapter.3': 'Vie et mort',
	'learn.chapter.4': 'Territoire et décompte',
	'learn.chapter.5': 'Territoire et influence',
	'learn.chapter.6': 'Tout seul',
	'learn.taskOf': '{number} sur {total}',
	'learn.overview': 'Vue d’ensemble',
	'learn.prev': 'Retour',
	'learn.forward': 'Suite',
	'learn.prevTask': 'Exercice précédent',
	'learn.nextTask': 'Exercice suivant',
	'learn.steps': 'Parcourir les exercices',
	'learn.boardLabel': 'Plateau de go, {size} sur {size}. {ask}',
	'learn.next': 'Suivant',
	'learn.retry': 'Réessayer',
	'learn.showMe': 'Montre-moi',
	'learn.hint': 'Indice',
	'learn.showing': 'Regardez …',
	'learn.shown': 'À vous !',
	'learn.taskName': 'Exercice {number} : {ask}',
	'learn.cardSolved': 'Réussi',
	'learn.cardOpen': 'À faire',
	'learn.taskDone': 'réussi',
	'learn.taskOpen': 'à faire',
	'learn.illegal.taken': 'Il y a déjà une pierre ici. Choisissez un point libre.',
	'learn.illegal.suicide': 'Vous ne pouvez pas jouer ici : votre pierre n’aurait aucune liberté.',
	'learn.illegal.ko': 'Vous ne pouvez pas reprendre ici tout de suite. Jouez d’abord ailleurs.',
	'learn.why.placed':
		'C’est ça ! Les pierres se posent sur les croisements des lignes, pas dans les cases. Ensuite, elles restent où elles sont.',
	'learn.why.captured': {
		one: 'Capturée ! La pierre blanche n’avait plus de liberté et quitte le plateau.',
		other:
			'Capturées ! Les {count} pierres blanches n’avaient plus aucune liberté à elles toutes et quittent le plateau.'
	},
	'learn.why.away': {
		one: 'Votre pierre a maintenant une liberté.',
		other: 'Sortie de l’atari ! Vos deux pierres ont ensemble {count} libertés.'
	},
	'learn.why.stillFree': {
		one: 'Blanc s’est échappé et a maintenant une liberté. Mieux : jouez tout de suite sur la dernière liberté.',
		other:
			'Blanc s’est échappé et a maintenant {count} libertés. Il fallait jouer sur la dernière liberté avant Blanc.'
	},
	'learn.why.leftAlone': 'Blanc a joué sur la dernière liberté de votre pierre. Elle est capturée.',
	'learn.why.leftInAtari':
		'Votre pierre était en atari, et Blanc l’a capturée. Donnez-lui plus de libertés.',
	'learn.why.lastLiberty': {
		one: 'Pas encore : les pierres blanches ont encore une liberté. Jouez exactement là.',
		other: 'Pas encore : les pierres blanches ont encore {count} libertés.'
	},
	'learn.why.notYet': 'Ce n’est pas encore résolu. Regardez comment ça marche.',
	'learn.show.stone': 'C’est la pierre elle-même. Trouvez les points libres juste à côté.',
	'learn.show.diagonal':
		'La diagonale ne compte pas. Seulement en ligne droite : en haut, en bas, à gauche et à droite.',
	'learn.show.far': 'C’est trop loin. Une liberté est juste à côté de la pierre.',
	'learn.show.left': {
		one: 'Il en manque encore {count}.',
		other: 'Il en manque encore {count}.'
	},
	'learn.show.allOf': {
		one: 'Toutes trouvées : {count} liberté.',
		other: 'Toutes trouvées : {count} libertés.'
	},
	'learn.1-1.ask': 'Posez une pierre noire sur le plateau.',
	'learn.1-1.intro':
		'Deux personnes jouent : Noir et Blanc posent chacun une pierre, à tour de rôle. Vous êtes Noir.',
	'learn.1-1.tip': 'Cliquez là où deux lignes se croisent.',
	'learn.1-2.ask': 'Montrez toutes les libertés de la pierre noire.',
	'learn.1-2.intro':
		'Chaque pierre a besoin d’air. Les points libres juste à côté d’elle s’appellent des libertés.',
	'learn.1-2.tip': 'Depuis la pierre, avancez d’un pas le long de chaque ligne.',
	'learn.1-2.end':
		'4 libertés au centre, 3 au bord, seulement 2 dans le coin. Au bord, on est à l’étroit !',
	'learn.1-3.ask': 'Capturez la pierre blanche.',
	'learn.1-3.intro': 'Une pierre qui n’a plus aucune liberté est capturée et quitte le plateau.',
	'learn.1-3.tip': 'Où la pierre blanche a-t-elle encore de l’air ?',
	'learn.1-4.ask': 'Capturez les deux pierres blanches.',
	'learn.1-4.intro': 'Des pierres côte à côte vont ensemble. Elles partagent leurs libertés.',
	'learn.1-4.tip': 'Les deux n’ont plus qu’une seule liberté à elles deux.',
	'learn.1-5.ask': 'Sauvez votre pierre : donnez-lui 3 libertés.',
	'learn.1-5.intro':
		'Une pierre qui n’a plus qu’une liberté est en atari. Elle peut être capturée au coup suivant.',
	'learn.1-5.tip': 'Jouez sur sa dernière liberté. Les deux pierres vont alors ensemble.',
	'learn.1-6.ask': 'Les deux sont en atari, et c’est à vous de jouer. Capturez la pierre blanche !',
	'learn.1-6.intro':
		'Capturer sauve souvent aussi : là où était la pierre blanche, votre pierre retrouve de la place.',
	'learn.1-6.tip': 'Trouvez la dernière liberté de la pierre entre vos pierres.',
	'learn.1-6.ran':
		'Votre pierre est sortie de l’atari, mais Blanc a maintenant sauvé la sienne aussi. Capturer fait les deux à la fois.',
	'learn.yes': 'Oui',
	'learn.no': 'Non',
	'learn.black': 'Noir',
	'learn.white': 'Blanc',
	'learn.points': '{n} points',
	'learn.pass': 'Passer',
	'learn.whitePassed': 'Blanc passe.',
	'learn.thinking': 'KataGo réfléchit …',
	'learn.noKataGo':
		'KataGo ne calcule pas en ce moment, par exemple parce que votre partie KGS est en cours. La carte manque donc.',
	'learn.why.cutBoth':
		'Coupé ! Blanc n’a pu sauver qu’une seule pierre. Celle qui brille n’a plus qu’une liberté. Capturez-la.',
	'learn.why.joined': 'Blanc a connecté les deux pierres. Jouez juste entre elles avant Blanc.',
	'learn.why.connected':
		'Connectées ! Vos pierres forment maintenant un seul groupe et partagent toutes leurs libertés.',
	'learn.why.cutOff': 'Blanc a joué entre les deux. Vos deux pierres sont maintenant coupées.',
	'learn.why.lives':
		'Vous avez réussi ! Votre groupe obtient deux yeux quoi que fasse Blanc. Il est vivant.',
	'learn.why.killed':
		'Bravo ! Il n’y a plus de place pour deux yeux, quoi que fasse Blanc. Le groupe blanc est mort.',
	'learn.why.died':
		'Blanc a joué à l’intérieur. Il n’y a plus assez de place pour deux yeux, et votre groupe est mort.',
	'learn.why.itLives':
		'Blanc a pris le point clé et obtient maintenant deux yeux. Le groupe est vivant.',
	'learn.why.closed': {
		one: 'Fermé ! La frontière n’a plus de trou. Vous avez {count} point de territoire.',
		other: 'Fermé ! La frontière n’a plus de trou. Vous avez {count} points de territoire.'
	},
	'learn.why.cameIn':
		'Blanc se trouve maintenant dans le trou de votre frontière. De là, Blanc entre dans votre territoire.',
	'learn.why.closedSmall': {
		one: 'Fermé aussi, mais avec {count} point de territoire en moins. Jouez juste dans le trou.',
		other: 'Fermé aussi, mais avec {count} points de territoire en moins. Jouez juste dans le trou.'
	},
	'learn.2-1.ask': 'Connectez vos deux pierres.',
	'learn.2-1.intro':
		'Les pierres connectées restent ensemble. Séparées, elles sont plus faciles à capturer.',
	'learn.2-1.tip': 'Il y a exactement un point libre entre les deux.',
	'learn.2-2.ask': 'Coupez les deux pierres blanches et capturez-en une.',
	'learn.2-2.intro':
		'Des pierres en diagonale ne sont pas encore connectées. C’est là que vous pouvez couper.',
	'learn.2-2.tip': 'Un point touche les deux pierres blanches.',
	'learn.2-3.ask': 'Essayez de jouer au milieu des pierres blanches.',
	'learn.2-3.intro': 'Il existe un type de coup interdit. Essayez-le !',
	'learn.2-3.tip': 'Ce point est entouré de Blanc de tous les côtés.',
	'learn.2-3.done':
		'Impossible ! Votre pierre n’aurait là aucune liberté. De tels coups sont interdits.',
	'learn.2-3.wrong': 'Vous pouviez jouer là. Trouvez le point entouré de Blanc de tous les côtés.',
	'learn.2-4.ask': 'Capturez les trois pierres blanches dans le coin.',
	'learn.2-4.intro':
		'Une exception : quand votre coup capture, vous pouvez aussi jouer sur un point sans liberté.',
	'learn.2-4.tip': 'Il ne reste aux pierres blanches que le point du coin.',
	'learn.2-5.ask': 'Blanc vient de capturer une de vos pierres ici. Reprenez tout de suite !',
	'learn.2-5.intro':
		'Ici, deux pierres pourraient se capturer l’une l’autre encore et encore. On appelle cela le ko.',
	'learn.2-5.tip': 'Jouez sur le point vide entre les quatre pierres blanches.',
	'learn.2-5.done':
		'Pas tout de suite ! Dans un ko, il faut d’abord jouer ailleurs. Sinon, cela durerait éternellement.',
	'learn.2-5.wrong': 'Essayez exactement là où était votre pierre.',
	'learn.2-6.ask': 'Ko ! Jouez d’abord ailleurs : menacez la pierre blanche en bas.',
	'learn.2-6.intro':
		'Si vous menacez quelque chose ailleurs, Blanc répond en général là-bas. Ensuite, vous pouvez reprendre dans le ko.',
	'learn.2-6.tip': 'Enlevez une liberté à la pierre blanche du bas.',
	'learn.2-6.threat':
		'Atari ! Blanc sauve la pierre. Maintenant le plateau a changé – vous pouvez reprendre.',
	'learn.2-6.wrong':
		'Cela ne menace pas encore la pierre blanche du bas. Jouez juste à côté d’elle.',
	'learn.2-6.back': 'Maintenant, reprenez dans le ko.',
	'learn.2-6.done':
		'Repris ! Maintenant Blanc ne peut pas reprendre tout de suite et doit d’abord trouver une menace.',
	'learn.2-6.wrongBack': 'Jouez sur le point vide entre les quatre pierres blanches du haut.',
	'learn.3-1.ask': 'Cliquez sur l’œil du groupe noir.',
	'learn.3-1.intro':
		'Un point libre entièrement entouré par vos pierres connectées s’appelle un œil.',
	'learn.3-1.tip': 'L’œil se trouve au milieu du groupe.',
	'learn.3-1.wrong':
		'Ce n’est pas un œil. Trouvez le point libre que Noir entoure de tous les côtés.',
	'learn.3-1.end':
		'Exact. Blanc ne peut pas jouer dans un œil tant que le groupe a des libertés à l’extérieur.',
	'learn.3-1a.ask': 'Capturez le groupe blanc. Il n’a qu’un seul œil.',
	'learn.3-1a.intro':
		'Maintenant, c’est vous qui attaquez. Au départ, les pierres blanches ont un œil et deux libertés à l’extérieur. Les points qui brillent sont leurs libertés.',
	'learn.3-1a.tip': 'Fermez d’abord les libertés extérieures.',
	'learn.3-1a.one': 'Bien. Maintenant Blanc n’a plus qu’une liberté à l’extérieur.',
	'learn.3-1a.more': 'Fermez aussi la dernière liberté extérieure.',
	'learn.3-1a.two': 'Maintenant, il ne reste aux pierres blanches que leur œil.',
	'learn.3-1a.last': 'Maintenant, jouez dans l’œil.',
	'learn.3-1a.end':
		'Capturé ! Au bout du compte, un œil n’est qu’une liberté. Celui qui le remplit capture le groupe.',
	'learn.3-1a.wrong':
		'Cela n’enlève aucune liberté aux pierres blanches. Jouez juste à côté d’elles.',
	'learn.3-1a.tip2': 'Une liberté extérieure est encore libre.',
	'learn.3-1a.tip3': 'Tout est fermé à l’extérieur. La dernière liberté est l’œil.',
	'learn.3-1a.wrongLast': 'Les pierres blanches n’ont plus qu’une liberté : leur œil.',
	'learn.3-1a.early': {
		one: 'Trop tôt : votre pierre n’aurait là aucune liberté, et les pierres blanches en ont encore {count} à l’extérieur.',
		other:
			'Trop tôt : votre pierre n’aurait là aucune liberté, et les pierres blanches en ont encore {count} à l’extérieur.'
	},
	'learn.3-1b.ask': 'Jouez dans l’œil du coin.',
	'learn.3-1b.intro':
		'Ce groupe blanc a deux yeux. Un groupe que plus personne ne peut capturer est vivant. Essayez de voir si vous pouvez entrer.',
	'learn.3-1b.tip': 'L’œil du coin est en haut à gauche.',
	'learn.3-1b.first':
		'Interdit : votre pierre n’aurait là aucune liberté et ne capture rien – le groupe a encore son autre œil.',
	'learn.3-1b.wrong': 'Jouez dans l’œil du coin, tout en haut à gauche.',
	'learn.3-1b.second': 'Maintenant, essayez l’autre œil.',
	'learn.3-1b.end':
		'Interdit aussi. Vous ne pouvez jouer dans aucun des deux yeux séparément, et les deux à la fois est impossible. C’est pourquoi le groupe est vivant pour toujours.',
	'learn.3-1b.tip2': 'L’autre œil est juste à côté du premier.',
	'learn.3-1b.wrongSecond': 'Jouez dans l’autre œil, juste à droite.',
	'learn.3-2.ask': 'Ce groupe noir est-il vivant ?',
	'learn.3-2.intro':
		'À l’extérieur, il est complètement entouré. À l’intérieur, il a deux yeux. Un groupe que plus personne ne peut capturer est vivant.',
	'learn.3-2.tip': 'Blanc devrait remplir les deux yeux en même temps.',
	'learn.3-2.yes':
		'Exact ! Blanc ne peut jouer dans aucun des deux yeux : l’autre reste toujours libre. Le groupe est vivant.',
	'learn.3-2.no':
		'Si, il l’est ! Si Blanc joue dans un œil, Noir a encore l’autre. C’est pourquoi Blanc ne peut pas du tout y jouer.',
	'learn.3-3.ask': 'Le point qui brille est-il un vrai œil ?',
	'learn.3-3.intro':
		'Un œil n’est vrai que si les pierres autour sont réellement connectées entre elles.',
	'learn.3-3.tip': 'La pierre noire en haut à gauche est-elle connectée aux autres ?',
	'learn.3-3.real': 'Vrai œil',
	'learn.3-3.false': 'Faux œil',
	'learn.3-3.yes':
		'Exact, il est faux. La pierre de gauche n’est pas connectée aux autres, et Blanc peut la capturer là.',
	'learn.3-3.no':
		'Regardez ce que fait Blanc : la pierre de gauche n’est pas connectée aux autres et se fait capturer. L’œil est faux.',
	'learn.3-3a.ask': 'Est-il vivant ?',
	'learn.3-3a.intro':
		'Regardez les pierres noires dans trois coins. À chaque question, c’est à Blanc de jouer. Observez les yeux : quel groupe est vivant, lequel est mort ?',
	'learn.3-3a.tip': 'Comptez les vrais yeux de chaque groupe.',
	'learn.3-3a.lives': 'Vivant',
	'learn.3-3a.dead': 'Mort',
	'learn.3-3a.q1': 'En haut à gauche – Blanc joue. Ce groupe est-il vivant ?',
	'learn.3-3a.yes1':
		'Exact, il est vivant : il a deux vrais yeux, et Blanc ne peut jouer dans aucun.',
	'learn.3-3a.no1': 'Il est vivant : il a deux vrais yeux, et Blanc ne peut jouer dans aucun.',
	'learn.3-3a.q2': 'En haut à droite – Blanc joue. Ce groupe est-il vivant ?',
	'learn.3-3a.yes2':
		'Exact, il est mort : il n’a qu’un seul œil. Blanc joue d’abord à l’extérieur, puis dans l’œil.',
	'learn.3-3a.no2':
		'Il est mort : avec un seul œil, Blanc joue d’abord à l’extérieur, puis dans l’œil.',
	'learn.3-3a.q3': 'En bas à droite – Blanc joue. Ce groupe est-il vivant ?',
	'learn.3-3a.yes3':
		'Exact, il est mort : l’œil de gauche est faux – les deux pierres à côté ne font pas partie du groupe. Blanc y joue et capture les deux, puis il ne reste qu’un seul œil.',
	'learn.3-3a.no3':
		'Il est mort : l’œil de gauche est faux – les deux pierres à côté ne font pas partie du groupe. Blanc y joue et capture les deux, puis il ne reste qu’un seul œil.',
	'learn.nextMove': 'Coup suivant ›',
	'learn.3-4.ask': 'Sauvez votre groupe : faites deux yeux.',
	'learn.3-4.intro':
		'Un espace de trois points en ligne. Celui qui joue le premier le bon point gagne.',
	'learn.3-4.tip': 'Un seul des trois points partage l’espace en deux yeux.',
	'learn.3-5.ask': 'Maintenant, l’inverse : empêchez Blanc d’avoir deux yeux.',
	'learn.3-5.intro': 'Jouez sur le point que Blanc voudrait avoir.',
	'learn.3-5.tip': 'Où Blanc jouerait-il pour partager l’espace ?',
	'learn.3-6.ask': 'Noir doit-il encore jouer ici pour vivre ?',
	'learn.3-6.intro':
		'Quatre points en ligne. Pour ne rien gaspiller, ne jouez que là où c’est nécessaire.',
	'learn.3-6.tip': 'Que faites-vous si Blanc joue sur l’un des deux points du milieu ?',
	'learn.3-6.yes':
		'Exact ! Si Blanc joue sur un point du milieu, vous prenez l’autre. Le groupe est déjà vivant.',
	'learn.3-6.no':
		'Pas besoin : si Blanc joue sur un point du milieu, vous prenez l’autre. Le groupe est déjà vivant.',
	'learn.3-7.ask': 'Noir peut-il encore sauver ce groupe ?',
	'learn.3-7.intro': 'Encore quatre points, mais cette fois en carré.',
	'learn.3-7.tip': 'Essayez dans votre tête : y a-t-il deux yeux séparés après votre coup ?',
	'learn.3-7.yes':
		'Exact, il est mort. Où que Noir joue, Blanc prend le point en diagonale opposée.',
	'learn.3-7.no':
		'Hélas non. Où que Noir joue, Blanc prend le point en diagonale opposée. Le carré est mort.',
	'learn.3-8.ask': 'Sauvez le groupe encerclé.',
	'learn.3-8.intro': 'Un plateau plus grand, la même idée : un point partage le mieux l’espace.',
	'learn.3-8.tip': 'Quel point touche le plus d’autres points libres ?',
	'learn.4-1.ask': 'Cliquez sur tous les territoires de Noir.',
	'learn.4-1.intro':
		'Les points libres entourés d’une seule couleur sont du territoire. Chacun compte un point à la fin.',
	'learn.4-1.tip': 'Noir a deux territoires : un en haut, un en bas.',
	'learn.4-1.wrong':
		'Ce point n’est pas à Noir. Trouvez des points libres que seules des pierres noires touchent.',
	'learn.4-1.end': 'Exact. Noir a ici 9 et 15 points, 24 en tout.',
	'learn.4-2.ask': 'Fermez votre frontière.',
	'learn.4-2.intro':
		'Votre territoire est à gauche, celui de Blanc à droite. Mais votre mur a encore un trou.',
	'learn.4-2.tip': 'Suivez le mur noir de haut en bas.',
	'learn.4-3.ask': 'Cliquez sur toutes les pierres mortes.',
	'learn.4-3.intro':
		'Les pierres dans le territoire adverse qui ne peuvent plus vivre sont mortes. À la fin, on les retire simplement.',
	'learn.4-3.tip':
		'Une pierre de chaque couleur se trouve toute seule dans le territoire de l’autre.',
	'learn.4-3.wrong':
		'Ce n’est pas une pierre morte. Trouvez les pierres isolées dans le territoire de l’autre.',
	'learn.4-3.end':
		'Exact. Les pierres mortes comptent comme des pierres capturées : un point pour l’adversaire.',
	'learn.fill.tapDead': 'Retirez les pierres mortes du plateau : touchez-les.',
	'learn.fill.placeBlack': {
		one: 'Placez le prisonnier de Noir dans le territoire de Blanc.',
		other: 'Placez les {count} prisonniers de Noir dans le territoire de Blanc, l’un après l’autre.'
	},
	'learn.fill.placeWhite': {
		one: 'Placez le prisonnier de Blanc dans le territoire de Noir.',
		other: 'Placez les {count} prisonniers de Blanc dans le territoire de Noir, l’un après l’autre.'
	},
	'learn.fill.count':
		'Points libres dans le territoire – Noir : {black} points, Blanc : {white} points',
	'learn.fill.notTheirs':
		'Pas ici : les prisonniers vont dans le territoire adverse. Trouvez-y un point libre.',
	'learn.fill.taken': 'Il y a déjà une pierre ici. Trouvez un point libre.',
	'learn.fill.notDead':
		'Cette pierre n’est pas morte. Les pierres mortes sont isolées dans le territoire adverse.',
	'learn.fill.dead': 'Et hop : la pierre morte rejoint les prisonniers.',
	'learn.fill.placed': 'Bien.',
	'learn.prisoners.black': {
		one: 'Capturées par Noir : {count}',
		other: 'Capturées par Noir : {count}'
	},
	'learn.prisoners.white': {
		one: 'Capturées par Blanc : {count}',
		other: 'Capturées par Blanc : {count}'
	},
	'learn.4-3a.ask': 'Placez les prisonniers dans le territoire de Blanc.',
	'learn.4-3a.intro':
		'Les pierres capturées sont à côté du plateau. À la fin, on les place dans le territoire adverse. Chacune y remplit un point libre.',
	'learn.4-3a.tip': 'Le territoire de Blanc est à droite.',
	'learn.4-3a.end':
		'Terminé. Blanc a maintenant {white} points au lieu de {before}, Noir {black}. Si Noir avait plutôt ajouté les {count} prisonniers à ses points – {blackSum} contre {whiteSum} –, l’écart serait le même : {lead} points.',
	'learn.4-4.ask': 'Jouez la partie jusqu’au bout.',
	'learn.4-4.intro':
		'En haut et en bas, les frontières sont encore ouvertes. Fermez-les. Quand un coup ne rapporte plus rien, vous passez. Quand les deux passent, c’est fini.',
	'learn.4-4.tip': 'Jouez au bord du haut ou du bas, là où Noir et Blanc se rencontrent.',
	'learn.4-4.done':
		'Fin : les deux ont passé. Sur le plateau, Noir a {black} points, Blanc {white}.',
	'learn.4-4.end':
		'Dans les vraies parties, des points isolés entre Noir et Blanc restent souvent vides. Ils n’appartiennent à personne et ne comptent pas.',
	'learn.4-4.open':
		'Les deux ont passé, mais quelque chose est encore ouvert : une frontière, ou une pierre qui peut être capturée.',
	'learn.4-5.ask': 'Comptez : combien de points Noir a-t-il ?',
	'learn.4-5.intro':
		'Le territoire et les pierres capturées comptent ensemble. Blanc reçoit 6,5 points en plus parce que Noir a pu commencer. C’est ce qu’on appelle le komi.',
	'learn.4-5.tip': 'Comptez d’abord les points libres de Noir, puis ajoutez les pierres capturées.',
	'learn.4-5.count': 'Noir a capturé {black}, Blanc {white}. Komi pour Blanc : {komi}.',
	'learn.4-5.yes': 'Exact : 25 points de territoire et 2 pierres capturées, 27 en tout.',
	'learn.4-5.no':
		'Pas tout à fait. Il y a 25 points de territoire et 2 pierres capturées, 27 en tout.',
	'learn.4-5.who': 'Blanc a 20 points de territoire et 1 pierre capturée. Qui gagne avec le komi ?',
	'learn.4-5.yesWho': 'Exact ! Blanc obtient 21 + 6,5 = 27,5 et gagne d’un demi-point.',
	'learn.4-5.noWho': 'N’oubliez pas le komi : 21 + 6,5 = 27,5. Blanc gagne d’un demi-point.',
	'learn.4-5a.ask': 'Tous les prisonniers sont placés. Combien de points libres Noir a-t-il ?',
	'learn.4-5a.intro':
		'Voici comment on compte sur un vrai plateau : d’abord on retire les pierres mortes, puis chaque camp place ses prisonniers dans le territoire de l’autre, puis on compte les points libres.',
	'learn.4-5a.tip': 'Les pierres mortes sont isolées dans le territoire adverse.',
	'learn.4-5a.yes': 'Exact.',
	'learn.4-5a.no': 'Recomptez, seulement les points libres du territoire de Noir.',
	'learn.4-5a.who': 'Blanc reçoit en plus {komi} points de komi. Qui gagne ?',
	'learn.4-5a.yesWho': 'Exact, Blanc gagne.',
	'learn.4-5a.noWho': 'Blanc gagne : ajoutez les {komi} points de komi aux points libres de Blanc.',
	'learn.4-5a.end':
		'Blanc gagne de {lead} points. On obtient la même chose que dans l’exercice 4-5 avec le territoire et les prisonniers : Noir {blackSum}, Blanc {whiteSum} avec le komi. Une pierre capturée vaut un point. Une pierre morte apporte son point dans le territoire et rejoint aussi les prisonniers.',
	'learn.5-1.ask': 'Encerclez les 9 points qui brillent avec le moins de pierres possible.',
	'learn.5-1.intro':
		'Où est-il le plus facile de faire du territoire ? Essayez le coin, le bord et le centre. Cliquez sur une de vos pierres pour la retirer.',
	'learn.5-1.tip': 'Le bord vous aide : pas besoin de clôture de ce côté.',
	'learn.5-1.used': { one: '{count} pierre', other: '{count} pierres' },
	'learn.5-1.best': {
		one: 'Encerclé avec {count} pierre – impossible de faire moins.',
		other: 'Encerclé avec {count} pierres – impossible de faire moins.'
	},
	'learn.5-1.more': {
		one: 'Encerclé avec {count} pierre. Cela marche aussi avec {best}.',
		other: 'Encerclé avec {count} pierres. Cela marche aussi avec {best}.'
	},
	'learn.5-1.end':
		'Pour les mêmes 9 points : 6 pierres dans le coin, 9 au bord, 12 au centre. C’est pourquoi les parties commencent le plus souvent dans les coins.',
	'learn.5-2.ask': 'De quel côté ce mur noir aide-t-il le plus ?',
	'learn.5-2.intro': 'Un mur agit bien au-delà de ses pierres. C’est ce qu’on appelle l’influence.',
	'learn.5-2.tip':
		'D’un côté, il y a beaucoup d’espace libre ; de l’autre, Blanc tient déjà le bord.',
	'learn.5-2.left': 'À gauche, vers le bord',
	'learn.5-2.right': 'À droite, vers le centre',
	'learn.5-2.yes':
		'Exact ! À gauche, Blanc est déjà au bord. À droite, il y a beaucoup d’espace libre, c’est là que le mur aide le plus.',
	'learn.5-2.no':
		'Plutôt à droite : à gauche, Blanc est déjà au bord. À droite, il y a beaucoup d’espace libre, c’est là que le mur aide le plus.',
	'learn.5-3.ask': 'Bord ou centre ? Cliquez sur A ou B et comparez.',
	'learn.5-3.intro':
		'A est au bord, B au centre. Le territoire vient plus facilement au bord, l’influence plutôt au centre. Il n’y a pas de mauvaise réponse.',
	'learn.5-3.tip': 'Cliquez sur les deux, l’un après l’autre, et regardez comment la carte change.',
	'learn.5-3.a':
		'Voici comment KataGo estime le plateau après A : le bord gauche devient plutôt noir.',
	'learn.5-3.b':
		'Voici comment KataGo estime le plateau après B : le centre devient plutôt noir, mais peu de chose y est encore sûr.',
	'learn.5-3.even': 'KataGo trouve les deux à peu près aussi bons.',
	'learn.5-3.aBetter': {
		one: 'KataGo trouve A meilleur d’environ {count} point.',
		other: 'KataGo trouve A meilleur d’environ {count} points.'
	},
	'learn.5-3.bBetter': {
		one: 'KataGo trouve B meilleur d’environ {count} point.',
		other: 'KataGo trouve B meilleur d’environ {count} points.'
	},
	'learn.finished':
		'Vous y êtes arrivé ! Vous connaissez les règles et pouvez jouer votre première partie. Amusez-vous bien !',
	'learn.goReplay': 'Regarder des parties célèbres',
	'learn.goPlay': 'Jouer sur KGS',
	'learn.2-2.tip2': 'Jouez sur la dernière liberté de la pierre qui brille.',
	'learn.2-6.tip2': 'Jouez sur le point qui brille : votre pierre y était avant.',
	'learn.4-5.tip2': 'Pour Blanc, additionnez le territoire, la pierre capturée et le komi.',
	'learn.4-4.more':
		'Blanc a répondu. Regardez si quelque chose est encore ouvert en haut ou en bas.',
	'learn.4-4.shut':
		'Toutes les frontières sont fermées. Plus aucun coup ne rapporte de points : vous pouvez passer.',
	'learn.map': 'Voici comment KataGo estime le plateau. Plus le carré est grand, plus c’est sûr.',
	'learn.cursor': 'Colonne {x}, ligne {y} : {what}',
	'learn.cursor.empty': 'libre',
	'learn.cursor.lit': 'libre, brille',
	'learn.cursor.black': 'pierre noire',
	'learn.cursor.white': 'pierre blanche',
	'learn.keys': 'Plateau de go. Déplacez-vous avec les flèches, jouez avec Entrée.',
	'learn.word.liberty': 'Liberté : un point libre juste à côté d’une pierre.',
	'learn.word.captured': 'Capturée : une pierre sans liberté quitte le plateau.',
	'learn.word.atari': 'Atari : il ne reste qu’une seule liberté.',
	'learn.word.ko': 'Ko : une pierre ne peut pas être reprise tout de suite.',
	'learn.word.eye': 'Œil : un point libre entièrement entouré par les pierres d’un même groupe.',
	'learn.word.alive':
		'Un groupe est vivant quand plus personne ne peut le capturer. Sinon, il est mort.',
	'learn.word.territory': 'Territoire : des points libres entourés d’une seule couleur.',
	'learn.word.komi': 'Komi : 6,5 points en plus pour Blanc.',
	'learn.word.influence': 'Influence : l’effet des pierres sur le plateau vide.',
	'learn.6-1.ask': 'Capturer ou sauver ?',
	'learn.6-1.intro':
		'Deux groupes sont en danger : deux pierres noires et deux blanches. Vous avez un coup.',
	'learn.6-1.tip': 'Un seul coup peut faire les deux : capturer et sauver.',
	'learn.6-1.ran':
		'Sauvé – mais maintenant Blanc sauve aussi ses pierres. Capturer aurait fait les deux.',
	'learn.6-2.ask': 'Ce groupe peut-il vivre ?',
	'learn.6-2.intro':
		'Le groupe noir au bord a la place pour deux yeux – si vous trouvez le bon point.',
	'learn.6-2.tip': 'Partagez l’espace libre en deux yeux.',
	'learn.6-2.again': 'Et ici, sur un autre bord ?',
	'learn.6-3.ask': 'Continuer à jouer ou passer ?',
	'learn.6-3.intro':
		'Deux plateaux presque terminés. Sur l’un, Blanc peut encore entrer ; sur l’autre, tout est fermé.',
	'learn.6-3.tip': 'Cherchez un trou dans le mur noir.',
	'learn.6-3.board': 'Plateau {n}',
	'learn.6-3.pick': 'Sur quel plateau devez-vous encore jouer ?',
	'learn.6-3.closed': 'Ici, tout est fermé : Blanc ne peut entrer nulle part. Ici, vous passeriez.',
	'learn.6-3.close': 'Exact, il y a encore un trou ici. Fermez la frontière.',
	'learn.6-4.ask': 'Jouez la partie jusqu’au bout et comptez.',
	'learn.6-4.intro':
		'Une partie presque terminée. Fermez les endroits ouverts à la frontière, puis les deux passent. Ensuite, vous retirez les pierres mortes, placez les prisonniers et comptez – avec le komi.',
	'learn.6-4.tip': 'Regardez le bord : où le mur noir a-t-il un trou ?',
	'learn.6-4.count': 'Tous les prisonniers sont placés. Combien de points libres Noir a-t-il ?',
	'learn.6-4.yes': 'Exact.',
	'learn.6-4.no': 'Recomptez, seulement les points libres du territoire de Noir.',
	'learn.6-4.who': 'Blanc reçoit en plus {komi} points de komi. Qui gagne ?',
	'learn.6-4.yesWho': 'Exact, Blanc gagne – de justesse.',
	'learn.6-4.noWho': 'Blanc gagne : ajoutez les {komi} points de komi aux points libres de Blanc.',
	'learn.6-4.end':
		'Terminé ! Blanc gagne de {lead} points. Compté avec le territoire et les prisonniers : Noir {blackSum}, Blanc {whiteSum} avec le komi. Vous savez maintenant jouer une partie jusqu’au bout et la compter.',
	'learn.exam.ownTerritory':
		'C’est votre propre territoire : une pierre ici vous coûte un point. Reprenez-la.',
	'learn.exam.notHere':
		'Ce coup ne ferme rien. Reprenez-le et fermez les endroits ouverts à la frontière.',
	'learn.exam.takeBack': 'Reprenez d’abord votre dernier coup.',
	'learn.exam.stillOpen': 'Ne passez pas encore : quelque chose est encore ouvert à la frontière.',
	'learn.exam.bothPassed': 'Les deux ont passé. Maintenant, on compte.',
	'learn.exam.closed': 'Bien, c’est fermé.',
	'learn.exam.whiteIn': 'Blanc entre par l’autre endroit ouvert. Et maintenant ?',
	'learn.exam.undone': 'Repris.',
	'learn.exam.over': 'La partie est terminée.',
	'learn.exam.pass': 'Passer',
	'learn.exam.undo': 'Reprendre',
	'learn.new': 'Nouveau',
	'learn.pool.capture.ask': 'Capturez la pierre blanche.',
	'learn.pool.capture.intro': 'Une pierre blanche n’a plus qu’une liberté.',
	'learn.pool.capture.tip': 'Prenez sa dernière liberté.',
	'learn.pool.save.ask': 'Sauvez votre pierre.',
	'learn.pool.save.intro': 'Votre pierre n’a plus qu’une liberté : elle est en atari.',
	'learn.pool.save.tip': 'Prolongez là où elle obtient de nouvelles libertés.',
	'learn.pool.connect.ask': 'Connectez vos deux pierres.',
	'learn.pool.connect.intro':
		'Deux pierres noires sont proches l’une de l’autre. Blanc veut les couper.',
	'learn.pool.connect.tip': 'Jouez entre elles.',
	'learn.pool.cut.ask': 'Capturez une des pierres blanches.',
	'learn.pool.cut.intro':
		'Deux pierres blanches ne sont reliées qu’en diagonale. Si vous les coupez, Blanc ne peut en sauver qu’une.',
	'learn.pool.cut.tip': 'Jouez sur le point où elles se connecteraient.',
	'learn.pool.both.ask': 'Capturer ou sauver ?',
	'learn.pool.both.intro':
		'Deux groupes sont en danger : deux pierres noires et deux blanches. Vous avez un coup.',
	'learn.pool.both.tip': 'Un seul coup peut faire les deux : capturer et sauver.',
	'learn.pool.live.ask': 'Faites deux yeux.',
	'learn.pool.live.intro':
		'Votre groupe est encerclé. À l’intérieur, il y a la place pour deux yeux – si vous trouvez le bon point.',
	'learn.pool.live.tip': 'Jouez sur le point qui touche tous les autres points libres.',
	'learn.pool.kill.ask': 'Empêchez les deux yeux.',
	'learn.pool.kill.intro':
		'Le groupe blanc est encerclé. À l’intérieur, il a la place pour des yeux – prenez son point le plus important.',
	'learn.pool.kill.tip': 'Jouez sur le point qui touche tous les autres points libres.',
	'learn.pool.close.ask': 'Fermez votre frontière.',
	'learn.pool.close.intro':
		'Votre territoire est presque terminé. Mais le mur noir a encore un trou.',
	'learn.pool.close.tip': 'Suivez le mur noir pierre par pierre.',
	'learn.pool.countEasy.ask': 'Combien de points de territoire Noir a-t-il ?',
	'learn.pool.countEasy.intro':
		'Les frontières sont fermées. Comptez les points libres que seul Noir entoure.',
	'learn.pool.countEasy.tip': 'Comptez ligne par ligne.',
	'learn.pool.countEasy.no': 'Recomptez : seulement les points libres du territoire de Noir.',
	'learn.pool.countEasy.end': 'Bien compté : Noir a {black} points de territoire.',
	'learn.pool.countMedium.ask':
		'Tous les prisonniers sont placés. Combien de points libres Noir a-t-il ?',
	'learn.pool.countMedium.intro':
		'D’abord, chaque camp place ses prisonniers dans le territoire de l’autre, puis on compte les points libres.',
	'learn.pool.countMedium.tip': 'Comptez ligne par ligne.',
	'learn.pool.countMedium.no': 'Recomptez : seulement les points libres du territoire de Noir.',
	'learn.pool.countMedium.end': 'Exact : Noir a {black} points libres, Blanc {white}.',
	'learn.pool.countHard.ask':
		'Tous les prisonniers sont placés. Combien de points libres Noir a-t-il ?',
	'learn.pool.countHard.intro':
		'Retirer les pierres mortes, placer les prisonniers, compter – et ne pas oublier le komi.',
	'learn.pool.countHard.tip': 'Les pierres mortes sont isolées dans le territoire adverse.',
	'learn.pool.countHard.no': 'Recomptez : seulement les points libres du territoire de Noir.',
	'learn.pool.countHard.end': 'Terminé : Blanc gagne de {lead} points.',
	'learn.pool.yes': 'Exact.',
	'learn.pool.who': 'Blanc reçoit en plus {komi} points de komi. Qui gagne ?',
	'learn.pool.yesWho': 'Exact, Blanc gagne.',
	'learn.pool.noWho': 'Blanc gagne : ajoutez les {komi} points de komi aux points libres de Blanc.',
	'learn.round.title': 'Tout mélangé',
	'learn.round.intro':
		'Cinq positions tirées de tout ce que vous avez appris – sans dire de quoi il s’agit. Ne compte pas dans votre progression.',
	'learn.round.easy': 'Facile',
	'learn.round.medium': 'Moyen',
	'learn.round.hard': 'Difficile',
	'learn.round.summary': '{solved} sur {total} réussis, dont {clean} sans indice',
	'learn.round.missed': 'Revoyez ceux-ci :',
	'learn.round.again': 'Revoir',
	'learn.round.more': 'Une autre série',
	'learn.round.goOn': 'Pour continuer :',
	'learn.fill.noStone':
		'Il n’y a pas de pierre ici. Les pierres mortes sont isolées dans le territoire adverse.',
	'learn.fill.tipDead': 'Les pierres mortes sont isolées dans le territoire adverse.',
	'learn.fill.tipPlace':
		'Les prisonniers vont dans le territoire adverse – sur un point libre de ce territoire.',
	'learn.fill.exam.ask': 'Comptez.',
	'learn.fill.exam.intro':
		'Les deux ont passé. Maintenant, vous retirez les pierres mortes, placez les prisonniers et comptez – avec le komi.',
	'learn.fill.exam.tip': 'Les pierres mortes sont isolées dans le territoire adverse.',
	'learn.fill.exam.end':
		'Terminé ! Blanc gagne de {lead} points. Compté avec le territoire et les prisonniers : Noir {blackSum}, Blanc {whiteSum} avec le komi. Vous savez maintenant jouer une partie jusqu’au bout et la compter.'
};
