# Was GoTV macht und wie es aufgebaut ist

Stand: 12.12.2026. Überblick für alle, die neu dazukommen. Entscheidungen mit Datum und Begründung stehen in
[`../AGENTS.md`](../AGENTS.md), die Funktionen mit Bildern in der [`../README.md`](../README.md).

## Was GoTV macht

| Bereich | Wofür |
|---|---|
| **Live, Kalender, Kanäle** | Go-Turniere mit offiziellem Stream und Brett daneben, Termine, Go-Kanäle |
| **Nachspielen** | eine Partie untersuchen: Varianten, KataGo, Gewinnkurve, Züge finden |
| **KataGo-Training** | aus vielen eigenen Partien lernen: Aufgaben, Wiederholung, Statistik |
| **Go lernen** | Kurs für Anfänger: 28 Aufgaben in fünf Kapiteln, ohne Anmeldung; im Menü abschaltbar |
| **Beobachten, Spielen, Chat, Suche** | vollständiger KGS-Client (nur Desktop-Apps) |

## Drei Auslieferungen, eine Oberfläche

```
                    app/  (Svelte 5, TypeScript, statisch gebaut)
                                   │
        ┌──────────────────────────┼───────────────────────────┐
        ▼                          ▼                           ▼
   Web-Version              Linux-Skript                 Release-Apps
   GitHub Pages             desktop/install.sh           Windows, macOS, Linux
   ohne KGS                 Chromium-Fenster             Tauri-Fenster
        │                   + goTV_local.py              + gotv-server (Rust)
        │                     127.0.0.1:8788               127.0.0.1:18788
        ▼                          └─────────────┬─────────────┘
   OGS, GitHub, Streams                          ▼
                                      KGS, OGS, GitHub, Streams
```

Einen Server im Internet hat GoTV nicht. Der **lokale Dienst** läuft nur auf dem eigenen Rechner. Es gibt ihn
zweimal, in Python und in Rust. Diese Wege sind gleich (Updates laufen verschieden: das Skript baut neu, die
Release-Apps verweisen auf den Download):

| Weg | Aufgabe |
|---|---|
| `/json/access` | leitet an KGS weiter (KGS erlaubt fremden Webseiten keinen direkten Zugriff) |
| `/kgs-sgf/games/…` | holt eine Partie aus dem KGS-Archiv und behält sie, wenn sie beendet ist |
| `POST /desktop/open-sgf-folder` | zeigt diesen Ordner im Dateimanager |
| alles andere | die gebaute Oberfläche |

Jede Anfrage muss an `127.0.0.1` oder `localhost` gerichtet sein, ein mitgeschickter `Origin` ebenso. Adressen
aus der Anfrage ruft der Dienst nie auf, nur feste Ziele und ein enges Muster für Partien.

## Aufbau der Oberfläche

```
KGS ──► KgsClient ──► AppActions ──► AppStore (ein Zustand) ──► Svelte-Seiten
 ▲      Abruf,        Folgeschritte    handleMessage             app.state
 └───── Sendeschlange                                            app.actions
```

- `app/src/lib/model/` – reine Logik ohne Oberfläche, mit Tests daneben.
- `app/src/lib/ui/` – Bausteine nach Bereich: `game/`, `chat/`, `user/`, `tv/`, `training/`, `board/`, `learn/`.
- `model/learn/` – Go lernen: Aufgaben (`tasks.ts`), Urteil (`judge.ts`), exakter Leben-und-Tod-Rechner
  (`lifeSolver.ts`); kein Satz über die Zukunft, den nicht der Rechner oder `chase.ts` beweist. KataGo nur als
  Schätzung in drei Aufgaben zu Gebiet und Einfluss. Plan und Regeln: `docs/plan-go-lernen.md`.
- `app/src/routes/` – eine Seite je Bereich.
- `windowLink.ts`, `windowFamily.ts` – mehrere Fenster, eine KGS-Verbindung.
- `channelGuard.ts` – das eine Tor für Anfragen an KGS-Kanäle (KGS beendet sonst die ganze Sitzung).

## KataGo

Läuft **im Browser** als Web Worker (`public/katago/`, aus Web KaTrain). Es gibt keinen KataGo-Dienst, und keine
Partie verlässt den Rechner.

- **Grafikkarte oder Prozessor:** WebGPU, sonst WASM. Unter Linux startet `desktop/launch-gotv` Chromium mit den
  nötigen Schaltern (AMD; `GOTV_GPU=1`/`0` erzwingt oder verhindert es).
- **Netz:** das kleine b6 ist dabei, ein stärkeres wie b18 lädt man von der Platte. Empfohlen wird es nur mit
  Grafikkarte (`model/gpu.ts`).
- **Ganze Partie:** erst jede Stellung nur mit dem Netz, dann die auffälligsten Züge mit echter Suche.

### Von der Partie zur Aufgabe

```
KGS-Archivliste ──► Auswahl ──► SGF vom Dienst ──► KataGo ──► höchstens 3 Aufgaben ──► Heute üben
(kommt bei der      beendet,    Ergebnis im        eigene     je Partie               Nochmal: bald wieder
 Anmeldung)         eigene      SGF geprüft        Fehler                             Sitzt: 1, 3, 7, 21, 60 Tage
```

`ui/training/trainingRun.svelte.ts` wertet eine Partie nach der anderen aus und speichert jede sofort. Der Lauf
beginnt nur mit einem Klick und endet, sobald eine eigene Partie beginnt. `ui/training/ownGames.svelte.ts` ist
die eine Stelle, die je Partie sagt: neu, ausgewertet oder mit einem anderen Netz ausgewertet.

### Fair Play

Die wichtigste Regel: **KataGo nie bei einer Partie, die noch läuft oder fortgesetzt werden kann.** Sie steht in
`model/game/fairPlay.ts` und wird mehrfach geprüft:
1. am KGS-Kanal (`isRunningMatch`),
2. in der Archivliste (`hasFinalScore`),
3. im SGF selbst (`isFinishedRecord`), bei jeder Partie aus dem KGS-Archiv. Ältere Aufgaben ohne diese
   Bestätigung prüft „Heute üben“ am Original; ohne Dienst bleiben sie gesperrt.

## Wo was gespeichert ist

| Ort | Inhalt |
|---|---|
| Browser-Speicher (`localStorage`, `gotv.*`) | Einstellungen, Lesezeichen, Varianten, Auswertungen, Aufgaben, Statistik |
| Browser-Datenbank (IndexedDB) | letzter KGS-Zustand, geladenes KataGo-Netz |
| Ordner `partien` auf der Platte | geholte, beendete KGS-Partien als SGF; GoTV löscht dort nie etwas |
| `~/.local/share/gotv/*.log` (Linux-Skript) | KGS-Protokoll und Fehler des Dienstes |

Der Browser-Speicher gehört zu Adresse **und Port**. Darum nimmt der Dienst möglichst immer denselben Port.
Ist er bei den Release-Apps belegt, nimmt GoTV einen freien und startet dort ohne die gespeicherten Daten.
„Meine Daten“ sichert die `gotv.*`-Einträge in eine Datei und führt sie beim Einspielen zusammen. Nicht dabei
sind rein örtliche Einträge (z. B. schon gemeldete Erinnerungen) und das KataGo-Netz.

Eine beendete KGS-Partie hat überall denselben Schlüssel, `url:/kgs-sgf/games/…`, gefunden über ihren Zeitstempel
im Archiv (`model/game/recordKey.ts`).

## Prüfen und veröffentlichen

- CI bei jedem Push: Typen, Lint, Tests in Chromium und WebKit, Python-Werkzeuge, Rust-Dienst. Danach geht
  `master` als Web-Version online.
- Desktop-Release nur mit einem Tag `desktop-vX.Y.Z`.
- Ohne echtes KGS ausprobieren: `sh tools/uebung.sh` (Übungs-KGS, `tools/fake_kgs.py`).
