# Das KataGo-Analysewerkzeug von GoTV – Prüfung und Vorschläge (DeepSeek, 05.12.2026)

Auftrag: `docs/analyse-prompt-katago.md` (Frage-Modus, read-only; nichts geändert).
Modell: DeepSeek V4 — `ai-ds` war nicht installiert, die Prüfung lief direkt im Repo mit
denselben Dateien. Stand-Pin: Worktree `shinkgs-baum`, Zweig `feature/katago-baum`, HEAD
`07f2eba` (enthält Spielbaum + KataGo-Äste; Hauptbaum `780d576`, beide Bäume sauber —
geprüft 18:20). Gelesen: alle 11 Dateien des Auftrags; von den zwei großen Dateien die
Skriptteile und die entscheidenden Template-Ausschnitte (`SgfReplayView.svelte` 1–300,
`KataGoPanel.svelte` 155–294 und 560–739). Dazu: das Worker-Bundle (Grep), die
web-katrain-README am gepinnten Commit a6a67d6 (Web-Abruf) für die Vorbild-Vergleiche.
Je Befund ist gekennzeichnet, was **belegt** (Code gelesen) und was nur **vermutet** ist.

---

## Rechenfehler und Stellen, an denen ein Spieler falsch belehrt werden kann

**R1 (belegt): Das Drill-Urteil mischt zwei verschiedene Maße.** `mistakeDrill.ts:39-48`:
Ein Zug, der unter KataGos Kandidaten steht, wird mit `listed.pointsLost` bewertet —
KataGos eigenem Maß, das gegen den **Stellungswert** misst. Ein Zug außerhalb der Liste
wird mit `best − after` bewertet — gegen den **besten Zug**. Die „best“-Schwelle ist
`pointsLost < 0,5` (Zeile 51). Trägt der beste Zug selbst ein `pointsLost` > 0,5
(kleines Netz, wenig Visits, Rauschen), wird genau dieser beste Zug als „gut“ statt
„so gut wie der beste“ beurteilt. Beispiel: `before.moves[0].pointsLost = 0,8`, der
Spieler spielt eben diesen Zug → gelistet → `pointsLost = 0,8` → Urteil „gut“, obwohl
es der beste Zug ist. **Vermutet:** die praktische Häufigkeit; der Maß-Mix ist belegt.
Fix: auch für gelistete Züge `pointsBehind(before.moves[0], listed, toMove)` verwenden
(ein Maß überall, `kataGoLabels.ts:42-45`).

**R2 (vermutet): „Bester Zug“ und alle Farbstufen hängen an der Worker-Reihenfolge,**
und die ist im App-Code ungeprüft. `KataGoEngine.ts:178-190` (`toAnalysis`) übernimmt
`payload.moves` unverändert; `kataGoLabels.ts:24-29` macht daraus Index 0 = „best“ und
`:100-113` nimmt `moves[0]` als Referenz für `pointsBehind`. Im Worker-Bundle liegt
u. a. ein Policy-absteigend-Sort (`sort((n,s)=>s.policy-n.policy)`); ob die `moves`-Liste
nach Gewinnchance sortiert ist, ist aus dem Minified-Bundle nicht sicher belegbar.
**Beispiel, das falsch belehren würde:** eine Stellung, in der der Policy-Favorit nicht
der stärkste Zug ist → Kreis „1/blau“ und alle Farbstufen aller Kandidaten stünden
falsch. Der Browser-Test des Bauers und der Screenshot des Nutzers sprechen dafür, dass
es heute stimmt — abgesichert ist es nicht. Fix: in `toAnalysis` defensiv nach
`scoreLead` absteigend sortieren (3 Zeilen) + Test mit absichtlich unsortiertem Fixture.

**R3 (belegt): PageUp/PageDown ist doppelt belegt.** `GameGraph.svelte:63-76` (neuer
Fenster-Handler: voriger/nächster Fehler) gegen `GameGraph.svelte:90-104` (fokussierte
Kurve: ±10 Züge, Vorbestand aus `b98953c`). Hat die Kurve den Fokus, feuern beide — der
±10-Sprung wird vom danach laufenden Fehler-Sprung überschrieben, ist also faktisch tot,
und ein Tastendruck navigiert zweimal. Aus der Vorprüfung bekannt, im Baum noch offen.

**R4 (belegt, klein): Die Bilanz klingt vollständiger, als sie ist.**
`gameSummary.ts:12-24` zählt nur die **bestätigten** Fehler (höchstens 10,
`VERIFY_CANDIDATES`, `KataGoEngine.ts:302`); die Einschränkung steht nur in der
Kurven-Legende. „Schwarz: 1 Fehler, zusammen 3,1 Punkte“ liest sich als Gesamtbilanz,
während die roten Striche in der Kurve weit mehr Kandidaten zeigen.

**R5 (belegt, trivial): `ownershipTotals` ist toter Code.** `ownership.ts:47-58`,
kein Produktions-Aufrufer (Grep über `app/src`).

**Gegenprobe — das stimmt** (gelesen): `pointsBehind`-Vorzeichen für Schwarz und Weiß
(`kataGoLabels.ts:42-45`, `:96-113`); Farbstufen-Grenzen ≤ 1 / ≤ 3 (`:24-29`); Ko und
Selbstmord beim eigenen Zug (`ReplayVariation.ts:195-215`, einfaches Ko, kein Superko —
dokumentiert); Gebietskarten-Schwellen 0,2 / 0,5 (`ownership.ts:19-21`); Vorzeichen in
`findMistakes` (`KataGoEngine.ts:635-637`) und `verifyMistakes` (`:550-558`).

---

## Vorschläge, nach Nutzen für Spieler geordnet

1. **Kandidaten defensiv sortieren (R2 absichern).** `toAnalysis` sortiert `moves` nach
   `scoreLead` absteigend. **Warum:** schützt Kreisfarben und Rang „1“ vor einer
   Worker-Reihenfolge, die nicht nach Stärke ist — die Kernanzeige des Werkzeugs.
   **Vorbild:** KaTrain listet Kandidaten nach Rang = Stärke. **Aufwand:** 0,5–1 h.
   **Risiko:** keins (bei schon sortierter Eingabe identisch). **Dateien:**
   `app/src/lib/model/KataGoEngine.ts`, Test.

2. **Positions-Cache für Analysen.** Die letzte Analyse je Stellung behalten (nodeId →
   Ergebnis, begrenzt z. B. 50; ungültig bei Zug-, Visits-, Netz- oder Regionsänderung);
   beim Zurückblättern erscheint sie sofort. **Warum:** der häufigste Weg beim Studieren
   ist Hin-und-herblättern — heute kostet jeder Rücksprung eine neue Suche (bis 30 s).
   **Vorbild:** web-katrain „per-position caching“ (README, gelesen), Lizzie/KaTrain.
   **Aufwand:** 2–3 h. **Risiko:** niedrig-mittel (Invalidierung sauber halten).
   **Dateien:** `app/src/lib/ui/tv/KataGoPanel.svelte` oder neues
   `app/src/lib/model/kataGoCache.ts`.

3. **Drill-Maß vereinheitlichen (R1).** Auch gelistete Züge über
   `pointsBehind(before.moves[0], listed, toMove)` bewerten. **Warum:** eine Messlatte
   für alle Urteile; kein „gut statt best“ durch pointsLost-Rauschen des besten Zugs.
   **Aufwand:** 0,5 h. **Risiko:** keins. **Dateien:**
   `app/src/lib/model/mistakeDrill.ts` + Test.

4. **„Nächsten Zug raten“ über die ganze Partie.** Modus, der Zug für Zug die Aufgabe
   stellt (Stellung zeigen, Zug setzen, Urteil) und am Ende eine Trefferquote nennt
   („14 von 30 Zügen gut oder besser“). **Warum:** das stärkste Lernwerkzeug der
   Vorbilder; GoTV hat alle Bausteine (Stellung, Zug setzen, Urteil aus dem Drill).
   **Vorbild:** Sabaki „Guess the next move“, AI Senseis Bewertungsmodus.
   **Aufwand:** 3–5 h. **Risiko:** mittel (neuer Modus: Fortschritt, Abbruch).
   **Dateien:** neues `model/guessMode.ts`, `KataGoPanel.svelte`/`SgfReplayView.svelte`, i18n.

5. **Punkte-Kurve zusätzlich zur Gewinnkurve.** Umschalter Gewinnchance ↔ Punkte in
   `GameGraph` — die Werte liegen schon in `PositionEval.scoreLead`
   (`KataGoEngine.ts:286`). **Warum:** im Endspiel sind Punkte aussagekräftiger als
   Prozent. **Vorbild:** Lizzie und KaTrain zeigen beide Kurven. **Aufwand:** 1 h.
   **Risiko:** niedrig. **Dateien:** `app/src/lib/ui/tv/GameGraph.svelte`, i18n.

6. **Fehler, Kommentare und Lesezeichen im Spielbaum markieren.** Bestätigte Fehler-Züge
   rot umrandet im Baum; Knoten mit Kommentar/Notiz oder Lesezeichen tragen eine kleine
   Marke. **Warum:** man findet die wichtigen Stellen ohne Durchblättern.
   **Vorbild:** CGoban/Sabaki markieren Kommentare, Fox markiert Fehler. **Aufwand:**
   1–2 h. **Risiko:** niedrig. **Dateien:** `app/src/lib/ui/tv/GameTreeView.svelte`,
   `treeLayout.ts` (Merkmale je Zelle), `SgfReplayView.svelte` (Lesezeichen durchreichen).

7. **Spielbaum unter die volle Breite.** Der Baum sitzt heute im KataGoPanel in der
   300-px-Seitenspalte (`SgfReplayView.svelte:1046-1055`, `SIDE_MIN_WIDTH` Zeile 116);
   als eigene Zeile unter Brett und Spalte läuft ein 250-Züge-Baum ohne waagerechtes
   Scrollen. **Warum:** 14-Zoll-Bildschirm und Tablet. **Vorbild:** CGoban zeigt den
   Baum unten über die ganze Breite. **Aufwand:** 2–3 h. **Risiko:** mittel (Layout).
   **Dateien:** `SgfReplayView.svelte`, `KataGoPanel.svelte` (Baum herauslösen).

8. **Tastatur im Spielbaum.** Baum fokussierbar machen (heute `tabindex="-1"`,
   `GameTreeView.svelte:266`): ←/→ Hauptlinie, ↑/↓ zwischen Varianten an der
   Abzweigung, Enter springt. **Warum:** Sabaki und CGoban wechseln Varianten mit
   Pfeiltasten; GoTV ist im Baum mauspflichtig — auch ein Barrierefreiheitsthema.
   **Aufwand:** 2–3 h. **Risiko:** niedrig-mittel (Kollisionen mit Brett-Tasten).
   **Dateien:** `app/src/lib/ui/tv/GameTreeView.svelte`.

9. **PageUp/PageDown-Konflikt auflösen (R3).** ±10 Züge aus der Kurve entfernen (der
   Slider deckt das ab) oder andere Tasten für den Fehler-Sprung wählen. **Warum:** eine
   Taste, zwei Bedeutungen je nach Fokus. **Aufwand:** 0,5 h. **Risiko:** keins.
   **Dateien:** `app/src/lib/ui/tv/GameGraph.svelte`.

10. **Bilanz ehrlich beschriften (R4).** „unter den 10 auffälligsten Zügen“ direkt an
    die Bilanz. **Aufwand:** 0,5 h. **Risiko:** keins. **Dateien:** i18n,
    `GameGraph.svelte`.

11. **Weiterrechnen pausiert bei verstecktem Tab.** `document.visibilitychange` hält den
    Stufen-Loop an und setzt ihn (auf Wunsch) fort. **Warum:** sonst rechnet der Lüfter
    weiter, wenn man in einen anderen Tab wechselt. **Aufwand:** 0,5–1 h. **Risiko:**
    niedrig. **Dateien:** `KataGoPanel.svelte` bzw. neues Modul.

12. **„Zug bewerten“ nicht 30 s stumm warten lassen.** Der Worker arbeitet Anfragen
    nacheinander ab; ein Klick während einer laufenden Stufe wartet bis zum Ende von
    `MAX_ANALYSIS_MS` (30 s, `KataGoEngine.ts:18`). Vorschlag: kürzere Frist für
    interaktive Anfragen oder den Status „wartet auf die laufende Analyse“ zeigen.
    **Warum:** ein Klick ohne Rückmeldung wirkt tot. **Aufwand:** 1–2 h. **Risiko:**
    mittel (Worker-Interface). **Dateien:** `KataGoEngine.ts`, `KataGoPanel.svelte`.

13. **KataGoPanel aufteilen (1.070 Zeilen).** Kandidatenliste, Drill-Block und
    Einstellungszeile als eigene Komponenten; der Weiterrechnen-Loop als reine
    Steuerlogik nach `model/` mit eigenen Tests; den Baum herausholen (siehe 7).
    **Warum:** vier unabhängige Oberflächen in einer Datei — jede Änderung riskiert
    die anderen. **Aufwand:** 3–4 h. **Risiko:** mittel (reines Refactoring; die
    vorhandenen Tests decken). **Dateien:** `KataGoPanel.svelte` →
    `ui/tv/KataGoCandidates.svelte`, `ui/tv/DrillPanel.svelte`,
    `model/kataGoContinue.ts`.

14. **SgfReplayView aufteilen (1.491 Zeilen).** Seitenleiste (Lesezeichen, Teilen,
    Fortsetzen) und Lade-/Fehlerzustände als Bausteine; der Öffnen-Ablauf
    (`showTree`/`loadUrl`/Fortschritt, Zeilen 197–300) nach `model/replayOpen.ts` mit
    eigenen Tests. **Warum:** gleiche Wartbarkeitsrechnung; die Logik ist heute nur
    über die Komponente testbar. **Aufwand:** 3–4 h. **Risiko:** mittel.
    **Dateien:** `SgfReplayView.svelte`, neues `model/replayOpen.ts`.

15. **Gebietskarte: Punkte je Seite anzeigen oder toten Code entfernen (R5).** Entweder
    „Schwarz ≈ 58 · Weiß ≈ 52“ (ohne Komi, mit Hinweis) unter der Karte — oder
    `ownershipTotals` löschen. **Vorbild:** KaTrain zeigt den Punktestand zur
    Ownership. **Aufwand:** 0,5–1 h. **Risiko:** keins. **Dateien:** `ownership.ts`,
    `KataGoPanel.svelte`.

**Nicht aufgenommen:** Gegen KataGo im Browser spielen (web-katrain bietet das mit
Rangwahl) — ein eigener Spielmodus, kein Analysewerkzeug; als eigener Auftrag prüfen.

---

## Die drei, mit denen ich anfangen würde

1. **Nr. 1 – Kandidaten sortieren.** Eine Stunde, die die Kernanzeige (Kreisfarben,
   „1“) gegen falsche Belehrung absichert — der einzige Punkt, an dem heute eine
   ungeprüfte Annahme in die Farben einfließt.
2. **Nr. 3 – Drill-Maß vereinheitlichen.** Ein belegter Maß-Mix, eine halbe Stunde,
   mit Test — der klassische „falsch belehrt“-Fall in einem Lernwerkzeug.
3. **Nr. 2 – Positions-Cache.** Der größte spürbare Gewinn beim täglichen Nachspielen:
   Zurückblättern zeigt sofort Ergebnisse statt bis 30 s zu suchen; das Vorbild
   (web-katrain) macht es genauso.
