# Go lernen – Ausbau (17.12.2026)

Status: Entwurf, vom Prüfer gelesen (17.12.2026), noch nicht freigegeben. Worktree `shinkgs-lernen-ausbau`, Branch `feature/go-lernen-ausbau` (von
`master`, enthält den fertigen Kurs aus Desktop 0.4.19). Grundlage und alle Regeln des Kurses: `docs/plan-go-lernen.md` –
dieser Plan ergänzt ihn nur.

## Wozu

Nutzer (17.12.2026): „Viele verstehen nicht, was eine lebende Gruppe ist. Also mindestens zwei Augen. Oder allgemein,
dass man Steine raussprengen kann, die nur ein Auge haben.“ Und: „dass man die Steine, die man gefangen hat, ins
gegnerische Gebiet später setzt. Da fehlen meiner Meinung nach auch noch Beispiele.“ Es soll „klein und groß gut
verstehen“. Dazu (Nutzer): am Schluss Brettstellungen, an denen ein Anfänger mehrere Übungen selbst löst.

**Gelungen ist es, wenn** jemand ohne Vorwissen selbst eine Gruppe mit einem Auge vom Brett nimmt, ausprobiert, dass es
bei zwei Augen nicht geht, gefangene Steine am Ende ins gegnerische Gebiet legt und eine fast fertige 9×9-Partie bis zum
Ergebnis bringt – und kein Satz falsch ist. (Mein Vorschlag.)

### Was heute fehlt (Befund im Code)

- Die Bausteine stehen einzeln da: 2-3 (Punkt ohne Freiheit ist verboten), 2-4 (außer man fängt dabei), 3-1 (Auge),
  3-2 (zwei Augen leben – nur als Ja/Nein-Frage). Niemand fängt selbst eine Gruppe mit einem Auge, niemand probiert aus,
  dass es bei zwei Augen verboten ist. Es wird gesagt, nicht erlebt.
- Gefangene: 4-5 zählt sie nur als Plus zum eigenen Ergebnis. Dass man sie am echten Brett ins gegnerische Gebiet legt
  und tote Steine genauso dorthin wandern, zeigt keine Aufgabe.
- Der Kurs endet mit Kapitel 5 (13×13, Einfluss). Es gibt keine Stelle, an der man Gelerntes gemischt anwendet.

### Was der Nutzer festgelegt hat

- Mehr Beispiele zu Leben (zwei Augen, Gruppen mit einem Auge fangen) und zu Gefangenen im gegnerischen Gebiet.
- Für Jung und Alt.
- Ein Abschluss mit Brettstellungen, an denen man mehrere Übungen löst.
- Zusammengestellt aus meinem Vorschlag und drei Analysen, die der Nutzer eingebracht hat; „Ja, schreib den Plan auf“
  auf den Vorschlag: 3 Aufgaben in Kapitel 3, 2 in Kapitel 4, neues Kapitel 6 mit Mischrunde, Stufen und Abschlussprüfung.

### Nicht dabei

Treppe/Leiter (neues Thema, `chase.ts` könnte sie beweisen – später), Seki, chinesische Zählung, Ausschnitte aus den
19×19-Klassikern, Übungspartie gegen KataGo (Weg B bleibt offen), Bestenliste, Zertifikat.

### Was es nicht werden darf

- Ein Satz, der nur meistens stimmt. Beispiel aus einer Analyse, bewusst NICHT übernommen: „Ein gefangener Stein zählt
  doppelt – ein Punkt für dich, einer weniger für den Gegner.“ Falsch: Er bringt +1 für dich ODER −1 für den Gegner;
  ins gegnerische Gebiet legen ist nur der andere Weg zum selben Ergebnis.
- Eine Frage nach dem „besten Zug“ in einer offenen Stellung – das kann nur KataGo schätzen, nicht beweisen.
- Ein Tipp, der die Lösung verrät, bevor man es versucht hat. Ein strafender Ton („falsch!“) gegenüber Kindern.
- Eine Mischrunde, die man nicht verlassen kann, oder Pflicht-Wiederholungen.

## Wege (wie die Beispiele in den Kurs kommen)

- **A – feste Aufgaben in den Kapiteln:** jeder sieht sie, der Kurs wird länger (28 → 37).
- **B – „Noch ein Beispiel“ nur auf Wunsch:** mehr Übung für den, der sie braucht, der Kurs bleibt kurz.
- **Gewählt: A für das, was man zum Verstehen braucht (Kapitel 3 und 4, die vier Karten in Kapitel 6), B für die vielen
  Beispiele (Mischrunde aus einem Vorrat).** Grund: Das Verstehen darf niemand überspringen, die Menge an Übung soll sich
  niemandem aufdrängen.

## Kapitel 3 – drei neue Aufgaben (7×7)

Reihenfolge im Kapitel: 3-1 Auge · **A** · **B** · 3-2 · 3-3 · **C** · 3-4 … (die Nummern in der Übersicht ergeben sich
aus der Reihenfolge; die Kennungen der alten Aufgaben bleiben, damit der Fortschritt erhalten bleibt).

- **A „Ein Auge reicht nicht“:** eine weiße Gruppe mit genau einem Auge und zwei Freiheiten außen. Du spielst Schwarz:
  erst die zwei Freiheiten außen zumachen, zuletzt ins Auge – die ganze Gruppe kommt vom Brett. Setzt du zu früh ins
  Auge, ist der Zug verboten, und der Satz sagt warum, mit der Zahl im Augenblick des Zuges: „Zu früh: Dein Stein hätte
  dort keine Freiheit, und die weißen Steine haben außen noch 2 (bzw. 1).“ Die Leuchtpunkte zeigen jeweils die verbliebenen Freiheiten der weißen Gruppe. Am Ende:
  „Ein Auge ist am Schluss nur noch eine Freiheit. Wer sie füllt, fängt die Gruppe.“
- **B „Zwei Augen: kein Weg hinein“:** dieselbe Form mit zwei getrennten Augen, außen schon alles zu. Du versuchst das
  eine Auge – verboten; das andere – verboten. Satz: „In jedes Auge allein darfst du nicht, und beide auf einmal geht
  nicht. Deshalb lebt die Gruppe für immer.“ Danach erst 3-2 (die Frage „Lebt sie?“ ist dann Wiederholung, keine
  Behauptung mehr).
- **C „Lebt sie?“ – drei kleine Gruppen auf einen Blick:** zwei echte Augen / ein Auge / ein echtes und ein falsches
  Auge, je am Rand oder in der Ecke. Die Frage nennt, wer am Zug ist („Weiß ist am Zug“); jede Antwort ist für genau diese
  Lage bewiesen (bei einem Auge oder einem falschen Auge kann es sonst davon abhängen, wer zuerst setzt). Zu jeder Gruppe „lebt“ oder „ist tot“ antippen; danach spielt „Zeig es mir“ bei den
  toten Gruppen das Fangen vor.

## Kapitel 4 – zwei neue Aufgaben (9×9)

Regel (japanische Zählung, wie im Kurs): Am Ende kommen tote Steine vom Brett und gelten als gefangen; alle Gefangenen
legt man ins Gebiet des Gegners, dann zählt man die freien Punkte. Das gibt denselben Vorsprung wie „Gebiet plus
Gefangene“ (4-5).

- **D „Wohin mit den Gefangenen?“ (nach 4-3):** eine fertige Stellung, Schwarz hat 3 Steine gefangen (neben dem Brett als
  kleine Steine wie im Partiefenster). Du tippst für jeden auf einen freien Punkt im weißen Gebiet; die Zahl „Weiß: N
  Punkte Gebiet“ schrumpft bei jedem Stein um eins. Ein Punkt außerhalb des weißen Gebiets wird abgelehnt mit Grund.
- **E „So zählt man am echten Brett“ (nach 4-5):** Endstellung mit je einem toten Stein in beiden Gebieten und Gefangenen
  auf beiden Seiten: tote Steine antippen (sie wandern zu den Gefangenen des anderen), alle Gefangenen einräumen, Rest
  zählen, mit Komi den Sieger nennen. Zum Schluss steht daneben die Rechnung aus 4-5 („Gebiet plus Gefangene“) mit
  demselben Vorsprung.

## Kapitel 6 „Jetzt selbst“

### Übersicht

Vier Karten, je mit kleiner Brettvorschau, der Frage und „Offen“/„Gelöst“; darunter „Alles gemischt“. Auf dem Handy
untereinander.

1. **Fangen oder retten? (7×7):** zwei Gruppen in Gefahr, ein Zug; Weiß antwortet.
2. **Kann diese Gruppe leben? (7×7):** eine Gruppe am Rand mit Platz für zwei Augen, den teilenden Punkt finden. Danach
   dieselbe Form an einer anderen Seite (gedreht, wieder am Rand, nicht in der Ecke – dort ist weniger Platz für Augen).
   Jedes der beiden Bretter wird eigens bewiesen.
3. **Noch setzen oder passen? (9×9):** zwei fast fertige Bretter; auf einem ist eine Lücke, durch die Weiß eindringt, auf
   dem anderen ist alles zu. Erst wählen, auf welchem noch ein Zug nötig ist, dann ihn dort setzen.
4. **Abschlussprüfung: eine fast fertige 9×9-Partie bis zum Ergebnis** (Nutzer 17.12.: Variante C, „gemischt“):
   - *Frei:* Grenzen schließen in beliebiger Reihenfolge, Weiß antwortet mit festen, je Lage hinterlegten Zügen (nicht
     KataGo – so ist jeder Endstand vorab geprüft). Ein erlaubter Zug, der Punkte verschenkt (z. B. ins eigene Gebiet),
     bekommt einen kurzen Hinweis und lässt sich zurücknehmen. Beide passen.
   - *Fest:* tote Steine antippen – geprüft werden die Steine, die am Ende wirklich noch liegen (ein unterwegs gefangener
     Stein ist schon bei den Gefangenen); Gefangene ins gegnerische Gebiet einräumen; den Rest zählen; mit Komi den
     Sieger nennen.
   - Alle erlaubten Endstände (jede Reihenfolge der Grenzen) samt toten Steinen werden vorab im Test durchgespielt;
     gezählt wird nach dem Abräumen der toten Steine.

Die vier Karten zählen zum Fortschritt des Kurses (dann 37 Aufgaben).

### „Alles gemischt“

- Eine Runde: 5 Stellungen aus einem Vorrat von etwa 30, höchstens eine Zählaufgabe, ohne vorher zu sagen, welches
  Thema. „Noch eine Runde“ zieht neue.
- Themen im Vorrat (nur, was ohne KataGo beweisbar ist): fangen, aus dem Atari retten, verbinden, trennen, Gruppe retten
  (zwei Augen), Gruppe töten, Grenze schließen, Gebiet zählen (mit Gefangenen). Nicht: Ko (fester Ablauf, kein Rätsel),
  Einfluss und Umzäunen (Kapitel 5, 13×13).
- Drei Stufen, je Stellung festgelegt: **leicht** (ein Zug, 7×7; zählen: Gebiet einer Farbe), **mittel** (Weiß
  antwortet, zwei Züge; zählen: mit Gefangenen), **schwer** (9×9, Leben und Tod; zählen: mit Gefangenen und Komi). Wahl
  vor der Runde, Vorgabe leicht.
- Gelöst heißt: richtige Antwort ohne „Zeig es mir“ – auch nach einem Fehlversuch und mit Tipp (die Zusammenfassung nennt
  „ohne Tipp“ eigens). Verpasst heißt: verlassen oder „Zeig es mir“ benutzt.
- Verpasstes zuerst, in seiner eigenen Stufe. Gespeichert wird je Stellung das letzte Ergebnis mit Zeitpunkt; „Meine
  Daten“ nimmt beim Zusammenführen je Stellung das neuere (eine auf einem anderen Gerät gelöste Stellung kommt nicht
  wieder).
- Hilfen bleiben da: „Tipp“ (markiert den entscheidenden Bereich) und „Zeig es mir“. Das Maskottchen sagt dazu, ob es
  ohne Tipp ging.
- Zum Schluss: „4 von 5 geschafft, 3 ohne Tipp“, die nicht gelösten als Liste mit „Nochmal ansehen“, dann „So geht es
  weiter“ (Klassiker unter Nachspielen, Spielen auf KGS). Kein Zertifikat.
- Die Runde zählt nicht zum Fortschritt des Kurses (kein Druck, nie „unfertig“ durch Pech beim Ziehen).

## Für Jung und Alt

- „Zeig es mir“ in den neuen Aufgaben **Zug für Zug per Tippen** („Nächster Zug ›“), nicht automatisch – wer langsam liest,
  verpasst nichts. Die alten Aufgaben bleiben, wie sie sind.
- Eine kurze Frage je Brett, die entscheidenden Punkte leuchten, Gefangene als kleine Steine neben dem Brett.
- Kein Fachwort vor seiner Erklärung (wie bisher, `words`/`USES`/`explains`).

## Einbau

- Neue Aufgaben als Daten in `app/src/lib/model/learn/tasks.ts`, Texte in `i18n/de|en/learn.ts`.
- Neu nötig: (1) Schritte, die bei einem zu frühen Zug ins Auge mit eigenem Satz ablehnen und am Ende das Fangen der Gruppe
  zeigen (A, B). (2) Eine Aufgabenart „Gefangene einräumen“ mit zählendem Gebiet (D, E, Prüfung). (3) Mehrere kleine
  Gruppen je mit eigener Antwort (C). (4) Kapitel 6 mit Kartenübersicht, Mischrunde und Zusammenfassung. (5) Der Vorrat als
  eigene Datenliste mit Stufe und Thema.
- Fortschritt: `gotv.learn` bekommt neben `done` je Stellung der Mischrunde das letzte Ergebnis mit Zeitpunkt; „Meine
  Daten“ führt zusammen (`mergeLearned`: `done` vereinigt, Runden-Ergebnisse je Stellung das neuere), ein alter Eintrag
  ohne das Feld gilt weiter.
- Lücke im heutigen Code (Prüfer, 17.12.): `territory()`, `openPoints()` und `isOver()` in `endgame.ts` zählen ein Gebiet
  mit einem toten Stein als niemandes – mit toten Steinen würde eine fast fertige Partie nie fertig, und Weiß spielte ins
  eigene Gebiet. 4-4 hat keine toten Steine, ist also heute nicht betroffen; die Prüfung braucht das.
- Wer den alten Kurs ganz gelöst hat, sieht danach „28 von 37“ und die neuen Aufgaben als „Neu“ markiert.
- Wiederverwenden: Brett, Zuglogik, `lifeSolver.ts`, `endgame.ts`, Maskottchen, Wort-Hilfe. Das Analyse-Werkzeug und seine
  Griffe bleiben unberührt.
- KataGo nur, wo es heute schon ist (4-4, Kapitel 5). Die Prüfung braucht es nicht (feste Antworten von Weiß), läuft also
  auch während der eigenen KGS-Partie und offline.
- Texte Deutsch und Englisch; die neun Sprachen zusammen mit den noch offenen Kurstexten.

## Wie wir sicher sind, dass es stimmt

- Jede neue Aufgabe und jede Stellung des Vorrats ist ein Test (`judge.test.ts`): die richtige Antwort ist bewiesen
  (`lifeSolver.ts`, Bereich höchstens 9 Punkte, oder als fester Ablauf), jeder andere Punkt bekommt genau einen Grund, jede
  Zahl im Text (Gebiet, Gefangene, Ergebnis) wird nachgerechnet.
- **Jede Stellung einmal mit KataGo durchgerechnet** (Nutzer 18.12.2026: „die müssen alle durch KataGo durchgerechnet worden
  sein, sonst sind sie falsch“): ein Skript lässt KataGo (b18, mindestens 800 Visits, japanische Regeln, Komi wie in der
  Aufgabe) jede Ausgangsstellung, jede richtige Antwort und jeden festen Zug von Weiß bewerten. Weicht KataGo von unserer
  Antwort um mehr als einen Punkt ab, oder nennt es einen Zug, den die Aufgabe nicht kennt (z. B. ein Schnitt wie G8 in
  4-4), wird die Aufgabe geändert, nicht der Test. Die Werte stehen als Fixture im Repo, ein Test vergleicht.
  Dasselbe einmal für die 28 bestehenden Aufgaben, bevor die neuen dazukommen.
- Weiß wählt unter KataGos Vorschlägen den mit den meisten Punkten (`pickAnswer`), nicht den mit der höchsten
  Gewinnchance - bei 99 % verschenkte KataGo sonst Steine (Befund 4-4, 18.12.2026).
- Eigener Test, dass Einräumen und „Gebiet plus Gefangene“ in D, E und der Prüfung denselben Vorsprung ergeben.
- Ein Test, dass jede Runde höchstens eine Zählaufgabe hat und Verpasstes zuerst kommt.
- Codex und DeepSeek lesen die neuen Stellungen gegen. Die letzte Prüfung macht der Nutzer, am besten mit jemandem, der
  noch nie gespielt hat.

## Aufwand (geschätzt)

| Teil | Aufwand |
|---|---|
| Kapitel 3 und 4 ergänzen (5 Aufgaben) | ca. 1 Tag |
| Kapitel 6: Übersicht, Mischrunde, Zusammenfassung | ca. 1 Tag |
| Vorrat von etwa 30 geprüften Stellungen | ca. 1 Tag |
| Abschlussprüfung 9×9 | ca. ½ Tag |

## Reihenfolge

1. Kapitel 3 (A, B, C) – der Kern dessen, was der Nutzer vermisst; einzeln ansehen lassen.
2. Kapitel 4 (D, E).
3. Kapitel 6: Karten und Prüfung, dann Mischrunde mit Vorrat.
4. Gegenlesen (Codex, DeepSeek), dann der Nutzer.

## Dem Bauenden überlassen

Die genauen Stellungen (solange der Rechner sie beweist), wie viele Stellungen je Stufe, Aussehen der Karten und der
Gefangenen-Steine, Datenstrukturen und Namen, Zeitpunkt der Weiß-Antworten.
