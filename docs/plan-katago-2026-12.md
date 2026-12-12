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

6. Ein Speicherschlüssel je KGS-Partie (`model/game/recordKey.ts`).
7. **KataGo-Training** (Menüpunkt, `/training`): Aufgaben aus den letzten 20 eigenen Partien, Heute üben
   nach Phase, Statistik, „Zur Partie“, Ordner öffnen. Partien auf der Platte in beiden Diensten.
8. Release-Apps behalten ihre Einstellungen (fester Port 18788).

## Als Nächstes, in dieser Reihenfolge
1. „Diesen Zug vergleichen“ für einen gesetzten Variantenzug (ChatGPT): Stellung vor dem Zug, dein
   Zug neben KataGos Empfehlung.
2. Handy/Tablet: „Voriger/Nächster Fehler“ direkt unter dem Brett (ChatGPT).
3. Steuerung der Rechenaufträge aus `KataGoPanel` lösen (`kataGoSession.svelte.ts`; ChatGPT, DeepSeek).
4. KataGo-Training später: ähnliche Stellung aus einer anderen Partie, wiederkehrende Motive.

## KataGo-Training (Wunsch des Nutzers, 12.12.2026; Vorschlag ChatGPT und Claude)

Nachspielen ist für die einzelne Partie, KataGo-Training für das Lernen über viele eigene Partien.
Beide nutzen dieselben Auswertungen und Aufgaben.

**Seite**
- [x] Eigener Menüpunkt „KataGo-Training“ neben „Nachspielen“; oben „Heute üben“, darunter die Phasen
      und „Aufgaben aus meinen Partien erstellen“.
- [x] Drei Aufgaben pro Runde, gemischt oder nur Eröffnung / Mittelspiel / Endspiel.
- [x] Statistik: in welcher Phase die meisten Punkte verloren gehen, Verlauf über Wochen.

**Aufgaben aus eigenen Partien**
- [x] Knopf „Aufgaben aus meinen Partien erstellen“: die letzten 20 beendeten eigenen Partien, nie
      automatisch beim Start. Danach „2 neue Partien auswerten“.
- [x] Jede Partie höchstens einmal von KGS holen, einzeln und mit Pause; SGF und Auswertung dauerhaft
      lokal speichern. Die Partieliste schickt KGS bei der Anmeldung ohnehin.
- [x] Eine Partie, die GoTV schon vollständig hat (dort gespielt), ohne Abruf übernehmen.
- [x] Fortschritt pro Partie, unterbrechbar, später weiter.
- [x] Aus bestätigten eigenen Fehlern automatisch Aufgaben für „Heute üben“.

**Üben**
- [x] Stellung unmittelbar vor deinem Zug; mehrere fast gleich gute Züge zählen als Treffer.
- [x] Danach: dein damaliger Zug, die bessere Fortsetzung, Knopf „Zur Partie“.
- [x] Falsch gelöst kommt früher wieder, Gelöstes seltener.

**Später**
- [ ] Ähnliche Stellung aus einer anderen Partie, wiederkehrende Motive (z. B. schwache Gruppe
      übersehen). Der Punktverlust allein sagt nicht, welches Motiv dahintersteckt.

**Schon da (wiederverwenden):** `MyGamesKataGo.svelte` (10 Partien, Phasen), `learningMoments.ts`
(Wiederholung nach 1, 3, 7, 21, 60 Tagen), `repeatSession.svelte.ts` (drei je Runde), `training.ts`
(Treffer bis 0,5 Punkte hinter dem besten Zug), `savedEvaluations.ts`.

**Beim Bau beachten**
- Fair Play: nur beendete Partien. Nicht beendete und vertagte nie.
- Speicher (so gebaut): SGFs auf der Platte beim lokalen Dienst; je Partie ein kleiner Eintrag in
  `gotv.trainingGames` (12 Partien = 4 KB). Damit sind Aufgaben und Statistik in „Meine Daten“.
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
