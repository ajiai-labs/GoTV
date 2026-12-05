# Prüfauftrag: das KataGo-Analysewerkzeug von GoTV (für DeepSeek)

Stand: 05.12.2026. Gedacht für DeepSeek V3 über Aider (`ai-ds`), im Frage-Modus, damit nichts
geändert wird. Den Ordner nehmen, in dem der neueste Stand liegt: solange Spielbaum und
KataGo-Äste noch nicht übernommen sind, der Worktree `~/Projekte/aktiv/shinkgs-baum`, danach
`~/Projekte/aktiv/shinkgs`.

```bash
cd ~/Projekte/aktiv/shinkgs-baum
ai-ds --read AGENTS.md \
  --read app/src/lib/ui/tv/KataGoPanel.svelte \
  --read app/src/lib/ui/tv/SgfReplayView.svelte \
  --read app/src/lib/ui/tv/GameTreeView.svelte \
  --read app/src/lib/ui/tv/GameGraph.svelte \
  --read app/src/lib/model/KataGoEngine.ts \
  --read app/src/lib/model/kataGoLabels.ts \
  --read app/src/lib/model/treeLayout.ts \
  --read app/src/lib/model/gameSummary.ts \
  --read app/src/lib/model/mistakeDrill.ts \
  --read app/src/lib/model/ownership.ts \
  --read app/src/lib/model/ReplayVariation.ts
```

In Aider zuerst `/ask` eingeben, dann den Text unten ab „Du bist …“ einfügen. Weitere Dateien
bei Bedarf mit `/read-only <pfad>` dazugeben (z. B. `app/src/lib/ui/Board.svelte`,
`app/src/lib/ui/tv/kataGoNet.svelte.ts`, `app/src/lib/model/kataGoNet.ts`,
`app/src/lib/ui/tv/kataGoBoardValues.svelte.ts`, `app/src/lib/model/myGames.ts`).

---

Du bist ein erfahrener Go-Spieler (Dan-Niveau) und Entwickler, der KaTrain, Lizzie, Sabaki, AI
Sensei und das Analysewerkzeug von Fox gut kennt. Prüfe das KataGo-Analysewerkzeug von GoTV und
schlage vor, was besser werden kann. **Ändere keine Dateien** und schreibe keinen Code, nur die
Analyse.

## Was das Werkzeug ist

GoTV ist eine Go-App (Svelte 5 + TypeScript, `app/`). Beim Nachspielen beendeter Partien läuft
KataGo **im Browser** (Web Worker aus Web KaTrain, TensorFlow.js mit WebGPU/WASM, kleines Netz
b6 mitgeliefert, stärkeres Netz per Datei ladbar und im Browser gespeichert). Kein Server.

Vorhanden (Details in `AGENTS.md`, Abschnitt „KataGo im Browser“ und folgende):
- 5 beste Züge mit Gewinnchance und Vorsprung **für die Seite am Zug** als farbige Kreise auf dem
  Brett (blau bester, grün ≤ 1 Punkt schlechter, gelb ≤ 3, rot mehr) und als Liste.
- Erwartete Folge beim Zeigen auf einen Vorschlag; „Variante legen“.
- Partiezug violett umrandet und eigens bewertet, wenn er kein Vorschlag war.
- Klick aufs Brett: Zug setzen / Zug bewerten / Bereich wählen (Suche nur in einer Region).
- Gebietskarte (Ownership), Weiterrechnen (Visits in Stufen bis 12.800, Suchbaum wird
  weiterverwendet).
- „Ganze Partie auswerten“: Gewinnkurve aus dem Netz ohne Suche, dann die 10 auffälligsten Züge
  mit Suche nachgerechnet; Liste der Fehler, Bilanz je Spieler (nur bestätigte Fehler),
  Sprung von Fehler zu Fehler, Fehler-Drill (Stellung vor dem Fehler als Aufgabe).
- Spielbaum unter dem Brett (Partie oben, Varianten darunter, Klick springt), KataGos Vorschläge
  als farbige Äste im Baum, Höhe ziehbar, Steine zoombar.
- „Meine letzten 10 Partien mit KataGo“ (Fehler nach Eröffnung/Mittelspiel/Endspiel).

## Bekannte Tatsachen - bitte nicht neu „entdecken“

- KataGos `pointsLost` misst gegen die Bewertung der Stellung, nicht gegen den besten Zug.
  GoTV rechnet deshalb `pointsBehind` (Vorsprung der Seite am Zug gegen den besten Zug).
- Das Netz ohne Suche überschätzt in Kämpfen die Seite am Zug, die Werte springen Zug um Zug
  (EM-Finale 2026, Züge 150-155: 38, 13, 43, 15 Punkte). Deshalb keine Durchschnittswerte über
  alle Züge aus der Kurve.
- Der Worker arbeitet Anfragen nacheinander ab; deshalb rechnet „Weiterrechnen“ in Stufen.
- `winRate`/`scoreLead` des Workers sind aus Sicht Schwarz.

## Feste Grenzen - schlage nichts davon vor

- **Fair Play:** keine KI-Hilfe (KataGo) bei laufenden Partien, auch nicht verzögert oder als
  Option. „Ergebnis schätzen“ beim Beobachten (auch in der Brettübersicht/im Mannschaftskampf)
  ist dagegen **erlaubt und gewollt** - keine KI, dieselbe Zählhilfe wie bei KGS/CGoban; sie
  fehlt nur in der eigenen laufenden Partie. Das ist kein Befund.
- Kein eigener Server, keine Konten, kein Tracking; alles im Browser oder in den lokalen
  Desktop-Servern.
- Keine Abhängigkeit, die zur Laufzeit Dateien von fremden Servern lädt (das Netz kommt aus der
  App oder vom Nutzer).

## Was ich wissen will

1. **Richtigkeit:** Stimmen die Rechnungen? Vorzeichen (Seite am Zug vs. Schwarz),
   `pointsBehind`, Farbstufen (`moveTone`), Fehlerauswahl (`findMistakes`, Nachrechnen),
   Bilanz, Drill-Urteile, Gebietskarte (Schwellen 0,2 / 0,5), Ko-/Selbstmordprüfung bei eigenen
   Zügen. Wo kann ein Spieler falsch belehrt werden?
2. **Was fehlt im Vergleich** zu KaTrain, Lizzie, Sabaki, AI Sensei und Fox - nur, was für das
   Lernen aus eigenen und Profipartien wirklich hilft. Für jeden Vorschlag: wo es das Vorbild so
   macht.
3. **Bedienung:** Was ist unklar, zu voll, zu klein (Bildschirme ab 14 Zoll, Tablets), schlecht
   per Tastatur bedienbar? Wie würde ein Kyu-Spieler das Werkzeug verstehen?
4. **Spielbaum:** Anordnung (`treeLayout.ts`), Bedienung (Klick, Tastatur, Zoom), KataGo-Äste.
   Was fehlt gegenüber CGoban und Sabaki (z. B. Varianten mit Pfeiltasten wechseln, Kommentare
   und Lesezeichen markieren, Fehler im Baum zeigen)?
5. **Leistung:** Was ist im Browser unnötig langsam oder rechnet doppelt (Analyse beim
   Blättern, Bewerten des Partiezugs, Gesamtauswertung, Neuberechnung des Baums)?
6. **Wartbarkeit:** `SgfReplayView.svelte` hat rund 1.500 Zeilen, `KataGoPanel.svelte` rund
   1.070. Wie würdest du sie aufteilen, ohne Verhalten zu ändern? Welche Logik gehört in
   `model/` mit eigenen Tests?

## Form der Antwort (auf Deutsch)

- Höchstens 15 Vorschläge, nach Nutzen für Spieler geordnet, das Wichtigste zuerst.
- Je Vorschlag: **Was** (ein Satz), **Warum** (für wen, welches Vorbild), **Aufwand** (Stunden
  grob), **Risiko**, **betroffene Dateien** (Pfade).
- Kennzeichne bei jeder Aussage über den Code, ob du die Datei **gelesen** hast oder nur
  **vermutest**. Keine Behauptung über Code, den du nicht gesehen hast.
- Prüfe vor jedem Vorschlag in `AGENTS.md`, ob es ihn schon gibt; Vorhandenes nicht als neu
  vorschlagen.
- Fehler in den Rechnungen (Punkt 1) gesondert oben auflisten, mit Datei, Zeile und einem
  Beispiel, das den Fehler zeigt.
- Am Ende: die drei Vorschläge, mit denen du anfangen würdest, und warum.
