# KataGo-Ausbau, Plan vom 12.12.2026

Aus drei Analysen (Claude, ChatGPT, DeepSeek), am Code geprüft. Der Nutzer will die Vorschläge von
Claude und ChatGPT umsetzen; kein Spielmodus gegen KataGo (gespielt wird auf KGS).

## Erledigt (12.12.2026)
1. Grafikkarte unter Linux (`desktop/launch-gotv`), Anzeige „Grafikkarte“/„Prozessor“.
2. „Mit KataGo analysieren“ und „Meine Partien auf KGS“ rechnen sofort (`?katago=1`).
3. Ausgewertete Partien in der Liste markiert („✓ ausgewertet · 3 Fehler von dir“), 50 statt 20 gemerkt.
4. Hinweis auf das starke Netz b18, nur wenn die Grafikkarte rechnet.
5. Kopf beim Nachspielen: zwei Knöpfe und „Mehr“. Dabei behoben: „Link kopieren“ gab für eigene
   KGS-Partien einen Link, den niemand öffnen kann.

## Als Nächstes, in dieser Reihenfolge
6. „Diesen Zug vergleichen“ für einen gesetzten Variantenzug (ChatGPT): Stellung vor dem Zug, dein
   Zug neben KataGos Empfehlung.
7. Ein Speicherschlüssel je KGS-Partie (ChatGPT): Partiefenster (`game:kgs-<id>`) und Archiv
   (`url:/kgs-sgf/…`) sollen Lesezeichen, Varianten und Auswertung teilen.
8. **KataGo-Training** als eigener Menüpunkt neben Nachspielen (Abschnitt unten). Enthält „Meine letzten
   10 Partien“ merken, Verlauf über Wochen und Fehler in „Heute üben“ (Claude, DeepSeek). Braucht Punkt 7.
9. Handy/Tablet: „Voriger/Nächster Fehler“ direkt unter dem Brett (ChatGPT).
10. Steuerung der Rechenaufträge aus `KataGoPanel` lösen (`kataGoSession.svelte.ts`; ChatGPT, DeepSeek).

## Stand 12.12.2026, mittags (Sitzung am Nutzungslimit beendet)

**Fertig:** Der Python-Dienst behält geholte beendete Partien (`desktop/sgf_store.py`,
`~/.local/share/gotv/partien/2026-12-09 littlet-andy1975.sgf`, nur mit endgültigem `RE`, höchstens 2000;
`GOTV_SGF_DIR`). `POST /desktop/open-sgf-folder` zeigt den Ordner im Dateimanager. Die Oberfläche nutzt
den Knopf noch nicht.

**Entscheidungen des Nutzers:** „Das soll alles unter KataGo-Training“ - Heute üben, gemerkte Stellungen,
Aufgaben erstellen, Statistik und „Ordner öffnen“; auch der 10-Partien-Bericht aus dem Profil zieht um.

**Nächste Schritte**
1. Rust-`gotv-server`: dieselbe Ablage und derselbe Ordner-Weg. Dazu prüfen: Er nimmt bei jedem Start einen
   freien Port, `localStorage` hängt aber am Port - in den Windows-/macOS-/Linux-Release-Apps gehen gemerkte
   Dinge dann vermutlich bei jedem Start verloren (aus dem Code geschlossen, nicht ausprobiert). Abhilfe:
   fester Wunsch-Port, sonst frei.
2. Ein Schlüssel je KGS-Partie (Punkt 7): über den Zeitstempel im eigenen Archiv `url:/kgs-sgf/…`, nur mit
   endgültigem Ergebnis und nie für eine laufende Kopie (sonst öffnete „Zuletzt nachgespielt“ sie mit KataGo).
3. `gotv.trainingGames`: je Partie nur Netz, Datum und Fehler (klein, reicht für 300 Partien in
   `localStorage` und ist damit in „Meine Daten“); höchstens 3 Aufgaben je Partie; von Hand gemerkte
   Stellungen dürfen nie von automatischen verdrängt werden.
4. Seite `/training` mit Menüpunkt; die Übung (`RepeatHeader` + `SgfReplayView repeat`) dorthin,
   `/nachspielen?wiederholen=1` leitet um. Netz vor dem Auswerten zeigen (jede Partie nur einmal).
   Worker-Gruppe nicht `training…` nennen: `cancelGroup('training')` bräche sie ab.

## KataGo-Training (Wunsch des Nutzers, 12.12.2026; Vorschlag ChatGPT und Claude)

Nachspielen ist für die einzelne Partie, KataGo-Training für das Lernen über viele eigene Partien.
Beide nutzen dieselben Auswertungen und Aufgaben.

**Seite**
- [ ] Eigener Menüpunkt „KataGo-Training“ neben „Nachspielen“; oben „Heute üben“, darunter die Phasen
      und „Aufgaben aus meinen Partien erstellen“.
- [ ] Drei Aufgaben pro Runde, gemischt oder nur Eröffnung / Mittelspiel / Endspiel.
- [ ] Statistik: in welcher Phase die meisten Punkte verloren gehen, Verlauf über Wochen.

**Aufgaben aus eigenen Partien**
- [ ] Knopf „Aufgaben aus meinen Partien erstellen“: die letzten 20 beendeten eigenen Partien, nie
      automatisch beim Start. Danach „2 neue Partien auswerten“.
- [ ] Jede Partie höchstens einmal von KGS holen, einzeln und mit Pause; SGF und Auswertung dauerhaft
      lokal speichern. Die Partieliste schickt KGS bei der Anmeldung ohnehin.
- [ ] Eine Partie, die GoTV schon vollständig hat (dort gespielt), ohne Abruf übernehmen.
- [ ] Fortschritt pro Partie, unterbrechbar, später weiter.
- [ ] Aus bestätigten eigenen Fehlern automatisch Aufgaben für „Heute üben“.

**Üben**
- [ ] Stellung unmittelbar vor deinem Zug; mehrere fast gleich gute Züge zählen als Treffer.
- [ ] Danach: dein damaliger Zug, die bessere Fortsetzung, Knopf „Zur Partie“.
- [ ] Falsch gelöst kommt früher wieder, Gelöstes seltener.

**Später**
- [ ] Ähnliche Stellung aus einer anderen Partie, wiederkehrende Motive (z. B. schwache Gruppe
      übersehen). Der Punktverlust allein sagt nicht, welches Motiv dahintersteckt.

**Schon da (wiederverwenden):** `MyGamesKataGo.svelte` (10 Partien, Phasen), `learningMoments.ts`
(Wiederholung nach 1, 3, 7, 21, 60 Tagen), `repeatSession.svelte.ts` (drei je Runde), `training.ts`
(Treffer bis 0,5 Punkte hinter dem besten Zug), `savedEvaluations.ts`.

**Beim Bau beachten**
- Fair Play: nur beendete Partien. Nicht beendete und vertagte nie.
- Speicher: SGFs und Auswertungen in IndexedDB, nicht in `localStorage` (dort nur rund 5 MB für alles).
  „Meine Daten“ sichert bisher nur `localStorage` - beim Bau entscheiden, ob die Aufgaben mit sollen.
- `files.gokgs.com/robots.txt` sperrt `/games/` für Crawler (`docs/agent-befunde.md`, 05.12.2026). Deshalb
  nur auf Klick, nur eigene Partien, nur die letzten 20, nie das ganze Archiv.
- Die Liste der gemerkten Stellungen fasst 100 Einträge; 20 Partien können mehr ergeben.
- Läuft eine eigene Partie, pausiert die Auswertung.

## Später oder klein (DeepSeek)
Übertragung nach Partieende direkt nachspielen; Zeitkurve aus `BL`/`WL` (der SGF-Leser überliest sie
heute); Brett als Bild kopieren; Tenuki-Wert.

## Nicht
- Gegen KataGo spielen (Nutzer, 12.12.2026).
- KataGo in laufenden KGS-Besprechungen: die Besprechung kann die Kopie einer laufenden Partie sein (Fair Play).
- „Weiterrechnen im Hintergrund anhalten“ (DeepSeek): gibt es seit dem 07.12.2026.
