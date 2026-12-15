# Go lernen – Entwurf (15.12.2026)

Status: Entwurf, wartet auf die Freigabe des Nutzers. Worktree `shinkgs-lernen`, Branch `feature/go-lernen`.

## Wozu

Eine Seite für Menschen, die noch nie Go gespielt haben, jung und alt: „Wie funktioniert Go?“ (Nutzer). Man lernt die
Spielregeln, indem man selbst Steine setzt. Nach jedem Zug sagt GoTV, **warum** er gut oder schlecht war, und das
Programm antwortet auf dem Brett.

**Gelungen ist es, wenn** jemand ohne Vorwissen nach dem Kurs eine Partie auf 9×9 zu Ende spielen und auszählen kann,
und wenn kein Satz, den GoTV sagt, falsch ist.

### Was der Nutzer festgelegt hat
- Regeln, Gebiet, Leben und Tod, Gebiet und Einfluss. 7×7 und 9×9 für Leben und Tod. Interaktiv, für Jung und Alt.
- KataGo antwortet nur **in den Aufgaben** (Weg A). Seine Regel „kein Spielmodus gegen KataGo“ bleibt.
- Erklärung nach jedem Zug nach **Weg 3**: Aufgabe von Hand geschrieben, GoTV erkennt den Grund, gerechnet wird nach.
- Dafür ein „Skript“, das die Erklärung übernimmt (unten: der Zug-Erklärer).

### Nicht dabei
Übungspartie gegen KataGo (später eigens entscheiden), Eröffnungstheorie, Josekis, Ränge, Punkte, Konto, Vorlesen,
eine KI, die frei formuliert.

### Was es nicht werden darf
Eine Textseite mit Bildern. Ein Programm, das „falsch“ sagt und den Grund schuldig bleibt. Eine Erklärung, die nur
meistens stimmt.

## Was ich vorher ausprobiert habe

KataGo (kleines Modell b6, im Browser) auf 7×7, 9×9 und 13×13:
- Es rechnet auf allen drei Größen.
- **Schicksal einer Gruppe: richtig.** 24 Lehrbuchstellungen (Augenraum 2, 3 und 4 Punkte am Rand, 7×7 und 9×9): Der
  Dreier lebt nur mit dem Zug in die Mitte (Wert der Gruppe +0,91, sonst −0,98), der Zweier ist tot, der Vierer lebt.
- **„Bester Zug“: unbrauchbar für Aufgaben.** In denselben Stellungen nennt KataGo oft einen großen Punkt woanders statt
  des rettenden Zugs.

Folge: Das Skript fragt nie „Was ist der beste Zug?“, sondern „Was passiert mit dieser Gruppe / diesem Gebiet?“.

## Wege

| Weg | Vorteil | Nachteil |
|---|---|---|
| 1 Feste Texte je Aufgabe | gut verständlich | stumm bei unerwarteten Zügen |
| 2 GoTV erkennt den Grund selbst | jeder Zug bekommt einen Grund | klingt gleichförmig, kennt kein Lernziel |
| **3 Beides** (gewählt) | Lernziel von Hand, Grund für jeden Zug | mehr Arbeit, zwei Teile |

## So sieht es aus

```
Go lernen                                        12 von 27 geschafft
 1 Steine und Freiheiten   ●●●●●●     7×7
 2 Verbinden und Ko        ●●●●●○     7×7
 3 Leben und Tod           ●○○○○○○○   7×7, 9×9
 4 Gebiet und Zählen       ○○○○       9×9
 5 Gebiet und Einfluss     ○○○○       13×13
                                      [Weiter lernen]

Leben und Tod · 2 von 8                                   [Übersicht]
┌───────────────┐   Rette deine schwarze Gruppe.
│               │   Sie braucht zwei Augen.
│    Brett      │
│               │   Dein Zug: A7
│               │   ✗ Weiß setzt in die Mitte. Jetzt bekommst du
└───────────────┘     nur noch ein Auge – die Gruppe ist gefangen.

                    [Zeig es mir]  [Nochmal]  [Tipp]
```

- Ein Satz Aufgabe, ein Satz Grund. Du-Form, kein Fachwort, bevor es erklärt ist. Das Wort, das eine Lektion einführt
  (Freiheit, Atari, Auge …), zeigt das Brett beim ersten Mal mit: Die genannten Punkte leuchten auf.
- Ein Knopf ist immer der Hauptknopf: nach einem Fehler „Nochmal“, nach der Lösung „Weiter“.
- „Zeig es mir“ spielt die Folge Zug für Zug auf dem Brett vor, danach steht wieder die Aufgabe da.
- Nach einem falschen Zug bleibt das Brett kurz stehen, die Antwort des Gegners wird gespielt (man sieht, was passiert).
- Fehler kosten nichts. Keine Zeit, keine Punkte, kein Rot über der ganzen Seite.
- Alle Kapitel sind von Anfang an offen; wer etwas kann, springt.
- Am Ende des Kurses: „So geht es weiter“ mit Nachspielen (Klassiker) und Spielen auf KGS (Desktop).

## Der Zug-Erklärer (das „Skript“)

Reines TypeScript ohne Oberfläche, `app/src/lib/model/learn/`. Er bekommt Stellung, Zug und Lernziel und liefert
**Urteil + einen Grund + die Punkte zum Leuchten + eine Folge zum Vorspielen**.

### Schritt 1 – Tatsachen vom Brett
Vergleich vorher/nachher, jede Tatsache ist beweisbar:

| Tatsache | Beispielsatz |
|---|---|
| verboten: Selbstmord, Ko, besetzt | „Hier darfst du nicht setzen: Dein Stein hätte keine Freiheit.“ |
| Steine gefangen | „Du hast 2 Steine gefangen – sie hatten keine Freiheit mehr.“ |
| Gegner ins Atari gesetzt | „Atari! Der weiße Stein hat nur noch eine Freiheit.“ |
| eigene Gruppe aus dem Atari gerettet | „Gerettet – deine Gruppe hat jetzt 3 Freiheiten.“ |
| eigenes Atari übersehen | „Dein Stein links hatte nur noch eine Freiheit. Weiß fängt ihn.“ |
| sich selbst ins Atari gesetzt | „Jetzt hast du nur noch eine Freiheit – Weiß kann dich sofort fangen.“ |
| eigene Gruppen verbunden | „Verbunden – aus zwei Gruppen ist eine geworden.“ |
| eigenes Auge zugesetzt | „Du hast dein eigenes Auge gefüllt.“ |

Achtung: `getStoneGroup` (`game/board.ts`) zählt eine Freiheit, die zwei Steine berühren, doppelt. Der Erklärer braucht
eine eigene Zählung verschiedener Punkte.

### Schritt 2 – Nachrechnen
- **Fangen, Retten, Leben und Tod: ein exakter Rechner.** Jede Aufgabe nennt den kleinen Bereich, um den es geht
  (höchstens 9 freie Punkte). Darin rechnet GoTV alle Züge beider Seiten durch, mit Schlagen und Ko: „Schwarz am Zug,
  lebt die Gruppe?“. Das Ergebnis ist bewiesen, geht ohne Grafikkarte in Millisekunden und auch offline am Handy. Er
  liefert auch die stärkste Antwort des Gegners und die Folge für „Zeig es mir“.
- **Gebiet und Einfluss: KataGo.** Die Gebietskarte vor und nach dem Zug, dazu der Unterschied in Punkten zum besten Zug.
  Hier antwortet KataGo auf dem Brett. Das mitgelieferte kleine Modell genügt.

### Schritt 3 – Lernziel prüfen
Jede Aufgabe hat genau eines: `fangen(Gruppe)`, `retten(Gruppe)`, `leben(Gruppe)`, `töten(Gruppe)`, `verbinden(A, B)`,
`setzen(Punkte)`, `zählen(Ergebnis)`, `Gebiet(höchstens n Punkte hinter dem besten Zug)`, `vergleichen(Zug A, Zug B)`.
Urteil: **geschafft**, **noch nicht fertig** (richtiger Zug, es geht weiter) oder **klappt nicht**.

### Schritt 4 – Den einen Grund wählen
Feste Rangfolge, der erste Treffer gewinnt:
1. Zug verboten
2. von Hand geschriebener Text der Aufgabe für genau diesen Zug
3. Folge für das Lernziel („nur noch ein Auge“, „Weiß entkommt nach rechts“)
4. stärkste Tatsache aus Schritt 1 (gefangen, übersehenes Atari, Selbst-Atari, verbunden …)
5. Gebiet: „Dein Zug sichert die Ecke: etwa 8 Punkte mehr.“
6. nichts davon: „Das hilft der Gruppe nicht. Schau, was Weiß jetzt macht.“ – und „Zeig es mir“

**Wahrheitsregel:** Ein Satz über die Zukunft („ist gefangen“) kommt nur aus dem exakten Rechner. Aus KataGo kommen nur
Schätzungen, und der Satz sagt „etwa“. Reicht keines von beidem, gilt Nr. 6 – nie ein geratener Grund.

## Kurs: 27 Aufgaben

1. **Steine und Freiheiten (7×7, 6):** einen Stein setzen · Freiheiten zeigen (Mitte 4, Rand 3, Ecke 2) · einen Stein
   fangen · zwei Steine fangen · aus dem Atari retten · fangen oder retten: was ist dringend?
2. **Verbinden und Ko (7×7, 6):** verbinden · trennen und fangen · Selbstmord ist verboten · außer man fängt dabei · Ko:
   nicht sofort zurück · Ko: erst woanders spielen
3. **Leben und Tod (7×7 und 9×9, 8):** was ein Auge ist · zwei Augen leben · falsches Auge · Dreier retten (Mitte) ·
   Dreier töten (Mitte) · Vierer lebt schon: woanders spielen · Viererblock ist tot · eine Gruppe auf 9×9 retten
4. **Gebiet und Zählen (9×9, 4):** Gebiet erkennen (Punkte anklicken) · die letzten Grenzen schließen · tote Steine ·
   auszählen und Sieger nennen
5. **Gebiet und Einfluss (13×13, 3):** Ecke, Seite, Mitte: drei Steine, wo machen sie am meisten Gebiet? · eine Mauer:
   wie weit wirkt sie? (Karte) · sicheres Gebiet oder Einfluss: zwei Züge vergleichen

Regeln: japanische Zählung (Gebiet und Gefangene) wie auf KGS. Passen und das Partieende gehören in Kapitel 4.

## Einbau

- Seite `/lernen`, Menüpunkt „Go lernen“ bei den GoTV-Seiten. Ohne Anmeldung, auch in der Web-Version und offline.
- Aufgaben als Daten (`learn/lessons.ts`): Brett, Zugrecht, Bereich, Lernziel, Textschlüssel, Tipp.
- Wiederverwenden: `Board.svelte`, `playVariationMove`/`getMoveError`, `ownershipSquares`, `getKataGoEngine`, Töne.
  Das Analyse-Werkzeug und seine Griffe bleiben unberührt.
- Fortschritt im Browser (`gotv.learn`), mit in „Meine Daten“.
- Läuft gerade die eigene KGS-Partie, gibt es auch hier kein KataGo (Kapitel 4 und 5 sagen das).
- Texte Deutsch und Englisch; die neun anderen Sprachen, wenn der Kurs steht.
- Handy: Brett oben, Satz und Knöpfe darunter, ohne Scrollen bei 390 × 844.

## Wie wir sicher sind, dass es stimmt

- Rechner: Tests mit den Lehrbuchformen (Zweier, Dreier, Vierer, Viererblock, Fünfer, Ko), gegen eine zweite, einfache
  Vollsuche verglichen.
- **Jede Aufgabe ist selbst ein Test:** Es gibt eine Lösung, jeder andere Zug im Bereich bekommt ein Urteil und einen Grund,
  und die genannte Folge lässt sich auf dem Brett spielen.
- Kapitel 4 und 5 einmal mit dem starken Modell b18 gegengeprüft.
- Codex und DeepSeek lesen die Aufgaben gegen. Die letzte Prüfung macht der Nutzer (1 Dan) und am besten jemand, der noch
  nie gespielt hat.

## Reihenfolge

1. Rechner und Zug-Erklärer mit Tests, noch ohne Seite.
2. Seite mit Kapitel 1 – **Halt: der Nutzer probiert es aus**, bevor der Rest entsteht.
3. Kapitel 2 und 3. 4. Kapitel 4 und 5 mit KataGo. 5. Feinschliff, Übersetzungen, README, dann zusammenführen.

## Dem Bauenden überlassen
Dateischnitt, Suchverfahren des Rechners, genaue Stellungen und Formulierungen, Übergänge und Farben (nur Variablen aus
`app.css`, alle vier Designs, `docs/neubau-regeln.md`).
