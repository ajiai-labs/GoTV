# Go lernen – Entwurf (15.12.2026)

Status: freigegeben zum Bau bis Kapitel 1 (15.12.2026, nach zwei Prüfungen; die zweite hat der Nutzer eingebracht). Worktree `shinkgs-lernen`, Branch `feature/go-lernen`.

## Wozu

Eine Seite für Menschen, die noch nie Go gespielt haben, jung und alt: „Wie funktioniert Go?“ (Nutzer). Man lernt die
Spielregeln, indem man selbst Steine setzt. Nach jedem Zug sagt GoTV, **warum** er gut oder schlecht war, und das
Programm antwortet auf dem Brett.

**Gelungen ist es, wenn** jemand ohne Vorwissen danach die Regeln kennt, eine fast fertige Partie auf 9×9 zu Ende
spielt und auszählt, und wenn kein Satz, den GoTV sagt, falsch ist. (Mein Vorschlag, nicht vom Nutzer gesagt.)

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
  Dreier lebt nur mit dem Zug in die Mitte (Wert der Gruppe +0,91, sonst −0,98), der Zweier ist tot, der gerade Vierer lebt.
- **„Bester Zug“: unbrauchbar für Aufgaben.** In denselben Stellungen nennt KataGo oft einen großen Punkt woanders statt
  des rettenden Zugs.

Folge: Bei Leben und Tod fragt das Skript nie „Was ist der beste Zug?“, sondern „Was passiert mit dieser Gruppe / diesem Gebiet?“.

## Wege

| Weg | Vorteil | Nachteil |
|---|---|---|
| 1 Feste Texte je Aufgabe | gut verständlich | stumm bei unerwarteten Zügen |
| 2 GoTV erkennt den Grund selbst | jeder Zug bekommt einen Grund | klingt gleichförmig, kennt kein Lernziel |
| **3 Beides** (gewählt) | Lernziel von Hand, Grund für jeden Zug | mehr Arbeit, zwei Teile |

## So sieht es aus

```
Go lernen                                        12 von 28 geschafft
 1 Steine und Freiheiten   ●●●●●●     7×7
 2 Verbinden und Ko        ●●●●●○     7×7
 3 Leben und Tod           ●○○○○○○○   7×7, 9×9
 4 Gebiet und Zählen       ○○○○○      9×9
 5 Gebiet und Einfluss     ○○○        13×13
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
Vergleich vorher/nachher, jede Tatsache ist beweisbar. Diese Sätze sagen nur, was
**jetzt** auf dem Brett steht, nie was daraus wird:

| Tatsache | Beispielsatz |
|---|---|
| verboten: Selbstmord, Ko, besetzt | „Hier darfst du nicht setzen: Dein Stein hätte keine Freiheit.“ |
| Steine gefangen | „Du hast 2 Steine gefangen – sie hatten keine Freiheit mehr.“ |
| Gegner ins Atari gesetzt | „Atari! Der weiße Stein hat nur noch eine Freiheit.“ |
| eigene Gruppe aus dem Atari gerettet | „Deine Gruppe hat jetzt 3 Freiheiten statt einer.“ |
| eigenes Atari übersehen | „Dein Stein links hat nur noch eine Freiheit.“ |
| sich selbst ins Atari gesetzt | „Dein Stein hat jetzt nur noch eine Freiheit.“ |
| eigene Gruppen verbunden | „Verbunden – aus zwei Gruppen ist eine geworden.“ |
| eigenes Auge zugesetzt | „Du hast dein eigenes Auge gefüllt.“ |

Achtung: `getStoneGroup` (`game/board.ts`) zählt eine Freiheit, die zwei Steine berühren, doppelt. Der Erklärer braucht
eine eigene Zählung verschiedener Punkte.

### Schritt 2 – Nachrechnen
- **Leben und Tod: ein exakter Rechner.** Die Aufgabe nennt einen **abgeschlossenen** Bereich (zu Beginn höchstens 9 freie
  Punkte) und welche Steine drumherum als sicher gelten. Darin rechnet GoTV alle Züge beider Seiten durch, mit Schlagen
  und Ko. Ergebnis: lebt, tot, Ko, Seki oder unklar. Ein Zug außerhalb des
  Bereichs, oder einer, der mehr als den Bereich betrifft, ergibt „außerhalb“ – der Typ erzwingt es, es wird nie geraten. Nur „lebt“ und „tot“ ergeben einen Satz über die Zukunft; Aufgaben,
  die auf Ko, Seki oder unklar hinauslaufen, nehmen wir nicht (Ausnahme: das Ko-Kapitel, dort ist der Ablauf fest).
- **Fangen und Retten: ein Verfolgungs-Rechner** auf dem ganzen kleinen Brett. Er verfolgt eine Gruppe mit höchstens zwei
  Freiheiten: gefangen, wenn der Angreifer sie bei jeder Gegenwehr schlägt; entkommen, wenn sie drei Freiheiten erreicht
  und die Aufgabe das als Ziel nennt („Bring deine Gruppe auf 3 Freiheiten“); sonst unklar. Der Satz sagt genau das und
  nicht mehr.
- Beide brauchen keine Grafikkarte, gehen offline am Handy und liefern die stärkste Antwort des Gegners und die Folge
  für „Zeig es mir“.
- **Gebiet und Einfluss: KataGo.** Verglichen werden immer **zwei Züge** in derselben Stellung: deiner und KataGos bester
  (oder der zweite zur Wahl). Vorher/nachher taugt nicht: KataGos Wert vor dem Zug setzt schon den besten Zug voraus, auch
  ein perfekter Zug brächte „0 Punkte“. Gezeigt werden die beiden Gebietskarten. Das mitgelieferte Modell genügt.

### Schritt 3 – Lernziel prüfen
Vier Arten von Aufgaben, weil nicht alles „ein guter Zug“ ist:

| Art | Was man tut | Beispiel |
|---|---|---|
| Zug | Steine setzen, bis das Ziel erreicht ist: `fangen`, `auf 3 Freiheiten bringen`, `leben`, `töten`, `verbinden`, `Gebiet` (höchstens 2 Punkte hinter dem besten Zug) | „Rette deine Gruppe.“ |
| Zeigen | Punkte anklicken, kein Stein | „Zeig alle Freiheiten.“ |
| Entscheiden | Ja/Nein oder eine von zwei, drei Möglichkeiten | „Muss Schwarz hier noch setzen?“ |
| Ablauf | fester kleiner Ablauf, auch mit verbotenem Zug und Passen | Ko: zurückschlagen geht nicht → Drohung → Antwort → zurück |

Urteil: **geschafft**, **noch nicht fertig** (richtiger Zug, es geht weiter) oder **klappt nicht**.

### Schritt 4 – Den einen Grund wählen
Feste Rangfolge, der erste Treffer gewinnt:
1. Zug verboten
2. von Hand geschriebener Text der Aufgabe für genau diesen Zug
3. bewiesene Folge für das Lernziel („Weiß setzt in die Mitte, dir bleibt nur ein Auge“)
4. stärkste Tatsache aus Schritt 1 (gefangen, übersehenes Atari, Selbst-Atari, verbunden …)
5. Gebiet: „In der Ecke wären es etwa 6 Punkte mehr gewesen.“ / „Etwa so gut wie KataGos Zug.“
6. nichts davon: „Das hilft der Gruppe nicht. Schau, was Weiß jetzt macht.“ – und „Zeig es mir“

**Wahrheitsregel:** Ein Satz über die Zukunft („ist gefangen“) kommt nur aus einem der beiden Rechner. Aus KataGo kommen nur
Schätzungen, und der Satz sagt „etwa“. Reicht keines von beidem (unklar, außerhalb), gilt Nr. 6 – nie ein
geratener Grund. Das ist kein Vorsatz, sondern so gebaut: Die Satzbausteine über die Zukunft nehmen nur ein bewiesenes
Ergebnis entgegen.

**Wortliste:** Jede Aufgabe nennt die Fachwörter, die sie neu erklärt. Ein Satz darf nur Wörter benutzen, die bis dahin
erklärt sind; sonst nimmt der Erklärer die Umschreibung („Der weiße Stein hat nur noch eine Freiheit“ statt „Atari!“).
„Freiheit“ ab 1.2, „gefangen“ ab 1.3, „Atari“ ab 1.5, „Ko“ ab 2.5, „Auge“ ab 3.1, „Gebiet“ ab 4.1, „Komi“ ab 4.5,
„Einfluss“ ab 5.2. Ein Test geht alle Aufgaben durch. Wer Kapitel überspringt, bekommt das Wort beim ersten Mal erklärt.

## Kurs: 28 Aufgaben

1. **Steine und Freiheiten (7×7, 6):** einen Stein setzen · Freiheiten zeigen (Mitte 4, Rand 3, Ecke 2) · einen Stein
   fangen · zwei Steine fangen · aus dem Atari auf 3 Freiheiten · zwei Ataris: den eigenen Stein retten oder fangen?
2. **Verbinden und Ko (7×7, 6):** verbinden · trennen und einen der beiden fangen · Selbstmord: den verbotenen Punkt
   ausprobieren · außer man fängt dabei · Ko: ausprobieren, dass man nicht sofort zurückdarf · Ko: Drohung, Antwort,
   zurückschlagen (Ablauf)
3. **Leben und Tod (7×7 und 9×9, 8):** ein Auge zeigen · zwei Augen: kann Weiß hier fangen? (Entscheiden) · echtes oder
   falsches Auge? (Entscheiden) · Dreier retten · Dreier töten · gerader Vierer: muss Schwarz noch setzen? (nein) ·
   Viererblock: ist er noch zu retten? (nein, mit „Zeig es mir“) · eine eingeschlossene Gruppe auf 9×9 retten
4. **Gebiet und Zählen (9×9, 5):** Gebiet anklicken · die letzten Grenzen schließen · tote Steine anklicken (die richtigen sind je Aufgabe
   hinterlegt) · eine fast
   fertige Partie zu Ende spielen: KataGo antwortet, bis beide passen · auszählen mit Komi und den Sieger nennen
5. **Gebiet und Einfluss (13×13, 3):** 9 Punkte umzäunen – in der Ecke, an der Seite, in der Mitte: wo brauchst du am
   wenigsten Steine? (ohne KataGo) · eine Mauer in einer ausgeglichenen Stellung: erst raten, wohin sie wirkt, dann
   zeigt KataGos Karte es · sicheres Gebiet oder Einfluss: zwei Züge, zwei Karten

Regeln: japanische Zählung (Gebiet und Gefangene) wie auf KGS. Beim Zählen entscheidet allein die je Aufgabe hinterlegte
richtige Zählung (tote Steine, Gebiet, Gefangene). KataGos Karte darf daneben stehen („so sieht KataGo es“), entscheidet
aber nie. Auch die fast fertige Partie endet so, dass ihr Ergebnis nach den letzten Grenzen feststeht.
 Passen und das Partieende gehören in Kapitel 4.
Komi erklärt erst die letzte Zählaufgabe (6,5 für Weiß, weil Schwarz anfängt). Die Vierer-Form wird immer beim Namen
genannt: gerade, geknickt und Zickzack leben; das T entscheidet, wer zuerst setzt; der Block ist tot.

## Einbau

- Seite `/lernen`, Menüpunkt „Go lernen“ bei den GoTV-Seiten. Ohne Anmeldung, auch in der Web-Version und offline.
- Aufgaben als Daten (`learn/lessons.ts`): Brett, Zugrecht, Bereich, Lernziel, Textschlüssel, Tipp.
- Neu nötig: Passen (die vorhandenen Zugfunktionen nehmen nur Brettpunkte) und Komi in der Stellung (sonst nimmt
  `KataGoEngine` 6,5 an).
- Wiederverwenden: `Board.svelte`, `playVariationMove`/`getMoveError`, `ownershipSquares`, `getKataGoEngine`, Töne.
  Das Analyse-Werkzeug und seine Griffe bleiben unberührt.
- Fortschritt im Browser (`gotv.learn`), mit in „Meine Daten“.
- Läuft gerade die eigene KGS-Partie, gibt es auch hier kein KataGo (Kapitel 4 und 5 sagen das).
- Texte Deutsch und Englisch; die neun anderen Sprachen, wenn der Kurs steht.
- Handy: Brett oben, Satz und Knöpfe darunter, ohne Scrollen bei 390 × 844. 13×13 ergibt dort nur rund 28 px
  je Punkt: Kapitel 5 ohne Koordinaten, mit dem vorhandenen Brett-Zoom (zwei Finger) und Vorschau-Stein beim Tippen.

## Wie wir sicher sind, dass es stimmt

- **Feste Teststellungen:** die 24 geprüften Stellungen (Zweier, Dreier, gerader Vierer; 7×7 und 9×9) mit KataGos Wert als
  Kommentar, dazu neu Viererblock, T, geknickter Vierer, Fünfer. So lässt sich der Vergleich nach einem Umbau des Workers
  wiederholen.
- **Ko eigens:** „nicht sofort zurück“ und „Drohung, Antwort, zurück“ als eigene Tests über mehrere Züge; jeder muss
  fehlschlagen, wenn die Ko-Regel im Rechner fehlt.
- Rechner: Tests mit den Lehrbuchformen (Zweier, Dreier, Vierer, Viererblock, Fünfer, Ko), gegen eine zweite, einfache
  Vollsuche verglichen.
- **Jede Aufgabe ist selbst ein Test:** Die richtige Antwort ist bewiesen (oder als Ablauf fest), jede andere bekommt ein
  Urteil und einen Grund, und jede genannte Folge lässt sich auf dem Brett spielen.
- Kapitel 4 und 5 einmal mit dem starken Modell b18 gegengeprüft.
- Codex und DeepSeek lesen die Aufgaben gegen. Die letzte Prüfung macht der Nutzer (1 Dan) und am besten jemand, der noch
  nie gespielt hat.

## Stand (17.12.2026)

Alle fünf Kapitel gebaut (der Nutzer nach Kapitel 1: „Ist bisher ganz gut“, „du kannst die anderen Features auch noch
bauen“). Gegengelesen von DeepSeek (alle 28 Stellungen nachgespielt) und Codex (Code), Befunde behoben. Am 17.12.2026
mit `master` zusammengeführt und als Desktop 0.4.19 veröffentlicht (mit Menü-Schalter und Maskottchen). Offen:
Übersetzungen in die neun Sprachen.

Bewusst so gelassen: Ein Zug weit weg vom Bereich (3-4 bis 3-8) bekommt den Grund des Bereichs – der Rechner beweist ihn
auch dann, weil die Steine außen als sicher gelten. „Seki“ meldet der Rechner nicht mehr, sondern „unklar“.

## Reihenfolge

1. Beide Rechner und Zug-Erklärer mit Tests, noch ohne Seite.
2. Seite mit Kapitel 1 – **Halt: der Nutzer probiert es aus**, bevor der Rest entsteht.
3. Kapitel 2 und 3. 4. Kapitel 4 und 5 mit KataGo. 5. Feinschliff, Übersetzungen, README, dann zusammenführen.

## Dem Bauenden überlassen
Dateischnitt, Suchverfahren des Rechners, genaue Stellungen und Formulierungen, Übergänge und Farben (nur Variablen aus
`app.css`, alle vier Designs, `docs/neubau-regeln.md`).

## Später: Übungspartie (Weg B, nicht entschieden)
Der eigentliche Aufwand wäre, KataGo **schwächer** zu machen: Auch das kleine Modell schlägt jeden Anfänger. Möglich wären
sehr wenige Visits mit Zufall unter den ersten Zügen (spielt stark und macht dann unsinnige Fehler) oder KataGos
Human-SL-Netz, das Menschen einer Spielstärke nachahmt (eigene Datei, Größe und Eignung für den Worker ungeprüft).
