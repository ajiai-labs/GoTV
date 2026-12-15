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
	'learn.soon': 'kommt noch',
	'learn.chapterDone': 'geschafft',
	'learn.chapter.1': 'Steine und Freiheiten',
	'learn.chapter.2': 'Verbinden und Ko',
	'learn.chapter.3': 'Leben und Tod',
	'learn.chapter.4': 'Gebiet und Zählen',
	'learn.chapter.5': 'Gebiet und Einfluss',
	'learn.taskOf': '{number} von {total}',
	'learn.overview': 'Übersicht',
	'learn.boardLabel': 'Go-Brett, {size} mal {size}. {ask}',
	'learn.next': 'Weiter',
	'learn.retry': 'Nochmal',
	'learn.showMe': 'Zeig es mir',
	'learn.hint': 'Tipp',
	'learn.showing': 'Schau zu …',
	'learn.shown': 'Jetzt du!',
	'learn.finished':
		'Kapitel 1 geschafft! Du weißt jetzt, was Freiheiten sind, und kannst Steine fangen und retten.',
	'learn.taskName': 'Aufgabe {number}: {ask}',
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
		one: 'Weiß hat dort weitergebaut, wo noch Platz war: jetzt eine Freiheit. Setz auf die letzte Freiheit, bevor Weiß es tut.',
		other:
			'Weiß hat sich herausgebaut und hat jetzt {count} Freiheiten. Setz auf die letzte Freiheit, bevor Weiß es tut.'
	},
	'learn.why.leftAlone': 'Weiß hat auf die letzte Freiheit deines Steins gesetzt. Er ist gefangen.',
	'learn.why.leftInAtari':
		'Dein Stein stand im Atari, und Weiß hat ihn gefangen. Gib ihm mehr Freiheiten.',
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
		'Dein Stein ist raus aus dem Atari, aber Weiß hat seinen jetzt auch gerettet. Mit Fangen schaffst du beides auf einmal.'
} satisfies Record<string, Message>;
