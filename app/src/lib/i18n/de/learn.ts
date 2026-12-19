// Go lernen (docs/plan-go-lernen.md): short sentences, no word before the
// course explains it (model/learn/judge.test.ts checks that).
import type { Message } from '../types.ts';

export const learn = {
	'learn.title': 'Go lernen',
	'learn.pageTitle': 'Go lernen – GoTV',
	'learn.intro':
		'Wie funktioniert Go? Setz selbst Steine – nach jedem Zug siehst du, was passiert und warum.',
	'learn.progress': '{done} von {total} geschafft',
	'learn.start': 'Los geht’s',
	'learn.continue': 'Weiter lernen',
	'learn.again': 'Von vorn',
	'learn.chapter.1': 'Steine und Freiheiten',
	'learn.chapter.2': 'Verbinden und Ko',
	'learn.chapter.3': 'Leben und Tod',
	'learn.chapter.4': 'Gebiet und Zählen',
	'learn.chapter.5': 'Gebiet und Einfluss',
	'learn.chapter.6': 'Jetzt selbst',
	'learn.taskOf': '{number} von {total}',
	'learn.overview': 'Übersicht',
	'learn.prev': 'Zurück',
	'learn.forward': 'Vor',
	'learn.prevTask': 'Vorige Aufgabe',
	'learn.nextTask': 'Nächste Aufgabe',
	'learn.steps': 'Aufgaben blättern',
	'learn.boardLabel': 'Go-Brett, {size} mal {size}. {ask}',
	'learn.next': 'Weiter',
	'learn.retry': 'Nochmal',
	'learn.showMe': 'Zeig es mir',
	'learn.hint': 'Tipp',
	'learn.showing': 'Schau zu …',
	'learn.shown': 'Jetzt du!',
	'learn.taskName': 'Aufgabe {number}: {ask}',
	'learn.cardSolved': 'Gelöst',
	'learn.cardOpen': 'Offen',
	'learn.taskDone': 'geschafft',
	'learn.taskOpen': 'offen',
	'learn.illegal.taken': 'Da liegt schon ein Stein. Such dir einen freien Punkt.',
	'learn.illegal.suicide': 'Hier darfst du nicht setzen: Dein Stein hätte keine Freiheit.',
	'learn.illegal.ko': 'Hier darfst du nicht sofort zurückschlagen. Setz erst woanders.',
	'learn.why.placed':
		'Genau! Steine kommen auf die Kreuzungen der Linien, nicht in die Kästchen. Danach bleiben sie liegen.',
	'learn.why.captured': {
		one: 'Gefangen! Der weiße Stein hatte keine Freiheit mehr und kommt vom Brett.',
		other:
			'Gefangen! Die {count} weißen Steine hatten zusammen keine Freiheit mehr und kommen vom Brett.'
	},
	'learn.why.away': {
		one: 'Dein Stein hat jetzt eine Freiheit.',
		other: 'Raus aus dem Atari! Deine beiden Steine haben zusammen {count} Freiheiten.'
	},
	'learn.why.stillFree': {
		one: 'Weiß ist weitergelaufen und hat jetzt eine Freiheit. Besser: gleich auf die letzte Freiheit setzen.',
		other:
			'Weiß ist entkommen und hat jetzt {count} Freiheiten. Du hättest auf die letzte Freiheit setzen müssen, bevor Weiß es tut.'
	},
	'learn.why.leftAlone': 'Weiß hat auf die letzte Freiheit deines Steins gesetzt. Er ist gefangen.',
	'learn.why.leftInAtari':
		'Dein Stein stand im Atari, und Weiß hat ihn gefangen. Gib ihm mehr Freiheiten.',
	'learn.why.lastLiberty': {
		one: 'Noch nicht: Die weißen Steine haben noch eine Freiheit, setz genau dorthin.',
		other: 'Noch nicht: Die weißen Steine haben noch {count} Freiheiten.'
	},
	'learn.why.notYet': 'Das löst die Aufgabe noch nicht. Schau dir an, wie es geht.',
	'learn.show.stone': 'Das ist der Stein selbst. Such die freien Punkte direkt daneben.',
	'learn.show.diagonal': 'Schräg zählt nicht. Nur gerade: oben, unten, links und rechts.',
	'learn.show.far': 'Das ist zu weit weg. Eine Freiheit liegt direkt neben dem Stein.',
	'learn.show.left': { one: 'Noch eine fehlt.', other: 'Noch {count} fehlen.' },
	'learn.show.allOf': {
		one: 'Alle gefunden: eine Freiheit.',
		other: 'Alle gefunden: {count} Freiheiten.'
	},
	'learn.1-1.ask': 'Setz einen schwarzen Stein aufs Brett.',
	'learn.1-1.intro':
		'Zwei spielen mit: Schwarz und Weiß setzen abwechselnd je einen Stein. Du bist Schwarz.',
	'learn.1-1.tip': 'Klick auf eine Stelle, an der sich zwei Linien kreuzen.',
	'learn.1-2.ask': 'Zeig alle Freiheiten des schwarzen Steins.',
	'learn.1-2.intro':
		'Jeder Stein braucht Luft. Die freien Punkte direkt neben ihm heißen Freiheiten.',
	'learn.1-2.tip': 'Geh vom Stein aus jede Linie einen Schritt weit.',
	'learn.1-2.end': 'In der Mitte 4, am Rand 3, in der Ecke nur 2 Freiheiten. Am Rand wird es eng!',
	'learn.1-3.ask': 'Fang den weißen Stein.',
	'learn.1-3.intro': 'Hat ein Stein keine Freiheit mehr, ist er gefangen und kommt vom Brett.',
	'learn.1-3.tip': 'Wo hat der weiße Stein noch Luft?',
	'learn.1-4.ask': 'Fang die zwei weißen Steine.',
	'learn.1-4.intro':
		'Steine, die nebeneinander liegen, gehören zusammen. Sie teilen sich ihre Freiheiten.',
	'learn.1-4.tip': 'Die zwei haben zusammen nur noch eine Freiheit.',
	'learn.1-5.ask': 'Rette deinen Stein: Gib ihm 3 Freiheiten.',
	'learn.1-5.intro':
		'Hat ein Stein nur noch eine Freiheit, steht er im Atari. Im nächsten Zug kann er gefangen werden.',
	'learn.1-5.tip': 'Setz auf seine letzte Freiheit. Dann gehören die zwei Steine zusammen.',
	'learn.1-6.ask': 'Beide stehen im Atari, du bist am Zug. Fang den weißen Stein!',
	'learn.1-6.intro': 'Fangen rettet oft auch: Wo der weiße Stein lag, hat dein Stein wieder Platz.',
	'learn.1-6.tip': 'Such die letzte Freiheit des Steins zwischen deinen Steinen.',
	'learn.1-6.ran':
		'Dein Stein ist raus aus dem Atari, aber Weiß hat seinen jetzt auch gerettet. Mit Fangen schaffst du beides auf einmal.',
	'learn.yes': 'Ja',
	'learn.no': 'Nein',
	'learn.black': 'Schwarz',
	'learn.white': 'Weiß',
	'learn.points': '{n} Punkte',
	'learn.pass': 'Passen',
	'learn.whitePassed': 'Weiß passt.',
	'learn.thinking': 'KataGo überlegt …',
	'learn.noKataGo':
		'KataGo rechnet gerade nicht, zum Beispiel weil deine KGS-Partie läuft. Die Karte fehlt deshalb.',
	'learn.why.cutBoth':
		'Getrennt! Weiß konnte nur einen Stein retten. Der leuchtende hat nur noch eine Freiheit. Fang ihn.',
	'learn.why.joined':
		'Weiß hat die zwei Steine verbunden. Setz genau dazwischen, bevor Weiß es tut.',
	'learn.why.connected':
		'Verbunden! Deine Steine sind jetzt eine Gruppe und teilen sich alle Freiheiten.',
	'learn.why.cutOff': 'Weiß hat dazwischen gesetzt. Deine zwei Steine sind jetzt getrennt.',
	'learn.why.lives': 'Geschafft! Deine Gruppe bekommt zwei Augen, egal was Weiß macht. Sie lebt.',
	'learn.why.killed':
		'Gut! Für zwei Augen ist kein Platz mehr, egal was Weiß macht. Die weiße Gruppe ist tot.',
	'learn.why.died':
		'Weiß hat hineingesetzt. Jetzt reicht der Platz nicht mehr für zwei Augen, und deine Gruppe ist tot.',
	'learn.why.itLives':
		'Weiß hat die wichtigste Stelle genommen und bekommt jetzt zwei Augen. Die Gruppe lebt.',
	'learn.why.closed': {
		one: 'Zu! Die Grenze hat kein Loch mehr. Du hast {count} Punkt Gebiet.',
		other: 'Zu! Die Grenze hat kein Loch mehr. Du hast {count} Punkte Gebiet.'
	},
	'learn.why.cameIn': 'Weiß steht jetzt im Loch deiner Grenze. Von dort läuft Weiß in dein Gebiet.',
	'learn.why.closedSmall': {
		one: 'Auch zu, aber ein Punkt Gebiet weniger. Setz direkt ins Loch.',
		other: 'Auch zu, aber {count} Punkte Gebiet weniger. Setz direkt ins Loch.'
	},
	'learn.2-1.ask': 'Verbinde deine zwei Steine.',
	'learn.2-1.intro': 'Verbundene Steine halten zusammen. Getrennt sind sie leichter zu fangen.',
	'learn.2-1.tip': 'Zwischen den beiden ist genau ein Punkt frei.',
	'learn.2-2.ask': 'Trenne die zwei weißen Steine und fang einen.',
	'learn.2-2.intro':
		'Schräg liegende Steine sind noch nicht verbunden. Dort kannst du sie trennen.',
	'learn.2-2.tip': 'Ein Punkt berührt beide weißen Steine.',
	'learn.2-3.ask': 'Versuch, in die Mitte der weißen Steine zu setzen.',
	'learn.2-3.intro': 'Einen Zug gibt es, der verboten ist. Probier ihn aus!',
	'learn.2-3.tip': 'Der Punkt ist ringsum von Weiß umgeben.',
	'learn.2-3.done': 'Geht nicht! Dein Stein hätte dort keine Freiheit. Solche Züge sind verboten.',
	'learn.2-3.wrong': 'Dort dürftest du setzen. Such den Punkt, der ringsum von Weiß umgeben ist.',
	'learn.2-4.ask': 'Fang die drei weißen Steine in der Ecke.',
	'learn.2-4.intro':
		'Eine Ausnahme: Wenn du dabei fängst, darfst du auch auf einen Punkt ohne Freiheit setzen.',
	'learn.2-4.tip': 'Die weißen Steine haben nur noch den Punkt in der Ecke.',
	'learn.2-5.ask': 'Weiß hat dort eben einen Stein von dir gefangen. Schlag sofort zurück!',
	'learn.2-5.intro': 'Zwei Steine könnten sich hier immer wieder gegenseitig fangen. Das heißt Ko.',
	'learn.2-5.tip': 'Setz auf den leeren Punkt zwischen den vier weißen Steinen.',
	'learn.2-5.done':
		'Geht nicht sofort! Beim Ko musst du erst woanders setzen. Sonst ginge es ewig hin und her.',
	'learn.2-5.wrong': 'Versuch es genau dort, wo dein Stein lag.',
	'learn.2-6.ask': 'Ko! Setz erst woanders: Bedrohe den weißen Stein unten.',
	'learn.2-6.intro':
		'Drohst du woanders etwas an, antwortet Weiß meist dort. Danach darfst du beim Ko zurückschlagen.',
	'learn.2-6.tip': 'Nimm dem weißen Stein unten eine Freiheit weg.',
	'learn.2-6.threat':
		'Atari! Weiß rettet seinen Stein. Jetzt sieht das Brett anders aus – du darfst zurückschlagen.',
	'learn.2-6.wrong': 'Das bedroht den weißen Stein unten noch nicht. Setz direkt neben ihn.',
	'learn.2-6.back': 'Jetzt schlag beim Ko zurück.',
	'learn.2-6.done':
		'Zurückgeschlagen! Jetzt darf Weiß nicht sofort und muss erst selbst eine Drohung finden.',
	'learn.2-6.wrongBack': 'Setz auf den leeren Punkt zwischen den vier weißen Steinen oben.',
	'learn.3-1.ask': 'Klick auf das Auge der schwarzen Gruppe.',
	'learn.3-1.intro':
		'Ein freier Punkt, ganz von deinen verbundenen Steinen umschlossen, heißt Auge.',
	'learn.3-1.tip': 'Das Auge liegt mitten in der Gruppe.',
	'learn.3-1.wrong': 'Das ist kein Auge. Such den freien Punkt, den Schwarz ringsum einschließt.',
	'learn.3-1.end':
		'Genau. In ein Auge darf Weiß nicht setzen, solange die Gruppe außen noch Freiheiten hat.',
	'learn.3-1a.ask': 'Fang die weiße Gruppe. Sie hat nur ein Auge.',
	'learn.3-1a.intro':
		'Jetzt greifst du an. Am Anfang haben die weißen Steine ein Auge und außen zwei Freiheiten. Die leuchtenden Punkte sind ihre Freiheiten.',
	'learn.3-1a.tip': 'Mach zuerst die Freiheiten außen zu.',
	'learn.3-1a.one': 'Gut. Jetzt hat Weiß außen nur noch eine Freiheit.',
	'learn.3-1a.more': 'Mach auch die letzte Freiheit außen zu.',
	'learn.3-1a.two': 'Jetzt bleibt den weißen Steinen nur noch ihr Auge.',
	'learn.3-1a.last': 'Setz jetzt ins Auge.',
	'learn.3-1a.end':
		'Gefangen! Ein Auge ist am Schluss nur noch eine Freiheit. Wer sie füllt, fängt die Gruppe.',
	'learn.3-1a.wrong': 'Das nimmt den weißen Steinen keine Freiheit. Setz direkt neben sie.',
	'learn.3-1a.tip2': 'Eine Freiheit außen ist noch frei.',
	'learn.3-1a.tip3': 'Außen ist alles zu. Die letzte Freiheit ist das Auge.',
	'learn.3-1a.wrongLast': 'Die weißen Steine haben nur noch eine Freiheit: ihr Auge.',
	'learn.3-1a.early': {
		one: 'Zu früh: Dein Stein hätte dort keine Freiheit, und die weißen Steine haben außen noch eine.',
		other:
			'Zu früh: Dein Stein hätte dort keine Freiheit, und die weißen Steine haben außen noch {count}.'
	},
	'learn.3-1b.ask': 'Setz in das Auge in der Ecke.',
	'learn.3-1b.intro':
		'Diese weiße Gruppe hat zwei Augen. Eine Gruppe, die niemand mehr fangen kann, lebt. Probier aus, ob du hineinkommst.',
	'learn.3-1b.tip': 'Das Auge in der Ecke ist oben links.',
	'learn.3-1b.first':
		'Verboten: Dein Stein hätte dort keine Freiheit und fängt nichts – die Gruppe hat ja noch ihr anderes Auge.',
	'learn.3-1b.wrong': 'Setz in das Auge in der Ecke, ganz oben links.',
	'learn.3-1b.second': 'Jetzt versuch das andere Auge.',
	'learn.3-1b.end':
		'Auch verboten. In jedes Auge allein darfst du nicht, und beide auf einmal geht nicht. Deshalb lebt die Gruppe für immer.',
	'learn.3-1b.tip2': 'Das andere Auge liegt gleich rechts neben dem ersten.',
	'learn.3-1b.wrongSecond': 'Setz in das andere Auge, gleich rechts daneben.',
	'learn.3-2.ask': 'Lebt diese schwarze Gruppe?',
	'learn.3-2.intro':
		'Außen ist sie ganz umzingelt. Innen hat sie zwei Augen. Eine Gruppe, die niemand mehr fangen kann, lebt.',
	'learn.3-2.tip': 'Weiß müsste beide Augen gleichzeitig füllen.',
	'learn.3-2.yes':
		'Richtig! Weiß darf in keins der beiden Augen setzen: Das andere bleibt immer frei. Die Gruppe lebt.',
	'learn.3-2.no':
		'Doch! Setzt Weiß in ein Auge, hat Schwarz noch das andere. Deshalb darf Weiß dort gar nicht setzen.',
	'learn.3-3.ask': 'Ist der leuchtende Punkt ein echtes Auge?',
	'learn.3-3.intro': 'Ein Auge ist nur echt, wenn die Steine darum herum wirklich zusammenhängen.',
	'learn.3-3.tip': 'Hängt der schwarze Stein links oben mit den anderen zusammen?',
	'learn.3-3.real': 'Echtes Auge',
	'learn.3-3.false': 'Falsches Auge',
	'learn.3-3.yes':
		'Genau, es ist falsch. Der linke Stein hängt nicht an den anderen, und Weiß kann ihn dort fangen.',
	'learn.3-3.no':
		'Schau, was Weiß macht: Der linke Stein hängt nicht an den anderen und wird gefangen. Das Auge ist falsch.',
	'learn.3-3a.ask': 'Lebt sie?',
	'learn.3-3a.intro':
		'Schau auf die schwarzen Steine in drei Ecken. Bei jeder Frage ist Weiß am Zug. Achte auf die Augen: Welche Gruppe lebt, welche ist tot?',
	'learn.3-3a.tip': 'Zähl die echten Augen jeder Gruppe.',
	'learn.3-3a.lives': 'Lebt',
	'learn.3-3a.dead': 'Ist tot',
	'learn.3-3a.q1': 'Oben links – Weiß ist am Zug. Lebt diese Gruppe?',
	'learn.3-3a.yes1': 'Richtig, sie lebt: Sie hat zwei echte Augen, und in keins darf Weiß setzen.',
	'learn.3-3a.no1': 'Doch, sie lebt: Sie hat zwei echte Augen, und in keins darf Weiß setzen.',
	'learn.3-3a.q2': 'Oben rechts – Weiß ist am Zug. Lebt diese Gruppe?',
	'learn.3-3a.yes2':
		'Richtig, sie ist tot: Sie hat nur ein Auge. Weiß setzt erst außen und dann ins Auge.',
	'learn.3-3a.no2': 'Sie ist tot: Mit nur einem Auge setzt Weiß erst außen und dann ins Auge.',
	'learn.3-3a.q3': 'Unten rechts – Weiß ist am Zug. Lebt diese Gruppe?',
	'learn.3-3a.yes3':
		'Richtig, sie ist tot: Das linke Auge ist falsch – die zwei Steine daneben hängen nicht an der Gruppe. Weiß setzt hinein und fängt beide, dann bleibt nur ein Auge.',
	'learn.3-3a.no3':
		'Sie ist tot: Das linke Auge ist falsch – die zwei Steine daneben hängen nicht an der Gruppe. Weiß setzt hinein und fängt beide, dann bleibt nur ein Auge.',
	'learn.nextMove': 'Nächster Zug ›',
	'learn.3-4.ask': 'Rette deine Gruppe: Mach zwei Augen.',
	'learn.3-4.intro':
		'Ein Platz aus drei Punkten in einer Reihe. Wer zuerst richtig setzt, gewinnt.',
	'learn.3-4.tip': 'Nur einer der drei Punkte teilt den Platz in zwei Augen.',
	'learn.3-5.ask': 'Jetzt andersherum: Verhindere, dass Weiß zwei Augen bekommt.',
	'learn.3-5.intro': 'Setz selbst auf den Punkt, den Weiß gern hätte.',
	'learn.3-5.tip': 'Wo würde Weiß setzen, um den Platz zu teilen?',
	'learn.3-6.ask': 'Muss Schwarz hier noch setzen, um zu leben?',
	'learn.3-6.intro':
		'Vier Punkte in einer Reihe. Wer nichts verschenken will, setzt nur, wo es nötig ist.',
	'learn.3-6.tip': 'Was machst du, wenn Weiß auf einen der zwei mittleren Punkte setzt?',
	'learn.3-6.yes':
		'Richtig! Setzt Weiß auf einen mittleren Punkt, nimmst du den anderen. Die Gruppe lebt schon.',
	'learn.3-6.no':
		'Nicht nötig: Setzt Weiß auf einen mittleren Punkt, nimmst du den anderen. Die Gruppe lebt schon.',
	'learn.3-7.ask': 'Kann Schwarz diese Gruppe noch retten?',
	'learn.3-7.intro': 'Wieder vier Punkte, aber diesmal als Quadrat.',
	'learn.3-7.tip': 'Probier im Kopf: Bleiben nach deinem Zug zwei getrennte Augen?',
	'learn.3-7.yes':
		'Richtig, sie ist tot. Egal wo Schwarz setzt, Weiß nimmt den Punkt schräg gegenüber.',
	'learn.3-7.no':
		'Leider nicht. Egal wo Schwarz setzt, Weiß nimmt den Punkt schräg gegenüber. Das Quadrat ist tot.',
	'learn.3-8.ask': 'Rette die eingeschlossene Gruppe.',
	'learn.3-8.intro': 'Ein größeres Brett, derselbe Gedanke: Ein Punkt teilt den Platz am besten.',
	'learn.3-8.tip': 'Welcher Punkt berührt die meisten anderen freien Punkte?',
	'learn.4-1.ask': 'Klick alle Gebiete von Schwarz an.',
	'learn.4-1.intro':
		'Freie Punkte, die nur von einer Farbe umschlossen sind, sind Gebiet. Jeder davon zählt am Ende einen Punkt.',
	'learn.4-1.tip': 'Schwarz hat zwei Gebiete: eines oben, eines unten.',
	'learn.4-1.wrong':
		'Dieser Punkt gehört nicht Schwarz. Such freie Punkte, an die nur schwarze Steine grenzen.',
	'learn.4-1.end': 'Genau. Schwarz hat hier 9 und 15 Punkte, zusammen 24.',
	'learn.4-2.ask': 'Mach deine Grenze zu.',
	'learn.4-2.intro':
		'Links ist dein Gebiet, rechts das von Weiß. Aber deine Mauer hat noch ein Loch.',
	'learn.4-2.tip': 'Schau die schwarze Mauer von oben nach unten an.',
	'learn.4-3.ask': 'Klick alle toten Steine an.',
	'learn.4-3.intro':
		'Steine, die im fremden Gebiet liegen und kein Leben mehr schaffen, sind tot. Am Ende nimmt man sie einfach weg.',
	'learn.4-3.tip': 'Je ein Stein liegt ganz allein im Gebiet des anderen.',
	'learn.4-3.wrong':
		'Das ist kein toter Stein. Such Steine, die allein im Gebiet des anderen liegen.',
	'learn.4-3.end': 'Richtig. Tote Steine zählen wie gefangene: ein Punkt für den anderen.',
	'learn.fill.tapDead': 'Nimm die toten Steine vom Brett: Tipp sie an.',
	'learn.fill.placeBlack': {
		one: 'Leg den Gefangenen von Schwarz ins Gebiet von Weiß.',
		other: 'Leg die {count} Gefangenen von Schwarz ins Gebiet von Weiß, einen nach dem anderen.'
	},
	'learn.fill.placeWhite': {
		one: 'Leg den Gefangenen von Weiß ins Gebiet von Schwarz.',
		other: 'Leg die {count} Gefangenen von Weiß ins Gebiet von Schwarz, einen nach dem anderen.'
	},
	'learn.fill.count': 'Freie Punkte im Gebiet – Schwarz: {black} Punkte, Weiß: {white} Punkte',
	'learn.fill.notTheirs':
		'Hier nicht: Gefangene kommen ins Gebiet des anderen. Such dort einen freien Punkt.',
	'learn.fill.taken': 'Da liegt schon ein Stein. Such einen freien Punkt.',
	'learn.fill.notDead':
		'Dieser Stein ist nicht tot. Tote Steine liegen allein im Gebiet des anderen.',
	'learn.fill.dead': 'Weg damit: Der tote Stein kommt zu den Gefangenen.',
	'learn.fill.placed': 'Gut so.',
	'learn.prisoners.black': {
		one: 'Gefangen von Schwarz: 1',
		other: 'Gefangen von Schwarz: {count}'
	},
	'learn.prisoners.white': { one: 'Gefangen von Weiß: 1', other: 'Gefangen von Weiß: {count}' },
	'learn.4-3a.ask': 'Leg die Gefangenen ins Gebiet von Weiß.',
	'learn.4-3a.intro':
		'Die gefangenen Steine liegen neben dem Brett. Am Ende legt man sie ins Gebiet des anderen. Jeder füllt dort einen freien Punkt.',
	'learn.4-3a.tip': 'Das Gebiet von Weiß liegt rechts.',
	'learn.4-3a.end':
		'Fertig. Weiß hat jetzt {white} Punkte statt {before}, Schwarz {black}. Hätte Schwarz die {count} Gefangenen stattdessen zu seinen Punkten gezählt – {blackSum} gegen {whiteSum} –, wäre der Abstand derselbe: {lead} Punkte.',
	'learn.4-4.ask': 'Spiel die Partie zu Ende.',
	'learn.4-4.intro':
		'Oben und unten sind die Grenzen noch offen. Schließ sie. Bringt ein Zug nichts mehr, passt du. Passen beide, ist Schluss.',
	'learn.4-4.tip': 'Setz oben oder unten an den Rand, dort wo Schwarz und Weiß sich treffen.',
	'learn.4-4.done':
		'Ende: Beide haben gepasst. Auf dem Brett hat Schwarz {black} Punkte, Weiß {white}.',
	'learn.4-4.end':
		'In echten Partien bleiben oft einzelne Punkte zwischen Schwarz und Weiß frei. Sie gehören niemandem und zählen nicht.',
	'learn.4-4.open':
		'Beide haben gepasst, aber es ist noch etwas offen: eine Grenze oder ein Stein, den man fangen kann.',
	'learn.4-5.ask': 'Zähl aus: Wie viele Punkte hat Schwarz?',
	'learn.4-5.intro':
		'Gebiet und gefangene Steine zählen zusammen. Weiß bekommt 6,5 Punkte dazu, weil Schwarz anfangen durfte. Das heißt Komi.',
	'learn.4-5.tip': 'Zähl erst die freien Punkte von Schwarz, dann die gefangenen Steine dazu.',
	'learn.4-5.count': 'Gefangen hat Schwarz {black}, Weiß {white}. Komi für Weiß: {komi}.',
	'learn.4-5.yes': 'Richtig: 25 Punkte Gebiet und 2 gefangene Steine, zusammen 27.',
	'learn.4-5.no': 'Nicht ganz. Es sind 25 Punkte Gebiet und 2 gefangene Steine, zusammen 27.',
	'learn.4-5.who': 'Weiß hat 20 Punkte Gebiet und 1 gefangenen Stein. Wer gewinnt mit Komi?',
	'learn.4-5.yesWho': 'Richtig! Weiß kommt auf 21 + 6,5 = 27,5 und gewinnt mit einem halben Punkt.',
	'learn.4-5.noWho':
		'Vergiss das Komi nicht: 21 + 6,5 = 27,5. Weiß gewinnt mit einem halben Punkt.',
	'learn.4-5a.ask': 'Alle Gefangenen liegen. Wie viele freie Punkte hat Schwarz?',
	'learn.4-5a.intro':
		'So zählt man am echten Brett: Erst kommen die toten Steine weg, dann legt jeder seine Gefangenen ins Gebiet des anderen, dann zählt man die freien Punkte.',
	'learn.4-5a.tip': 'Tote Steine liegen allein im Gebiet des anderen.',
	'learn.4-5a.yes': 'Richtig.',
	'learn.4-5a.no': 'Zähl noch einmal nur die freien Punkte im schwarzen Gebiet.',
	'learn.4-5a.who': 'Weiß bekommt {komi} Punkte Komi dazu. Wer gewinnt?',
	'learn.4-5a.yesWho': 'Richtig, Weiß gewinnt.',
	'learn.4-5a.noWho':
		'Weiß gewinnt: Zähl die {komi} Punkte Komi zu den freien Punkten von Weiß dazu.',
	'learn.4-5a.end':
		'Weiß gewinnt mit {lead} Punkten. Dasselbe kommt heraus wie in Aufgabe 4-5 mit Gebiet und Gefangenen: Schwarz {blackSum}, Weiß {whiteSum} mit Komi. Ein gefangener Stein ist ein Punkt. Ein toter Stein bringt seinen Punkt im Gebiet und kommt dazu zu den Gefangenen.',
	'learn.5-1.ask': 'Umzäune die 9 leuchtenden Punkte mit möglichst wenig Steinen.',
	'learn.5-1.intro':
		'Wo macht man am leichtesten Gebiet? Probier es in der Ecke, an der Seite und in der Mitte. Ein Klick auf deinen Stein nimmt ihn wieder weg.',
	'learn.5-1.tip': 'Der Rand hilft dir: Dort brauchst du keinen Zaun.',
	'learn.5-1.used': { one: '{count} Stein', other: '{count} Steine' },
	'learn.5-1.best': {
		one: 'Umzäunt mit {count} Stein – weniger geht nicht.',
		other: 'Umzäunt mit {count} Steinen – weniger geht nicht.'
	},
	'learn.5-1.more': {
		one: 'Umzäunt mit {count} Stein. Es geht auch mit {best}.',
		other: 'Umzäunt mit {count} Steinen. Es geht auch mit {best}.'
	},
	'learn.5-1.end':
		'Für dieselben 9 Punkte: Ecke 6 Steine, Seite 9, Mitte 12. Darum fängt man meist in den Ecken an.',
	'learn.5-2.ask': 'Wo hilft diese schwarze Mauer mehr?',
	'learn.5-2.intro': 'Eine Mauer wirkt weit über ihre Steine hinaus. Das nennt man Einfluss.',
	'learn.5-2.tip':
		'Auf einer Seite ist viel freier Platz, auf der anderen steht schon Weiß am Rand.',
	'learn.5-2.left': 'Links, zum Rand hin',
	'learn.5-2.right': 'Rechts, zur Mitte hin',
	'learn.5-2.yes':
		'Genau! Links steht Weiß schon am Rand. Rechts ist viel freier Platz, dort hilft die Mauer mehr.',
	'learn.5-2.no':
		'Eher rechts: Links steht Weiß schon am Rand. Rechts ist viel freier Platz, dort hilft die Mauer mehr.',
	'learn.5-3.ask': 'Rand oder Mitte? Klick A oder B an und vergleiche.',
	'learn.5-3.intro':
		'A liegt am Rand, B in der Mitte. Am Rand entsteht leichter Gebiet, in der Mitte eher Einfluss. Es gibt kein Falsch.',
	'learn.5-3.tip': 'Klick beide nacheinander an und schau, wie sich die Karte ändert.',
	'learn.5-3.a': 'So schätzt KataGo das Brett nach A: Der linke Rand wird eher schwarz.',
	'learn.5-3.b':
		'So schätzt KataGo das Brett nach B: Die Mitte wird eher schwarz, aber wenig davon ist schon sicher.',
	'learn.5-3.even': 'KataGo findet beide etwa gleich gut.',
	'learn.5-3.aBetter': {
		one: 'KataGo findet A etwa {count} Punkt besser.',
		other: 'KataGo findet A etwa {count} Punkte besser.'
	},
	'learn.5-3.bBetter': {
		one: 'KataGo findet B etwa {count} Punkt besser.',
		other: 'KataGo findet B etwa {count} Punkte besser.'
	},
	'learn.finished':
		'Geschafft! Du kennst die Regeln und kannst deine erste Partie spielen. Viel Spaß!',
	'learn.goReplay': 'Berühmte Partien ansehen',
	'learn.goPlay': 'Auf KGS spielen',
	'learn.2-2.tip2': 'Setz auf die letzte Freiheit des leuchtenden Steins.',
	'learn.2-6.tip2': 'Setz auf den leuchtenden Punkt: Dort lag vorhin dein Stein.',
	'learn.4-5.tip2': 'Rechne bei Weiß Gebiet, gefangenen Stein und Komi zusammen.',
	'learn.4-4.more': 'Weiß hat geantwortet. Schau, ob oben oder unten noch etwas offen ist.',
	'learn.4-4.shut': 'Alle Grenzen sind zu. Jetzt bringt kein Zug mehr Punkte: Du kannst passen.',
	'learn.map': 'So schätzt KataGo das Brett ein. Größere Quadrate sind sicherer.',
	'learn.cursor': 'Spalte {x}, Reihe {y}: {what}',
	'learn.cursor.empty': 'frei',
	'learn.cursor.lit': 'frei, leuchtet',
	'learn.cursor.black': 'schwarzer Stein',
	'learn.cursor.white': 'weißer Stein',
	'learn.keys': 'Go-Brett. Mit den Pfeiltasten bewegst du dich, mit Enter setzt du.',
	'learn.word.liberty': 'Freiheit: ein freier Punkt direkt neben einem Stein.',
	'learn.word.captured': 'Gefangen: ohne Freiheit kommt ein Stein vom Brett.',
	'learn.word.atari': 'Atari: nur noch eine Freiheit.',
	'learn.word.ko': 'Ko: Man darf einen Stein nicht sofort zurückschlagen.',
	'learn.word.eye': 'Auge: ein freier Punkt, ganz von Steinen einer Gruppe umschlossen.',
	'learn.word.alive': 'Eine Gruppe lebt, wenn niemand sie mehr fangen kann. Sonst ist sie tot.',
	'learn.word.territory': 'Gebiet: freie Punkte, die nur eine Farbe umschließt.',
	'learn.word.komi': 'Komi: 6,5 Punkte extra für Weiß.',
	'learn.word.influence': 'Einfluss: Wirkung von Steinen auf das leere Brett.',
	'learn.6-1.ask': 'Fangen oder retten?',
	'learn.6-1.intro':
		'Zwei Gruppen sind in Gefahr: zwei schwarze Steine und zwei weiße. Du hast einen Zug.',
	'learn.6-1.tip': 'Ein Zug kann beides: fangen und retten.',
	'learn.6-1.ran':
		'Gerettet – aber jetzt rettet Weiß seine Steine auch. Mit Fangen hättest du beides geschafft.',
	'learn.6-2.ask': 'Kann diese Gruppe leben?',
	'learn.6-2.intro':
		'Die schwarze Gruppe am Rand hat Platz für zwei Augen – wenn du den richtigen Punkt findest.',
	'learn.6-2.tip': 'Teil den freien Platz in zwei Augen.',
	'learn.6-2.again': 'Und hier, an einer anderen Seite?',
	'learn.6-3.ask': 'Noch setzen oder passen?',
	'learn.6-3.intro':
		'Zwei fast fertige Bretter. Auf einem kann Weiß noch eindringen, auf dem anderen ist alles zu.',
	'learn.6-3.tip': 'Schau, wo die schwarze Mauer ein Loch hat.',
	'learn.6-3.board': 'Brett {n}',
	'learn.6-3.pick': 'Auf welchem Brett musst du noch setzen?',
	'learn.6-3.closed':
		'Hier ist schon alles zu: Weiß kommt nirgends hinein. Hier würdest du passen.',
	'learn.6-3.close': 'Genau, hier ist noch ein Loch. Mach die Grenze zu.',
	'learn.6-4.ask': 'Spiel die Partie zu Ende und zähl aus.',
	'learn.6-4.intro':
		'Eine fast fertige Partie. Schließ die offenen Stellen an der Grenze, dann passen beide. Danach nimmst du die toten Steine weg, legst die Gefangenen ein und zählst – mit Komi.',
	'learn.6-4.tip': 'Schau an den Rand: Wo hat die schwarze Mauer ein Loch?',
	'learn.6-4.count': 'Alle Gefangenen liegen. Wie viele freie Punkte hat Schwarz?',
	'learn.6-4.yes': 'Richtig.',
	'learn.6-4.no': 'Zähl noch einmal nur die freien Punkte im schwarzen Gebiet.',
	'learn.6-4.who': 'Weiß bekommt {komi} Punkte Komi dazu. Wer gewinnt?',
	'learn.6-4.yesWho': 'Richtig, Weiß gewinnt – ganz knapp.',
	'learn.6-4.noWho':
		'Weiß gewinnt: Zähl die {komi} Punkte Komi zu den freien Punkten von Weiß dazu.',
	'learn.6-4.end':
		'Geschafft! Weiß gewinnt mit {lead} Punkten. Mit Gebiet und Gefangenen gezählt: Schwarz {blackSum}, Weiß {whiteSum} mit Komi. Du kannst jetzt eine Partie zu Ende spielen und auszählen.',
	'learn.exam.ownTerritory':
		'Das ist dein eigenes Gebiet: Ein Stein hier kostet dich einen Punkt. Nimm ihn zurück.',
	'learn.exam.notHere':
		'Dieser Zug schließt nichts. Nimm ihn zurück und schließ die offenen Stellen an der Grenze.',
	'learn.exam.takeBack': 'Nimm zuerst deinen letzten Zug zurück.',
	'learn.exam.stillOpen': 'Noch nicht passen: An der Grenze ist noch etwas offen.',
	'learn.exam.bothPassed': 'Beide haben gepasst. Jetzt wird gezählt.',
	'learn.exam.closed': 'Gut, das ist zu.',
	'learn.exam.whiteIn': 'Weiß kommt an der anderen offenen Stelle herein. Was jetzt?',
	'learn.exam.undone': 'Zurückgenommen.',
	'learn.exam.over': 'Die Partie ist vorbei.',
	'learn.exam.pass': 'Passen',
	'learn.exam.undo': 'Zurücknehmen',
	'learn.new': 'Neu',
	'learn.pool.capture.ask': 'Fang den weißen Stein.',
	'learn.pool.capture.intro': 'Ein weißer Stein hat nur noch eine Freiheit.',
	'learn.pool.capture.tip': 'Nimm ihm die letzte Freiheit.',
	'learn.pool.save.ask': 'Rette deinen Stein.',
	'learn.pool.save.intro': 'Dein Stein hat nur noch eine Freiheit: Er steht im Atari.',
	'learn.pool.save.tip': 'Verlängere dorthin, wo er neue Freiheiten bekommt.',
	'learn.pool.connect.ask': 'Verbinde deine zwei Steine.',
	'learn.pool.connect.intro':
		'Zwei schwarze Steine stehen nah beieinander. Weiß möchte sie trennen.',
	'learn.pool.connect.tip': 'Setz zwischen sie.',
	'learn.pool.cut.ask': 'Fang einen der weißen Steine.',
	'learn.pool.cut.intro':
		'Zwei weiße Steine hängen nur schräg zusammen. Trennst du sie, kann Weiß nur einen retten.',
	'learn.pool.cut.tip': 'Setz auf den Punkt, an dem sie sich verbinden würden.',
	'learn.pool.both.ask': 'Fangen oder retten?',
	'learn.pool.both.intro':
		'Zwei Gruppen sind in Gefahr: zwei schwarze Steine und zwei weiße. Du hast einen Zug.',
	'learn.pool.both.tip': 'Ein Zug kann beides: fangen und retten.',
	'learn.pool.live.ask': 'Mach zwei Augen.',
	'learn.pool.live.intro':
		'Deine Gruppe ist umzingelt. Innen ist Platz für zwei Augen – wenn du den richtigen Punkt findest.',
	'learn.pool.live.tip': 'Setz auf den Punkt, der alle anderen freien Punkte berührt.',
	'learn.pool.kill.ask': 'Verhindere zwei Augen.',
	'learn.pool.kill.intro':
		'Die weiße Gruppe ist umzingelt. Innen hat sie Platz für Augen – nimm ihr den wichtigsten Punkt.',
	'learn.pool.kill.tip': 'Setz auf den Punkt, der alle anderen freien Punkte berührt.',
	'learn.pool.close.ask': 'Mach deine Grenze zu.',
	'learn.pool.close.intro':
		'Dein Gebiet ist fast fertig. Aber die schwarze Mauer hat noch ein Loch.',
	'learn.pool.close.tip': 'Geh die schwarze Mauer Stein für Stein entlang.',
	'learn.pool.countEasy.ask': 'Wie viele Punkte Gebiet hat Schwarz?',
	'learn.pool.countEasy.intro':
		'Die Grenzen sind zu. Zähl die freien Punkte, die nur Schwarz umschließt.',
	'learn.pool.countEasy.tip': 'Zähl Reihe für Reihe.',
	'learn.pool.countEasy.no': 'Zähl noch einmal: nur die freien Punkte im schwarzen Gebiet.',
	'learn.pool.countEasy.end': 'Richtig gezählt: Schwarz hat {black} Punkte Gebiet.',
	'learn.pool.countMedium.ask': 'Alle Gefangenen liegen. Wie viele freie Punkte hat Schwarz?',
	'learn.pool.countMedium.intro':
		'Erst legt jeder seine Gefangenen ins Gebiet des anderen, dann zählst du die freien Punkte.',
	'learn.pool.countMedium.tip': 'Zähl Reihe für Reihe.',
	'learn.pool.countMedium.no': 'Zähl noch einmal: nur die freien Punkte im schwarzen Gebiet.',
	'learn.pool.countMedium.end': 'Richtig: Schwarz hat {black} freie Punkte, Weiß {white}.',
	'learn.pool.countHard.ask': 'Alle Gefangenen liegen. Wie viele freie Punkte hat Schwarz?',
	'learn.pool.countHard.intro':
		'Tote Steine weg, Gefangene einlegen, zählen – und das Komi nicht vergessen.',
	'learn.pool.countHard.tip': 'Tote Steine liegen allein im Gebiet des anderen.',
	'learn.pool.countHard.no': 'Zähl noch einmal: nur die freien Punkte im schwarzen Gebiet.',
	'learn.pool.countHard.end': 'Fertig: Weiß gewinnt mit {lead} Punkten.',
	'learn.pool.yes': 'Richtig.',
	'learn.pool.who': 'Weiß bekommt {komi} Punkte Komi dazu. Wer gewinnt?',
	'learn.pool.yesWho': 'Richtig, Weiß gewinnt.',
	'learn.pool.noWho':
		'Weiß gewinnt: Zähl die {komi} Punkte Komi zu den freien Punkten von Weiß dazu.',
	'learn.round.title': 'Alles gemischt',
	'learn.round.intro':
		'Fünf Stellungen aus allem, was du gelernt hast – ohne zu sagen, worum es geht. Zählt nicht zum Fortschritt.',
	'learn.round.easy': 'Leicht',
	'learn.round.medium': 'Mittel',
	'learn.round.hard': 'Schwer',
	'learn.round.summary': '{solved} von {total} geschafft, {clean} ohne Tipp',
	'learn.round.missed': 'Diese schaust du dir noch einmal an:',
	'learn.round.again': 'Nochmal ansehen',
	'learn.round.more': 'Noch eine Runde',
	'learn.round.goOn': 'So geht es weiter:',
	'learn.fill.noStone': 'Hier liegt kein Stein. Tote Steine liegen allein im Gebiet des anderen.',
	'learn.fill.tipDead': 'Tote Steine liegen allein im Gebiet des anderen.',
	'learn.fill.tipPlace': 'Gefangene kommen ins Gebiet des anderen – auf einen freien Punkt dort.',
	'learn.fill.exam.ask': 'Zähl aus.',
	'learn.fill.exam.intro':
		'Beide haben gepasst. Jetzt nimmst du die toten Steine weg, legst die Gefangenen ein und zählst – mit Komi.',
	'learn.fill.exam.tip': 'Tote Steine liegen allein im Gebiet des anderen.',
	'learn.fill.exam.end':
		'Geschafft! Weiß gewinnt mit {lead} Punkten. Mit Gebiet und Gefangenen gezählt: Schwarz {blackSum}, Weiß {whiteSum} mit Komi. Du kannst jetzt eine Partie zu Ende spielen und auszählen.'
} satisfies Record<string, Message>;
