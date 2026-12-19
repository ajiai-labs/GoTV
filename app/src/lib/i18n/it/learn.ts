import type { learn as de } from '../de/learn.ts';
import type { PartialTranslation } from '../types.ts';

// Italian, machine-translated from en/learn.ts (not proofread).
export const learn: PartialTranslation<typeof de> = {
	'learn.title': 'Impara il Go',
	'learn.pageTitle': 'Impara il Go – GoTV',
	'learn.intro':
		'Come funziona il Go? Posa tu le pietre: dopo ogni mossa vedi cosa succede e perché.',
	'learn.progress': '{done} di {total} fatti',
	'learn.start': 'Cominciamo',
	'learn.continue': 'Continua a imparare',
	'learn.again': 'Ricomincia',
	'learn.chapter.1': 'Pietre e libertà',
	'learn.chapter.2': 'Collegare e ko',
	'learn.chapter.3': 'Vita e morte',
	'learn.chapter.4': 'Territorio e conteggio',
	'learn.chapter.5': 'Territorio e influenza',
	'learn.chapter.6': 'Da solo',
	'learn.taskOf': '{number} di {total}',
	'learn.overview': 'Panoramica',
	'learn.prev': 'Indietro',
	'learn.forward': 'Avanti',
	'learn.prevTask': 'Esercizio precedente',
	'learn.nextTask': 'Esercizio successivo',
	'learn.steps': 'Sfoglia gli esercizi',
	'learn.boardLabel': 'Goban, {size} per {size}. {ask}',
	'learn.next': 'Avanti',
	'learn.retry': 'Riprova',
	'learn.showMe': 'Mostramelo',
	'learn.hint': 'Suggerimento',
	'learn.showing': 'Guarda …',
	'learn.shown': 'Tocca a te!',
	'learn.taskName': 'Esercizio {number}: {ask}',
	'learn.cardSolved': 'Risolto',
	'learn.cardOpen': 'Da fare',
	'learn.taskDone': 'fatto',
	'learn.taskOpen': 'da fare',
	'learn.illegal.taken': 'Qui c’è già una pietra. Scegli un punto libero.',
	'learn.illegal.suicide': 'Qui non puoi giocare: la tua pietra non avrebbe nessuna libertà.',
	'learn.illegal.ko': 'Qui non puoi riprendere subito. Prima gioca da un’altra parte.',
	'learn.why.placed':
		'Esatto! Le pietre si mettono sugli incroci delle linee, non nei quadretti. Poi restano dove sono.',
	'learn.why.captured': {
		one: 'Catturata! La pietra bianca non aveva più libertà e viene tolta dal goban.',
		other: 'Catturate! Le {count} pietre bianche non avevano più libertà e vengono tolte dal goban.'
	},
	'learn.why.away': {
		one: 'Ora la tua pietra ha una libertà.',
		other: 'Fuori dall’atari! Le tue due pietre hanno insieme {count} libertà.'
	},
	'learn.why.stillFree': {
		one: 'Il Bianco è scappato e ora ha una libertà. Meglio: gioca subito sull’ultima libertà.',
		other:
			'Il Bianco si è salvato e ora ha {count} libertà. Dovevi giocare sull’ultima libertà prima del Bianco.'
	},
	'learn.why.leftAlone': 'Il Bianco ha giocato sull’ultima libertà della tua pietra. È catturata.',
	'learn.why.leftInAtari':
		'La tua pietra era in atari e il Bianco l’ha catturata. Dalle più libertà.',
	'learn.why.lastLiberty': {
		one: 'Non ancora: le pietre bianche hanno ancora una libertà. Gioca proprio lì.',
		other: 'Non ancora: le pietre bianche hanno ancora {count} libertà.'
	},
	'learn.why.notYet': 'Così non è ancora risolto. Guarda come funziona.',
	'learn.show.stone': 'Questa è la pietra stessa. Trova i punti liberi proprio accanto a lei.',
	'learn.show.diagonal':
		'In diagonale non conta. Solo in linea retta: su, giù, a sinistra e a destra.',
	'learn.show.far': 'È troppo lontano. Una libertà è proprio accanto alla pietra.',
	'learn.show.left': { one: 'Ne manca ancora una.', other: 'Ne mancano ancora {count}.' },
	'learn.show.allOf': {
		one: 'Trovate tutte: una libertà.',
		other: 'Trovate tutte: {count} libertà.'
	},
	'learn.1-1.ask': 'Posa una pietra nera sul goban.',
	'learn.1-1.intro':
		'Si gioca in due: il Nero e il Bianco posano a turno una pietra ciascuno. Tu sei il Nero.',
	'learn.1-1.tip': 'Clicca dove si incrociano due linee.',
	'learn.1-2.ask': 'Mostra tutte le libertà della pietra nera.',
	'learn.1-2.intro':
		'Ogni pietra ha bisogno d’aria. I punti liberi proprio accanto a lei si chiamano libertà.',
	'learn.1-2.tip': 'Dalla pietra, fai un passo lungo ogni linea.',
	'learn.1-2.end':
		'4 libertà al centro, 3 sul bordo, solo 2 nell’angolo. Il bordo è un posto stretto!',
	'learn.1-3.ask': 'Cattura la pietra bianca.',
	'learn.1-3.intro': 'Una pietra senza più libertà è catturata e viene tolta dal goban.',
	'learn.1-3.tip': 'Dove ha ancora aria la pietra bianca?',
	'learn.1-4.ask': 'Cattura le due pietre bianche.',
	'learn.1-4.intro': 'Le pietre una accanto all’altra stanno insieme. Condividono le loro libertà.',
	'learn.1-4.tip': 'Le due insieme hanno solo una libertà.',
	'learn.1-5.ask': 'Salva la tua pietra: dalle 3 libertà.',
	'learn.1-5.intro':
		'Una pietra con una sola libertà è in atari. Può essere catturata con la mossa successiva.',
	'learn.1-5.tip': 'Gioca sulla sua ultima libertà. Così le due pietre stanno insieme.',
	'learn.1-6.ask': 'Sono entrambe in atari e tocca a te. Cattura la pietra bianca!',
	'learn.1-6.intro':
		'Spesso catturare salva anche: dove c’era la pietra bianca, la tua pietra ha di nuovo spazio.',
	'learn.1-6.tip': 'Trova l’ultima libertà della pietra tra le tue pietre.',
	'learn.1-6.ran':
		'La tua pietra è fuori dall’atari, ma ora anche il Bianco ha salvato la sua. Catturando fai entrambe le cose insieme.',
	'learn.yes': 'Sì',
	'learn.no': 'No',
	'learn.black': 'Nero',
	'learn.white': 'Bianco',
	'learn.points': '{n} punti',
	'learn.pass': 'Passa',
	'learn.whitePassed': 'Il Bianco passa.',
	'learn.thinking': 'KataGo sta pensando …',
	'learn.noKataGo':
		'KataGo non sta calcolando in questo momento, per esempio perché è in corso la tua partita su KGS. Per questo manca la mappa.',
	'learn.why.cutBoth':
		'Tagliato! Il Bianco ha potuto salvare solo una pietra. Quella che si illumina ha una sola libertà. Catturala.',
	'learn.why.joined':
		'Il Bianco ha collegato le due pietre. Gioca proprio in mezzo a loro prima del Bianco.',
	'learn.why.connected':
		'Collegate! Ora le tue pietre sono un solo gruppo e condividono tutte le libertà.',
	'learn.why.cutOff': 'Il Bianco ha giocato in mezzo. Ora le tue due pietre sono separate.',
	'learn.why.lives':
		'Ce l’hai fatta! Il tuo gruppo fa due occhi qualunque cosa faccia il Bianco. È vivo.',
	'learn.why.killed':
		'Bravo! Non c’è più spazio per due occhi, qualunque cosa faccia il Bianco. Il gruppo bianco è morto.',
	'learn.why.died':
		'Il Bianco ha giocato dentro. Ora non c’è abbastanza spazio per due occhi e il tuo gruppo è morto.',
	'learn.why.itLives': 'Il Bianco ha preso il punto chiave e ora fa due occhi. Il gruppo è vivo.',
	'learn.why.closed': {
		one: 'Chiuso! Il confine non ha più buchi. Hai {count} punto di territorio.',
		other: 'Chiuso! Il confine non ha più buchi. Hai {count} punti di territorio.'
	},
	'learn.why.cameIn': 'Ora il Bianco sta nel buco del tuo confine. Da lì entra nel tuo territorio.',
	'learn.why.closedSmall': {
		one: 'Chiuso anche così, ma con un punto di territorio in meno. Gioca proprio nel buco.',
		other: 'Chiuso anche così, ma con {count} punti di territorio in meno. Gioca proprio nel buco.'
	},
	'learn.2-1.ask': 'Collega le tue due pietre.',
	'learn.2-1.intro': 'Le pietre collegate stanno unite. Separate sono più facili da catturare.',
	'learn.2-1.tip': 'Tra le due c’è esattamente un punto libero.',
	'learn.2-2.ask': 'Separa le due pietre bianche e catturane una.',
	'learn.2-2.intro': 'Le pietre in diagonale non sono ancora collegate. È lì che puoi tagliare.',
	'learn.2-2.tip': 'Un punto tocca entrambe le pietre bianche.',
	'learn.2-3.ask': 'Prova a giocare in mezzo alle pietre bianche.',
	'learn.2-3.intro': 'C’è un tipo di mossa che è vietata. Provala!',
	'learn.2-3.tip': 'Il punto ha il Bianco tutto intorno.',
	'learn.2-3.done':
		'Non si può! Lì la tua pietra non avrebbe nessuna libertà. Mosse così sono vietate.',
	'learn.2-3.wrong': 'Lì potevi giocare. Trova il punto con il Bianco tutto intorno.',
	'learn.2-4.ask': 'Cattura le tre pietre bianche nell’angolo.',
	'learn.2-4.intro':
		'Un’eccezione: se la tua mossa cattura, puoi giocare anche su un punto senza libertà.',
	'learn.2-4.tip': 'Alle pietre bianche resta solo il punto d’angolo.',
	'learn.2-5.ask': 'Il Bianco ti ha appena catturato una pietra lì. Riprendi subito!',
	'learn.2-5.intro':
		'Qui due pietre potrebbero catturarsi a vicenda all’infinito. Questo si chiama ko.',
	'learn.2-5.tip': 'Gioca sul punto vuoto tra le quattro pietre bianche.',
	'learn.2-5.done':
		'Non subito! In un ko devi prima giocare da un’altra parte. Altrimenti si andrebbe avanti e indietro per sempre.',
	'learn.2-5.wrong': 'Provalo proprio dove c’era la tua pietra.',
	'learn.2-6.ask': 'Ko! Prima gioca altrove: minaccia la pietra bianca in basso.',
	'learn.2-6.intro':
		'Se minacci qualcosa altrove, di solito il Bianco risponde lì. Dopo puoi riprendere nel ko.',
	'learn.2-6.tip': 'Togli una libertà alla pietra bianca in basso.',
	'learn.2-6.threat':
		'Atari! Il Bianco salva la pietra. Ora la posizione è diversa: puoi riprendere.',
	'learn.2-6.wrong':
		'Così non minacci ancora la pietra bianca in basso. Gioca proprio accanto a lei.',
	'learn.2-6.back': 'Ora riprendi nel ko.',
	'learn.2-6.done':
		'Ripreso! Ora il Bianco non può riprendere subito e deve prima trovare una minaccia.',
	'learn.2-6.wrongBack': 'Gioca sul punto vuoto tra le quattro pietre bianche in alto.',
	'learn.3-1.ask': 'Clicca sull’occhio del gruppo nero.',
	'learn.3-1.intro':
		'Un punto libero circondato del tutto dalle tue pietre collegate si chiama occhio.',
	'learn.3-1.tip': 'L’occhio è in mezzo al gruppo.',
	'learn.3-1.wrong':
		'Questo non è un occhio. Trova il punto libero che il Nero circonda da tutti i lati.',
	'learn.3-1.end':
		'Giusto. Il Bianco non può giocare in un occhio finché il gruppo ha libertà all’esterno.',
	'learn.3-1a.ask': 'Cattura il gruppo bianco. Ha un solo occhio.',
	'learn.3-1a.intro':
		'Ora attacchi tu. All’inizio le pietre bianche hanno un occhio e due libertà all’esterno. I punti che si illuminano sono le loro libertà.',
	'learn.3-1a.tip': 'Prima chiudi le libertà all’esterno.',
	'learn.3-1a.one': 'Bene. Ora al Bianco resta una sola libertà all’esterno.',
	'learn.3-1a.more': 'Chiudi anche l’ultima libertà all’esterno.',
	'learn.3-1a.two': 'Ora alle pietre bianche resta solo il loro occhio.',
	'learn.3-1a.last': 'Ora gioca nell’occhio.',
	'learn.3-1a.end':
		'Catturato! Alla fine un occhio è solo una libertà. Chi lo riempie cattura il gruppo.',
	'learn.3-1a.wrong':
		'Così non togli nessuna libertà alle pietre bianche. Gioca proprio accanto a loro.',
	'learn.3-1a.tip2': 'Una libertà all’esterno è ancora libera.',
	'learn.3-1a.tip3': 'All’esterno è tutto chiuso. L’ultima libertà è l’occhio.',
	'learn.3-1a.wrongLast': 'Alle pietre bianche resta una sola libertà: il loro occhio.',
	'learn.3-1a.early': {
		one: 'Troppo presto: lì la tua pietra non avrebbe nessuna libertà, e le pietre bianche ne hanno ancora una all’esterno.',
		other:
			'Troppo presto: lì la tua pietra non avrebbe nessuna libertà, e le pietre bianche ne hanno ancora {count} all’esterno.'
	},
	'learn.3-1b.ask': 'Gioca nell’occhio nell’angolo.',
	'learn.3-1b.intro':
		'Questo gruppo bianco ha due occhi. Un gruppo che nessuno può più catturare è vivo. Prova se riesci a entrare.',
	'learn.3-1b.tip': 'L’occhio nell’angolo è in alto a sinistra.',
	'learn.3-1b.first':
		'Vietato: lì la tua pietra non avrebbe nessuna libertà e non cattura nulla – il gruppo ha ancora l’altro occhio.',
	'learn.3-1b.wrong': 'Gioca nell’occhio nell’angolo, tutto in alto a sinistra.',
	'learn.3-1b.second': 'Ora prova l’altro occhio.',
	'learn.3-1b.end':
		'Vietato anche questo. Non puoi giocare in nessuno dei due occhi da solo, e in entrambi insieme è impossibile. Per questo il gruppo è vivo per sempre.',
	'learn.3-1b.tip2': 'L’altro occhio è proprio accanto al primo.',
	'learn.3-1b.wrongSecond': 'Gioca nell’altro occhio, subito a destra.',
	'learn.3-2.ask': 'Questo gruppo nero è vivo?',
	'learn.3-2.intro':
		'All’esterno è completamente circondato. All’interno ha due occhi. Un gruppo che nessuno può più catturare è vivo.',
	'learn.3-2.tip': 'Il Bianco dovrebbe riempire entrambi gli occhi nello stesso momento.',
	'learn.3-2.yes':
		'Giusto! Il Bianco non può giocare in nessuno dei due occhi: l’altro resta sempre libero. Il gruppo è vivo.',
	'learn.3-2.no':
		'Lo è! Se il Bianco gioca in un occhio, al Nero resta l’altro. Per questo il Bianco non può proprio giocare lì.',
	'learn.3-3.ask': 'Il punto che si illumina è un occhio vero?',
	'learn.3-3.intro': 'Un occhio è vero solo se le pietre intorno sono davvero collegate tra loro.',
	'learn.3-3.tip': 'La pietra nera in alto a sinistra è collegata alle altre?',
	'learn.3-3.real': 'Occhio vero',
	'learn.3-3.false': 'Occhio falso',
	'learn.3-3.yes':
		'Giusto, è falso. La pietra di sinistra non è collegata alle altre e lì il Bianco può catturarla.',
	'learn.3-3.no':
		'Guarda cosa fa il Bianco: la pietra di sinistra non è collegata alle altre e viene catturata. L’occhio è falso.',
	'learn.3-3a.ask': 'È vivo?',
	'learn.3-3a.intro':
		'Guarda le pietre nere in tre angoli. A ogni domanda tocca al Bianco. Osserva gli occhi: quale gruppo è vivo, quale è morto?',
	'learn.3-3a.tip': 'Conta gli occhi veri di ogni gruppo.',
	'learn.3-3a.lives': 'Vivo',
	'learn.3-3a.dead': 'Morto',
	'learn.3-3a.q1': 'In alto a sinistra – tocca al Bianco. Questo gruppo è vivo?',
	'learn.3-3a.yes1':
		'Giusto, è vivo: ha due occhi veri, e il Bianco non può giocare in nessuno dei due.',
	'learn.3-3a.no1': 'È vivo: ha due occhi veri, e il Bianco non può giocare in nessuno dei due.',
	'learn.3-3a.q2': 'In alto a destra – tocca al Bianco. Questo gruppo è vivo?',
	'learn.3-3a.yes2':
		'Giusto, è morto: ha un solo occhio. Il Bianco gioca prima all’esterno, poi nell’occhio.',
	'learn.3-3a.no2':
		'È morto: con un solo occhio, il Bianco gioca prima all’esterno e poi nell’occhio.',
	'learn.3-3a.q3': 'In basso a destra – tocca al Bianco. Questo gruppo è vivo?',
	'learn.3-3a.yes3':
		'Giusto, è morto: l’occhio di sinistra è falso – le due pietre accanto non fanno parte del gruppo. Il Bianco ci gioca e le cattura entrambe, poi resta un solo occhio.',
	'learn.3-3a.no3':
		'È morto: l’occhio di sinistra è falso – le due pietre accanto non fanno parte del gruppo. Il Bianco ci gioca e le cattura entrambe, poi resta un solo occhio.',
	'learn.nextMove': 'Mossa successiva ›',
	'learn.3-4.ask': 'Salva il tuo gruppo: fai due occhi.',
	'learn.3-4.intro': 'Uno spazio di tre punti in fila. Chi gioca per primo il punto giusto vince.',
	'learn.3-4.tip': 'Solo uno dei tre punti divide lo spazio in due occhi.',
	'learn.3-5.ask': 'Ora al contrario: impedisci al Bianco di fare due occhi.',
	'learn.3-5.intro': 'Gioca sul punto che il Bianco vorrebbe avere.',
	'learn.3-5.tip': 'Dove giocherebbe il Bianco per dividere lo spazio?',
	'learn.3-6.ask': 'Il Nero deve ancora giocare qui per essere vivo?',
	'learn.3-6.intro': 'Quattro punti in fila. Per non sprecare nulla, gioca solo dove devi.',
	'learn.3-6.tip': 'Cosa fai se il Bianco gioca su uno dei due punti centrali?',
	'learn.3-6.yes':
		'Giusto! Se il Bianco gioca su un punto centrale, tu prendi l’altro. Il gruppo è già vivo.',
	'learn.3-6.no':
		'Non serve: se il Bianco gioca su un punto centrale, tu prendi l’altro. Il gruppo è già vivo.',
	'learn.3-7.ask': 'Il Nero può ancora salvare questo gruppo?',
	'learn.3-7.intro': 'Di nuovo quattro punti, ma questa volta a quadrato.',
	'learn.3-7.tip': 'Provalo a mente: dopo la tua mossa ci sono due occhi separati?',
	'learn.3-7.yes':
		'Giusto, è morto. Ovunque giochi il Nero, il Bianco prende il punto in diagonale opposto.',
	'learn.3-7.no':
		'Purtroppo no. Ovunque giochi il Nero, il Bianco prende il punto in diagonale opposto. Il quadrato è morto.',
	'learn.3-8.ask': 'Salva il gruppo circondato.',
	'learn.3-8.intro':
		'Un goban più grande, la stessa idea: un punto divide lo spazio meglio degli altri.',
	'learn.3-8.tip': 'Quale punto tocca più punti liberi?',
	'learn.4-1.ask': 'Clicca tutti i territori del Nero.',
	'learn.4-1.intro':
		'I punti liberi circondati da un solo colore sono territorio. Alla fine ognuno vale un punto.',
	'learn.4-1.tip': 'Il Nero ha due territori: uno in alto, uno in basso.',
	'learn.4-1.wrong':
		'Questo punto non è del Nero. Trova i punti liberi che toccano solo pietre nere.',
	'learn.4-1.end': 'Giusto. Qui il Nero ha 9 e 15 punti, 24 in tutto.',
	'learn.4-2.ask': 'Chiudi il tuo confine.',
	'learn.4-2.intro':
		'Il tuo territorio è a sinistra, quello del Bianco a destra. Ma il tuo muro ha ancora un buco.',
	'learn.4-2.tip': 'Segui il muro nero dall’alto in basso.',
	'learn.4-3.ask': 'Clicca tutte le pietre morte.',
	'learn.4-3.intro':
		'Le pietre nel territorio dell’avversario che non possono più vivere sono morte. Alla fine vengono semplicemente tolte.',
	'learn.4-3.tip': 'Una pietra di ogni colore sta tutta sola nel territorio dell’altro.',
	'learn.4-3.wrong':
		'Questa non è una pietra morta. Trova le pietre sole nel territorio dell’altro.',
	'learn.4-3.end':
		'Giusto. Le pietre morte contano come quelle catturate: un punto per l’altra parte.',
	'learn.fill.tapDead': 'Togli le pietre morte dal goban: toccale.',
	'learn.fill.placeBlack': {
		one: 'Metti il prigioniero del Nero nel territorio del Bianco.',
		other: 'Metti i {count} prigionieri del Nero nel territorio del Bianco, uno dopo l’altro.'
	},
	'learn.fill.placeWhite': {
		one: 'Metti il prigioniero del Bianco nel territorio del Nero.',
		other: 'Metti i {count} prigionieri del Bianco nel territorio del Nero, uno dopo l’altro.'
	},
	'learn.fill.count': 'Punti liberi nel territorio – Nero: {black} punti, Bianco: {white} punti',
	'learn.fill.notTheirs':
		'Non qui: i prigionieri vanno nel territorio dell’altra parte. Trova lì un punto libero.',
	'learn.fill.taken': 'Qui c’è già una pietra. Trova un punto libero.',
	'learn.fill.notDead':
		'Questa pietra non è morta. Le pietre morte stanno sole nel territorio dell’altra parte.',
	'learn.fill.dead': 'Via: la pietra morta va tra i prigionieri.',
	'learn.fill.placed': 'Bene.',
	'learn.prisoners.black': { one: 'Catturate dal Nero: 1', other: 'Catturate dal Nero: {count}' },
	'learn.prisoners.white': {
		one: 'Catturate dal Bianco: 1',
		other: 'Catturate dal Bianco: {count}'
	},
	'learn.4-3a.ask': 'Metti i prigionieri nel territorio del Bianco.',
	'learn.4-3a.intro':
		'Le pietre catturate stanno accanto al goban. Alla fine le metti nel territorio dell’altra parte. Ognuna riempie lì un punto libero.',
	'learn.4-3a.tip': 'Il territorio del Bianco è a destra.',
	'learn.4-3a.end':
		'Fatto. Ora il Bianco ha {white} punti invece di {before}, il Nero {black}. Se invece il Nero avesse sommato i {count} prigionieri ai suoi punti – {blackSum} contro {whiteSum} –, la differenza sarebbe la stessa: {lead} punti.',
	'learn.4-4.ask': 'Gioca la partita fino alla fine.',
	'learn.4-4.intro':
		'In alto e in basso i confini sono ancora aperti. Chiudili. Quando una mossa non guadagna più nulla, passi. Quando passano entrambi, la partita è finita.',
	'learn.4-4.tip': 'Gioca sul bordo in alto o in basso, dove il Nero e il Bianco si incontrano.',
	'learn.4-4.done':
		'Fine: entrambi hanno passato. Sul goban il Nero ha {black} punti, il Bianco {white}.',
	'learn.4-4.end':
		'Nelle partite vere singoli punti tra il Nero e il Bianco restano spesso vuoti. Non appartengono a nessuno e non contano.',
	'learn.4-4.open':
		'Entrambi hanno passato, ma qualcosa è ancora aperto: un confine, o una pietra che si può catturare.',
	'learn.4-5.ask': 'Conta: quanti punti ha il Nero?',
	'learn.4-5.intro':
		'Territorio e pietre catturate contano insieme. Il Bianco riceve 6,5 punti in più perché il Nero ha potuto iniziare. Questo si chiama komi.',
	'learn.4-5.tip': 'Prima conta i punti liberi del Nero, poi aggiungi le pietre catturate.',
	'learn.4-5.count': 'Il Nero ha catturato {black}, il Bianco {white}. Komi per il Bianco: {komi}.',
	'learn.4-5.yes': 'Giusto: 25 punti di territorio e 2 pietre catturate, 27 in tutto.',
	'learn.4-5.no': 'Non proprio. Sono 25 punti di territorio e 2 pietre catturate, 27 in tutto.',
	'learn.4-5.who':
		'Il Bianco ha 20 punti di territorio e 1 pietra catturata. Chi vince con il komi?',
	'learn.4-5.yesWho': 'Giusto! Il Bianco ha 21 + 6,5 = 27,5 e vince di mezzo punto.',
	'learn.4-5.noWho': 'Non dimenticare il komi: 21 + 6,5 = 27,5. Il Bianco vince di mezzo punto.',
	'learn.4-5a.ask': 'Tutti i prigionieri sono dentro. Quanti punti liberi ha il Nero?',
	'learn.4-5a.intro':
		'Così si conta su un goban vero: prima si tolgono le pietre morte, poi ognuno mette i suoi prigionieri nel territorio dell’altro, poi si contano i punti liberi.',
	'learn.4-5a.tip': 'Le pietre morte stanno sole nel territorio dell’altra parte.',
	'learn.4-5a.yes': 'Giusto.',
	'learn.4-5a.no': 'Conta di nuovo, solo i punti liberi nel territorio del Nero.',
	'learn.4-5a.who': 'Il Bianco riceve in più {komi} punti di komi. Chi vince?',
	'learn.4-5a.yesWho': 'Giusto, vince il Bianco.',
	'learn.4-5a.noWho':
		'Vince il Bianco: aggiungi i {komi} punti di komi ai punti liberi del Bianco.',
	'learn.4-5a.end':
		'Il Bianco vince di {lead} punti. Viene lo stesso risultato dell’esercizio 4-5 con territorio e prigionieri: Nero {blackSum}, Bianco {whiteSum} con il komi. Una pietra catturata vale un punto. Una pietra morta porta il suo punto nel territorio e va anche tra i prigionieri.',
	'learn.5-1.ask': 'Recinta i 9 punti che si illuminano con meno pietre possibile.',
	'learn.5-1.intro':
		'Dov’è più facile fare territorio? Prova nell’angolo, sul lato e al centro. Clicca una delle tue pietre per toglierla di nuovo.',
	'learn.5-1.tip': 'Il bordo ti aiuta: lì non serve nessun recinto.',
	'learn.5-1.used': { one: '{count} pietra', other: '{count} pietre' },
	'learn.5-1.best': {
		one: 'Recintato con {count} pietra – meno non si può.',
		other: 'Recintato con {count} pietre – meno non si può.'
	},
	'learn.5-1.more': {
		one: 'Recintato con {count} pietra. Si può fare anche con {best}.',
		other: 'Recintato con {count} pietre. Si può fare anche con {best}.'
	},
	'learn.5-1.end':
		'Per gli stessi 9 punti: 6 pietre nell’angolo, 9 sul lato, 12 al centro. Per questo le partite di solito iniziano negli angoli.',
	'learn.5-2.ask': 'Dove aiuta di più questo muro nero?',
	'learn.5-2.intro': 'Un muro agisce molto oltre le sue pietre. Questo si chiama influenza.',
	'learn.5-2.tip': 'Da una parte c’è molto spazio aperto, dall’altra il Bianco tiene già il bordo.',
	'learn.5-2.left': 'A sinistra, verso il bordo',
	'learn.5-2.right': 'A destra, verso il centro',
	'learn.5-2.yes':
		'Giusto! A sinistra il Bianco sta già sul bordo. A destra c’è molto spazio aperto, ed è lì che il muro aiuta di più.',
	'learn.5-2.no':
		'Piuttosto a destra: a sinistra il Bianco sta già sul bordo. A destra c’è molto spazio aperto, ed è lì che il muro aiuta di più.',
	'learn.5-3.ask': 'Bordo o centro? Clicca A o B e confronta.',
	'learn.5-3.intro':
		'A è sul bordo, B al centro. Sul bordo il territorio viene più facilmente, al centro piuttosto l’influenza. Non c’è una risposta sbagliata.',
	'learn.5-3.tip': 'Clicca entrambi, uno dopo l’altro, e guarda come cambia la mappa.',
	'learn.5-3.a': 'Così KataGo stima la posizione dopo A: il bordo sinistro diventa piuttosto nero.',
	'learn.5-3.b':
		'Così KataGo stima la posizione dopo B: il centro diventa piuttosto nero, ma poco è già sicuro.',
	'learn.5-3.even': 'KataGo li trova più o meno ugualmente buoni.',
	'learn.5-3.aBetter': {
		one: 'KataGo trova A migliore di circa {count} punto.',
		other: 'KataGo trova A migliore di circa {count} punti.'
	},
	'learn.5-3.bBetter': {
		one: 'KataGo trova B migliore di circa {count} punto.',
		other: 'KataGo trova B migliore di circa {count} punti.'
	},
	'learn.finished':
		'Ce l’hai fatta! Conosci le regole e puoi giocare la tua prima partita. Buon divertimento!',
	'learn.goReplay': 'Guarda partite famose',
	'learn.goPlay': 'Gioca su KGS',
	'learn.2-2.tip2': 'Gioca sull’ultima libertà della pietra che si illumina.',
	'learn.2-6.tip2': 'Gioca sul punto che si illumina: prima c’era la tua pietra.',
	'learn.4-5.tip2': 'Per il Bianco somma territorio, la pietra catturata e il komi.',
	'learn.4-4.more': 'Il Bianco ha risposto. Guarda se qualcosa è ancora aperto in alto o in basso.',
	'learn.4-4.shut': 'Tutti i confini sono chiusi. Nessuna mossa guadagna più punti: puoi passare.',
	'learn.map': 'Così KataGo stima la posizione. I quadrati più grandi sono più sicuri.',
	'learn.cursor': 'Colonna {x}, riga {y}: {what}',
	'learn.cursor.empty': 'libero',
	'learn.cursor.lit': 'libero, illuminato',
	'learn.cursor.black': 'pietra nera',
	'learn.cursor.white': 'pietra bianca',
	'learn.keys': 'Goban. Muoviti con i tasti freccia, gioca con Invio.',
	'learn.word.liberty': 'Libertà: un punto libero proprio accanto a una pietra.',
	'learn.word.captured': 'Catturata: una pietra senza libertà viene tolta dal goban.',
	'learn.word.atari': 'Atari: resta una sola libertà.',
	'learn.word.ko': 'Ko: una pietra non può essere ripresa subito.',
	'learn.word.eye': 'Occhio: un punto libero circondato del tutto da pietre di un solo gruppo.',
	'learn.word.alive': 'Un gruppo è vivo quando nessuno può più catturarlo. Altrimenti è morto.',
	'learn.word.territory': 'Territorio: punti liberi circondati da un solo colore.',
	'learn.word.komi': 'Komi: 6,5 punti in più per il Bianco.',
	'learn.word.influence': 'Influenza: l’effetto delle pietre sul goban vuoto.',
	'learn.6-1.ask': 'Catturare o salvare?',
	'learn.6-1.intro': 'Due gruppi sono in pericolo: due pietre nere e due bianche. Hai una mossa.',
	'learn.6-1.tip': 'Una mossa può fare entrambe le cose: catturare e salvare.',
	'learn.6-1.ran':
		'Salvate – ma ora anche il Bianco salva le sue pietre. Catturando avresti fatto entrambe le cose.',
	'learn.6-2.ask': 'Questo gruppo può vivere?',
	'learn.6-2.intro': 'Il gruppo nero sul bordo ha spazio per due occhi – se trovi il punto giusto.',
	'learn.6-2.tip': 'Dividi lo spazio libero in due occhi.',
	'learn.6-2.again': 'E qui, su un altro lato?',
	'learn.6-3.ask': 'Continuare o passare?',
	'learn.6-3.intro':
		'Due goban quasi finiti. Su uno il Bianco può ancora entrare, sull’altro è tutto chiuso.',
	'learn.6-3.tip': 'Cerca un buco nel muro nero.',
	'learn.6-3.board': 'Goban {n}',
	'learn.6-3.pick': 'Su quale goban devi ancora giocare?',
	'learn.6-3.closed': 'Qui è tutto chiuso: il Bianco non entra da nessuna parte. Qui passeresti.',
	'learn.6-3.close': 'Giusto, qui c’è ancora un buco. Chiudi il confine.',
	'learn.6-4.ask': 'Gioca la partita fino alla fine e conta.',
	'learn.6-4.intro':
		'Una partita quasi finita. Chiudi i punti aperti del confine, poi passano entrambi. Dopo togli le pietre morte, metti dentro i prigionieri e conti – con il komi.',
	'learn.6-4.tip': 'Guarda il bordo: dove ha un buco il muro nero?',
	'learn.6-4.count': 'Tutti i prigionieri sono dentro. Quanti punti liberi ha il Nero?',
	'learn.6-4.yes': 'Giusto.',
	'learn.6-4.no': 'Conta di nuovo, solo i punti liberi nel territorio del Nero.',
	'learn.6-4.who': 'Il Bianco riceve in più {komi} punti di komi. Chi vince?',
	'learn.6-4.yesWho': 'Giusto, vince il Bianco – di pochissimo.',
	'learn.6-4.noWho': 'Vince il Bianco: aggiungi i {komi} punti di komi ai punti liberi del Bianco.',
	'learn.6-4.end':
		'Fatto! Il Bianco vince di {lead} punti. Contato con territorio e prigionieri: Nero {blackSum}, Bianco {whiteSum} con il komi. Ora sai giocare una partita fino alla fine e contarla.',
	'learn.exam.ownTerritory':
		'Questo è il tuo territorio: una pietra qui ti costa un punto. Riprendila.',
	'learn.exam.notHere':
		'Questa mossa non chiude nulla. Riprendila e chiudi i punti aperti del confine.',
	'learn.exam.takeBack': 'Prima riprendi la tua ultima mossa.',
	'learn.exam.stillOpen': 'Non passare ancora: qualcosa sul confine è ancora aperto.',
	'learn.exam.bothPassed': 'Entrambi hanno passato. Ora contiamo.',
	'learn.exam.closed': 'Bene, questo è chiuso.',
	'learn.exam.whiteIn': 'Il Bianco entra dall’altro punto aperto. E adesso?',
	'learn.exam.undone': 'Ripresa.',
	'learn.exam.over': 'La partita è finita.',
	'learn.exam.pass': 'Passa',
	'learn.exam.undo': 'Riprendi',
	'learn.new': 'Nuovo',
	'learn.pool.capture.ask': 'Cattura la pietra bianca.',
	'learn.pool.capture.intro': 'A una pietra bianca resta una sola libertà.',
	'learn.pool.capture.tip': 'Toglile l’ultima libertà.',
	'learn.pool.save.ask': 'Salva la tua pietra.',
	'learn.pool.save.intro': 'Alla tua pietra resta una sola libertà: è in atari.',
	'learn.pool.save.tip': 'Allungati dove riceve nuove libertà.',
	'learn.pool.connect.ask': 'Collega le tue due pietre.',
	'learn.pool.connect.intro': 'Due pietre nere sono vicine. Il Bianco vuole separarle.',
	'learn.pool.connect.tip': 'Gioca in mezzo a loro.',
	'learn.pool.cut.ask': 'Cattura una delle pietre bianche.',
	'learn.pool.cut.intro':
		'Due pietre bianche sono unite solo in diagonale. Se le separi, il Bianco può salvarne solo una.',
	'learn.pool.cut.tip': 'Gioca sul punto dove si collegherebbero.',
	'learn.pool.both.ask': 'Catturare o salvare?',
	'learn.pool.both.intro':
		'Due gruppi sono in pericolo: due pietre nere e due bianche. Hai una mossa.',
	'learn.pool.both.tip': 'Una mossa può fare entrambe le cose: catturare e salvare.',
	'learn.pool.live.ask': 'Fai due occhi.',
	'learn.pool.live.intro':
		'Il tuo gruppo è circondato. All’interno c’è spazio per due occhi – se trovi il punto giusto.',
	'learn.pool.live.tip': 'Gioca sul punto che tocca tutti gli altri punti liberi.',
	'learn.pool.kill.ask': 'Impedisci i due occhi.',
	'learn.pool.kill.intro':
		'Il gruppo bianco è circondato. All’interno ha spazio per degli occhi – prendi il suo punto più importante.',
	'learn.pool.kill.tip': 'Gioca sul punto che tocca tutti gli altri punti liberi.',
	'learn.pool.close.ask': 'Chiudi il tuo confine.',
	'learn.pool.close.intro': 'Il tuo territorio è quasi finito. Ma il muro nero ha ancora un buco.',
	'learn.pool.close.tip': 'Percorri il muro nero pietra per pietra.',
	'learn.pool.countEasy.ask': 'Quanti punti di territorio ha il Nero?',
	'learn.pool.countEasy.intro':
		'I confini sono chiusi. Conta i punti liberi che circonda solo il Nero.',
	'learn.pool.countEasy.tip': 'Conta riga per riga.',
	'learn.pool.countEasy.no': 'Conta di nuovo: solo i punti liberi nel territorio del Nero.',
	'learn.pool.countEasy.end': 'Contato giusto: il Nero ha {black} punti di territorio.',
	'learn.pool.countMedium.ask': 'Tutti i prigionieri sono dentro. Quanti punti liberi ha il Nero?',
	'learn.pool.countMedium.intro':
		'Prima ognuno mette i suoi prigionieri nel territorio dell’altro, poi si contano i punti liberi.',
	'learn.pool.countMedium.tip': 'Conta riga per riga.',
	'learn.pool.countMedium.no': 'Conta di nuovo: solo i punti liberi nel territorio del Nero.',
	'learn.pool.countMedium.end': 'Giusto: il Nero ha {black} punti liberi, il Bianco {white}.',
	'learn.pool.countHard.ask': 'Tutti i prigionieri sono dentro. Quanti punti liberi ha il Nero?',
	'learn.pool.countHard.intro':
		'Via le pietre morte, dentro i prigionieri, conta – e non dimenticare il komi.',
	'learn.pool.countHard.tip': 'Le pietre morte stanno sole nel territorio dell’altra parte.',
	'learn.pool.countHard.no': 'Conta di nuovo: solo i punti liberi nel territorio del Nero.',
	'learn.pool.countHard.end': 'Fatto: il Bianco vince di {lead} punti.',
	'learn.pool.yes': 'Giusto.',
	'learn.pool.who': 'Il Bianco riceve in più {komi} punti di komi. Chi vince?',
	'learn.pool.yesWho': 'Giusto, vince il Bianco.',
	'learn.pool.noWho':
		'Vince il Bianco: aggiungi i {komi} punti di komi ai punti liberi del Bianco.',
	'learn.round.title': 'Tutto misto',
	'learn.round.intro':
		'Cinque posizioni da tutto ciò che hai imparato – senza dire di cosa si tratta. Non conta per i tuoi progressi.',
	'learn.round.easy': 'Facile',
	'learn.round.medium': 'Medio',
	'learn.round.hard': 'Difficile',
	'learn.round.summary': '{solved} di {total} fatti, {clean} senza suggerimento',
	'learn.round.missed': 'Riguarda questi:',
	'learn.round.again': 'Riguarda',
	'learn.round.more': 'Un altro giro',
	'learn.round.goOn': 'Come continuare:',
	'learn.fill.noStone':
		'Qui non c’è nessuna pietra. Le pietre morte stanno sole nel territorio dell’altra parte.',
	'learn.fill.tipDead': 'Le pietre morte stanno sole nel territorio dell’altra parte.',
	'learn.fill.tipPlace':
		'I prigionieri vanno nel territorio dell’altra parte – su un punto libero.',
	'learn.fill.exam.ask': 'Conta.',
	'learn.fill.exam.intro':
		'Entrambi hanno passato. Ora togli le pietre morte, metti dentro i prigionieri e conti – con il komi.',
	'learn.fill.exam.tip': 'Le pietre morte stanno sole nel territorio dell’altra parte.',
	'learn.fill.exam.end':
		'Fatto! Il Bianco vince di {lead} punti. Contato con territorio e prigionieri: Nero {blackSum}, Bianco {whiteSum} con il komi. Ora sai giocare una partita fino alla fine e contarla.'
};
