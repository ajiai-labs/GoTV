# GoTV

Eigenständige App `ajiai-labs/GoTV` (Wunsch 24.11.2026: nach außen als eigene App auftreten,
nicht als Fork - README, Seitenbeschreibung und Repo-Beschreibung entsprechend). Go-TV:
Übertragungen mit Brett neben dem Stream, Turnierkalender, Go-Kanäle, Nachspielen mit
KataGo; dazu vollständiger KGS-Client. Entstanden aus jkk/shinkgs (React 16, Flow,
react-scripts 3.4.1, SCSS); die Fork-Verbindung hat der Nutzer am 24.11.2026 gelöst
("Leave fork network"). `LICENSE.txt` (MIT, Justin Kramer) bleibt für den übernommenen
Code, der Herkunftshinweis steht in der README unter "Origin and license".
Oberfläche: Svelte 5 + TypeScript in `app/` - seit 25.11.2026 die einzige (Phase 6: die alte
React-App aus `src/` ist entfernt, die Web-Version unter https://ajiai-labs.github.io/GoTV/ ist
die neue App). **Pfade in den älteren Abschnitten unten:** `src/model/X.js` heißt jetzt
`app/src/lib/model/X.ts`, `src/util/X.js` → `app/src/lib/util/X.ts`, `src/ui/tv/X.js` →
`app/src/lib/ui/tv/X.svelte`; die alte Fassung steht in der Git-History (vor Commit 3ae1f06).

Ursprüngliche drei Bausteine:

1. **Live:** laufende Übertragungen mit Video und Brettern (KGS/OGS).
2. **Kalender:** Turniere mit Übertragung (YouTube/Twitch), Stream direkt in der App.
3. **Nachspielen:** SGF einer Profipartie laden und Zug für Zug durchgehen.

**Überblick über Aufbau, Dienste, KataGo und Speicherorte: `docs/architektur.md`.**

Referenz-Logik (Rust, funktioniert bereits): `~/Projekte/aktiv/Tiger-s-Mouth`
Nur LOGIK und Datenschemata übernehmen, portiert nach TypeScript (früher JavaScript/Flow).
Kein Rust-Code, keine Rust-Abhängigkeiten.

- `data/tournaments.json` → Kalender-Schema
- `crates/ui/src/tournaments.rs` → Kalender-View-Logik
- `crates/ui/src/chat_panel.rs` → extract_urls / normalize_url
- `crates/go-engine/src/sgf.rs` → SGF-Parser
- `crates/ui/src/sgf_review.rs` → SGF-Nachspiel-Logik

## Letzter Stand (01.01.2027)

**Erledigt (01.01.2027):** Desktop-Release **0.4.23** (Nutzer: „committen und pushen und taggen“). Enthalten: `CHANGELOG.md`. Gebaut von
Sonnet, geprüft von Opus; kein Codex-/DeepSeek-Review vor diesem Tag. Ungeprüft: „Genauer rechnen“ mit b18 auf der Grafikkarte, der
Partiechat nach Partieende an echtem KGS, die neuen Texte in den neun anderen Sprachen (fehlen, dort Englisch).

**Erledigt (29.12.):** Desktop-Release **0.4.22** (Nutzer: „kannst du Committen, pushen und taggen“). Enthalten: `CHANGELOG.md`.
Codex (`gpt-6.2-sol`), MiniMax M4 (beide: nicht abgenommen) und DeepSeek V4 Pro (abgenommen) prüften
`desktop-v0.4.21..2614b6b`; die bestätigten Befunde sind behoben (die Korrekturen selbst hat niemand gegengeprüft). Wichtigster:
KataGo rechnete beim Nachspielen auch während der eigenen Partie; jetzt sperrt `KataGoEngine.setLocked` (gesetzt in
`routes/+layout.svelte`) jede Rechnung an EINER Stelle - neue KataGo-Funktionen brauchen dafür nichts Eigenes.
Ungeprüft an echtem KGS: die laufende Partie nach der Anmeldung von Hand.
**Beendete Partie galt nach dem Neuladen als laufend (Bild des Nutzers, 29.12.):** KataGo blieb gesperrt, Updates ebenso. Der
beim Schließen gespeicherte Zustand (IndexedDB, asynchron) war von mitten in der Partie; die Kanal-Schranke (localStorage)
wusste es besser. Jetzt spielt `missedMessages` (`channelGuard.ts`) nach dem Laden nach, was fehlt, und der Zustand wird bei
`GAME_JOIN`/`GAME_OVER`/`UNJOIN` sofort gespeichert. Tests: `staleState.test.ts`.
**Logs 20.-29.12.:** KGS meldet nach rund einer Stunde ohne eigene Aktion ab (sechsmal, 60-61 Min. nach der letzten Anfrage;
`ROOM_NAMES_REQUEST` zählt nicht), rund 11 Min. vorher kommt `IDLE_WARNING`, das GoTV nicht auswertet. „Einmal sehr langsam“
(Nutzer, ohne Uhrzeit): kein KGS-Grund gefunden. **Keine Tests, Builds oder Browser-Läufe, während der Nutzer spielt**
(`kgs-protocol.log`: letzter `GAME_MOVE` ohne späteres `GAME_OVER` desselben Kanals).

**Partiechat doppelt nach Partieende (Bild des Nutzers, 31.12.):** KGS schickt während der Partie jede Chatzeile einzeln und beim
Partieende den ganzen Chat jedes Zugs noch einmal (belegt am gespeicherten Zustand in IndexedDB); GoTV hängte ihn an. Jetzt
entscheidet `readComment` (`model/game/comment.ts`): Enthält der Kommentar alle bekannten Zeilen in derselben Reihenfolge, ersetzt
er sie. Auch der Chat-Ton nutzt das. Grenze: Schreibt jemand als einzige Zeile eines Zugs zweimal direkt dasselbe, steht es bis
zum Partieende einmal da.

**Eigener Zug zwischen KataGos Vorschlägen (Wunsch des Nutzers, 01.01.2027; Plan mit MiniMax und DeepSeek, gebaut von Sonnet):**
Ein mit „Zug setzen“ gelegter Stein wird an der Stellung DAVOR bewertet (`RatedMoves.noteOwn`), die Zeile darüber und die
eingerahmte Zeile in der Liste kommen aus `mergeOwnMoves`/`ownMoveText` (`ui/tv/kataGoPanel.ts`). Ohne eigenen Zug steht dort immer
„Setz einen Stein aufs Brett“ (Nutzer: immer sichtbar). Mit eigenem Zug geht die Liste nach Punkten, KataGos Nummern bleiben, seine
Nummer 1 bleibt oben, bis eine vierfach tiefere Suche den eigenen Zug besser findet. Falle: Der Worker bricht JEDE Hintergrundsuche
ab, sobald eine neue Analyse der gezeigten Stellung kommt, auch in einer anderen Gruppe - darum rechnet `flush` erst nach KataGos
Antwort und wiederholt nach „canceled“, und „Weiterrechnen“ wartet (`ratingPending`). Nicht in Übungen, nicht im Fehler-Drill, nie bei
gesperrtem KataGo. Im Chromium mit echtem KataGo geprüft (Prozessor, rund 4 s); auf der Grafikkarte ungeprüft.

**KataGo neben dem Übungsbrett (Wünsche des Nutzers, 01.01.2027; geplant und geprüft von Opus, gebaut von Sonnet):** Der Kasten
„KataGo-Analyse“ (`training/TrainingKataGo.svelte`) steht rechts neben dem kleinen Brett, sobald dort mindestens 360 px frei sind
(`desk.kataGoBeside`; die Seite wird dafür breiter), sonst über die ganze Breite unter dem Brettmodul. Die Entscheidung rechnet mit der
Fensterbreite, nie mit der Seitenbreite, die aus ihr folgt - sonst springt er hin und her. Brett, Griffe und Partienliste bleiben, wie
sie sind (ausdrücklicher Wunsch). Er nutzt die Liste der Analyse (`KataGoMoveList`: `wide`, `showsLine`, `onPlay`); Brett und Kasten
verbindet `training/exerciseKataGo.svelte.ts`. KataGos Züge erscheinen mit der Lösung oder, mit Haken (`gotv.trainingKataGo`, Vorgabe
aus), nach jeder Antwort - dann zählt die Lösung als gesehen. Die Werte sind dieselbe Suche wie die Bewertung (`Training.analysis`).
- **„Genauer rechnen“** (`Training.deepen`, `tv/trainingDeepen.ts`): KataGos Vorschläge haben nur 4-46 Visits, der eigene Zug rund
  100. Jeder Zug wird einzeln mit 400 Visits gerechnet, alles erst am Ende auf einmal übernommen; spätere Klicks ebenso tief.
- **Gebietsvergleich und Weiterspielen** sind dieselbe Logik wie am großen Brett (`toggleSwing`, `continueWith`/`labMove`); die
  Laborzüge überstehen den Wechsel klein ↔ groß. Beim Weiterspielen zeigt der Kasten die Folge (`TrainingLabLine.svelte`).
- **Fehlerart** (`KeptMoment.kind`, feste Liste `MISTAKE_KINDS`): im Kasten gesetzt (`MistakeKinds.svelte`), Filter in der Liste links
  erst, wenn eine Aufgabe eine hat. Eine unbekannte Art fällt beim Einlesen weg, die Aufgabe bleibt.
Mit echtem KataGo auf dem Prozessor (b6) angesehen; auf der Grafikkarte mit b18 ungeprüft (dort dauert „Genauer rechnen“ spürbar).

**Erledigt (28.12.):** Desktop-Release **0.4.21** (Nutzer: „alles nach Main bringen und pushen und taggen“; „Main“ = `master`).
Enthalten: `CHANGELOG.md`. Kein Codex-/DeepSeek-Review vor diesem Tag. Ungeprüft an echtem KGS: Zählen üben, „Meine Fehler
üben“ direkt nach der Partie. Eine automatische tägliche Sicherung von „Meine Daten“ hat der Nutzer abgelehnt („braucht man
nicht unbedingt“; Anlass: `docs/agent-befunde.md`, Browser-Speicher verloren).

**Erledigt (19.12.):** Desktop-Release **0.4.20** (Nutzer: „Committen, pushen und taggen“, nachdem die Befunde behoben
sind; Tag `desktop-v0.4.20` auf `3fb5c23`). Vorher geprüft: Codex (11 Befunde, nichts kritisch, alle behoben in
`1598d19`: Länge der Bundesliga, Abo-Felder ohne Text, EGF-Kennung mit Stadt, Parallelturniere, Abo-Datei je Land, leerer
Kalender mit Komponente, Ende vor Beginn, Archivabrufe nacheinander, keine eigenen Partien, Eintrag ohne Weiß, Anhalten in
der Pause) und DeepSeek V4 Pro (1 Befund: das Abo verwirft, was die App verwirft, `3fb5c23`). MiniMax lief ins
Tarif-Limit (HTTP 429 nach 53 Anfragen) und lieferte nichts. Enthalten:
- Go lernen: Ausbau aus dem Worktree `shinkgs-lernen-ausbau` zusammengeführt (Freigabe des Nutzers), dazu „‹ Zurück“ /
  „Vor ›“ zwischen den Aufgaben und der G8-Fix in 4-4 (Abschnitt „Go lernen“: Gleichstand < 0,5 Punkte entscheidet die
  Kurslogik). Die geplante exakte Endspielrechnung (Minimax) ist damit nicht mehr nötig - wieder aufgreifen nur, wenn
  der Nutzer einen weiteren unlogischen Zug zeigt.
- Turniere in den eigenen Kalender (Google-Link, .ics, Abo) und die Länderauswahl (Abschnitte „Turniere in den eigenen
  Kalender“, „Länderauswahl im Kalender“); das Abo von `turniere.ics` hat der Nutzer in Google ausprobiert („funktioniert,
  denke ich“).
- Profil → Partien: Datum zuerst in einer Spalte; „Partien ins Training …“ und im Archiv-Dialog „Als Studienmaterial
  übernehmen“ (Abschnitt „Fremde Partien ins Training“);
  Namen unter „Gefolgte Spieler“ öffnen das Profil.
- KataGo-Modell: Systemvoraussetzungen, gemessen (Abschnitt „KataGo nur im Grafikspeicher …“ / Commit bc6705a).

**To-do / offen:**
1. Erledigt (19.12. nachmittags): alle Texte in den neun Sprachen (je ein Agent, maschinell, nicht gegengelesen; Go lernen
   als neue `<sprache>/learn.ts`, registriert in `<sprache>.ts`). Neue Texte brauchen weiter nur `de` und `en`.
2. Erledigt (28.12.2026): die 7 Befunde der Codex-Prüfung `41d11b4..desktop-v0.4.14`, jeder am Code bestätigt, mit Test:
   - Twitch-Antwort mit unlesbarer Zeit: solche Termine stehen in `unread` und bleiben, wie die Datei sie hat (keine Absage).
   - Was die neue events.json nicht mehr hat, kommt aus einer älteren Twitch-Antwort nicht zurück (`answer.file`). Grenze:
     ein Termin, den Twitch nannte, bevor er je in der Datei stand, bleibt bis zu 24 h (die Datei nennt keinen Zeitpunkt).
   - Startzeit mit Sekunden in fremder Zone stimmt auf die Sekunde.
   - events.json hat 20 s Frist samt Inhalt (`EVENTS_TIMEOUT_MS`), dann die zweite Quelle.
   - Kanäle: Kanalkarte und Übertragungskarte reichen den laufenden Stream weiter (`liveStream.handOver`), auch am Ende der
     Übertragung und bei zwei direkt nacheinander; derselbe Player, keine neue Werbung.
   - Countdown auch bei der aus dem Chat geöffneten Übertragung; das Monatsblatt öffnet nach Mitternacht am Tag des Streams.
3. **GoTV hakt beim Spielen** (Nutzer 20.12.2026, Partie 08:35-09:16, Kanal 110501660): KGS bestätigte alle 126 Züge
   unter 1 s, kein Abbruch; Rechner ruhig (Last 0,6). Die GoTV-Seite brauchte in 46 Min. nur 29 s CPU (KataGo lief also
   nicht), Chromiums Grafikprozess aber 9 Min. (im Schnitt 20 %), nach Partieende 0 % - wie am 14.12. Verdacht: die
   Startschalter für KataGo auf der Grafikkarte (`--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=vulkan`
   in `launch-gotv`) gelten für das ganze Fenster, Chromium zeichnet auch Brett und Uhr über Vulkan. Nächster Schritt:
   eine Partie mit `GOTV_GPU=0 launch-gotv` zum Vergleich (Nutzer startet selbst); danach Schalter nur für die Analyse
   oder weniger Schalter - vorher mit dem Nutzer besprechen. Offen: was genau hakt (Stein spät / Ruckeln / Uhr).
   **Neu 28.12.2026: „Meine Fehler üben“** (Wunsch des Nutzers, Rückblick nach der Partie): ein Knopf im Hinweis nach der eigenen
   Partie und beim Nachspielen (`TrainGameButton.svelte`, ersetzt „Ins Training aufnehmen“) - KataGo sucht die drei teuersten
   eigenen Fehler, danach öffnet sich im selben Fenster die Übungsrunde nur mit dieser Partie (`ui/training/practise.ts`).
   Schon ausgewertet: „Meine Fehler üben (3)“ sofort; keiner: „Kein Fehler ab 2 Punkten“. Wer inzwischen weitergeht oder
   eine neue Partie beginnt, wird nicht umgeleitet, die Aufgaben stehen dann unter „Heute üben“. Gegen das Übungs-KGS mit
   echtem KataGo durchgespielt. Ungeprüft an echtem KGS: ob files.gokgs.com die Partie gleich nach dem Ende hat (sonst
   „Ging gerade nicht“, ein neuer Klick fragt wieder).
   **Neu 28.12.2026: „In der Nähe“** im Kalender (Abschnitt „Turniere in der Nähe“).
   **Neu 28.12.2026: „Zählen üben“** unter KataGo-Training (Abschnitt „Zählen üben“).
   **Ideen von Codex (gpt-6.2-sol, 28.12.2026), nichts davon entschieden:** Fehlermotive (eigene Markierung je Aufgabe, Filter);
   eigene Partien fürs Training anhaken; Spieltag direkt in die importierten Partien; Spielvorlagen für Herausforderungen;
   Lesezeichennotizen im SGF-Export; Anmeldeschluss in den Kalender.
4. Weitere „unlogische“ Züge in Go lernen, die der Nutzer nennt (Nummer oder Bild).
5. Fremde Partien ins Training und die Länder-Abos an echtem KGS / in Google noch nicht geprüft.
6. Graue Chromium-Leiste „nicht unterstütztes Befehlszeilen-Flag --enable-unsafe-webgpu“: der Schalter bleibt (ohne ihn kein
   WebGPU, am 18.12. mit Chromium 159 gemessen). Ausblenden nur über die Richtlinie `CommandLineFlagSecurityWarningsEnabled:
   false` (Codex' Block mit sudo, Flatpak-Erweiterung `org.chromium.Chromium.Extension.gotv`) - führt der Nutzer selbst aus.
7. Messen im echten Browser: Chrome 159 (Flatpak) öffnete am 19.12. keinen `--remote-debugging-port` mehr (auch mit
   eigenem Profil im Flatpak-Datenordner, Ursache offen). Ersatz: Playwrights Chromium mit Fenster (`headless: false`) und
   den WebGPU-Schaltern hat einen Adapter der RX 7600 (so gemessen, siehe KataGo-Modell).

**Erledigt (17.12.):** Desktop-Release **0.4.19** (Nutzer: „committen, pushen und taggen“): **Go lernen** (Abschnitt
„Go lernen (15.12.2026)“) mit Schalter im Menü und Maskottchen, aus dem Worktree `feature/go-lernen` zusammengeführt.
Offen: `learn.*`, `settings.learnMenu.*`, `replay.backup.setting.learnMenu` in die neun Sprachen (bis dahin Englisch).
README-Bilder (17.12., Nutzer: auf Englisch): `training.png`, `training-aufgabe.png` neu, `lernen.png`,
`lernen-aufgabe.png` dazu - Playwright gegen den Dev-Server (1280x800, `gotv.language` = en, WebGPU-Schalter wie
`launch-gotv`); Training aus den fünf Partien Lee Sedol – AlphaGo (`public/tv/klassiker/`) als „eigene Partien“ importiert
(`gotv.myNames` = Lee Sedol), kein KGS-Konto im Bild. Die übrigen README-Bilder sind noch deutsch.

**Erledigt (15.12.):** Desktop-Release **0.4.18** (Wunsch des Nutzers: „Das ist schon mal ganz gut“): neue Steuerung von
„Heute üben“ (Abschnitt „Steuerung der Übung“). Offen: auf dem Notebook mit dem neuen `.deb` prüfen.

**Erledigt (15.12.):** Desktop-Release **0.4.17** (Wunsch des Nutzers): fehlende Steine in der Linux-App, in Safari und
auf dem iPad behoben (Abschnitt „Steine fehlten auf dem Brett“), alle Texte in den neun Sprachen. Offen: auf dem
Notebook des Nutzers mit dem neuen `.deb` nachsehen.

**Erledigt (14.12.):** Desktop-Release **0.4.16** (Wunsch des Nutzers): KataGo liegt nur im Grafikspeicher, wenn es
gebraucht wird; Korrekturen aus drei Codex-Runden und einer DeepSeek-Prüfung (Bereich ab `561f7e5`). Offen: warum
GoTV am 14.12. morgens beim Spielen hakte (Abschnitt „KataGo nur im Grafikspeicher“) - beim nächsten Mal Uhrzeit
erfragen und `kgs-protocol.log` auf Zeilen mit Dauer ansehen.

**Erledigt (13.12.):** Desktop-Release **0.4.15** (Wunsch des Nutzers: „Kommitten, pushen und taggen“): KataGo-Labor
und Lehrer, importierte Partien mit Ordner, Stream in eigenem Fenster mit Zugleiste, KataGo-Modell-Feld (b18 per
Knopf), Grafikspeicher-Absturz behoben. Die CI war den ganzen Tag rot,
unbemerkt (Titel im schmalen Stream-Fenster auf Breite 0, nur mit den breiteren CI-Schriften; die Web-Version wurde
so lange nicht veröffentlicht): **nach jedem Push `gh run list --workflow ci.yml` ansehen.**

**Erledigt (09.12.):** KataGo-Sperre bei „Lokal betrachten“ einer beendeten Archivpartie behoben, neue
Liste „Meine Partien auf KGS“ unter Nachspielen (Analyse ohne Chat) - Abschnitt „Eigene Partien
analysieren“. Desktop-Release **0.4.10** getaggt (Tag `desktop-v0.4.10` auf `0899eb1`, enthält
außerdem Brett-Zoom auf Handy/Tablet und die Korrekturen zu „Partie vertagt“). Am selben Abend **0.4.11**:
KataGo-Knöpfe und „Meine Partien auf KGS“ in Bernstein mit Go-Steinen, 10 Partien + „Alle Partien“
zum Aufklappen, kein Zwischenbild beim Laden. Am 12.12. **0.4.12**: Zug blieb grau,
weil KGS eine Verbindung nie beantwortete (Abschnitt „Zug blieb grau“); am selben Tag **0.4.13**: KataGo-Training, fester Port der
Release-Apps, nicht beendete Partien (dreimal von Codex, zweimal von DeepSeek geprüft); abends **0.4.14**: Livestream im kleinen Fenster,
„Aktualisieren“, Countdown. Wie immer: erst
geprüft, wenn jemand die Windows-App an echtem KGS angemeldet hat; macOS ungeprüft.

**Erledigt (05.12.):** KataGo-Analyse stark ausgebaut (Werte auf dem Brett, Gebietskarte, erwartete
Folge, Partiezug, Zug bewerten, Bereich, Netz merken, Weiterrechnen, Bilanz, Fehler-Sprung,
Punktekurve), Spielbaum mit KataGo-Ästen und Markierungen, Drei Lernmomente, Nächsten Zug raten,
KataGo im Beispiel unter Live, Korrekturen aus zwei Prüfberichten, Fair-Play-Regel (Abschnitt
„Regeln“), `npm run test:webkit` (WebKit lokal im Container), 9 Sprachen nachgetragen.
Desktop-Release 0.4.5 enthält den Stand vom 05.12. (alles oben).

**Offen / nächste Session:**
0. **Codex-Review nachholen** (vom Nutzer auf später gelegt; `desktop-v0.4.14` ist auf seinen Wunsch schon
   vorher getaggt, 12.12.2026): „Aktualisieren“, Countdown und das kleine
   Stream-Fenster sind gepusht. Codex hat den ersten Stand von „Aktualisieren“ geprüft, die Korrekturen danach und das kleine
   Stream-Fenster noch nicht. Prüfbereich: `41d11b4..desktop-v0.4.14`.
1. Desktop 0.4.5 veröffentlicht (05.12.2026 abends, Tag auf `c6ea84b`, vom Nutzer vorher getestet,
   zwei Codex-Gegenprüfungen). Offen: in der Windows-VM an echtem KGS anmelden (Regel: erst dann
   geprüft); macOS ungeprüft. 0.4.3-Downloads entfernt (Release als veraltet markiert).
2. Tablet-Leiste unter dem Brett (schmale Fenster); `SgfReplayView.svelte` (~1.700 Zeilen) und
   `KataGoPanel.svelte` (~1.300) aufteilen - in einer ruhigen Phase.
3. Befunde in `docs/agent-befunde.md`: Selbstschlag nach Regelwerk, wackelnder Test „Frame was
   detached“.
4. Fragen an den Nutzer von früher: 0.4.3-Downloads entfernen? Protokollzeile „keine
   JSON-Antwort (2 Bytes)“? Englisches Fenster „Watch – GoTV“? Asiatische Turniere nur mit
   frei abrufbaren SGFs (Quelle prüfen).
5. SignPath-Antwort abwarten, sonst um den 13.12.2026 nachfragen; Google-Anmeldung in der App
   offen; macOS ungeprüft; Rengo/Simul zurückgestellt.

**Git:** alles auf `feature/go-tv` und `master` gepusht.

## Regeln

- **Fair Play** (Nutzer 24.11. und 05.12.2026, gilt für jede Änderung und jede Prüfung):
  Bei **laufenden** Partien gibt es **keine KI-Hilfe** - kein KataGo, nirgends (Live, Beobachten,
  Partiefenster, Brettübersicht, Übertragungen, „Lokal betrachten“ einer laufenden Partie), auch
  nicht verzögert und nicht als Option. **Erlaubt und gewollt:** „Ergebnis schätzen“ beim
  Beobachten (Partiefenster, Brettübersicht inkl. Mannschaftskampf, Bretter unter Live) - das ist
  keine KI, sondern dieselbe einfache Zählhilfe wie bei KGS/CGoban; sie fehlt nur in der EIGENEN
  laufenden Partie. Prüfer und Agenten: „Ergebnis schätzen“ an fremden laufenden Partien ist
  **kein Befund** (ein Prüfbericht vom 05.12.2026 meldete es fälschlich als „kritisch“).
  Grenze (Codex, 05.12.2026): Eine SGF-Datei, die jemand selbst von einer laufenden Partie besorgt
  und lädt, kann GoTV nicht als „läuft noch“ erkennen (`RE[?]` heißt nur „unbekannt“). GoTV selbst
  exportiert, verlinkt und kopiert laufende Partien nie mit KataGo; mehr lässt sich ohne Server
  nicht prüfen - kein Befund.
- **Analyse-Werkzeug nicht beschneiden** (Nutzer 15.12.2026: „eines der besten Features von dem Analyse-Tool, von der
  GUI-Steuerung her“ - „nicht dass das irgendwie mal umgebaut wird“): Der Griff ↕ unter dem Spielbaum zieht das ganze
  Analyse-Fenster beliebig weit nach unten, der Teiler ↔ teilt Liste und Baum, der ↔ neben dem Brett das Brett; alle
  merken sich ihre Stellung. Es gibt EIN Werkzeug (`KataGoPanel` mit `GameTreeView`) für Nachspielen, Live-Beispiel und
  „Analyse“ in der Übung. Griffe nie entfernen, ausblenden oder deckeln, auch nicht „nur beim Üben“ - Umbauten daran
  vorher mit dem Nutzer besprechen. Steht auch in der README.
- Branch `feature/go-tv`, ein Commit pro abgeschlossenem Schritt, Conventional Commits.
  Pushen: jeden abgeschlossenen Schritt auf `feature/go-tv` UND `master` (Fast-Forward,
  `git push origin feature/go-tv:master`) - Wunsch des Nutzers seit 23.11.2026 (vorher galt
  "Nicht pushen"). Ein Push auf master veröffentlicht über die CI die Web-Version.
- Nach jedem Schritt grün (wie die GitHub-CI): `cd app && npm run check && npm run lint &&
  npm test && npm run build`, dazu die Python-Tool-Tests (`python3 -m unittest
  tools.test_update_events tools.test_check_links tools.test_refresh_tv_events
  tools.test_speedgo tools.test_fake_kgs tools.test_script_update tools.test_youtube_videos tools.test_kgs_log tools.test_server_log tools.test_local_sgf tools.test_launch_gotv tools.test_import_store tools.test_calendar_feed tools.test_egf_calendar tools.test_make_towns`). Regeln für Oberflächen-Arbeit: `docs/neubau-regeln.md`.
- Vor jeder Änderung die betroffenen bestehenden Dateien lesen.
- Kein KGS-Logo, kein Branding, das den Fork als offiziellen KGS-Client ausgibt.
  `LICENSE.txt` unverändert lassen.
- Stream-Einbettung nur über offizielle Embed-Player:
  - YouTube: `https://www.youtube-nocookie.com/embed/<id>`
  - Twitch: `player.twitch.tv` mit `parent=<hostname>`
  Kein Scraping, kein Re-Streaming, kein Entfernen von Werbung/Branding.
  Iframe lädt erst nach Klick (Zwei-Klick-Lösung, vorher Platzhalter).
  Wenn Einbetten nicht möglich ist: Button "Extern öffnen" mit
  `target=_blank rel=noopener`.
- Protokoll-Hygiene (Desktop-Proxy): Clients außerhalb des Browsers gehen über den
  regulären Endpoint `/json/access`, nicht über eine ausgehebelte Browser-Prüfung.
  Details: Abschnitt "Proxy-Begründung" unten.
- Build-Einstellungen in GitHub-Workflows (Lehre aus Desktop 0.1.0-0.4.1, Windows ohne KGS):
  Auf `windows-latest` mit `shell: bash` läuft Git-Bash (MSYS). Es schreibt Umgebungswerte und
  Argumente, die wie ein Pfad aussehen (`/json/access`, `/GoTV`), beim Start eines
  Windows-Programms (node.exe, cargo) in Windows-Pfade um (`C:/Program Files/Git/json/access`).
  Solche Werte deshalb nie per `env:` oder als Argument übergeben, sondern in eine Datei
  schreiben (z. B. `app/.env.production.local`). Und jede Build-Einstellung, die das Verhalten
  der App bestimmt, nach dem Bauen im Ergebnis prüfen (`grep` auf den eingebauten Wert), damit
  ein falscher Wert das Release anhält statt still mitzureisen.
- Desktop-Apps sind erst geprüft, wenn jemand sie auf dem jeweiligen System an echtem KGS
  angemeldet hat. Grüne Builds und Tests unter Linux sagen über Windows/macOS nichts. Windows
  lässt sich auf diesem Rechner in WinBoat prüfen (Ablauf: `desktop/tauri/README.md`,
  „Nach dem Release prüfen“); macOS ist mangels Mac ungeprüft - das so sagen, nicht behaupten.

## Setup und Befehle (Node 24 via Nix)

Node kommt aus dem Nix-Store; npm ist dabei. Kein yarn mehr (die alte App ist entfernt).

| Befehl (in `app/`) | Zweck |
|---|---|
| `npm ci` | Abhängigkeiten installieren |
| `npm run dev` | Dev-Server, KGS über den Vite-Proxy (`.env.development`) |
| `npm run check` | TypeScript-/Svelte-Prüfung |
| `npm run lint` | Prettier + ESLint |
| `npm test` | Unit-Tests (Node) + Komponententests (Chromium; CI zusätzlich WebKit) |
| `npm run build` | Build nach `app/build/` |
| `VITE_GUEST_ONLY=true BASE_PATH=/GoTV npm run build` | Web-Version wie auf GitHub Pages |
| `sh desktop/install.sh` (im Hauptordner) | Linux-Desktop-App bauen + installieren |

- **WebKit lokal testen** (`npm run test:webkit` in `app/`, Filter dahinter:
  `npm run test:webkit -- src/lib/ui/tv/KataGoPanel.svelte.test.ts`): die Komponententests nur in
  WebKit (Safari, iPad) im offiziellen Playwright-Container per rootless podman
  (`tools/test-webkit-container`) - auf dem Rechner fehlen WebKits Systembibliotheken, die werden
  nicht installiert. Image-Tag = installierte Playwright-Version, Ubuntu wie die CI (`resolute` =
  26.04: `ubuntu-latest` ist dort 26.04 mit ICU 78; mit 24.04/ICU 74 scheitert ein Datumstest).
  Eigenes node_modules im Volume `gotv-webkit-node-modules-<Version>-<Ubuntu>`, das des Rechners
  bleibt unberührt; eingehängt werden `app/` und nur lesend `public/` (`static/katago`, `static/tv`
  sind Verknüpfungen dorthin). In einem git-Worktree mit verknüpftem `app/node_modules` bricht das Skript
  mit Hinweis ab - dort im Hauptordner nach dem Zusammenführen laufen lassen. Exit-Code = Exit-Code der Tests. **Agenten lassen das VOR dem Push
  laufen**, wenn sie Oberfläche, Service Worker, Cookies, IndexedDB/Speicher oder Long-Polling
  ändern - statt auf die CI zu warten (Anlass 05.12.2026: IndexedDB speicherte in WebKit keine
  Datei, erst die CI fand es).
- Port 3000 ist auf diesem Rechner dauerhaft fremdbelegt (firecrawl-mcp, 13.11.2026) → für
  Dev-/Vorschau-Server einen anderen Port nehmen (z. B. `npx vite dev --port 5199`).
- Ein Production-Build mit `VITE_GUEST_ONLY=true` überschreibt `app/build/`; `install.sh`
  baut ohnehin neu.

## Desktop-App (GNOME, lokal)

Lokale Installation als Desktop-App (eigenes Fenster, kein Browser-Chrome, kein
sudo, kein Electron). Dateien unter `desktop/`:

- **`goTV_local.py`** — Python-Stdlib-`ThreadingHTTPServer`, bindet NUR an
  `127.0.0.1:8788` (Port per `GOTV_PORT`/`--port`). Liefert `build-desktop/` aus
  (SPA-Fallback auf `index.html` für History-Routen wie `/tv`, `/watch`;
  Pfad-Traversal durch `normpath` + `startswith`-Check auf das Build-Verzeichnis
  blockiert). `/igs-bridge` ist reserviert für eine künftige IGS-Quelle und
  antwortet bewusst 501, bis die IGS-Nutzungsbedingungen geprüft sind (siehe
  TV-Quellen-Grundsatz unten).
- **`launch-gotv`** — Health-Check (curl gegen den Server, bounded loop), startet
  den Server, erkennt einen Chromium-Browser (nativ → Flatpak → Snap, feste
  Reihenfolge chromium/chrome/brave/edge) und öffnet ihn mit
  `--app=http://127.0.0.1:8788 --user-data-dir=~/.local/share/gotv/profile
  --class=gotv` (eigenes Profil, kein Browser-Chrome).
- **`gotv.desktop`** — Desktop-Eintrag, `StartupWMClass=gotv` (passend zu
  `--class`). `Name=GoTV`, `Icon=gotv` (Icon unter `desktop/icons/`, PNGs in
  `desktop/icons/png/`).
- **`install.sh` / `uninstall.sh`** — user-scoped (kein sudo): baut
  `build-desktop/`, installiert Launcher nach `~/.local/bin`, `.desktop` nach
  `~/.local/share/applications`, Icon nach
  `~/.local/share/icons/hicolor/512x512/apps`; aktualisiert Desktop-DB/Icon-Cache,
  falls vorhanden. `uninstall.sh` stoppt den Server (`pkill -f` auf das
  Server-Skript) und lässt Nutzerdaten (Browser-Profil, Logs) bewusst stehen.

### Proxy-Begründung (Commits 05c4082, 98655e7, 38cab76)

**Ursprünglich** (05c4082) lief der lokale Proxy gegen den Browser-Endpoint
`/json-cors/access` und entfernte den Origin-Header, um KGS' Origin-Whitelist zu
umgehen. Funktionierte, war aber der falsche Weg: `/json-cors/access` ist für
Browser-Clients mit Origin-Prüfung gedacht, nicht für Nicht-Browser-Clients wie
diesen lokalen Proxy.

**Korrektur (98655e7):** Ziel ist jetzt der reguläre Endpoint `/json/access` für
Clients außerhalb des Browsers — denselben, den auch Tiger's Mouth nutzt
(`REACT_APP_API_URL=/json/access`). Gemessen (curl, siehe Kopfkommentar in
`goTV_local.py`):

| Request | Ergebnis |
|---|---|
| POST, `Origin: https://shin.gokgs.com` | 200 |
| POST, `Origin: http://127.0.0.1:8788` | 403 |
| POST, kein Origin-Header | 200 + Cookie |

Ergebnis: **auch** `/json/access` prüft die Origin-Whitelist, sobald ein
Origin-Header gesetzt ist. Den Origin-Header wie ursprünglich angefragt einfach
durchzureichen würde den Login wieder auf 403 brechen. Der Proxy entfernt den
Origin-Header deshalb weiterhin — das ist jetzt aber eine gemessene Notwendigkeit
des richtigen (Nicht-Browser-)Endpoints, nicht mehr das Umgehen einer
Browser-Prüfung über den falschen (Browser-)Endpoint. Cookies (`JSESSIONID`,
`Path=/json` passt zur lokalen Route `/json/access`) und Long-Polling
(GET ohne Read-Timeout) laufen unverändert durch.

**Absicherung (38cab76), DNS-Rebinding-Guard** — vor jeder Anfrage
(`_request_allowed`):
- `Host`-Header muss exakt `127.0.0.1:8788` oder `localhost:8788` sein, sonst
  403 "Forbidden host".
- Ist ein `Origin`-Header gesetzt, muss er exakt `http://127.0.0.1:8788` bzw.
  `http://localhost:8788` sein; ein fehlender Origin-Header ist erlaubt
  (server-seitige Requests ohne Origin). Sonst 403 "Forbidden origin".

Mit curl getestet: fremder Host → 403, fremder Origin → 403, lokale
Host/Origin-Kombinationen (inkl. ohne Origin) → normal verarbeitet.
QA-Screenshots/Belege: `~/.hermes/cache/scratch/go-tv-qa/`.

Die Fehlermeldung in `main()` bei fehlendem Build nennt `/json/access` (korrigiert in 9068744).

## Architektur — Go-TV-Modul

- `src/model/tv.js` — pure Logik: Sortierung nach Spielstärke, Event-/URL-Parsing-Helfer.
- `src/ui/TvScreen.js` — TV-Tab mit Bereichen Live / Kalender / Kanäle / Nachspielen
  (TabNav), darunter "Meine Daten" (BackupPanel) und bei fehlendem Netz der Offline-Hinweis.
- `src/util/urls.js` — extract_urls/normalize_url (Port von chat_panel.rs).
- `src/model/sgf.js` — SGF-Parser (Port von sgf.rs, erweitert um Varianten) → GameTree.
  Koordinaten nach SGF-Standard wie in sgf.rs: Buchstabe = Index ab oben links, "i" wird
  NICHT übersprungen (nur die Brett-Beschriftung A-H, J-T tut das), y = 0 ist die
  oberste Reihe (19), passend zu `board[y][x]`.
- `src/model/OgsTvSource.js` — anonymer OGS-REST-Adapter zu GameChannel, 5-s-Polling
  (ein Request) nur für `ogs_game_id` aus einem Kalender-Event und nur bei geöffnetem
  Stream; stoppt bei Partieende. OGS liefert das SGF laufender Partien anonym NICHT
  (HTTP 403 "Sign in to download SGF of in-progress games", gemessen 17.11.2026):
  laufende Partien kommen deshalb aus `gamedata` des Detail-Abrufs
  (`src/model/OgsGameData.js`: Züge → SGF-Text, Ränge, Uhren); das SGF mit dem
  Partiechat wird erst nach Partieende einmal geladen.
- `src/model/OgsRealtime.js` — Gast-Verbindung zur dokumentierten OGS-Echtzeit-API
  (WebSocket `wss://online-go.com`, Protokoll der offiziellen goban-Bibliothek,
  `authenticate` mit leerem jwt, `game/connect {game_id, chat: true}`, Ping alle 10 s).
  Liefert Züge, Uhren und Partiechat sofort; `OgsTvSource` mischt sie in die REST-Daten.
  REST bleibt Rückfall: voller Takt ohne Verbindung, sonst nur jeder 12. Poll; Ergebnis
  und SGF kommen nach Partieende weiter über REST. Gesendet wird nur Handshake,
  connect/disconnect und Ping. Geprüft 17.11.2026: Doku nennt goban ausdrücklich als
  Referenz für Third-Party-Clients, Gastzugang ist vorgesehen, die OGS-ToS enthalten
  keine API-Klausel.
- `src/model/OgsGameFinder.js` — `ogs_players` (OGS-Benutzernamen) im Kalender-Event als
  Alternative zur festen `ogs_game_id`: `OgsTvSource.observeEvent` sucht die Partie
  zwischen GENAU diesen Spielern, die im Live-Fenster des Events begonnen hat (laufende
  Partie zuerst, sonst die zuletzt beendete), und folgt einer Serie (Bo5) selbst zur
  nächsten Partie. Während eine Partie läuft, wird nur sie gepollt; davor/danach die
  Partieliste des ersten Spielers alle 15 s. Eine `ogs_game_id` hat Vorrang.
- `src/model/OgsLinks.js` — "OGS-Partielink zuordnen" an der Übertragungskarte: der
  Zuschauer trägt einen Link `https://online-go.com/game/<id>` ein, gespeichert nur in
  localStorage (`gotv.ogsLinks`, pro Event-ID), events.json bleibt unberührt. Der Link
  ersetzt die OGS-Zuordnung des Events; `observeEvent` nimmt die Spieler aus der
  verlinkten Partie und wechselt nach Partieende selbst zur nächsten Partie derselben
  zwei Spieler (nie zurück zu einer älteren).
- Verbindungsanzeige am OGS-Brett (`BroadcastCard._renderOgsStatus`): "Live verbunden"
  (Echtzeit, `game.tvLive`), "wird alle paar Sekunden abgefragt" (REST-Rückfall),
  "Verbindung zu OGS unterbrochen – letzter Stand von HH:MM:SS" (Fehler bei stehendem
  Brett), "Partie beendet – eine weitere Partie … erscheint automatisch".
- Zuschauen ohne KGS-Login: `src/ui/tv/GuestTvScreen.js`, erreichbar über den Button
  "Go TV ohne Anmeldung ansehen" im LoginScreen und direkt über `/tv` (einziger Pfad,
  den `App.js` ohne `currentUser` rendert; `/tv/` zählt mit). Streams, Kalender,
  OGS-Bretter und Nachspielen laufen ohne KGS; KGS-Bretter/-Chat bleiben leer.
- Kinomodus (`BroadcastCard`, Button "Kinomodus" bei geöffneter Übertragung): die Karte
  füllt das Fenster (`.BroadcastCard-cinema`, zusätzlich Fullscreen-API, wo erlaubt),
  Stream links, Brett rechts, Verhältnis per Regler (30-80 %, `gotv.cinemaSplit` in
  localStorage), Chat einklappbar, Esc beendet. Es wechseln nur CSS-Klassen, das
  Stream-Iframe wird nicht neu geladen. Nach Layoutwechsel wird ein `resize`-Event
  ausgelöst, weil `BoardContainer` seine Größe nur darauf neu misst.
- Ziehbare Trennkante (`BroadcastCard-splitter`, `role="slider"` - mit "separator" meldet
  der CRA-Build eine a11y-Warnung, die in der CI mit `CI=true` als Fehler zählt) auch in
  der Grundansicht:
  Pointer-Capture hält den Griff beim Ziehen über das Iframe; Pfeiltasten ändern
  die Aufteilung ohne Zugnavigation. Beide Ansichten teilen `gotv.cinemaSplit`.
- Eingebettetes SGF-Brett (`.SgfReplay-compact`): eigener quadratischer Container
  mit vollständigem Inset/Padding-Reset. Die globale Desktop-Regel für
  `.GameScreen-board-container` reserviert sonst 350 px für die Watch-Seitenleiste.
- Geöffnete Übertragung (außer Kinomodus, 29.11.2026, Video des Nutzers: das Brett begann weit unter
  dem Video und lief aus dem Bild): Name, Stern, Knöpfe, Verzögerung und OGS-Status stehen in EINER
  Leiste über beiden Spalten (`BroadcastCard-bar`); darunter beginnen Video und Brett auf derselben
  Höhe (Test misst das). Datum/Beschreibung stehen unter dem Video, Partieliste/Status/OGS-Link unter
  dem Brett; bei einem einzigen Brett keine Partieliste. Nur Reihenfolge per CSS (`order`), das
  Stream-Iframe wird nicht neu geladen.
- Video-Umschaltung (`BroadcastCard`): Übertragungen öffnen nach Klick mit Video;
  "Nur Brett" entfernt den Player samt Ton, "Video zuschalten" lädt ihn wieder.
  Brettposition und Verbindung bleiben erhalten. Gilt auch im Kinomodus.
- Beispiel bei leerem Live-Bereich (`CinemaExample`): EGF-Twitch-Kanal (aktuelles
  Programm/Offlinebild) und lokal gebündelte Finalpartie der EM 2026, Kravets–Jabarin,
  unabhängig voneinander. Kein erfundenes Live-Event, kein KGS-/OGS-Join. Echte
  Übertragungen verdrängen das Beispiel. `SgfReplayView compact` zeigt Brett und
  Navigation ohne Datei-Eingabe; Ergebnis erst beim letzten Zug.
  Quelle von `public/tv/em-finale-2026.sgf` (unverändert übernommen am 17.11.2026):
  https://eurogofed.org/archives/sgf/egc/2026/ec/8-AndriiKravets-AliJabarin.sgf
- Brett-Verzögerung (`src/model/DelayBuffer.js`, Regler und Tasten −5 s/+5 s in
  `BroadcastCard`, 0-120 s; `src/model/BoardDelay.js` merkt den Wert pro Kanal in
  `gotv.boardDelays` (Schlüssel: `channel` platform/id, sonst stream_url), der zuletzt
  gesetzte Wert in `gotv.boardDelay` gilt als Vorgabe für Kanäle ohne eigenen Wert): die Karte zeigt jedes Brett so, wie es vor N
  Sekunden war. Verzögert wird der ganze Partie-Schnappschuss, also Züge, Ergebnis,
  Uhren, Chat, Brettliste und Statuszeile gemeinsam — nichts nimmt das Video vorweg.
  Gilt für KGS- und OGS-Bretter; ein 500-ms-Timer läuft nur bei Verzögerung > 0.
  „Auf Stream abstimmen“ (01.12.2026, `model/streamSync.ts`): neben der Verzögerung der Knopf „Im
  Video jetzt: Zug N“ - GoTV merkt sich, wann jeder Zug des gezeigten Bretts unverzögert ankam
  (`MoveArrivals`, nur Züge, die bei offener Übertragung kamen - der Zug beim Öffnen kann alt sein,
  bis dahin „warte auf den nächsten Zug“); ein Klick in dem Moment, in dem das Video den Zug zeigt,
  setzt die Verzögerung auf die Zeit dazwischen (`delayForVideo`, 0-120 s, gemerkt wie von Hand).
  „Anderer Zug …“ (01.12.2026, Codex-Befund 6): hängt das Video weiter zurück als der Abstand zweier
  Züge, steht im Knopf schon der neuere Zug - daneben die letzten 5 live angekommenen Züge zur Wahl
  („Welcher Zug ist gerade im Video?“, `MoveArrivals.recent`, nur bis 120 s zurück; kamen mehrere
  Züge in einem Abruf, gelten alle als dann angekommen).
- Kalender-Tab: `src/ui/tv/CalendarMonth.js` + `src/model/tvCalendar.js` — Monatsblatt
  (Montag zuerst, mehrtägige Turniere als durchgehender Balken, "Heute", Blättern,
  Klick auf einen Tag zeigt dessen Turnierkarten). `CalendarView` schaltet zwischen
  "Monat" (Standard) und "Liste" (Regionen, Archiv) um, gemerkt in
  `gotv.calendarView`.
  Turniere mit Partien zum Nachspielen (begonnen + `ogs_*`/`sgf_url`) tragen im
  Monatsblatt ein "▶" vor dem Namen; ein Klick auf den Tag scrollt zu dessen Karten
  und öffnet die Partieliste sofort (`renderEvent(event, {openGames: true})`).
- Pflegehinweise zu Hand-Einträgen in `public/tv/events.json` (stehen bewusst NICHT in
  den `notes`, die sieht der Zuschauer): `berliner-kranich-2026` ist von Hand
  eingetragen, weil der DGoB-Importer die Kategorie 'deutschlandpokal' nicht zieht.
  `speed-go-championship-2026-11-22-surma-ovsiienko` ist bestätigt per
  speedgochampionship.com/bracket; den gleichzeitigen twitch-egf-Import blendet
  `dropImportedDuplicates` aus. OGS-Namen: `mateusz.surma1995`, `OvsiienkoVsevolod`.
  Die Speed-Go-Einträge vom 01.11. und 08.11. tragen `ogs_game_ids` aus den
  "online-go: G1 G2 G3"-Links der Bracket-Seite (OGS-Konten dort: artem92/RemiC bzw.
  Avtikh/Welvang); seit 23.11. ergänzt der Speed-Go-Importer solche Nummern selbst
  (Surma - Ovsiienko: 5 Partien).
- Turnierpartien nachspielen (`src/model/OgsReplay.js`, `OgsTvSource.fetchEventGames`,
  `src/ui/tv/ReplayGameList.js`, `src/ui/tv/RecentReplays.js`): Für Events mit
  `ogs_game_ids` (Partienummern, z. B. von der Turnierseite) oder `ogs_players` listet die
  App die beendeten OGS-Partien als G1, G2, … — an der Karte, sobald das Event begonnen
  hat, und im Nachspielen-Tab unter "Turnierpartien der letzten 3 Monate". Bei
  `ogs_players` filtert OGS die Partieliste des ersten Spielers per
  `started__gte/started__lte` auf das Live-Fenster (geprüft 22.11.2026), daher klappt das
  auch Wochen später. Abgebrochene/annullierte Partien fallen weg. Bewusst OHNE
  Ergebnis in der Liste (kein Spoiler); geladen wird das OGS-SGF, das anonym verfügbar
  ist, sobald die Partie beendet ist. Events mit OGS-Partien bleiben 90 Tage
  (`REPLAY_KEEP_DAYS`) im Archiv statt 14.
  Turnierarchiv (28.11.2026, Wunsch: internationale und Städteturniere, KGS-interne Turniere bewusst
  nicht): unter der Partieliste „Alle N Partien herunterladen (ZIP)“ - die SGFs von OGS nacheinander
  (300 ms Pause, OGS antwortet Serien mit 429), Ordner = Turniername, Dateien „G1 Schwarz - Weiß.sgf“,
  dazu `Partien.txt` mit OGS-Links; fehlende Partien werden genannt, ganz ohne Partie wird nichts
  gespeichert. `model/tournamentArchive.ts`, ZIP ohne Kompression und ohne Bibliothek `util/zip.ts`
  (UTF-8-Namen). Geht auch in der Web-Version (OGS sendet CORS).
  Unter Live steht ein Turnier nach Ende seines Live-Fensters noch 24 Stunden als
  "Gerade zu Ende – Partien nachspielen" (Partien sofort aufgelistet), sonst wäre es
  ab Fensterende nur noch unten im Nachspielen-Tab zu finden.
- Kanäle-Tab (`src/ui/tv/ChannelsView.js`, `src/model/tvChannels.js`, Wunsch 23.11.2026:
  Kanäle sauber getrennt vom Turnierkalender): `channels[]` aus events.json, gruppiert in
  "Spieler" (`kind: "player"`) und "Verbände und Turniere" (Standard). Optional
  `schedule: [{weekday 1-7, time "HH:MM", duration_minutes}]` in deutscher Zeit
  (Europe/Berlin, per `Intl` umgerechnet, Sommer-/Winterzeit egal): die Karte zeigt
  "Feste Sendezeit: sonntags 10:30 Uhr", während der Zeit "läuft gerade (geplant)" und
  steht oben in ihrer Gruppe; unter Live erscheint ein Hinweis "Jetzt auf den Kanälen
  (geplant)" mit Sprung in den Tab. Ob wirklich gesendet wird, weiß die App ohne
  YouTube-API nicht - daher "(geplant)". JuppTube (Franz-Josef Dickhut): sonntags 10:30,
  150 Min.; belegt durch die Livestreams 01.-22.11.2026 (Start jeweils 10:28-10:30 MEZ,
  aus `liveBroadcastDetails` der Videoseiten), Termine kündigt er nicht einzeln an.
  `fetchTvData` teilt eine laufende Anfrage zwischen Events und Kanälen.
- Turnierübersicht mit Brettvorschau (`src/ui/tv/BoardPreviewGrid.js`, 23.11.2026): ab zwei
  Brettern einer Übertragung Kacheln statt der Textliste - kleines SVG-Brett (Stellung am
  `activeNode`, also der letzte Zug), Spieler mit Rang, Zugnummer, KGS/OGS; Klick holt die
  Partie groß neben den Stream (`_onSelectBoard`). Die Kacheln bekommen dieselben
  verzögerten Schnappschüsse wie das große Brett; beendete Partien zeigen "beendet" ohne
  Ergebnis. KGS-Listeneinträge ohne Züge: "Brett nach Klick".
- KataGo im Browser (23.11.2026, `src/model/KataGoEngine.js`, `src/ui/tv/KataGoPanel.js`):
  Engine von Web KaTrain (MIT, github.com/Sir-Teo/web-katrain, Commit a6a67d6) als
  fertiger Web Worker in `public/katago/` (katago-worker.js 2,7 MB mit TensorFlow.js
  4.22.0, tfjs/*.wasm, Netz g170 b6c96 3,8 MB, CC0; Herkunft in `public/katago/NOTICE.txt`).
  Neu bauen nur über `bash tools/katago-worker/build.sh` (klont die feste Commit-Version,
  esbuild); der App-Build braucht weder esbuild noch TypeScript. Backend: WebGPU, sonst
  WASM, sonst JS - läuft auf jeder Grafikkarte und auf Tablets, ohne Server. Im
  Nachspielen-Tab (nicht in kompakten Brettern) Schalter "KataGo-Analyse" (aus per
  Vorgabe, `gotv.katago`): Gewinnchance/Punkte aus Sicht Schwarz, 5 beste Züge als
  Ziffern 1-5 auf dem Brett (Kopie des Markups, der Baum bleibt unverändert) und
  "Die Partie spielte X: laut KataGo N Punkte schlechter als Y". Visits 50/100/400/1000,
  `maxTimeMs` 30 s (Worker-Vorgabe wären 0,8 s). Stärkeres Netz (.bin.gz, z. B. b18 aus
  KaTrain) per Dateiauswahl, bleibt im Browser (katagotraining.org sendet kein CORS,
  direktes Laden geht nicht). Gemessen 23.11.2026, headless-Chromium ohne GPU (WASM):
  100 Visits auf 19x19 in rund 1-3 s. Desktop-Server liefert `.wasm` als
  `application/wasm`.
- Ganze Partie auswerten (23.11.2026, `KataGoEngine.evaluateGame`/`verifyMistakes`,
  `src/ui/tv/GameGraph.js`): Knopf "Ganze Partie auswerten" im KataGo-Feld. Schritt 1:
  jede Stellung der Hauptlinie per `katago:eval_batch` (Netz ohne Suche, 24 je Anfrage;
  236 Züge in ~5 s, WASM). Schritt 2: die 10 auffälligsten Züge (`findMistakes`, sortiert
  nach verlorener Gewinnchance, ab 2 Punkten) mit echter Suche (60 Visits, Gruppe
  "background", wird beim Blättern nicht abgebrochen) nachgerechnet: Verlust = Partiezug
  gegen KataGos besten Zug in der Stellung davor. Grund: Das Netz allein schwankt im
  Ko-Kampf stark. Anzeige: Gewinnkurve (Klick springt zum Zug, gelb = aktueller Zug, rote
  Striche = Fehler) und "Partieentscheidende Fehler" (max. 5; Klick zeigt die Stellung
  vor dem Fehler). Gesamtdauer echte Turnierpartie: ~25 s. Hinweis in der App: das kleine
  Netz ist im Ko-Kampf ungenau.
  Fehler-Drill (01.12.2026, `model/mistakeDrill.ts`): nach der Auswertung „Fehler als Aufgaben
  üben (N)“ - GoTV springt zur Stellung vor jedem Fehler, zeigt dort KEINE KataGo-Vorschläge und
  keine Bewertung (`onMoves(…, null)`), du setzt einen Zug aufs Brett (normale Variante); KataGo
  urteilt: Zug unter seinen Kandidaten → dessen `pointsLost`, sonst aus der Stellung danach
  (Vorsprung ist Schwarz' Sicht; vor der Stellung davor ggf. nachgefragt, eine Analyse zur Zeit).
  Urteile: so gut wie der beste / gut (< 2 bzw. halber Partieverlust) / besser als die Partie /
  nicht besser / Partiezug; dann „Die Partie spielte X, KataGo empfiehlt Y“, „Nochmal“, „Nächste
  Aufgabe“, „Auflösen“, „Üben beenden“. Nur beim Nachspielen (beendete Partien).
- Nachspielen untersuchen und fortsetzen (23.11.2026):
  `src/model/ReplayVariation.js` - Klick auf einen freien Punkt setzt einen eigenen Zug als
  Seitenzweig (neuer GameNode, Partie bleibt erstes Kind = Hauptlinie); Schlagen kommt aus
  `computeGameNodeStates`. Upstream-ShinKGS schickt Züge immer an den KGS-Server, ein
  lokales Ausprobieren gab es dort nicht - Baum- und Brettlogik werden aber wiederverwendet.
  Eigene Züge prüfen Selbstmord und einfaches Ko (Stellung vor dem gegnerischen Zug darf
  nicht wiederkehren; `getMoveError` -> Hinweis unter dem Brett), kein Superko. Leiste "Variante ab Zug N · X ist am Zug" mit "Zurück zur
  Partie" und "Variante löschen" (`removeVariation`, ganzer Zweig ab der Abzweigung); das
  Ergebnis erscheint nur am letzten Zug der Hauptlinie. An jeder Abzweigung "Weiter mit:
  Partie F3 · KataGo C17 · Variante E5" (`getContinuations`/`showContinuation`, Klick
  springt auf den ersten Zug der Fortsetzung). KataGo-Vorschläge haben "Variante legen":
  die erwartete Folge (`pv`, GTP "Q16", bis zum ersten Passen, max. 12 Züge,
  `getPvPoints`) wird per `playVariationLine` als Zweig gelegt, der erste Zug trägt den
  Kommentar "KataGo-Variante: C17 · Schwarz 50 % · …"; durchgehen mit BoardNav. KataGo
  analysiert auch innerhalb von Varianten.
  `src/model/ReplayProgress.js` (`gotv.replays`, die 30 letzten Partien): Zug pro Partie
  (Schlüssel `url:<url>`, `game:kgs-<id>`, eingefügtes SGF per Text-Hash), beim Öffnen
  "Weiter bei Zug N" mit "Von vorn"; Lesezeichen mit Notiz (max. 200 Zeichen) pro Zug.
  "Zuletzt nachgespielt" (`RecentlyReplayed.js`) im Nachspielen-Tab öffnet Partien mit URL.
  Varianten (eigene und KataGo) bleiben gespeichert: `getVariationEntries` legt jeden
  Variantenzug als {Pfad der Kindindizes zum Elternknoten, x, y, Kommentar} ab
  (`variations` in `gotv.replays`, max. 400 Züge), `applyVariationEntries` legt sie beim
  Öffnen in derselben Reihenfolge wieder. "Als SGF speichern" (`src/model/SgfWriter.js`)
  schreibt Partie, Varianten und Kommentare als SGF-Datei (Download, UTF-8); bei Dateien
  bleiben deren Wurzelangaben, KGS-Partien bekommen SZ/KM/HA/RU aus RULES.
  Kompakte Bretter (Kinobeispiel, Aufzeichnung) merken nichts.
  KataGo-Werte auf dem Brett (05.12.2026, Wunsch des Nutzers, vorher im Worktree angesehen): in jedem
  Vorschlagskreis Gewinnchance (oben) und Vorsprung (unten) FÜR DEN SPIELER AM ZUG wie Lizzie/KaTrain
  (`model/kataGoLabels.ts`, `Board` Label mit `sub`/`tone`); Farbe nach Abstand zum besten Zug aus den
  Vorsprüngen der Seite am Zug (blau bester, grün ≤ 1, gelb ≤ 3, rot mehr) - KataGos `pointsLost`
  misst gegen die Stellungsbewertung, nicht gegen den besten Zug. Auch Kopfzeile und Liste im
  KataGo-Feld sprechen jetzt für die Seite am Zug (Nutzer: bei Weiß am Zug las sich „Schwarz 41 %“
  für Weiß' besten Zug wie ein schlechter Zug). Schalter „Werte auf dem Brett“ (`gotv.katagoValues`,
  Vorgabe an) zurück zu den Ziffern 1-5. Der Kommentar gelegter Varianten nennt weiter „Schwarz …“.
  Analyse-Werkzeuge (05.12.2026, im Worktree vorab angesehen, Nutzer: „übernehmen“):
  - Gebietskarte (`model/ownership.ts`, Haken „Gebietskarte“, `gotv.katagoOwnership`, Vorgabe aus):
    KataGos `ownership` (−1 Weiß … +1 Schwarz je Punkt, kam vom Worker schon immer mit) als Felder,
    größer = sicherer; tote Steine bekommen das Feld des Besitzers mit rotem Rand. Nie beim
    Fehler-Üben (`onOwnership(…, null)`), sonst verriete sie die Lösung.
  - Erwartete Folge beim Zeigen: Maus über einem Vorschlag (Brett-Kreis oder Listenzeile) →
    `getPvPoints` als durchscheinende, nummerierte Steine (`Board preview`), die Kreise weichen.
  - Partiezug: violetter Ring (`Label ring`); nicht unter den 5 Vorschlägen → eigens bewertet
    (`KataGoEngine.evaluateMove`: `allowMoves` nur dieser Zug, Gruppe „background“), gestrichelter
    Kreis. „N Punkte schlechter als X“ rechnet jetzt `pointsBehind` (Vorsprung der Seite am Zug
    gegen den besten Zug) - vorher KataGos `pointsLost` (misst gegen die Stellungsbewertung).
  - „Klick aufs Brett“: Zug setzen / Zug bewerten (beliebiger freier Punkt, „Bewertet: …“ in der
    Liste) / Bereich wählen (zwei Ecken → `regionOfInterest`, blauer Rahmen, „Ganzes Brett“).
  - Ziffern 1-5 der Liste in den Farben ihrer Kreise (`--tone-*` in `app.css`, einmal für Brett und
    Liste). „Werte auf dem Brett“ seit 05.12.2026 unter `gotv.katagoBoardValues` (ein altes „aus“
    unter `gotv.katagoValues` zählt nicht mehr - Nutzer: Vorgabe an).
  - Stärkeres Netz merken (`model/kataGoNet.ts`, IndexedDB `gotv.katagoNet` per idb-keyval, nicht in
    „Meine Daten“; `ui/tv/kataGoNet.svelte.ts` für alle Felder einer Seite), „Kleines Netz
    verwenden“ vergisst es.
  - „Weiterrechnen“ (`gotv.katagoContinue`, Vorgabe aus): Stufen 100, 200 … 12.800 Visits mit
    `reuseTree`/`positionId` des Workers (der Baum wird weiterverwendet; gemessen ~7.800 Visits in
    30 s statt ~5.500 frisch). Stufen statt einer langen Suche, weil der Worker Anfragen nacheinander
    abarbeitet - dazwischen kommen „Zug bewerten“ und die Gesamtauswertung dran. Eine Stufe, die an
    `MAX_ANALYSIS_MS` stößt, fragt dasselbe Ziel nochmal, solange die Visits wachsen.
  - Bilanz je Spieler unter der Gewinnkurve: nur die mit Suche bestätigten Fehler
    (`mistakeSummaries`, alle ≥ 2 Punkte, nicht nur die 5 gezeigten). KEIN Durchschnitt über alle
    Züge: das Netz ohne Suche überschätzt in Kämpfen die Seite am Zug, die Werte springen Zug um Zug
    (EM-Finale Züge 150-155: 38, 13, 43, 15) - ergab 5 Punkte Verlust je Zug in einer Profipartie.
  - „‹ Voriger / Nächster Fehler ›“ und Bild ↑/↓ (`neighbourMistakes`) durch alle bestätigten Fehler.
  - Beispiel unter Live (EM-Finale, nur wenn nichts live ist): „Video ausblenden – mit KataGo
    analysieren“ zeigt in der Karte das ganze Nachspielen (`SgfReplayView embedded`, ohne „Andere
    Partie laden“) am selben Zug, KataGo an; „Video zuschalten“ zurück. Nur für Aufzeichnungen.
- Kanäle-Ausbau (23.11.2026): oben im Tab der Wochenplan (`ChannelWeek.js`, Mo-So, feste
  Sendezeiten, heute markiert, laufende rot). Jede Kanalkarte hat "Auf YouTube/Twitch
  öffnen (mit Chat)" (`getChannelLiveUrl`: YouTube `/channel/<UC>/live` führt zur laufenden
  Sendung) - Like, Abo und Schreiben im Chat gibt es nur auf der Plattform selbst.
  Chat in GoTV (`src/model/StreamChat.js`, `src/ui/tv/StreamChat.js`, Zwei-Klick):
  Twitch per offiziellem Chat-Embed `twitch.tv/embed/<login>/chat?parent=<host>` an
  Twitch-Kanälen und laufenden Twitch-Events; YouTube per `youtube.com/live_chat?v=<id>&
  embed_domain=<host>` nur bei Events mit `video_id` - für einen YouTube-Kanal kennt
  GoTV die Nummer der laufenden Sendung ohne YouTube-API nicht.
- Offline (Web-Version, 23.11.2026): eigener Service Worker `public/gotv-sw.js`, registriert
  von `src/util/offline.js` NUR im Production-Build mit `REACT_APP_GUEST_ONLY=true`
  (GitHub Pages) - nicht in der Desktop-App (läuft lokal) und nicht im Dev-Server. Die von
  CRA zusätzlich erzeugte `service-worker.js` (lädt Workbox von einem Google-CDN) bleibt
  unbenutzt. Registriert als `gotv-sw.js?v=<Hash von main.*.chunk.js>`: jeder neue Build
  installiert einen neuen Worker, der alte App-Cache wird beim Aktivieren gelöscht.
  Beim Installieren gespeichert: alle Dateien aus `asset-manifest.json` plus index.html,
  manifest, Icons, tv/events.json, das EM-Finale und KataGo komplett (Worker, WASM, Netz).
  Doppelte Adressen werden vorher entfernt (`cache.addAll` scheitert sonst still).
  Strategien: Seitenaufrufe und events.json (lokal + raw.githubusercontent) zuerst Netz
  (6 s), sonst letzter Stand; /static/ und /katago/ aus dem Speicher; OGS-SGF
  (`/api/v1/games/<id>/sgf`) einmal geladen -> gespeichert (laufende Partien liefert OGS mit
  403, die werden nie gespeichert); OGS-Details und Spielerlisten zuerst Netz OHNE
  Zeitlimit (Live-Brett pollt sie, ein langsames Netz darf keinen alten Stand zeigen),
  nur bei Netzfehler der letzte Stand; Daten-Cache max. 300 Einträge. Streams, Live-Bretter,
  KGS nie. `OfflineNotice` zeigt ohne Netz, was weiter geht. Eine Partie aus einer Adresse
  steht jetzt schon beim Öffnen unter "Zuletzt nachgespielt" (vorher erst nach dem ersten
  Zug), damit man sie offline wiederfindet. Geprüft 23.11.2026 mit Playwright
  (`setOffline`): App lädt, Turnierpartie Ovsiienko - Surma öffnet, KataGo rechnet.
- "Meine Daten" (`src/model/Backup.js`, `src/ui/tv/BackupPanel.js`, unten im TV-Tab,
  23.11.2026): "Sicherung speichern" lädt alle `gotv.*`-Schlüssel als JSON-Datei herunter
  (`{format: "gotv-backup", version: 1, createdAt, data}`, ohne `gotv.notified`, damit das
  andere Gerät seine eigenen Erinnerungen behält). "Sicherung einspielen …" prüft die Datei
  (fremde/kaputte Einträge fallen weg, neuere Version -> Hinweis), zeigt den Inhalt in
  Worten und führt erst nach "Einspielen" zusammen, ohne etwas zu löschen: Favoriten
  vereinigt, `gotv.replays` pro Partie der neuere Stand (`updatedAt`, max. 30 Partien),
  `ogsLinks`/`boardDelays` pro Eintrag aus der Datei, einfache Einstellungen aus der Datei.
  Danach lädt GoTV neu, damit alle Teile die Daten neu lesen. Seit 28.11.2026 nennt die Sicherung
die bekannten Einstellungen beim Namen („5 Einstellungen (Design, Farbton, Töne, Klang der
letzten Sekunden)“, `BACKUP_SETTING_NAMES`) - Design, Farbton und Klänge reisen mit. Kein Konto, kein Server: die
  Datei trägt man selbst (z. B. per Cloud-Ordner aufs Tablet). Geprüft mit zwei getrennten
  Browser-Profilen (Stern + Variante kommen an).
- "Mein GoTV" (`src/model/TvFavorites.js`, `src/model/MyGoTv.js`, `src/ui/tv/MyGoTv.js`,
  `FavoriteStar.js`): Stern ☆/★ an Kanälen (ChannelCard) und Turnieren (CalendarEventCard,
  damit auch BroadcastCard). Gespeichert nur im Browser (`gotv.favorites`
  {channels, events}). Favoriten-Kanäle stehen im Kanäle-Tab ganz oben ("★ Favoriten"),
  Favoriten-Turniere tragen im Monatsblatt "★". Oben unter Live listet "Mein GoTV" die
  Favoriten: läuft gerade / nächster Termin (Kanal: nächste feste Sendezeit, "(geplant)";
  Turnier: Kalendertermin), vorbei Turniere fallen weg. Erinnerung 10 Min. vor Beginn per
  Browser-Notification (`gotv.reminders`, schon gemeldete in `gotv.notified`), geprüft im
  60-s-Takt von TvScreen und nur solange GoTV offen ist; ganztägige Turniere ohne `start`
  bekommen keine Erinnerung.
- CI + Web-Version (`.github/workflows/ci.yml`, Stand 25.11.2026): jeder Push/PR prüft die
  App (`check`, `lint`, Tests in Chromium + WebKit, Build), die Python-Tools und den
  Desktop-Server. Auf master wird danach die App mit `VITE_GUEST_ONLY=true BASE_PATH=/GoTV`
  nach https://ajiai-labs.github.io/GoTV/ veröffentlicht (fürs Tablet: Seite öffnen, "Zum
  Startbildschirm"). Dort gibt es nur das Gast-TV: KGS lässt Anfragen nur von seiner eigenen
  Webseite zu, die Desktop-App braucht dafür ihren lokalen Proxy. `404.html` = `index.html`
  fängt Unterpfade ab; `/GoTV/neu/` und `/GoTV/tv` sind Weiterleitungen. Tägliche Bot-Commits (GITHUB_TOKEN) starten
  keinen Workflow - die Web-Version lädt events.json ohnehin zur Laufzeit von GitHub.
- Doppelte Einträge: `dropImportedDuplicates` (`src/model/tv.js`) behält pro Übertragung
  (gleiche Startzeit, gleicher Kanal) nur den Eintrag mit dem besten Rang
  (`getSourceRank`): Hand-Eintrag vor Speed-Go-Import vor anderen Importen (z. B.
  twitch-egf). Der Hand-Eintrag bleibt, weil er Bretter/Partien trägt und nicht
  verschwindet, wenn der Import den Termin vergisst.
- Speed-Go-Importer (`tools/speedgo.py`, `--source speedgo` in `tools/update_events.py`,
  23.11.2026): liest speedgochampionship.com/bracket (robots.txt geprüft: nur
  Cloudflare-Kommentare, keine Regeln). Kommende Begegnungen mit Datum ("Sunday · 29. 11.
  6pm CET", Jahr aus der Saisonangabe im Seitenkopf, über Neujahr) -> Einträge
  `speedgo-<datum>-<nachname>-<nachname>` auf dem EGF-Twitch-Kanal, 18 Uhr, 180 Min.,
  Runde aus der Bracket-Spalte. Beendete Begegnungen zeigen auf der Seite kein Datum mehr,
  nur Spieler + "online-go: G1 G2 ..."-Links: diese Partienummern bekommt der Eintrag
  derselben zwei Spieler (Nachnamen, Akzente egal) als `ogs_game_ids` - Hand-Eintrag
  zuerst, dann speedgo, dann andere Importe - nur wenn er noch keine hat. Ergebnisse werden
  NICHT übernommen (Spoiler). Ein Hand-Eintrag derselben Paarung am selben Tag verhindert
  den Import-Eintrag. Vergangene speedgo-Einträge bleiben 120 Tage.
  Kommende Begegnungen bekommen `ogs_players` (26.11.2026, Wunsch: Brett neben dem Stream
  auch vor dem ersten Partielink): die Seite nennt nur Klarnamen, die OGS-Konten stehen in
  `OGS_ACCOUNTS` (`tools/speedgo.py`, abgelesen aus den OGS-Partien der Bracket-Seiten 2025
  und 2026) und werden täglich aus den Partien gespielter Begegnungen der laufenden Saison
  ergänzt/überschrieben (`learn_ogs_accounts`, eine OGS-Anfrage pro Begegnung, 1 s Pause,
  OGS antwortet Serien mit 429). Gelernt wird nur per Ausschluss (ein Konto der Begegnung
  gehört einem bekannten Spieler), nie geraten; ein bekannter Spieler reicht der App
  (`pickOgsGameId`). Spieler wechseln Konten zwischen Saisons (Jabarin, Kachanovskyi). 0 gefundene
  Begegnungen -> Abbruch ohne Schreiben. Läuft täglich im Workflow (letzter Import-Schritt,
  `continue-on-error`, Fehler melden sich über das Fehler-Issue) und in
  `refresh_tv_events.py` (letzte Quelle). Tests: `tools/test_speedgo.py` mit künstlicher
  Seite `tools/testdata/speedgo-bracket-sample.html`.
- Twitch-Sendepläne aller Twitch-Kanäle (28.11.2026): `--source twitch --twitch-channel <login>`
  (`TWITCH_CHANNELS` in `tools/update_events.py`: usgoweb/AGA 105720862, yungusengdojang 564494977;
  Kennungen einmalig über decapi.me nachgeschlagen, EGF 154830311 zur Gegenprobe), derselbe
  schlüssellose iCalendar-Weg wie `twitch-egf` (der seinen Quellnamen behält). Einträge `source`
  `twitch-<login>`; täglich im Workflow (Schritt „Import other Twitch schedules“, ein Kanal-Fehler
  stoppt die anderen nicht) und in `refresh_tv_events.py`. Stand 28.11.: beide Sendepläne leer.
- Neue Videos der YouTube-Kanäle (28.11.2026): `--source youtube-rss` (`tools/youtube_videos.py`)
  liest den offiziellen Kanal-Feed `youtube.com/feeds/videos.xml?channel_id=UC…` (ohne Schlüssel,
  aber ohne CORS - daher im täglichen Import, nicht in der App) jedes YouTube-Kanals aus `channels[]`
  und schreibt die oberste Liste `videos` [{channel, video_id, title, published}] (je Kanal max. 6,
  max. 60 Tage); ein fehlender Feed behält die Videos seines Kanals, keiner lesbar → nichts
  geschrieben. Angekündigte Livestreams stehen mit im Feed (ohne Startzeit). App: Kanäle-Tab
  „Neue Videos der Kanäle“ (`ui/tv/ChannelVideos.svelte`, `getRecentVideos`: 12, höchstens 3 je
  Kanal, 45 Tage), Klick öffnet das Video hinter der Zwei-Klick-Sperre (`StreamEmbed`), daneben
  „Auf YouTube“. Täglich im Workflow (Schritt „Import YouTube channel videos“) und in
  `refresh_tv_events.py` (Quelle `youtube-rss`, behält beim Fehlschlag die alten Videos).
- Ergebnisse vergangener Turniere (28.11.2026): der EGF-Grand-Prix-Import liest zusätzlich die
  vergangenen Zeilen (`egf-gp-past`) und setzt bei den behaltenen Einträgen `winner` (Spalte „Winner“,
  ggf. mit „EGF 1st: …“; `parse_egf_calendar_winners`/`apply_egf_winners`). Optional von Hand:
  `results_url` (nur https). Die Turnierkarte zeigt nach dem Ende „Ergebnis anzeigen“ (Sieger erst
  auf Klick - kein Spoiler beim Nachspielen) und „Ergebnisse“. Die European Go Database ist hinter
  einer Cloudflare-Prüfung (automatische Abrufe bekommen „Attention Required“) - kein Import, und ein
  von Hand gesetzter EGD-Link würde im Link-Check als Fehler erscheinen (wie go-bundesliga.de).
- Link-Check (`tools/check_links.py`) überspringt `*.test.js` (erfundene Test-URLs). Bekannte
  Restfunde (23.11.2026): Platzhalter `online-go.com/game/…` in `BroadcastCard.js` und
  go-bundesliga.de (antwortet automatischen Abrufen mit 403).
- `src/ui/tv/TvSourceBadge.js` — Badge "KGS"/"OGS" an jedem Brett der TV-Brettliste
  (`GameList` mit `showSource`) und im Kopf von `TvGamePanel`. Watch bleibt ohne Badge.
- `src/ui/tv/TvGamePanel.js` — KGS-/OGS-Brett mit lokaler BoardNav und denselben
  Beobachter-Komponenten wie GameScreen (GamePlayersInfo, GameInfo, UserList, GameChat,
  ChatMessageBar, GameMoreMenu); Zurückspulen bleibt bei Live-Updates erhalten,
  "letzter Zug" kehrt zum automatischen Folgen zurück. OGS-Chat ist anonym read-only
  (live über die Echtzeit-Verbindung, sonst erst nach Partieende aus dem SGF); `game.sgfUrl` gibt GameMoreMenu die
  quellenneutrale SGF-URL (bei OGS erst nach Partieende gesetzt).
- `public/tv/events.json` — Event-Daten (fetch beim Öffnen des TV-Tabs).
- Nav-Punkt "tv": types.js (NavOption) + index.js (isValidNav) + meta/Nav.js + Main.js.
- Stream-Öffnen aus dem Chat: dispatch `TV_OPEN_STREAM` {url} → nav "tv" → TvScreen zeigt
  Zwei-Klick-Platzhalter; Embed-Builder in `src/ui/tv/StreamEmbed.js`.
- Dev-Harness `#tv-dev` gab es nur in der alten App (mit ihr entfernt). Zum Ansehen eines
  Live-Zustands: Dev-Server einer Kopie (git worktree) mit einem erfundenen laufenden Event
  in `public/tv/events.json`, Kalender dort lokal statt von GitHub laden.
  `public/tv/demo.sgf` bleibt Test-Fixture für `sgf_url`.

## Turniere in den eigenen Kalender (19.12.2026)

Wunsch des Nutzers (Google Kalender), ohne Server: An jeder kommenden oder laufenden Turnierkarte „In meinen Kalender:
In Google Kalender · Kalenderdatei (.ics)“ (`ui/tv/AddToCalendar.svelte`): der Google-Link öffnet Google Kalender mit dem
Termin ausgefüllt (`googleCalendarUrl`), die Datei entsteht im Browser (`calendarFile`). Unten auf der Kalenderseite „Alle
Turniere in deinem Kalender“ (`ui/tv/CalendarSubscribe.svelte`): Abo von `public/tv/turniere.ics` über
raw.githubusercontent.com (Google per `cid=webcal://…`, Kalender-Apps per `webcal://`, Adresse zum Kopieren). Die Datei
schreibt der tägliche Import (`tools/calendar_feed.py`, Schritt „Write the tournament calendar feed“; nur die letzten 30
Tage und Kommendes, doppelt importierte Übertragungen einmal wie `dropImportedDuplicates`; ändert sich nur `DTSTAMP`,
bleibt die Datei, sonst gäbe es jeden Tag einen Commit). Ein Termin = dieselben Zeilen in Datei und Abo: App
(`model/calendarExport.ts`) und Python werden gegen `app/src/lib/model/__fixtures__/calendar-cases.json` geprüft - Änderungen am Format
in BEIDEN. Zeiten wie das Live-Fenster: ein Tag mit `start` von dort für `duration_minutes` (Vorgabe 240, höchstens 48 h),
sonst ganze Tage. UID `<id>@ajiai-labs.github.io` - eine neu importierte Datei ersetzt den Termin. Kein VALARM (Google
ignoriert ihn beim Import, die Kalender-App nimmt ihre Vorgabe). PRIVACY.md nennt Google Kalender. Ungeprüft: ob Google
das Abo von raw.githubusercontent.com annimmt (dort `text/plain`) - beim Nutzer ausprobieren.

## Fremde Partien ins Training (19.12.2026)

Wunsch des Nutzers („Keep it simple“): Favoriten (= „Spielern folgen“) oder Mannschaftskameraden auf KGS, deren
Partien anhaken und von KataGo als Übungsmaterial auswerten lassen - ersetzt für KGS ein eigenes Turnierarchiv.
- „Gefolgte Spieler“: der Name ist ein Knopf und öffnet das Profil mit Archiv (auch wenn der Spieler offline ist).
- Profil → Partien: „Partien ins Training …“ (`ui/user/ArchivePicker.svelte`, nur Desktop - KGS' Archiv sendet der
  Web-Version kein CORS): Häkchen nur an beendeten, öffentlichen Partien mit Endergebnis (`canPick`, Fair Play), höchstens
  20 (`ARCHIVE_PICK_LIMIT` = ein Import-Lauf). „Ins Training übernehmen“ holt sie nacheinander über `/kgs-sgf/` (1 s
  Pause, `ui/training/archiveImport.ts`), prüft sie wie eine Importdatei (`readImport`: Doppelte, schon ausgewertete,
  ohne Züge), legt Kopien in den Importordner (`importLibrary.add`) und startet den vorhandenen Import-Lauf. Wahl immer
  „Studienmaterial – beide Farben“ (`STUDY`), auch wenn du selbst spielst - eigene Partien laufen über „Meine Partien auf
  KGS“; zählt nie zu „Wo deine Punkte bleiben“. Eine eigene Partie, die schon über „Meine Partien auf KGS“ ausgewertet wurde (`/kgs-sgf/`-Adresse unter den
  ausgewerteten), wird nicht noch einmal geholt. Nicht während der eigenen Partie, nicht während ein Lauf läuft.
- Archiv-Dialog einer Partie (`UserGameSummary`): unter „Mit KataGo analysieren“ „Als Studienmaterial übernehmen“
  (`ui/user/StudyMaterialButton.svelte`, gleiche Bedingung wie der Analyse-Knopf: beendet, öffentlich, Desktop) - holt die
  eine Partie und legt nur die Kopie ab, ohne zu rechnen; ausgewertet wird über „N noch nicht ausgewertete auswerten“
  unter KataGo-Training (Codex-Vorschlag, KISS: kein eigener Zustand „vorgemerkt“, die Importliste kennt „Noch nicht
  ausgewertet“). Schon abgelegt → „Liegt schon bei den importierten Partien“, schon ausgewertet → „Ist im Training schon
  ausgewertet“. Grenzen: 20 je Lauf, 300 gespeicherte Auswertungen (die ältesten fallen aus Statistik/Aufgaben-Zuordnung,
  die Kopie bleibt), Kopien bleiben, bis man sie löscht - nichts muss weichen.
- `GameSummaryList` kann Häkchen (`pick`); Datum steht seit dem 19.12. vor dem Ergebnis in fester Breite (Nutzer: Tage
  auf einen Blick).

## Länderauswahl im Kalender (19.12.2026)

Wunsch des Nutzers: Jeder wählt sein Land (auch mehrere) und hat dessen Turniere in GoTV und im eigenen Kalender, auch
Städteturniere vor Ort. Kein GoTV-Konto: die Wahl merkt der Browser (`gotv.countries`, auch in „Meine Daten“).
- Daten: Termine tragen `country` (ISO 3166, „DE“), `city`, `place` (Veranstaltungsort, Adresse) oder `online: true`
  (`validateTvEvent` übernimmt sie, eine kaputte Angabe fällt weg, der Termin bleibt). Ohne `country`: Übertragungen und
  Online-Turniere für alle - immer sichtbar.
- Quellen: DGoB jetzt ALLE Termine in Deutschland (`dgob_is_imported`: alles außer reinen `ausland`-Terminen; vorher nur
  Bundesliga/Online/DM), mit Ort aus `venue`; „online-turnier“ → `online`. Alle anderen europäischen Länder aus dem
  EGF-Turnierkalender eurogofed.org/calendar (`tools/egf_calendar.py`, `--source egf`, robots.txt erlaubt es; Deutschland
  bleibt beim DGoB; Kontaktspalte = Adressen von Personen wird NICHT übernommen; Name = Linktext, die Grand-Prix-Stufe
  dahinter gehört nicht dazu). Doppelte: eine EGF-Zeile mit einem Termin einer anderen Quelle am selben Tag in derselben
  Stadt (Klammerzusatz egal) wird übergangen - deshalb tragen Grand-Prix-Termine (`egf-calendar`) jetzt auch `city`/
  `country` (englischer Name → Code, `egf_calendar.country_code`) und der Schritt läuft im Workflow nach dem Grand Prix.
  Außerhalb Europas (USA, Japan, Korea) noch keine Quelle.
- App: `model/countries.ts`, `ui/tv/countries.svelte.ts`, `ui/tv/CountryPicker.svelte` über dem Kalender (Monat und
  Liste zeigen nur die gewählten Länder plus alles ohne Land; nichts gewählt = alle), an der Karte „Vor Ort · Orsay,
  Frankreich“ / „Online-Turnier“ (Ländernamen über `Intl.DisplayNames` in der Sprache der Oberfläche). Live bleibt
  ungefiltert.
- Abo: `tools/calendar_feed.py` schreibt neben `turniere.ics` (alle, Adresse bleibt für bestehende Abos) je Land
  `public/tv/kalender/<code>.ics` und `kalender/online.ics` (alles ohne Land); ein Land ohne Turniere behält einen leeren
  Kalender (Abos bleiben gültig). `LOCATION` = Ort, Adresse, Stadt, Code (Google zeigt die Anfahrt; auch im Google-Link).
  Der Abo-Kasten zeigt je gewähltem Land ein Abo, dazu Online und Alle - je eine Zeile, „Abonnieren“ klappt Google, Kalender-App
  und Adresse auf (28.12.2026, Idee von Codex; das KataGo-Modell-Feld bleibt bewusst wie es ist).
- Link-Check: Termine der Quellen `dgob` und `egf` werden nicht geprüft (`ORGANISER_SOURCES`) - Seiten der Veranstalter,
  täglich neu gelesen, ein toter Link wäre nicht zu reparieren und färbte jeden Lauf rot.
- Beim Ansehen im Dev-Server: Außerhalb der Desktop-App lädt GoTV `events.json` zuerst von GitHub - neue Felder erscheinen
  erst nach dem Push (oder die Anfrage in Playwright auf die lokale Datei umleiten).

## Turniere in der Nähe (28.12.2026)

Wunsch des Nutzers: Stadt eingeben, Turniere für einen Zeitraum oder das ganze Jahr. Dritte Ansicht im Kalender neben Monat und
Liste (`ui/tv/NearbyTournaments.svelte`, `gotv.calendarView` = `near`): Stadt mit Vorschlägen, 3 Monate / 6 Monate (Vorgabe) /
Ganzes Jahr, Karten nach Luftlinie („Den Bosch · 143 km“). Die Länderauswahl gilt dort nicht (Turniere hinter der Grenze).
- **Keine eingebaute Karte** (Nutzer: „mit Verlinkung immer besser“): an jeder kommenden Turnierkarte vor Ort, in allen Ansichten,
  „Route in Google Maps“ (`routeUrl`, `model/towns.ts`) - nur das Ziel, nie die eigene Stadt.
- Die Stadt bleibt im Browser (`gotv.nearby`, auch in „Meine Daten“). Städteliste `public/tv/towns.tsv`: Orte ab 1000 Einwohnern
  in Europa und den EGF-Ländern (63.719, 2,3 MB, übertragen rund 1 MB), aus GeoNames (CC BY 4.0 - Nennung in der Datei, „Über
  GoTV“ und README behalten), von Hand erzeugt mit `tools/make_towns.py`, nicht im täglichen Import. Geladen erst mit der Ansicht.
- Ort eines Termins = `city` + `country` (`locateCity`: Schreibweisen, „Koeln“, englische Namen, „X (near Y)“). Was fehlt (z. B.
  Damüls, rund 300 Einwohner), steht am Ende unter „Entfernung unbekannt“.
- Ungeprüft: ob Google jede Adresse des DGoB richtig findet (der Link enthält Veranstaltungsort, Straße, Stadt, Land).

## Jetzt auf KGS, Regeln in der Partieliste (28.11.2026)

Anlass: ein KGS-Turnier fehlte unter Live - Live baut Karten nur aus Kalendereinträgen und hängt
`event`-Partien daran; KGS-Turniere (Partietyp `tournament`, vom KGS-Turnierleiter in eigenen
Räumen, `tournOnly`) tragen kein `event`. Neu (Vorschlag eines Prüfberichts, vom Nutzer
übernommen):
- Live, Abschnitt "Jetzt auf KGS" (`ui/tv/KgsNow.svelte`, `getKgsNowGroups` in `model/tv.ts`):
  laufende Turnierpartien und von KGS als `event` geführte echte Partien, nach Raum gruppiert
  (meiste Bretter zuerst), ohne die schon auf einer Übertragungskarte gezeigten. Klick öffnet wie
  auf Beobachten; "In die Brettübersicht" holt die Bretter eines Raums dorthin (bis sie voll ist).
  Nur Daten der KGS-Partielisten, keine zusätzlichen Anfragen; nicht in der Web-Version.
- Partieliste (Beobachten, Live, Spielen): Brettgröße immer (auch 19×19) und vorn, dann Zeit und
  Regelwerk (`GameRulesDisplay full`). Ein Listeneintrag trägt die Regeln als eigene Felder
  (dataTypes "Game channel"): `parseFlatRules` (`model/game/parse.ts`) liest Größe, Komi (auch 0 -
  vorher fielen bei Komi 0 Größe und Vorgabe weg), Vorgabe, Regelwerk (Text) und, falls KGS sie
  schickt, Zeitsystem und Zeiten. Ob die echte KGS-Liste Zeitregeln enthält, ist ungeprüft
  (GoUniverse und CGobans Liste zeigen keine); ohne sie erscheint die Zeit wie bisher erst nach
  dem Öffnen. Das Regelwerk als Text ersetzt nie das Regel-Objekt (`GAME_CHAN_PROPS`).

## Daten Dritter, kein KI-Training (28.11.2026)

Wunsch des Nutzers: GoTV zeigt Termine, Partien und Videos anderer (KGS, OGS, EGF, DGoB, Speed Go,
YouTube, Twitch) - wer GoTV ausliest, soll sie nicht für KI-Training verwenden. Einmal erwähnt,
nicht auf jeder Seite (Nutzer): Einstellungen → „Über GoTV“ → „Daten und Quellen“
(`AboutGoTv.svelte`), README-Abschnitt „Data sources and AI training“, Feld `notice` oben in
`public/tv/events.json` (die Importe behalten es). Maschinenlesbar, unsichtbar in jeder Seite
(`app/src/app.html`): `<meta name="tdm-reservation" content="1">` (W3C TDMRep) und
`<meta name="robots" content="noai, noimageai">` - Suchmaschinen dürfen weiter indexieren. Eine
robots.txt wirkt bei GitHub Pages nicht (Projektseite unter /GoTV/, robots.txt gilt nur für die
Domainwurzel). Die MIT-Lizenz gilt für den Code, nicht für Daten Dritter.

## Filter unter Beobachten (28.11.2026)

Über der Partieliste (`GameListFilter`, für laufende Partien): Suche nach Spieler, Raum oder
Partiename, Brettgröße (19/13/9), Tempo (Blitz/Schnell/Normal/Langsam nach `getGameTimeSpeed` -
nur angeboten, wenn KGS in den Listen Zeitsysteme schickt), „Nur Turniere“ (Typ `tournament` oder
`event`), Sortierung (wie bei KGS / Stärkste zuerst / Meiste Zuschauer / Gerade begonnen), dazu
„N von M Partien“ und „Filter zurücksetzen“. Alles aus den KGS-Partielisten, keine Anfragen;
gemerkt im `watchFilter` wie Raum und Bots. Logik `model/game/filter.ts` (`filterGames`), von
`GameList` angewandt (auch Spielen/Herausforderungen: Raum, Bots, Größe, Suche, Sortierung).

## Beobachten als Liste (01.12.2026)

Die laufenden KGS-Partien stehen in einer filter- und sortierbaren Liste (`GameList`).
Ein Stern vor dem Namen markiert gefolgte Spieler. Ein Klick öffnet die laufende Partie
als Zuschauer. Mit dem Haken „Partien in die Brettübersicht holen“ öffnet sie sich in der
separaten Brettübersicht mit bis zu sechs Brettern. Die Turnierbretter unter Live verwenden
weiter `BoardPreviewGrid`.

## Partieliste in Spalten, Zeitregel in Worten (28.11.2026, nach Mockups)

Mockups `~/Downloads/GoTV-Mockup-Beobachten.png`/`-Partiefenster.png` (aus einem Designvorschlag),
vom Nutzer übernommen: Partieliste (`GameList`) mit Kopfzeile und festen Spalten Spieler · Zug ·
Zuschauer · Brett und Zeit (`--game-list-columns`, letzte Spalte fest breit, sonst verrutschen
Zeilen mit Raumnamen; unter 700 px ohne Kopf, Werte in einer Zeile unter den Spielern). Raum nur
noch bei Turnierpartien (Typ `tournament` oder `event`) - Nutzer: zwei Spieler aus verschiedenen
Ländern spielen in irgendeinem Raum, der Raum sagt nur bei Turnieren etwas; der Raumfilter bleibt.
Zeitregel überall in Worten (`formatTimeSystemDe` in `GameTimeSystem.svelte`): „30 Min. + 5×30
Sek.“, „20 Min. absolut“, „10 Min. + 25 Steine in 5 Min.“ (statt „30:00 + 5×0:30“). Partiefenster:
grüner Balken links an der Zeile des Spielers, dessen Uhr läuft (`GamePlayersInfo-toMove`).
Schrift (30.11.2026, nach Bildvergleich derselben Seiten): Nutzer „Noto Sans finde ich besser, das
wird klarer“ - und umschaltbar. Einstellungen → Design → „Schrift“: Noto Sans / Bricolage /
Klassisch (Tahoma), `ui/font.svelte.ts`, `<html data-font>`, `gotv.font` (auch in „Meine Daten“),
`app.html` setzt sie vor dem ersten Zeichnen. Ohne Wahl: Modern Noto Sans (neue Vorgabe, Paket
`@fontsource-variable/noto-sans`, wird mitgeliefert - Windows hat Noto nicht), Classic Tahoma; eine
Wahl gilt in jedem Design.
Farbton (Nutzer: wärmer als das Graugrün, selbst wählbar, je ein sanfter Ton pro Grundfarbe):
Einstellungen → Design → „Farbton“: Warmes Papier (Vorgabe seit 28.11.2026, die Grundwerte in
`app.css`), Gelb, Rot, Blau, Grün (das bisherige Graugrün). Er kombiniert sich mit jedem Design
(Nutzer: „daraus ergibt sich die Kombination“): Modern (Seite und gedämpfte Flächen), Modern
dunkel (dunkle Fassung des Tons), Classic hell/dunkel (Fenstergrau und Hintergrund getönt).
`ui/tone.svelte.ts`, `<html data-tone>`, `gotv.tone`; `app.html` setzt Design und Ton vor dem
ersten Zeichnen; das Brett bleibt Holz. Web-App-Manifest `background_color` auf Warmes Papier.
Ein Design „Automatisch (Tag/Nacht)“ gab es kurz und ist wieder entfernt (Nutzer: hell und dunkel
wählt man selbst).
Classic dunkel (`oldschool-dark`, 28.11.2026, Wunsch: Classic hell und dunkel wie Modern): auf
`<html>` `data-design="oldschool"` (alle Classic-Regeln der Komponenten greifen) plus
`data-scheme="dark"` (`applyDesign`, `isClassic` in `ui/design.svelte.ts`). Die festen
3D-Rahmenfarben der Komponenten sind Variablen mit den alten Werten als Standard
(`--bevel-light` #ffffff, `--bevel-face` #ece9e2, `--bevel-dark` #808080) - Classic hell bleibt
pixelgleich, Classic dunkel setzt dunkle Rahmen.

## TV-Quellen-Grundsatz (Live / Watch / TV-Kalender)

Policy, von dir als "Stufe 1" bezeichnet:

- **Watch** (bestehend, unverändert) bleibt für ALLE laufenden KGS-Partien reserviert
  — wie vor diesem Fork.
- **TV → Live** ist NICHT "irgendeine starke Partie", sondern ausschließlich für
  Übertragungen:
  (a) KGS-Partien mit `game.event === true` (offiziell übertragene Turnierpartien),
  (b) Kalender-Events (Phase 3), die gerade live sind.
  Alle anderen aktiven KGS-Partien gehören nur in "Watch".
- **Sehenswert-Regel (17.11.2026, ersetzt "nur mit Videokanal" vom 13.11.):** Ein
  Kalender-Event erscheint unter Live, wenn es gerade läuft UND etwas zu sehen ist:
  Videokanal ODER zugeordnetes Brett (`kgs_room`/`kgs_players`/`ogs_game_id`/
  `ogs_players`) — `isWatchable` in `src/model/tv.js`. Große Turniere ohne Stream
  stehen also mit ihren Brettern unter Live ("Brett öffnen" statt "Stream laden");
  gibt es einen Stream, läuft er daneben. Ein Event ohne Video und ohne Brett bleibt
  nur im Kalender.
- **TvSource-Interface:** Implementiert sind `KgsTvSource` und `OgsTvSource`.
  OGS liefert ausschließlich Bretter zu expliziten `ogs_game_id`- oder
  `ogs_players`-Feldern im Kalender, niemals eine Rangliste beliebiger laufender
  OGS-Partien. `IgsTvSource` (Pandanet/IGS)
  ist absichtlich BLOCKIERT — `/igs-bridge` in `goTV_local.py` antwortet 501, bis die
  IGS-Nutzungsbedingungen geprüft sind (Kontakt laut Pandanet-FAQ:
  `developer@pandanet-igs.com`).

### Umsetzungsstand
- [x] Schritt 1: `event`-Flag ist im KGS-Protokoll vorhanden und wird bereits
      eingelesen (verifiziert, nicht neu gebaut).
- [x] Schritt 2: Live-Filter auf `game.event === true` + Kalender-Live.
      `KgsTvSource.getLiveBroadcasts` (`src/model/TvSource.js`), `TvScreen.js`
      zeigt nur noch `broadcasts` — kein "alle aktiven Partien"-Fallback mehr,
      "Dan only"-Filter nirgends mehr im Code (verifiziert per grep, nicht nur
      behauptet).
- [x] Schritt 3: Leerzustand "Gerade keine Übertragung" + nächstes Kalender-Event
      + "Zum Kalender"-Button, wenn nichts live ist (`TvScreen.js:124-141`).
- [x] Schritt 4: Stream neben dem Brett via `kgs_room`/`kgs_players`
      (`tv.js` `getLiveEventForGame`, von `TvSource` genutzt).
- [x] Schritt 5: "Nachspielen"-Vorschlag nach Partieende
      (`GameReplaySuggestion.js` + `GameScreen.js:347`, an `isGameOverNode`).
- [x] `TvSource`-Interface mit `KgsTvSource` als eigene Abstraktion
      herausgelöst (`src/model/TvSource.js`, `kgsTvSource`) — `TvScreen` liest
      nicht mehr direkt auf KgsClient-Daten.

## Roadmap

- [x] Phase 0 — Lauffähig: yarn via corepack, dart-sass, NODE_OPTIONS; Login-Screen + Build grün
- [x] Phase 1 — Bestandsaufnahme (Abschnitt "Bestand")
- [x] Phase 2 — Go TV: Live-Top-Partien (Rang-Sortierung/"Dan only") — ersetzt durch
      den TV-Quellen-Grundsatz oben (Live = Übertragungen mit Videokanal)
- [x] Phase 3 — Turnierkalender
- [x] Phase 4 — Stream-Links im Chat
- [x] Phase 5 — Nachspielen (SGF-Replay) (Commit be3f25d)
- [x] Phase 6 — nur Dokumentation (siehe "Offene Roadmap" unten)
- [x] Desktop-Paket (GNOME): lokaler Server, Proxy-Korrektur, DNS-Rebinding-Guard,
      Launcher/Icon/.desktop, install.sh/uninstall.sh
      (Commits 05c4082, 9f9dc18, 86a901e, 41fed13, 1959ce5, 98655e7, 38cab76)
- [x] TV-Quellen-Grundsatz, Schritte 1-5 (siehe Abschnitt oben)
- [x] events.json Schema v2: `channel`-Feld, Live-Kanal-Embeds (415b1d7), Archiv nach
      14 Tagen (41d7f58), Platzhalter entfernt (19697b1), Remote-Fetch von GitHub mit
      1h-Cache + lokalem Fallback (edceeaf); dazu `channels[]` (f3fcbea), `region`
      (b0f404c), `kgs_room`/`kgs_players` (8285331), `duration_minutes` (379b73a)
- [x] OGS-Bretter für Kalender-Übertragungen: `ogs_game_id`, anonymer REST-Adapter,
      Live-Polling aus `gamedata` (Züge, Uhren), OGS-Partiechat nach Partieende,
      Quellen-Badge KGS/OGS, Wiederverwendung von BoardContainer/TvGamePanel
- [x] App-Name + Icon: GoTV (Repo ajiai-labs/GoTV, Icon `desktop/icons/gotv.svg`)

## Bestand (Phase 1)

### Wie kommen Spiellisten an?
- KgsClient pollt per XHR-Long-Polling die KGS-JSON-API (`GET _apiUrl`), Nachrichten →
  `AppActions.onReceiveServerMessages` → `AppStore.dispatch` → `handleMessage`
  (Router in `src/model/index.js`) → `handleGameMessage` (`src/model/game/message.js`).
- Nach `LOGIN_SUCCESS` sendet `AppActions.onLoginSuccess` `GLOBAL_LIST_JOIN_REQUEST`
  für "ACTIVES" und "CHALLENGES".
- Antworten `GAME_LIST` / `GLOBAL_GAMES_JOIN` / `ROOM_JOIN` mit `msg.games` →
  `parseGameChannel` je Spiel → `gamesById`. `handleGameMessage` baut daraus
  `activeGames` (type ≠ challenge, kein deletedTime) und `challenges`, sortiert via
  `sortGames` (`display.js`: Event zuerst, nicht-adjourned zuerst, dann nach Rank).
- Spieler landen zusätzlich in `usersByName` (`parseUser` → `rankVal` via
  `parseRankVal`: "3d"→3, "5k"→-5, "1p"→11, "?"→-9999). Dan: rankVal 1–9, Pro: 11+.

### Wie wird eine Partie beobachtet?
- `WatchScreen` zeigt `GameList` (activeGames, gefiltert) — Klick → `actions.onJoinGame(game.id)`.
- `onJoinGame`: dispatch `GAME_JOIN` + `WATCH_GAME {gameId}`, nav → "watch",
  sendet `JOIN_REQUEST {channelId}`. KGS liefert dann `GAME_JOIN`/`GAME_UPDATE`/
  `GAME_STATE` mit `sgfEvents`; `parseGameChannel` baut den `tree` (`parseSgfEvents`),
  `computeGameNodeStates` rechnet Brett/Gefangene/Markup pro Knoten.
- `watchGameId` → `GameScreen` (`BoardContainer` liest `tree.computedState[tree.currentNode]`,
  `BoardNav` navigiert `currentNode`).

### Was macht playback.js?
- Nur Stub: verarbeitet `PLAYBACK_ADD` (Feld `playbacks` im AppState), Rest TODO
  (PLAYBACK_DATA, SETUP, SEEK, ERROR, DELETE). KGS-Server-Playback ist also NICHT
  implementiert. Für Phase 5 wird stattdessen der lokale GameTree genutzt:
  SGF parsen → GameTree bauen → Board rendern — ohne Server.

### Kann das Brett einen Spielbaum ohne Server-Verbindung anzeigen?
- Ja. `Board`/`BoardContainer` lesen ausschließlich `game.tree` (computedState,
  currentNode, currentLine). Ein Objekt `{tree}` genügt — kein Netzwerk nötig.
  Voraussetzungen: `tree.nodes` als GameNode-Map, rootNode/activeNode/currentNode/
  currentLine gesetzt, `computedState` via `computeGameNodeStates(tree, nodeId)`.
  `BoardNav` bringt bereits Slider (rc-slider), vor/zurück, Pfeiltasten, Zugnummer.
  ABER: `GameScreen` selbst braucht currentUser + actions (Server) — fürs Replay
  wird eine eigene View gebaut, die BoardContainer + BoardNav direkt nutzt.

### Wo hängt man einen neuen Navigationspunkt "TV" ein?
1. `NavOption` in `src/model/types.js` um `"tv"` erweitern.
2. `isValidNav` in `src/model/index.js` um `"tv"` erweitern (URL-Sync).
3. Tab in `src/ui/meta/Nav.js` (Muster: MainNav-item + A onClick → `actions.onChangeNav("tv")`).
4. Content-Branch in `src/ui/Main.js` (neuer Screen `TvScreen`).
5. Nav-URL-Sync läuft automatisch über `AppActions.onChangeNav` (history push) und
   `App._syncNav`/`isValidNav`.

## Bekannte Altlasten

- `UnderConstructionModal` / `onShowUnderConstruction` hat seit 25.11.2026 nur noch einen
  Aufrufer (Rengo/Simul-Herausforderungen in `onSelectChallenge`) und bleibt so. Rengo/Simul sind
  zurückgestellt (Nutzer 30.11.2026: „erst mal beruhen lassen, vielleicht überlege ich es mir
  später noch mal“) - nicht abgelehnt, vor dem Bau nachfragen.
- Entfernt 30.11.2026 (Nutzer: erledigen): `app/src/lib/util/offline.ts` samt Test (alte
  Registrierung von `gotv-sw.js`; die Web-Version nutzt `app/src/service-worker.ts`).

## Offene Roadmap (alte "Phase 6" der TV-Planung, nur dokumentiert)

- [ ] **(a) events.json von GitHub laden:** Community pflegt Events per PR,
  App lädt `raw.githubusercontent.com/<org>/<repo>/main/tv/events.json`
  (CORS-fähig). Vorab klären: Repo-Besitzer, Review-Prozess, Fallback
  auf das lokale `public/tv/events.json`, wenn der Fetch fehlschlägt.
  Ergänzung: ein erster, konkreter Umsetzungsvorschlag liegt bereits vor
  (events.json Schema v2, siehe Roadmap oben) — Repo-Besitzer/Review-Prozess
  sind noch offen.
- [ ] **(b) YouTube Data API — automatische Erkennung von Live-Übertragungen:**
  Live-Streams bekannter Go-Kanäle automatisch im Kalender anzeigen.
  Vorab klären: API-Key (wer betreibt ihn? Server-seitig nötig, Key gehört
  NICHT in den Client), Quota (10k Units/Tag Default), Datenschutz
  (welche Daten werden abgefragt und wo verarbeitet?).
- [x] **(c) KataGo-Analyse:** umgesetzt im Browser (WebGPU/WASM, kein
  Backend-Dienst), nur beim Nachspielen - siehe "KataGo im Browser" oben.

## Nächste Schritte (Stand 24.11.2026, vom Nutzer so abgelegt)

Erledigt am 23.11.: Ko-Regel bei eigenen Zügen, Varianten dauerhaft speichern + SGF-Export,
Gesamtauswertung der Partie mit KataGo, Speed-Go-Importer, Sicherungsdatei "Meine Daten",
Offline-Nutzung der Web-Version (siehe oben). Offen, in dieser Reihenfolge:

Kein eigener Server vorhanden (Nutzer, 24.11.2026). Deshalb NICHT weiterverfolgt:
- Erinnerungen bei geschlossener App (Web-Push braucht einen Server, der sendet).
- Echte Erkennung laufender YouTube-Sendungen (API-Schlüssel gehört auf einen Server).
  Einzige serverlose Möglichkeit, falls gewünscht: ein geplanter GitHub-Actions-Lauf mit
  dem Schlüssel als Repository-Secret, der angekündigte Sendungen der Kanäle (mit
  `video_id`) in events.json schreibt - nur so oft wie der Lauf, also kein Live-Status
  in Echtzeit. Braucht einen YouTube-API-Schlüssel vom Nutzer.

Bewusst so gelassen (Nutzer, 24.11.2026, vormittags - am Abend ersetzt durch die Tauri-Desktop-Apps, siehe oben): kein AppImage/.deb - die Desktop-App läuft
über `desktop/install.sh`, andere nutzen die Web-Version (GitHub Pages). Damit entfallen
auch Vite-Umstieg und Einreich-Formular als offene Punkte (wieder aufgreifen nur auf
ausdrücklichen Wunsch). Erledigt aus dem externen Feedback: cmdtest-Hinweis.

**Umbau auf Svelte 5 (Entscheidung 24.11.2026):** Plan in `docs/umbau-svelte.md` - neue App
in `app/` (SvelteKit + TypeScript + Vite), eigenes modernes Design (kein CGoban-/Shin-KGS-
Nachbau), Logik wird übernommen, die alte App läuft bis zum Umschalten weiter. Vor dem Bau der
Oberfläche gibt der Nutzer einen Design-Entwurf frei (Phase 2a).
Stand 24.11.2026: Phasen 0 und 1 fertig; Phase 2a als Entwurf gebaut (Commit 1ca80f7) und
online unter https://ajiai-labs.github.io/GoTV/neu/ (CI legt `app/` mit
`BASE_PATH=/GoTV/neu` neben die alte Web-Version, `gotv-sw.js` lässt `/neu/` aus). Zwei
Designs "Modern" und "Oldschool" in Einstellungen umschaltbar; GoTV-Logo
(`desktop/icons/gotv.svg`) oben links auf jeder Seite (Wunsch des Nutzers). Details in
`docs/umbau-svelte.md` ("Phase 2a – Stand"). Vom Nutzer freigegeben (24.11.2026).
Phasen 2b-5 am 24.11.2026 umgesetzt - Stand und Aufbau in `docs/umbau-svelte.md`
("Phasen 2b–5 – Stand"), Regeln für weitere Arbeit in `docs/neubau-regeln.md`. **Phase 6 am
25.11.2026 erledigt** (vom Nutzer bestätigt, Commit 3ae1f06): Web-Version = neue App unter
`/GoTV` (`/GoTV/neu/` und `/GoTV/tv` leiten dorthin), alte React-App, Root-`package.json`,
`yarn.lock`, Flow/ESLint-Konfig, `.travis.yml`, `server/`, alte `public/`-Dateien,
`app/src/lib/demo/` und `install.sh --alt` entfernt; der neue Service Worker löscht die alten
`gotv-app-*`-Caches. Imports aus `src/lib` als `#lib/...` mit Dateiendung (SvelteKit 3).

Offen bleibt außerdem:

1. **Weitere Brettquellen:** Fox hat keine offene Schnittstelle (Nutzer wartet auf
   Rückmeldung von Fox) - für FJ Dickhuts Fox-Partien fehlt das Brett neben dem Video.
   IGS bleibt blockiert, bis die Nutzungsbedingungen geklärt sind.

## Bewusst NICHT bauen (Entscheidungen des Nutzers)

- **Keine Saisonübersicht der Bundesliga** (28.12.2026): „Bundesliga hat das schon alles, die Webseite“ - GoTV verlinkt dorthin.
- **Nicht gewünscht** (28.12.2026, Ideen von MiniMax und DeepSeek): eigene Termine, eigene Partiesammlung, Planer für den
  Spieleabend, Trainingstagebuch.
- **Leben und Tod nur aus wirklich freien Quellen** (28.12.2026: „Da will ich jetzt nichts klauen“); nichts übernommen,
  nichts entschieden. Recherche: `docs/tsumego-quellen.md`.
- **Kein Spielmodus gegen KataGo** (12.12.2026, Vorschlag aus zwei Analysen): „Spielen möchte ich
  eigentlich nur über KGS“ - dort laufen auch starke Engines. KataGo ist in GoTV Analyse und Training.
- **Keine Gegner-Vorschau** (Bilanz gegen den Spieler vor dem Annehmen; Nutzer 28.12.2026): online kennt man die Gegner
  meistens nicht.
- **Keine KataGo-Analyse laufender Partien** (Live, Beobachten, Übertragungen) - Nutzer,
  24.11.2026: damit könnte man betrügen (Beispiel Bundesliga: Partie läuft auf KGS, ein zweites
  Fenster mit GoTV zeigt den besseren Zug). KataGo gibt es nur beim Nachspielen beendeter Partien.
  Auch nicht "verzögert" oder als Option. „Ergebnis schätzen“ (keine KI) bleibt beim Beobachten - siehe
  „Fair Play“ unter Regeln.
- **Spielern folgen nur auf KGS** (24.11.2026): der Nutzer spielt nicht auf OGS, OGS ist nur
  Quelle für Übertragungen.
- **Keine KGS-Aufzeichnungen/Vorlesungen** (25.11.2026): über die JSON-Schnittstelle kommen nur
  Züge und Markierungen, kein Ton (`START_PLAYBACK`, `PLAYBACK_DATA`), viele sind nur für
  KGS-Plus-Abonnenten. `playback.ts` bleibt ein Gerüst.

## Desktop-Apps Windows/macOS/Linux (Tauri 2, 24.11.2026)

Entscheidung des Nutzers: herunterladbare Desktop-Apps (ersetzt "kein AppImage" vom
24.11. vormittags). `desktop/tauri/`: `gotv-server` (Rust, Gegenstück zu goTV_local.py:
127.0.0.1, freier Port, Host-/Origin-Prüfung, `/json/access` ohne Origin zu KGS, Cookies ohne
Domain/Secure/SameSite für den lokalen http-Weg, 18 Tests gegen ein Fake-KGS, CI-Job
`desktop-server`) und `gotv-desktop` (Tauri-Fenster auf diesem Server). Frontend:
`VITE_API_URL=/json/access VITE_EVENTS_REMOTE_FIRST=true` (Kalender zuerst von GitHub, kein
Timer). Release: Tag `desktop-vX.Y.Z` pushen → `.github/workflows/desktop.yml` baut
Windows (.exe/.msi), macOS universal (.dmg), Linux (.AppImage/.deb), lädt sie zusätzlich mit
festen Namen hoch und veröffentlicht erst, wenn alle drei Builds grün sind. Fremd-Actions per
Commit-SHA gepinnt, Tauri-CLI exakt. Nicht signiert (Warnung beim ersten Start, Anleitung in
`desktop/tauri/README.md`). iPad: keine App möglich, Web-Version. Download-Bereich in der
Web-Version: `app/src/lib/ui/DesktopDownloads.svelte` (KGS-Seiten, Einstellungen), Links
`releases/latest/download/<fester Name>`. Lokale Rust-Werkzeuge nur per `nix shell
nixpkgs#cargo nixpkgs#rustc` (nichts global). Die Linux-Skriptinstallation (`install.sh`)
bleibt daneben bestehen.
Signatur (29.11.2026): Smart App Control blockiert die unsignierte Windows-App ohne Ausweg. Antrag bei
der SignPath Foundation (kostenlos, Herausgeber „SignPath Foundation“) abgeschickt; Unterlagen,
Risiken und der Einbau nach einer Zusage: `docs/signpath-antrag.md`, `CODE_SIGNING_POLICY.md`,
`PRIVACY.md`. Bis zur Zusage bleiben die Downloads unsigniert.
Windows-Befund 29.11.2026 (Test des Nutzers in WinBoat): KGS ging in KEINER Windows-Version bis 0.4.1 -
der Build-Schritt läuft dort in Git-Bash, das den Umgebungswert `VITE_API_URL=/json/access` beim Start
von node.exe zu `C:/Program Files/Git/json/access` machte. Seitdem schreibt der Schritt den Wert in
`app/.env.production.local` und prüft danach den Build (`VITE_API_URL:` muss `/json/access` sein, kein
„Program Files“). Linux 0.4.1 geprüft: richtig; macOS baut mit gewöhnlichem bash (keine Umwandlung),
nicht direkt geprüft (Tauri bettet die Dateien komprimiert ein). Behoben in Desktop 0.4.2 (29.11.2026), vom Nutzer
in WinBoat (Windows 11 in einer VM) an seinem echten KGS-Konto geprüft: Anmeldung klappt.

## Sprachen, Teilen, Lieblingsräume, Home-Bildschirm (24.11.2026)

- Oberfläche Deutsch/Englisch: `app/src/lib/i18n/` (eigene kleine Schicht, `t()`, Typprüfung
  erzwingt gleiche Schlüssel), Sprache nach Browser, Wahl in Einstellungen (`gotv.language`).
- Nachspielen "Link kopieren": öffentliche Web-Adresse aus `app/src/lib/publicUrl.ts`
  (beim Umschalten der Web-Version auf `/GoTV` anpassen), `?sgf=…&zug=N`.
- "Mit KataGo auswerten" nur nach Ende einer eigenen KGS-Partie (`?katago=1`), nie während.
- Lieblingsräume (`gotv.favoriteRooms`), nach jeder Anmeldung betreten.
- Web-Version auf iPad/iPhone: Hinweis "Zum Home-Bildschirm", Web-App-Manifest.
- Externe Analyse (24.11.2026, `docs/analyse-prompt-neubau.md`) - behobene Befunde: leere
  KGS-Antwort stoppte den Empfang (auch alte App), Automatch über zwei Antworten,
  Verzögerung spoilerte beim Einstieg, YouTube-@handle blockierte das OGS-Brett,
  Offline-Caches beider Apps löschten sich gegenseitig, zweiter Klick auf Beobachten.
- Kinomodus: Nachspielbrett wächst mit der Trennkante; Partie-Ansicht mit eigener Trennkante.

## Spielern folgen (nur KGS, 24.11.2026)

Stern "Folgen" im KGS-Profil (`UserDetailsModal`), Liste "Gefolgte Spieler" auf Live und
(sobald jemand gefolgt wird) auf Beobachten: spielt gerade gegen X [Rang] · Zug N mit
"Ansehen", sonst "gerade keine Partie". `app/src/lib/model/FollowedPlayers.ts` (Namen ohne
Groß/Klein, `gotv.followedPlayers`, in "Meine Daten" vereinigt), reaktiv in
`app/src/lib/ui/user/followed.svelte.ts`. `FollowWatcher` im Layout meldet per
Browser-Benachrichtigung neue Partien gefolgter Spieler - gleicher Schalter und dieselbe
Erlaubnis wie die Erinnerungen in "Mein GoTV"; Partien, die bei der Anmeldung schon laufen oder
eines gerade gefolgten Spielers, nur in der Liste. Grundlage: KGS-Liste laufender Partien
(`activeGames`), keine zusätzlichen Anfragen; private Partien stehen dort nicht. Nicht in der
Web-Version (dort kein KGS).

## Automatische Gegnerwahl (KGS-Automatch, 24.11.2026)

Neu in GoTV (gab es in Shin KGS nicht), Vorbild CGoban: Spielen-Seite, Schalter
"Automatische Gegnerwahl" und Fenster "Autowahleinstellungen" (Gegnerwahl: Mensch, Bot,
Gegner ohne Rang, Max. Rangunterschied; Spielart: Gewertet, Frei; Spielgeschwindigkeit:
Mittel, Schnell, Blitz). `app/src/lib/model/automatch.ts`, Aktionen `onSetAutomatchPrefs`,
`onStartAutomatch`, `onCancelAutomatch`, `onAutomatchGameJoined` in AppActions, Zustand
`automatchEnabled` aus `AUTOMATCH_STATUS`. Protokoll laut gokgs.com/json/upstream.html:
`AUTOMATCH_SET_PREFS`, `AUTOMATCH_CREATE`, `AUTOMATCH_CANCEL`; die Einstellungen gehen so
zurück, wie KGS sie in `AUTOMATCH_PREFS` geschickt hat (die Doku schreibt das Rangfeld
"estiamtedRank"). Wie KGS einen gefundenen Gegner meldet, sagt die Doku nicht: GoTV öffnet
jede Partie, der KGS den Nutzer während der Suche als Spieler beitreten lässt (`GAME_JOIN`),
wie eine angenommene Herausforderung. NOCH NICHT an einer echten Sitzung geprüft.

## Offene Entscheidungen (Produkt, Stand heute)

- **Wöchentlicher Event-Scanner:** Idee, die Quellen EGF-Twitch-Zeitplan, KGS-Events
  und Profi-Turnierseiten wöchentlich automatisch zu prüfen und einen PR mit neuen
  Events auf den Fork zu öffnen. Braucht Schreibzugriff (PR-Rechte) auf den Fork —
  noch nicht eingerichtet, noch keine Entscheidung.
- **Belegte, aber nicht als gestreamt bestätigte Turniere (Winter):** Hungarian Open
  Budapest (21.–22.11.), Berliner Kranich (28.–29.11.), Velika Gorica (12.–13.12.),
  Grand Prix Żołędowo (5.–6.12.). Keine Video-ID/Stream-URL eingetragen, solange eine
  Übertragung nicht bestätigt ist (kein Eintrag aus dem Gedächtnis).

## Spielen: Leiste, Töne, Archiv, Gegenvorschläge (25.11.2026)

- **Keine Menüleiste bei offenem Brett** (Wunsch: wie das eigene Partiefenster in CGoban):
  eigene Partie, Beobachten und geladenes Nachspielen blenden die obere Leiste aus
  (`boardOpen` in `app/src/routes/+layout.svelte`); stattdessen kleines GoTV-Logo
  (`app/src/lib/ui/HomeLink.svelte`) vor „Zurück“ - auch während der eigenen Partie der Weg
  zurück. Nachspielen hat ein eigenes „Zurück“ (zur Herkunftsseite, sonst zu den Listen;
  `app.closeReplay`).
- **Töne beim Spielen** (`app/src/lib/sound/gameSounds.ts`, Web Audio;
  Einstellungen „Töne beim Spielen“, `gotv.sounds`, alles an): Steinklick bei jedem Zug der
  eigenen Partie (`GameScreen`) - seit 28.11.2026 echte Aufnahmen eines Steins auf Holz (fünf,
  zufällig eine; aus KaTrain, MIT, Herkunft und Lizenz in `app/src/lib/sound/stones/NOTICE.txt`;
  ebenso seit 28.11.2026 der Countdown: KaTrains Uhr-Töne, tiefer Ton für 10-4 s, der höhere für
  die letzten 3, `sound/clock/` - vorher Sinus 800/1200 Hz, Nutzer: „zu piepsig“. Seit dem
  28.11.2026 hat JEDER Ton vier Varianten zur Wahl (Nutzer: „überall vier Variationen“;
  `SOUND_VARIANTS` in `sound/gameSounds.ts`, Auswahlliste neben „Anhören“, Wechsel spielt den Klang,
  `gotv.stoneSound`/`startSound`/`countdownSound`/`messageSound`, in „Meine Daten“ benannt):
  Steinklick Kaya-Brett (Aufnahme) / Dickes Brett / Tischbrett / Brett im Raum (dieselben
  Aufnahmen per Web Audio bearbeitet: Tonhöhe+Filter bzw. kurzer Raumhall); Partiebeginn Gong mit
  Akkord / Tiefer Gong / Klangschale / Bass-Puls; Zeit läuft ab Elektronische Schale / Klangschale
  / Tiefer Puls / Uhr (KaTrain); Chatnachricht Ding-Dong / Kleine Schale / Doppelschale / Tropfen -
  heller als Partiebeginn und Countdown, damit man sie am Klang erkennt. Eigene Klänge erzeugt von
  `tools/sounds/make_countdown.py`, `make_game_start.py`, `make_sounds.py`; und der
  Partiebeginn: tiefer elektronischer Gong mit warmem D-Dur-Akkord darunter, vom Nutzer aus
  Klangproben gemischt gewünscht, eigener Klang aus `tools/sounds/make_game_start.py`,
  `sound/start/game-start.wav` - vorher drei helle Sinustöne),
  vorher ein erzeugter Klick, der nach Blechtrommel klang (Nutzer: "keine Klangerzeugung, einfach
  einen anderen Sound", keine Auswahl), Klang bei Partiebeginn (`playGameStart` in AppActions bei
  `CHALLENGE_FINAL` als Spieler, Automatch, fortgesetzter Partie), Piepton für jede der letzten
  10 Sekunden auf der eigenen laufenden Uhr (`GameClock announce`, letzte 3 höher; die Uhr ist
  seit 28.11.2026 größer und im Byo-Yomi/kanadischer Nachspielzeit rot - `periodsLeft`/
  `stonesLeft` > 0, KGS schickt in der Hauptzeit 0; laufende Uhr dann mit rotem Rahmen), Ding-Dong bei
  einer Chatnachricht an mich (26.11.2026, `model/chatSound.ts`: private Nachricht oder Chat in
  der eigenen laufenden Partie, nie eigene Nachrichten, Räume oder beobachtete Partien; Schalter
  „Chatnachricht“; ersetzt das alte `two_tone_03b.mp3`, die Datei liegt ungenutzt). Wunsch:
  hören, dass es weitergeht, auch beim Kochen. Nicht in der Web-Version (kein KGS).
- **Nicht beendete Partien fortsetzen** (Spielen): statt „Noch nicht verfügbar“ lädt ein
  Dialog die Partie per `ROOM_LOAD_GAME` (nicht privat) in einen Raum;
  `AppActions.onLoadedGameJoined` öffnet den folgenden `GAME_JOIN` (30 s nach der Anfrage, wir
  sind Spieler, keine Besprechung) als eigene Partie. `LOAD_FAILED` → `loadFailed` im Zustand,
  Hinweis mit „Erneut versuchen“.
- **Archivpartien in GoTV nachspielen** (Spielerprofil): „In GoTV nachspielen“ lädt privat als
  KGS-Besprechung und öffnet sie in Nachspielen (`app.openArchiveReplay`), KataGo per Schalter;
  „Zurück“ verlässt die Besprechung bei KGS wieder. „Partie laden“ (KGS-Besprechung) bleibt.
- **Gegenvorschläge**: ändert der Ersteller einer Herausforderung die Bedingungen
  (`CHALLENGE_PROPOSAL` ≠ unser Vorschlag), schloss GoTV die Herausforderung bisher stumm.
  Jetzt `counterProposal` an der Herausforderung, Anzeige mit hervorgehobenen Änderungen,
  „Annehmen“ (`onAcceptCounterProposal`, `CHALLENGE_ACCEPT`) / „Ablehnen“ (verlässt sie).
- Alle drei KGS-Abläufe (Fortsetzen, Archiv, Gegenvorschlag) sind nach der Protokoll-Doku
  gebaut, aber NOCH NICHT an einer echten KGS-Sitzung geprüft - wie die Automatik-Gegnerwahl.
- Desktop-Downloads aktualisieren sich NICHT von selbst: neue Version nur per Tag
  `desktop-vX.Y.Z` (Nutzer fragen, ein Release ist öffentlich).

## Fortsetzen, Verlassen-Warnung, Update-Hinweis (25.11.2026, abends)

- "Nicht beendete Partien" (Spielen) zeigt jetzt ALLE nicht beendeten Partien des eigenen
  Archivs wie CGoban "Fortsetzen" (vorher nur `inPlay`, und jede Änderung der Partielisten
  löschte die Einträge wieder): `getUnfinishedGames` in `model/game/message.ts`; offene
  Partien (Gegner wartet, `inPlay`) zuerst und fett.
- Eigene laufende Partie verlassen fragt nach (wie CGoban): Zurück zur Partie / Aufgeben /
  Verlassen (`GameScreen`).
- Desktop-Apps (Tauri): Update-Hinweis beim Start + "Über GoTV" in den Einstellungen
  (Version, "Nach Updates suchen"); `lib/desktopUpdate.ts`, `lib/ui/update/`. GitHub-API
  `releases/latest`, Tag `desktop-v…`. Download über `POST /desktop/open-download/<Datei>`
  im gotv-server (nur die fünf festen Dateinamen, öffnet den System-Browser). Bewusst
  KEIN globales Abfangen von Navigationen (`on_navigation` trifft auf macOS/Linux auch
  Iframes, also YouTube/Twitch). Kein Tauri-Updater-Plugin (bräuchte Signaturschlüssel).
  Wirkt erst ab dem nächsten Release (0.2.0 hat den Hinweis noch nicht).
- Update-Knopf auch für die Skriptinstallation (28.11.2026, Wunsch des Nutzers: auf dem
  Debian-Rechner fehlte der Knopf der Release-App): "Über GoTV" → "Nach Updates suchen" fragt den
  lokalen Dienst (`desktop/script_update.py`, eingehängt in `goTV_local.py` unter
  `/desktop/script-update`): `git fetch`, Anzahl neuer Commits gegenüber dem verfolgten Zweig;
  "Jetzt aktualisieren" = `git pull --ff-only` + `sh desktop/install.sh` im Hintergrund, die Seite
  fragt alle 2 s nach und bietet "Neu laden". Hat sich der Dienst selbst geändert
  (`goTV_local.py`, `script_update.py`, `launch-gotv`), startet er sich per `os.execv` neu und die
  Seite lädt danach von selbst. Sicherheit: nur feste Befehle ohne Eingaben aus der Anfrage; POST
  nur mit lokalem Origin UND Kopfzeile `X-GoTV-Update: 1`; mit eigenen Änderungen im Ordner
  (`git status` ohne unversionierte Dateien) wird nichts geholt; PATH bekommt das Nix-Profil
  dazu (Starter vom Desktop kennen es oft nicht). Nur der echte Dienst hat das (`updater` wird in
  `main()` gesetzt), nicht das Übungs-KGS. Oberfläche: `ui/update/ScriptUpdate.svelte`,
  `model/scriptUpdate.ts`. Ein älterer Dienst kennt das noch nicht: einmal von Hand `git pull` +
  `install.sh` und GoTV neu starten, das sagt die Seite dann auch. Tests:
  `tools/test_script_update.py` (echte Git-Repos in temp), `ScriptUpdate.svelte.test.ts`.
  Ausbau 28.11.2026 (Nutzer: spielt in GoTV, während er entwickelt, und prüft so die Stabilität):
  „Deine Version: 0.4.1+40 · Stand 28.11.2026, 12:45 (404ad61)“ (`git describe` gegen die Tags
  `desktop-v*` beim Bauen, `vite.config.ts` → `VITE_GOTV_*`, `BUILD_VERSION`; „+40“ = Commits nach
  dem Release), vor dem Update „Neue Version …“ und „Was ist neu“ (Commit-Betreffe, nur feat/fix,
  `describeChanges`, aufklappbar), beim Update ein Balken mit Schritten Herunterladen / Bauen /
  Installieren (`phase`, `install.sh` wird zeilenweise mitgelesen). Während der eigenen laufenden
  KGS-Partie (`hasOwnRunningGame`) kein „Jetzt aktualisieren“, kein Dienst-Neustart, kein Neuladen:
  der Dienst startet sich nur noch auf Anfrage der Seite neu (`POST …/restart`), die Seite fragt
  erst nach Partieende. Hinweis „Update verfügbar: GoTV 0.4.1+45 · 2 neue Funktionen, 1 Fehler
  behoben“ (`ScriptUpdateBanner`, kompakt, × = „Später“ für diese Version in allen Fenstern): das
  Hauptfenster lässt den Dienst beim Start und stündlich auf GitHub nachsehen, andere Fenster lesen
  minütlich nur dessen letzte Antwort; während der eigenen Partie nur eine Zeile „aktualisiere nach
  deiner Partie“. Der bis dahin installierte Dienst startet sich nach dem Update noch selbst neu
  (alte Logik) - dieses eine Update zwischen zwei Partien.
  Verglichen wird der INSTALLIERTE Stand mit GitHub, nicht der Ordner: `install.sh` schreibt den
  gebauten Commit nach `build-desktop/gotv-commit.txt`, `ScriptUpdater(build_dir=…)` zählt
  `<installiert>..@{upstream}` (Befund 28.11.2026: der GoTV-Ordner des Nutzers ist zugleich der
  Entwicklungsordner, von dem gepusht wird - er war immer „aktuell“, die App nicht). Ohne die Datei
  zählt HEAD wie vorher.
  **Claude installiert die Desktop-App nicht mehr selbst** (`install.sh`, Dienst-Neustart) - der
  Nutzer aktualisiert nur über den Knopf (unterbricht sonst seine Partie).

## Mehrere Fenster, eine KGS-Verbindung (26.11.2026)

Anlass: Video des Nutzers mit drei Tabs (Spielen, Beobachten, Chat). Jeder Tab stellte die
gespeicherte Anmeldung wieder her und pollte DIESELBE KGS-Sitzung (gemeinsames Cookie) - jede
KGS-Nachricht kam nur in einem Tab an. Wunsch: Partien in eigenen Fenstern wie CGoban; Fenster,
die schon offen sind, kommen nach vorn statt doppelt.

- `app/src/lib/windowLink.ts`: das erste Fenster hält die Verbindung (Web Lock
  `gotv-kgs-connection`, endet mit dem Fenster), weitere Fenster sind "follower": Snapshot des
  Zustands über `BroadcastChannel('gotv-kgs-link')`, danach dieselben Nachrichten (Folgenummer,
  bei Lücke neuer Snapshot) durch denselben Reducer (`AppStore.setOnDispatch`/`replaceState`).
  Aktionen eines Followers gehen als `call` an den Besitzer, nur die Partie-Aktionen in
  `FORWARDED_ACTIONS` (nichts, was das Hauptfenster umschaltet). Schließt der Besitzer, übernimmt
  ein wartender Follower mit seinem gespiegelten Zustand und pollt weiter. Ohne Web Locks /
  BroadcastChannel und in Tests (`MODE === 'test'`) ist jedes Fenster Besitzer wie vorher.
- Ein zweiter Tab zeigt auf KGS-Seiten "KGS läuft in einem anderen GoTV-Fenster" (`KgsGate`);
  Live/Kalender/Kanäle/Nachspielen gehen normal. Follower zeigen keine Profil-Dialoge,
  Erinnerungen, Folgen-Meldungen, Postfach- oder Update-Hinweise (nur das Hauptfenster).
- Partiefenster `/partie?id=N` (`routes/partie`, `lib/gameWindows.ts`): Klick auf eine Partie
  (Beobachten, Gefolgte Spieler, Raumchat, eigene laufende Partie auf Spielen) öffnet sie per
  `window.open(url, 'gotv-partie-N')`; ein schon offenes Fenster kommt nach vorn
  (`app.watchGame`). Blockiert der Browser, zeigt das Hauptfenster die Partie wie bisher.
  "Eigenes Fenster" im Partiekopf verschiebt eine angezeigte Partie (`app.moveGameToWindow`,
  `onShowGameElsewhere`). Eine eigene Partie, die ohne Klick beginnt (Automatch,
  angenommene Herausforderung, fortgesetzte Partie: `playGameId` wechselt), versucht GoTV
  ebenfalls ins eigene Fenster zu schieben (`app.moveNewOwnGameOut`, nicht beim Wiederherstellen
  nach Neuladen); blockiert der Browser das Fenster ohne Klick, bleibt sie im Hauptfenster. Schließen
  eines Fensters verlässt eine beobachtete Partie bei KGS, die eigene läuft weiter.
  Einstellung "Partien in eigenem Fenster öffnen" (`gotv.gameWindows`, Vorgabe an).
- Tauri (`gotv-desktop/src/main.rs`): `on_new_window` macht aus window.open auf den lokalen
  Server ein weiteres App-Fenster (`window_features` = verwandte Webview, gemeinsamer Speicher);
  andere Adressen (Links aus Stream-Playern) gehen in den System-Browser. Wirkt erst ab dem
  nächsten Desktop-Release. Die Skript-Installation (Chromium `--app`) öffnet Pop-ups selbst.
- Brettübersicht `/bretter` (`model/team.ts`, Wunsch 26.11.2026, Go-Bundesliga): ein eigenes,
  ruhiges Fenster mit bis zu 6 festen Brettplätzen (`gotv.team`, `TEAM_BOARDS`; bis 26.11.2026
  abends 4 - Nutzer: "maximal bis sechs", mehr wird auf Full HD zu klein), getrennt vom eigenen
  Partiefenster (Nutzer: Teambretter neben dem eigenen Brett lenken ab - keine Leiste im
  Partiefenster). Partien kommen hinein über Beobachten (Haken "Partien in die Brettübersicht
  holen", `gotv.boardsMode`: jeder Klick in der Liste landet dort; ist die Übersicht voll,
  öffnet die Partie trotzdem im eigenen Fenster mit deutlichem Hinweis - ein Klick darf nie
  nichts tun, Befund des Nutzers 26.11.2026; Bretter mit Partien einer früheren KGS-Sitzung
  gelten als frei und zeigen "nicht mehr da" - "frei" heißt: weder von KGS gelistet noch
  beigetreten, `app.isLiveGame`; der beim Start wiederhergestellte Zustand enthält alte Partien
  in `gamesById`, die zählen nicht), "Zur Brettübersicht" im
  Mehr-Menü einer beobachteten Partie und im Spielerprofil (laufende Partie des Spielers,
  `findRunningGames`). Klick auf ein Brett vergrößert es im selben Fenster (gemerkt in
  `gotv.teamView`), Esc/"Alle Bretter" zurück, "Eigenes Fenster" trennt es ab, "×" nimmt es vom
  Brett. Die Bretter füllen das Fenster (1 allein, 2 nebeneinander bzw. im hohen Fenster
  untereinander, 3-4 zwei mal zwei, 5-6 drei mal zwei, mit eigener Partie 7 vier mal zwei; quadratisch per `container-type: size`). Ein angeklicktes
  Brett zeigt dieselbe `GameScreen` wie ein Partiefenster (Spieler, Uhren, Navigation, Chat,
  Zuschauer, Mehr-Menü; Wunsch des Nutzers: "die GUI wiederverwenden mit der ganzen
  Funktionsvielfalt"), "‹ Alle Bretter" (`GameScreen onBack`) bzw. Esc außerhalb von
  Eingabefeldern führt zur Übersicht zurück, die Partie bleibt dabei beigetreten. Eine eigene
  Großansicht mit Extra-Chat (`BoardChat`) gab es kurz, sie ist wieder entfernt. Die Übersicht
  zeigt nur Stellungen. Keine Analyse (Absprachen während der
  Partie verboten, DGoB-Bundesliga-Turnierordnung § 3). Neue Züge holen das Fenster nie nach vorn.
  Die eigene laufende Partie steht (abschaltbar: "Eigene Partie zeigen", `gotv.boardsOwnGame`)
  als erstes Brett mit Rahmen in der Übersicht, nur als Vorschau: Klick holt das eigene
  Partiefenster nach vorn, gespielt wird nur dort (Nutzer: das separate Fenster kann mehr).
  Fenster werden per Name erst leer geöffnet und dann geladen (`openNamed`; Tauri lässt dafür
  `about:blank` als lokales Fenster zu). Ist ein Fenster des Namens schon offen, wird es
  geschlossen und frisch geöffnet: unter Wayland (GNOME, Rechner des Nutzers) tut
  `window.focus()` auf ein anderes Fenster stillschweigend nichts - der Klick wirkte wie tot
  (Befund 26.11.2026, ein verstecktes altes Brettübersicht-Fenster). Partie- und
  Brettübersicht-Seite treten einer Partie wieder bei, sobald KGS die Mitgliedschaft beendet
  (das ersetzte Fenster verlässt beobachtete Partien beim Schließen). Eine Aufstellung per Namenseingabe hatte der Nutzer
  am 26.11. abgelehnt ("die Fenster holt man sich über Beobachten oder das Profil") - am 01.12.2026 doch gewünscht, als
  „Meine Mannschaft“ für den Spieltag (Abschnitt unten). Für Turnierübertragungen
  (mehrere Bretter) später dieselbe Steuerung - noch nicht gebaut.
- Ein KGS-Abo pro Partie für alle Ansichten (26.11.2026, nach "Unknown channel"-Abmeldung durch
  KGS im Test des Nutzers): Partiefenster und Brettübersicht melden sich beim Besitzer-Fenster mit
  `onViewGame(gameId, VIEW_ID)` an und mit `onUnviewGame` ab (pagehide, ×). `AppActions` tritt
  einmal bei (`_joinForViews`: nur Partien, die KGS noch in `activeGames` führt, nie mit
  `deletedTime`, nie doppelt) und verlässt erst 3 s nach der letzten Ansicht (ein frisch geöffnetes
  Fenster meldet sich vorher wieder an) - nicht die im Hauptfenster gezeigte, nicht die eigene
  laufende Partie, nur bei Mitgliedschaft. `onLeaveGame` verlässt nicht, solange eine Ansicht die
  Partie zeigt. KGS meldet die GANZE Verbindung ab ("Internal error … Unknown channel"), wenn es
  eine Anfrage für einen Kanal bekommt, den es nicht kennt. Tests: `model/gameViews.test.ts`.
- Die Bretter gehören zur offenen Übersicht: ob sie offen ist, fragt `bringToBoards`/
  `openBoardsWindow` den Browser selbst (`window.open('', 'gotv-bretter')` liefert das offene
  Fenster oder ein leeres neues - in Chromium geprüft); ist sie zu, beginnt sie leer (auch über
  den Knopf). Ein Lebenszeichen per localStorage (2 s) war unzuverlässig: kurz nach dem Schließen
  galt sie noch als offen und voll. Vorher blieben geschlossene Bretter
  gespeichert, die Übersicht galt als voll und jeder Klick öffnete ein Einzelfenster bzw. alle
  alten Bretter kamen nach dem Neuanmelden wieder. Partiefenster und Brettübersicht schließen
  sich beim Abmelden von KGS selbst (statt je ein Anmeldeformular zu zeigen).
- Verbindungsstabilität nach dem Prüfbericht vom 26.11.2026 (oberste Priorität des Nutzers):
  `model/channelGuard.ts` ist das EINE Tor für JOIN_REQUEST/UNJOIN_REQUEST - es sitzt auf
  `client.sendMessage` (in `AppActions`), also auch für TV-Bretter, Räume, Profile, Nachspielen.
  Nie Anfragen für geschlossene Kanäle (CLOSE), keine Anmeldung für Partien, die KGS aus allen
  Listen genommen hat (`GAME_CONTAINER_REMOVE_GAME` je Liste), Anmeldung/Abmeldung je einmal bis
  zur Antwort (20 s), Abmeldung nur für beigetretene Kanäle, neue Sitzung (LOGIN_SUCCESS/LOGOUT)
  beginnt leer; Freigabe-Timer enden mit der Sitzung. `CHALLENGE_FINAL` für fremde Paarungen
  verlässt nur die Herausforderung (vorher ALLE Partiekanäle, auch die eigene laufende Partie).
  `KgsClient`: eine Abrufschleife pro Sitzung (`_session`, Login bricht den alten GET ab, alte
  Antworten werden verworfen), angemeldet unbegrenzt neue Versuche (3 s bis 30 s), nur ein
  erfolgreicher Poll setzt "online", GET-Frist 120 s, Nicht-JSON = Netzfehler, ein Fehler beim
  Verarbeiten einer Antwort beendet die Schleife nicht mehr. Fenster-Link: Nachrichten tragen
  die Besitzerkennung (`owner`), nach einem Besitzerwechsel (F5) übernehmen Folgefenster den
  neuen Snapshot und melden ihre Ansichten neu an (`app.viewGame`/`registerViews`). Bestätigt KGS
  eine Abmeldung, während ein Fenster die Partie noch zeigt, wird sie neu angemeldet.
  Partiefenster schließen sich auch, wenn KGS die Sitzung beendet; "Abmelden" geht aus jedem
  Fenster. Tests: `channelGuard.test.ts`, `gameViews.test.ts`, `KgsClient.test.ts`,
  `windowLink.test.ts`.
- Prüfbericht 27.11.2026 (drei Befunde, behoben): (1) Der Stand der Kanal-Schranke (geschlossene
  Kanäle, offene Anmeldungen/Abmeldungen, Listen) steht in `gotv.kgsChannels` (localStorage, nicht
  in "Meine Daten") und gilt nach F5 und bei der Übernahme durch ein anderes Fenster weiter
  (`ChannelGuard.restore`/`toJSON`, `AppActions._restoreChannels`; nur bei angemeldeter Sitzung,
  LOGIN_SUCCESS/LOGOUT leeren ihn). (2) `KgsClient.sendMessage` prüft wie der Abruf die Sitzung:
  eine späte Fehlerantwort (z. B. 403 auf das alte LOGOUT) ändert eine neue Anmeldung nicht.
  (3) Scheitert das Senden eines Zuges, nimmt `GAME_MOVE_FAILED` den vorläufigen Stein vom Brett
  und das Partiefenster zeigt "Zug nicht bei KGS angekommen" (`game.moveFailed`, endet mit dem
  nächsten Brettstand von KGS).
- Keine Hilfe im Mannschaftskampf (Prüfbericht 26.11.2026): in der Brettübersicht für laufende
  Partien kein "Lokal betrachten" (`GameScreen overview` → `GameMoreMenu overview`); "Ergebnis
  schätzen" ist dort seit 27.11.2026 wieder da (Nutzer: überall außer in der eigenen laufenden
  Partie, wie CGoban); eine lokale Kopie einer laufenden Partie lässt sich nicht als SGF
  speichern oder verlinken (`SgfReplayView`, sonst KataGo über den Umweg Datei). Die eigene
  laufende Partie ist dort nie ein Brett (auch nicht über "Zur Brettübersicht" im Gegnerprofil),
  nur die umrahmte Vorschau. "Verlassen" nach Rückfrage verlässt die eigene Partie bei KGS auch,
  wenn ein anderes Fenster sie zeigt (`onLeaveGame(game, { explicit: true })`).
- Fenster und Töne nach dem Prüfbericht 26.11.2026: `openNamed` lädt ein Fenster, das dieses
  Fenster gerade erst geöffnet hat (noch about:blank), nicht ein zweites Mal (schnelle
  Doppelklicks), und schließt ein offenes Fenster erst, wenn das neue da ist (`'_blank'`, dann
  `name` übernehmen). In den Tauri-Apps (`DESKTOP_VERSION`) wird kein Fenster ersetzt (nur
  focus) - Schließen aus der Seite kann dort ein leeres natives Fenster hinterlassen. Eine neue
  Brettübersicht beginnt ohne vergrößertes Brett. Follower dürfen auch die Profil- und
  Mehr-Menü-Aktionen (`FORWARDED_ACTIONS`: Chat starten, Rangverlauf, Freunde, Nachricht,
  Spiel kopieren, Laden …). Töne eines Follower-Fensters spielt das Hauptfenster
  (`setSoundRelay`/`playByName`; ein frisch geöffnetes Fenster darf vor einem Klick keinen Ton
  spielen). Partiechat-Ton nur für wirklich neue Zeilen (`newChatAuthors`, Vergleich mit dem
  Kommentar davor, bewertet auf dem Stand VOR der Antwort). Haken "Partien in die
  Brettübersicht holen" wirkt nur mit Partiefenstern; eine unbekannte Partie-ID zeigt nach 5 s
  "gibt es nicht (mehr)"; im einspaltigen Layout (≤ 900 px) passt das Brett in die Höhe.
  Speed-Go-Importer: Konten werden in mehreren Durchgängen gelernt (Reihenfolge egal),
  `ogs_players` nur für einen Eintrag am selben Tag.
- Die Brettübersicht gibt es nur mit mindestens einem Brett (Nutzer 28.11.2026): sie öffnet sich
  mit der ersten angeklickten Partie und schließt sich ohne Bretter selbst (× / „Alle entfernen“,
  auch beim Öffnen ohne Bretter). Ist dann nur noch die eigene laufende Partie als Vorschau da,
  fragt sie erst („Schließen“ / „Offen lassen“, wie KGS beim Verlassen der eigenen Partie). Der
  Knopf „Brettübersicht“ unter Beobachten erscheint nur, solange eine von diesem Fenster geöffnete
  Übersicht offen ist (`isBoardsWindowOpen`, Fensterbezug, sekündlich geprüft - ein geschlossenes
  Fenster meldet sich nicht). Eine einzige Partie (ohne eigene Partie daneben) zeigt die
  Übersicht gleich groß mit Chat (`single`), Kacheln erst ab zwei Partien.
  Private Partien zeigen „Private Partie – nur für eingeladene Zuschauer“ statt „Brett lädt …“
  (`accessNoticeDe` in `ui/game/gameText.ts`, auch im Partiefenster und an TV-Brettern).
- Hauptfenster und seine Fenster (`lib/windowFamily.ts`, Nutzer 28.11.2026: Partien kommen nur aus
  dem Hauptfenster in Brettübersicht und Partiefenster): alle GoTV-Fenster melden sich auf dem Kanal
  `gotv-windows` („here“ alle 5 s, „gone“ beim Schließen). Das Hauptfenster (alles außer `/partie`
  und `/bretter`) fragt beim Schließen nach (Browser-Rückfrage, eigener Text geht nicht), solange
  andere GoTV-Fenster offen sind. Ist es weg (nach „gone“ 2,5 s warten, dann fragen - ein neu
  geladenes Hauptfenster oder ein zweiter Tab antwortet, dann schließt nichts), schließen sich
  Brettübersicht und Partiefenster; das Fenster der EIGENEN laufenden Partie bleibt offen
  (`isOwnRunningGame`), übernimmt die KGS-Verbindung (kurz „Verbindung getrennt“, dann wieder da)
  und zeigt „Hauptfenster öffnen“. GoTVs eigenes Neuladen nach einem Update fragt nicht
  (`unloadWithoutAsking`). Mit Playwright gegen das Übungs-KGS geprüft (Rückfrage, beobachtete Partie
  zu, eigene offen, Zug kommt an). Tauri-Apps: ungeprüft, ob die Rückfrage dort erscheint.
  Seit 06.12.2026 fragt auch das LETZTE GoTV-Fenster bei angemeldeter KGS-Sitzung nach (Nutzer: aus
  Versehen geschlossen, dann neu anmelden; im Fenster der eigenen Partie liefe sie ohne dich weiter) -
  `asksBeforeClose` in `windowFamily.ts`; nicht, solange ein anderes GoTV-Fenster offen bleibt, nicht
  ohne Anmeldung (Web-Version, Anmeldeformular). Ein neues Fenster fragt beim Start („ping“), welche
  offen sind, statt bis zu 5 s auf deren „here“ zu warten. Eigene Knöpfe kann die Browser-Rückfrage
  nicht haben - den Weg zurück bietet das Partiefenster selbst („Hauptfenster öffnen“, öffnet es
  angemeldet). Mit Playwright gegen das Übungs-KGS `--strict` geprüft: Hauptfenster allein fragt,
  mit Partiefenster fragt, Partiefenster allein fragt, mit Hauptfenster daneben schließt es ohne Frage.
  F5 im angemeldeten Hauptfenster fragt jetzt ebenfalls (Browser: „Website neu laden?“).
  Eigene laufende Partie, Fenster per X geschlossen (Nutzer 06.12.2026: „sonst läuft die Partie
  weiter“): das Partiefenster fragt immer (Browserfrage; eigene Knöpfe wie „Zurück zur Partie / Aufgeben
  / Verlassen“ erlaubt kein Browser beim X), ebenso das Hauptfenster, das sie unter Spielen zeigt.
  Bestätigt: das Fenster meldet sich mit `leaveOwn` ab (`app.unviewGame`), das Fenster mit der
  KGS-Verbindung verlässt die Partie nach 3 s wie „Partie verlassen“ (`onLeaveGame explicit`) - kommt
  das Fenster vorher wieder (F5), bleibt sie. Chromium zeigt die Frage nur, wenn im Fenster schon
  geklickt wurde. Mit Playwright gegen das Übungs-KGS geprüft (Abbrechen bleibt, F5 bleibt,
  Bestätigen → `UNJOIN_REQUEST` 3 s später). Tauri-Apps: ungeprüft (die WebViews zeigen die
  Browserfrage evtl. nicht; dort ginge ein echter Dialog über das CloseRequested-Ereignis).
  Profil: ein Klick auf „Läuft gerade“ im Archiv öffnet die laufende Partie (`runningChannelOf`) statt
  eines wirkungslosen Beitritts per Zeitstempel. Spielerprofil 1400 px breit, Liste fast fensterhoch,
  Knopf „Vollbild“ (auch Doppelklick auf die Titelleiste, `gotv.profileFull`). Partie-Archiv: Sieger
  fett (der Punkt dafür wurde abgeschnitten).
  Verbindung zurück ans Hauptfenster (06.12.2026, Codex-Befund): War das Hauptfenster zu, hält das
  Partiefenster die KGS-Verbindung; ein neu geöffnetes Hauptfenster war dann Folgefenster und zeigte auf
  Beobachten/Chat nur „KGS läuft in einem anderen GoTV-Fenster“. Jetzt fragt ein Hauptfenster als
  Folgefenster den Besitzer nach der Verbindung (`want`); ist der Besitzer ein Partiefenster/die
  Brettübersicht, hört es auf, KGS abzufragen (`KgsClient.handOver`), speichert und schickt seinen
  Zustand (`handover`); das Hauptfenster übernimmt den Web Lock per `steal` (springt vor wartende
  Fenster) und fragt dieselbe Sitzung weiter ab; das alte Fenster merkt den Verlust des Locks
  (`setOnConnectionLost`) und lädt sich als Folgefenster neu. Übernimmt niemand binnen 3 s, fragt es
  selbst weiter ab. Ein Partiefenster, das ohne Hauptfenster startet (F5 nach dem Schließen), zeigt
  den Hinweis „Hauptfenster öffnen“ wieder (`joinWindowFamily` fragt beim Start); der Knopf öffnet
  Beobachten. Geprüft mit Playwright gegen das Übungs-KGS `--strict`: Hauptfenster neu → Beobachten
  und Chat offen, eigener Zug und Antwort des Gegners kommen im Partiefenster an, keine Warnung.
  Risiko wie beim Schließen des Besitzers: eine KGS-Antwort, die genau im abgebrochenen Abruf steckte,
  kann verloren gehen. Tauri-Apps ungeprüft.
- README-Bilder (28.11.2026) aufgenommen per Playwright gegen `tools/fake_kgs.py` (Port 8797, Kopie
  von `app/build`, 1280x800); die Brettübersicht als echtes Pop-up des angemeldeten Hauptfensters -
  ein Seitenwechsel per `page.goto` verliert dort Antworten (siehe `docs/agent-befunde.md`).
- "Zur Brettübersicht" lässt eine schon offene Übersicht stehen (sie liest die neuen Bretter per
  storage-Event, Position und vergrößertes Brett bleiben) und sagt das; nur der Knopf
  "Brettübersicht" holt sie (geschlossen + neu geöffnet) nach vorn.
- Profile öffnen sich im Fenster, in dem der Name geklickt wurde (`onUserDetail`/
  `onCloseUserDetail` weitergeleitet, `app.detailsHere`/`detailsElsewhere`).
- Partiechat-Ton: KGS schickt den Chat einer Partie als COMMENT-Props in `GAME_UPDATE`
  (`commentAuthor` in `model/chatSound.ts`, Autor der letzten Zeile ≠ ich → Ton).
- KGS-Client: HTTP 5xx (z. B. 502 des lokalen Proxys nach Timeout) gilt als Netzfehler mit neuem
  Versuch, nicht als verlorene Sitzung (`KgsClient`, vorher Abmeldung).
- Steinklick nur in der eigenen laufenden Partie - Brettübersicht und beobachtete Partien bleiben
  stumm (Nutzer: vier Bretter dürfen nicht durcheinander klacken).
- README: Abschnitt "Brettübersicht (board overview)" mit Screenshot
  `docs/screenshots/app/brettuebersicht.png` (erfundene Namen, Stellungen aus der mitgelieferten
  EM-Finalpartie; aufgenommen per Vitest-Browser-Test mit `app.css`, 1280x800).
- Prüfauftrag für einen zweiten Agenten: `docs/analyse-prompt-fenster.md`; Stabilität, Bugs und
  Sicherheit (mit dem Skill `security-audit`): `docs/analyse-prompt-stabilitaet-sicherheit.md`.
- Vom Nutzer an der echten KGS-Sitzung ausprobiert (Videos 26.11.2026, 21:33-21:53):
  Brettübersicht mit vier Brettern, Vergrößern, Einzelfenster, Fenstergröße. Mehrere Fenster
  über längere Zeit und das Partiechat-Signal noch nicht.

## Profil ändern (28.11.2026)

Befund des Nutzers: „Profil bearbeiten“ wurde nicht übernommen, danach brach die Verbindung ab.
Zwei Ursachen, beide behoben (`buildDetailsChange` in `model/user.ts`, `onUpdateProfileDetails`):
(1) GoTV schickte Änderung und Abmeldung des Profilkanals gleichzeitig - kam `UNJOIN_REQUEST` vor
`DETAILS_CHANGE` an, meldete KGS die ganze Sitzung ab („Unknown channel“; mit dem Übungs-KGS
`--strict` nachgestellt). Jetzt nacheinander, jede Anfrage erst nach der Antwort auf die vorige,
dann `DETAILS_JOIN_REQUEST`. (2) KGS schickt Ja/Nein-Felder nur, wenn sie wahr sind; GoTV gab sie
so zurück, falsche fehlten, `forcedNoRank` immer, die E-Mail ohne Adresse. Jetzt jedes Feld, Ja/Nein
als true/false, Texte in KGS' Grenzen (50/70/1500, auch `maxlength` im Formular) - wie GoUniverse.
Die Doku nennt das Feld fürs Ändern `emailPrivate`, beim Lesen `privateEmail`; GoTV sendet wie
GoUniverse `privateEmail`. Am 28.11.2026 vom Nutzer an seinem echten KGS-Konto geprüft: Profil ändern
funktioniert (nach dem Update; die Version davon brach mit „The connection to the server has been
closed unexpectedly“ ab). Ob der Haken „E-Mail verbergen“ ankommt, ist einzeln nicht geprüft. Übungs-KGS: prüft `DETAILS_CHANGE` streng und merkt das Profil.

## Anfragen nacheinander, Kanal-Schranke für alles (28.11.2026)

Nach dem Profil-Befund (Abmeldung überholte die Änderung) als ganze Fehlerklasse behoben:
`KgsClient.sendMessage` schickt Anfragen strikt nacheinander (jede erst nach der Antwort auf die
vorige; bei leerer Schlange sofort). Eine neue Anmeldung beginnt eine neue Schlange, Reste der alten
Sitzung werden verworfen, nie in die neue geschickt; POST-Frist 30 s, damit nichts ewig blockiert.
`channelGuard.allow` hält jetzt auch alle anderen Nachrichten mit `channelId` zurück, wenn KGS den
Kanal geschlossen hat oder GoTV ihn verlässt/verlassen hat (`left`, übersteht F5); ein Kanal, dessen
Anmeldung läuft, nimmt Anfragen wie bisher. Geprüft: Rundgang (Profil, Beobachten + Chat,
Brettübersicht, eigene Partie mit Zug und Chat) gegen das Übungs-KGS `--strict` ohne Warnung.

## Nachrichten gegen die KGS-Doku geprüft (28.11.2026)

Alle Sendestellen mit upstream/downstream/dataTypes und GoUniverse abgeglichen (Prüfauftrag an einen
Hilfsagenten, Befunde im Code nachgeprüft). Behoben: Automatik-Gegnerwahl schickt immer alle zehn
Felder (Ja/Nein als true/false, `estimatedRank` - die Doku schreibt „estiamtedRank“ -, ohne Angabe
mein Rang, „?“ bei `AUTOMATCH_CREATE` als „30k“ wie GoUniverse); `callbackKey: 0` bei FRIEND_ADD/
REMOVE, MESSAGE_CREATE, CREATE_ROOM_REQUEST (steht in KGS' Feldliste); Chat auf 1000 und
Herausforderungs-Notiz auf 80 Zeichen (`model/kgsLimits.ts`, auch `maxlength`); `proposalsEqual`
nimmt ein fehlendes false als false und vergleicht nur die Zeitfelder des Zeitsystems (vorher wurde
eine Vorgabepartie nie von selbst angenommen: `nigiri: false` gegen fehlendes `nigiri`);
ROOM_NAMES_REQUEST mit Zahlen. „Gelesen – löschen“ einzeln seit 30.11.2026 (Nutzer: erledigen):
`MESSAGE_DELETE {messages: [{date, name}]}` wie in upstream.html, mit `date` = `time` und `name` =
`user.name` der empfangenen Nachricht (`mailboxDeleteEntry`, `onDeleteMessage`); „Alle gelesen –
löschen“ schickt wie bisher ohne Liste (löscht alles). Beides nie während der eigenen laufenden
Partie (Hinweis im Postfach) - die Zuordnung der Felder steht nicht ausdrücklich in der Doku, und
schickt KGS „Internal error“, fängt die automatische Neuanmeldung das ab. An echtem KGS NOCH NICHT
geprüft (braucht eine Nachricht im Postfach).

## KGS-Protokoll des lokalen Dienstes (28.11.2026)

Wunsch des Nutzers nach „Unknown channel 109735821“ mit der neuen Version (welche Anfrage, stand
nirgends): `desktop/kgs_log.py`, eingehängt in `goTV_local.py` (`_proxy_request`), schreibt jede
Anfrage an KGS (`->`) und jede Antwort (`<-`) als eine Zeile nach
`~/.local/share/gotv/kgs-protocol.log` (rotiert bei 5 MB nach `.1`; Pfad per `GOTV_PROTOCOL_LOG`).
Nur Art, Kanal und wenige Felder (Spiel, Liste, Benutzername bei Profil/Archiv, callbackKey); NIE ein
Passwort, von Chat, Nachrichten, Profiltexten nur die Länge; die Abmeldegründe von KGS (LOGOUT …)
vollständig. Bleibt auf dem Rechner. Bei einem Abbruch: die Zeilen vor dem `<- LOGOUT [...]` lesen.
Gilt nur für die Skriptinstallation (Tauri-`gotv-server` hat es nicht). Tests: `tools/test_kgs_log.py`.
Seit 29.11.2026 mit Namen bei `USER_ADDED`/`USER_REMOVED` in Partiekanälen (gemerkt aus `GAME_JOIN`,
vergessen bei `CLOSE`/`UNJOIN`), nicht in Räumen - Anlass: Abmeldung „Unknown channel“ in der eigenen
laufenden Partie genau, als jemand den Partiekanal betrat; GoTV hatte 22 s nichts gesendet.

`server.log` (29.11.2026, Wunsch des Nutzers: nichts soll volllaufen - es hatte 76.000 Zeilen in zwei
Wochen, davon rund 40 nützlich): `desktop/server_log.py` schreibt nur noch Fehler (HTTP ab 400,
Proxy-Fehler), Start und Neustart, jede Zeile mit Datum und Uhrzeit. Über 1 MB wird die Datei, in die
die Ausgabe geht (`launch-gotv` leitet per `>>` um, Pfad über `/proc/self/fd/2`), zu `server.log.1`,
auch im laufenden Betrieb (`dup2` auf stdout/stderr) - höchstens 2 MB. Ausgabe ins Terminal/in eine
Pipe wird nie rotiert. Tests: `tools/test_server_log.py`.

## Automatisch neu anmelden nach KGS-internem Fehler (29.11.2026)

Befund des Nutzers (Protokoll 13:51): mitten in seiner Automatch-Partie meldete KGS ihn mit
`Internal error (check webapp logs …): Unknown channel 109765726` ab, ohne dass GoTV etwas gesendet
hatte; nach dem Neuanmelden lief die Partie im selben Kanal weiter (`JOIN_GAME_BY_ID` mit dem
Zeitstempel). Auf Wunsch des Nutzers (`model/autoRelogin.ts`, Ablauf in `AppActions`
`_startAutoRelogin`): NUR bei einem LOGOUT mit „Internal error“ (ein LOGOUT ohne Grund heißt
„anderswo angemeldet“ - dann nicht, sonst flöge das andere Gerät raus), NUR mit dem im Browser
gespeicherten Passwort desselben Nutzers (`savedLogin` des Anmeldeformulars), nach 3 s, höchstens
3-mal in 10 Minuten, nach 30 s ohne Antwort aufgegeben; danach `JOIN_GAME_BY_ID` für jede eigene
laufende Partie von vorher. Zustand `autoRelogin` (an alle Fenster gespiegelt): Partiefenster und
Brettübersicht schließen sich währenddessen nicht (`ui/closeOnSessionEnd.svelte.ts`, schließen sonst
erst nach 2 s - ein Folgefenster hört „abgemeldet“ kurz bevor es von der Neuanmeldung hört), das
Banner sagt „GoTV meldet dich neu an …“. Abmelden von Hand bricht ab. Tests:
`model/autoRelogin.test.ts`. NOCH NICHT an einer echten KGS-Sitzung geprüft (der Fehler lässt sich
nicht auslösen) und nicht gegen das Übungs-KGS (kann keinen „Internal error“ schicken).

## „Unknown channel“, weil der Gegner die Verbindung verlor (28.12.2026)

Befund des Nutzers („ein Runtime Error“), `kgs-protocol.log` 14:58:32: Der Gegner fiel aus dem Partiekanal, KGS vertagte die
Partie, eine Sekunde später kam er zurück, und KGS meldete den Nutzer mit `RuntimeException: Unknown channel` ab. GoTV hatte
67 s nichts gesendet - der Fehler liegt bei KGS. Drei Dinge machte GoTV danach falsch:
1. Keine automatische Neuanmeldung (Anmeldung von Hand nach 24 s, auch um 13:23): sehr wahrscheinlich kein gespeichertes
   Passwort (nicht nachgesehen). GoTV gab stumm auf und vergaß die laufende Partie. Jetzt merkt `_resume` sie 5 Minuten
   (`RESUME_AFTER_LOGIN_MS`): nach der Anmeldung von Hand (nur dasselbe Konto) tritt GoTV ihr bei und zeigt sie unter Spielen.
2. Statt der Java-Meldung steht da, was los ist und dass „Passwort in diesem Browser speichern“ hilft (`app.kgs.internalError`).
3. „Fortsetzen“, obwohl die Partie bei KGS noch offen war und nur der Gegner fehlte → `CANT_PLAY_TWICE`. Verlässt der Gegner die
   eigene laufende Partie (`USER_REMOVED`), gilt sie jetzt als geladen (`loadedGames`): „Warte auf NAME“. Ebenso, wenn KGS
   das Laden einer Partie ablehnt, in der man schon ist.
An echtem KGS ungeprüft (lässt sich nicht auslösen). Tests: `autoRelogin.test.ts`, `loadGame.test.ts`, `kgsText.test.ts`.

## Verbindungsabbruch mitten in der Partie (06.12.2026)

Befund aus `kgs-protocol.log` (Partie gegen Poitiv, Kanal 110031711): 17:23:45 antwortete KGS selbst mit
HTTP 502 (der Dienst reichte KGS' Fehlerseite durch, kein „proxy error“), 17:24:09 mit 204 - laut
KGS-Doku heißt jede Nicht-200-Antwort „abgemeldet“. Nach der Anmeldung von Hand trat GoTV der Partie
per `JOIN_GAME_BY_ID` bei; KGS meldete sie als UNFINISHED (vertagt), das Brett nahm keinen Zug (kein
MOVE in `actions`) - CGoban konnte weiterspielen, es lädt die Partie. Gebaut:
1. Vertagte eigene Partie: Hinweis über dem Brett „Partie vertagt …“ mit „Fortsetzen“
   (`AppActions.onResumeGame`: `ROOM_LOAD_GAME` in den Raum der Partie bzw. den ersten betretenen
   Raum, wie „Fortsetzen“ unter Spielen; auch aus dem Partiefenster, `FORWARDED_ACTIONS`). Nach einer
   Neuanmeldung lädt GoTV eine vertagte eigene Partie selbst (`_rejoinedGames`, `summary.score`
   UNFINISHED im `GAME_JOIN`); eine laufende wird wie bisher nur betreten.
2. Neu anmelden auch nach einem Verbindungsabbruch: `KgsClient` setzt `lostAfterNetworkError`, wenn die
   Nicht-200-Antwort direkt auf einen Netzfehler folgt (`retryTimes > 0`); dann `_startAutoRelogin`
   (gespeichertes Passwort, 3-mal in 10 Min.). Eine 204 aus ruhiger Verbindung (z. B. in CGoban
   angemeldet, 17:44:46 im selben Log) löst nichts aus - sonst würfen sich GoTV und CGoban gegenseitig
   hinaus.
3. Doppelte Züge (den ganzen Tag zwei `GAME_MOVE` in derselben Sekunde): ein Zug zur Zeit
   (`GameScreen moveUnderWay`, frei mit neuem Brettstand, fehlgeschlagenem Zug oder nach 5 s).
4. Dienst-Protokoll: antwortet KGS mit einem Fehler (ab 500, beim Abruf jede Nicht-200), schreibt
   `server.log` „KGS answered 502 to GET: <Text der Fehlerseite>“ (`upstream_excerpt`).
Ungeprüft an echtem KGS (ein Abbruch lässt sich nicht auslösen; das Übungs-KGS kann nicht vertagen).
Korrektur 08.12.2026 (Bild des Nutzers: jede neue Partie, in der der Gegner beginnt, zeigte „Partie
vertagt“): KGS schickt einem Spieler keine Aktion, solange der Gegner am Zug ist - „keine Aktion“ hieß
also nicht „vertagt“. `isAdjournedGame`: KGS' Flag `adjourned`, sonst eine Partie mit Zügen, in der
niemand eine Aktion hat und keine Uhr läuft (in einer laufenden Partie läuft die Uhr dessen, der am Zug
ist; vor dem ersten Zug nie). Nach einer Neuanmeldung entscheidet GoTV erst mit dem Partiestand
(`_rejoinedChannels`, auch `GAME_STATE`), nicht schon beim bloßen Beitritt. Abend 08.12.2026: wieder ein
Abbruch (21:24:51 KGS 502 „try again in 30 seconds“, 21:25:09 204, 21:25:34 neu angemeldet, Partie
beigetreten, danach nichts) - ob KGS die Partie als vertagt markiert, stand nicht im Protokoll; seitdem
schreibt `kgs-protocol.log` bei `GAME_JOIN`/`GAME_STATE` `adjourned`, `actions=[MOVE:name]` und
`running=white|black|-` (`_game_state` in `desktop/kgs_log.py`).

## Zug blieb grau, Partie lief weiter (12.12.2026)

Befund des Nutzers (Automatch gegen cop2028, Kanal 110237691): eigener Zug blieb vorläufig (blass), GoTV
zeigte weder Fehler noch Abbruch, in CGoban war die Partie weiter. `kgs-protocol.log`: Zug 09:04:38 mit
HTTP 200, danach 123 s keine Antwort im Abruf; der nächste Abruf brachte alles nach (Zug bestätigt,
Gegenzug), da war der Nutzer schon in CGoban angemeldet. Ursache: jeder Abruf baut eine neue Verbindung
auf; auf diese antwortete KGS nie (`[Errno 110]` nach 131 s = Linux' Grenze für den Verbindungsaufbau),
und der Dienst hatte für GET gar keine Frist, auch nicht fürs Verbinden. Züge gehen über eigene
Verbindungen und kamen durch. Dieselbe 123-s-Pause am 06.12. um 11:26. Behoben in `goTV_local.py`
(`connect_to_kgs`) und im Rust-`gotv-server` (`run_connecting`, vorher 30 s): Verbinden höchstens 5 s,
bis zu dreimal, erst danach 502. Wiederholt wird nur das Verbinden - vorher ist nichts gesendet, ein Zug
geht nie doppelt. Der Abruf selbst bleibt ohne Lesefrist (Seite: 120 s). `server.log` nennt jeden Versuch
(„KGS did not answer the connection …“). Tests: `KgsConnectTest` in `tools/test_local_sgf.py`,
`proxy::tests`. Nicht abgedeckt: eine Verbindung, die erst NACH dem Aufbau stirbt (dort greifen die 120 s).

## KataGo auf der Grafikkarte, direkter Analysestart (12.12.2026)

Plan und Reihenfolge der weiteren Punkte: `docs/plan-katago-2026-12.md`.
- **Grafikkarte:** Chromium (Flatpak) fand unter Linux keinen WebGPU-Adapter, KataGo lief als WASM auf dem
  Prozessor (Video 09.12.). `launch-gotv` startet es mit `--enable-unsafe-webgpu --enable-features=Vulkan
  --use-angle=vulkan` (alle drei nötig, einzeln probiert; die GPU-Sperrliste bleibt) - von selbst nur beim
  geprüften Treiber `amdgpu`, sonst wie bisher; `GOTV_GPU=1`/`0` erzwingt/verhindert es. Gemessen auf der
  RX 7600: klein 100 Visits 2,2 → 0,1 s, 1000 Visits 20 → 0,7 s; b18 100 Visits 35 s (nur 49 erreicht) →
  3,9 s, 1000 Visits 26 s; „Ganze Partie auswerten“ (EM-Finale) 1,6 s. Wirkt erst, wenn alle GoTV-Fenster zu
  waren (ein laufendes Chromium behält seine Schalter). Tauri-Apps: ungeprüft, ob sie WebGPU haben.
  Test `tools/test_launch_gotv.py`. KataGo-Kopfzeile: „Grafikkarte“/„Prozessor“ statt WEBGPU/WASM.
- **Direkter Start:** „Mit KataGo analysieren“ (Archiv-Dialog), „Meine Partien auf KGS“ und „Ansehen“ im
  10-Partien-Bericht öffnen mit `katago=1` - gilt nur für `/kgs-sgf/`-Adressen und beendete KGS-Partien, der
  gespeicherte Schalter `gotv.katago` bleibt, wie er war.
- **Liste:** „✓ ausgewertet · N Fehler von dir“ (`evaluatedGames` in `savedEvaluations.ts`, bestätigte Fehler
  ab 2 Punkten der eigenen Farbe); 50 statt 20 Auswertungen, Werte gerundet.
- **Starkes Netz:** `KataGoNetTip.svelte`, nur bei `backend: webgpu` und kleinem Netz, „Nicht mehr zeigen“
  (`gotv.netTipClosed`). Link zur Datei beim KataGo-Projekt, danach von Hand auswählen (kein CORS).
- **Kopf beim Nachspielen:** Lesezeichen, „Andere Partie …“, „Mehr“ (`gotv.foldReplayMore`). Behoben: „Link
  kopieren“ gab für `/kgs-sgf/` eine Adresse der Web-Version, die es nicht gibt - jetzt gesperrt mit Grund.

## Termine selbst aktualisieren (12.12.2026)

Wunsch des Nutzers (Übertragung um 15:00, GoTV schrieb ab 14:45 „Läuft gerade“, der Kanal war offline):
- Knopf „Aktualisieren“ (`ui/tv/RefreshEvents.svelte`) auf Live und im Kalender: `refreshTvData` lädt events.json neu
  und fragt die drei Twitch-Sendepläne direkt ab (`model/twitchSchedule.ts`; der iCalendar-Weg sendet
  `access-control-allow-origin: *`, geht also auch in der Web-Version). Nur auf Klick - sonst fragt GoTV Twitch nie
  ungefragt (PRIVACY.md). Kennungen und Felder wie `tools/update_events.py` (am echten EGF-Plan verglichen, 22
  Termine gleich); neue Twitch-Kanäle in BEIDEN eintragen. Die Antwort gilt 24 h (`gotv.twitchSchedule`, nicht in
  „Meine Daten“), dann hat der tägliche Import sie. Ein Kanal ohne Antwort behält seine Termine.
- „Beginnt um 15:00 Uhr · noch 4:32“ (`ui/tv/StartCountdown.svelte`, zählt im Sekundentakt, Wunsch des Nutzers), solange die Startzeit nicht erreicht ist (`hasStarted`; das Fenster öffnet weiter 15 Min.
  früher, damit Stream und Brett bereitstehen). Der rote Punkt am Menü und „Mein GoTV“ zählen erst ab dem Start. Die
  Überschrift steht über der ersten Karte, für die sie gilt; die Karten wechseln nie den Platz, sonst lädt der
  Stream neu.
- Der tägliche Import läuft bei GitHub oft Stunden später als 04:17 UTC (Dezember 2026: 14 bis 21 Uhr UTC).

## Livestream im kleinen Fenster (12.12.2026)

Wunsch des Nutzers: Beim Wechsel in der Menüleiste läuft der Livestream in einem kleinen Fenster weiter und kehrt auf
seiner Seite in die Karte zurück - ohne Unterbrechung (jeder Neustart bringt Werbung). Nur bei Livestreams.
- Ein Iframe lädt neu, sobald es im Dokument den Platz wechselt. Darum lebt der Player im Layout
  (`ui/tv/LiveStreamPlayer.svelte`, vor `<main>`), die Karte (`StreamEmbed`) hält nur den Platz frei, der Player liegt
  absolut darüber (`follow`). Beim Seitenwechsel (`onNavigate` → `leavingPage`) wird er klein, auf der Seite, auf der er
  geöffnet wurde, dockt er wieder an (`returnsTo`). Zustand: `ui/tv/liveStream.svelte.ts`.
- Gilt für laufende Kalender-Übertragungen, Kanalkarten und Twitch-Kanäle aus dem Chat (`isLivestream`);
  Aufzeichnungen enden wie bisher mit ihrer Karte. Ein Livestream zur Zeit. „Übertragung schließen“ und „Nur Brett“
  beenden ihn, × am kleinen Fenster auch.
- Kleines Fenster: verschieben an der Leiste, Größe oben links (Ziehen oder Pfeiltasten), bleibt im Fenster, merkt sich
  Platz und Größe (`miniStreamBox.ts`, `gotv.miniStream`), mindestens 400 × 300 (Twitch verlangt das, der Player muss
  sichtbar bleiben - kein Nur-Ton-Modus). Eigene Fenster (/partie, /bretter) haben ihren eigenen Player.
- Brett daneben (Wunsch des Nutzers 12.12., gebaut 13.12.2026, `ui/tv/MiniStreamBoard.svelte`): Hat die
  Übertragung ein Brett (`hasLinkedBoard`), zeigt das kleine Fenster es rechts neben dem Video, ein Quadrat so hoch
  wie das Video. Gezeigt wird die Partie, die in der Karte gewählt war (`liveStream.pickBoard`, Schlüssel wie
  `getGameKey`), sonst die erste laufende; immer der neueste Zug, Spieler und Zugnummer darunter. OGS über dieselbe
  Suche wie die Karte (`observeEvent`), KGS aus der Partieliste (`gameMatchesEvent`) und `onObserveTvGame`.
  Dieselbe Verzögerung wie die Karte (`loadDelay`, `DelayBuffer` strikt: vorher kein Zug). Nur die Stellung - kein
  KataGo, kein Schätzen (läuft). Knopf „Brett“ in der Leiste (`gotv.miniStreamBoard`, Vorgabe an); fehlt der Platz
  (unter 716 px Breite), nur das Video. Im echten Chromium geprüft (OGS-Partie 92121029, 211 Steine, Zug 238,
  derselbe Player bleibt beim Ein- und Ausblenden).
- Eigenes Fenster (13.12.2026, Video des Nutzers: das kleine Fenster blieb im GoTV-Fenster, er wollte es auf den
  zweiten Bildschirm): „In eigenem Fenster“ im kleinen Fenster und an der Streamkarte öffnet `/stream`
  (`routes/stream`, `window.open` mit Namen `gotv-stream`): `?e=<Event>&b=<Brett>` für eine Kalender-Übertragung,
  `?u=<Player>&t=<Titel>` sonst - nur offizielle Player (`isOfficialPlayer`: https, player.twitch.tv,
  www.youtube-nocookie.com). Video so groß wie das Fenster, Brett daneben (`MiniStreamBoard`, gleiche Verzögerung,
  `gotv.streamWindowBoard`). Der Player startet beim Herauslösen einmal neu (ein laufendes Iframe lässt sich nicht in
  ein anderes Fenster verschieben). Das Fenster gehört nicht zur Fensterfamilie: keine Rückfrage, schließt nicht mit
  dem Hauptfenster. Blockiert der Browser das Fenster, bleibt der Stream, wo er war. Im echten Chromium geprüft
  (zweites Fenster mit Video und Brett, Hauptfenster ohne Player). Tauri: `on_new_window` macht daraus ein App-Fenster
  (ungeprüft).
  Nach Codex (13.12.2026): Im Folgefenster meldet das Brett die KGS-Partie über `app.viewGame` an (das Abo endet nicht
  mit der Karte); die Verzögerung der Karte reist mit (`liveStream.pickDelay`, `?d=`) und ist im Fenster mit −5/+5 s
  einstellbar; ein von Hand zugeordneter OGS-Link gilt auch dort (`applyOgsLinks`); die Player-Adresse wird aus Kanal
  oder Video neu gebaut (`officialPlayer`, keine anderen Seiten der Hosts), und ein Aufruf von außen (kein GoTV-Fenster
  als `opener`) zeigt erst „Stream laden“. Bleibt offen: pausiert das Video oder zeigt der Player nach dem Neustart
  Werbung, läuft das Brett weiter - das merkt GoTV nicht.
  Seitenwechsel (Nutzer 13.12.2026, wollte das Stream-Fenster unter GNOME kacheln): Einstellungen → „Livestream beim
  Seitenwechsel“ (`gotv.streamOnLeave`): Vorgabe „In eigenem Fenster“ - wer oben in der Leiste wechselt, bekommt den
  Stream in `/stream` (der Klick erlaubt das Fenster; `liveStream.undock` → `popOut`); „Kleines Fenster in GoTV“ wie
  bisher. Blockiert der Browser das Fenster, wird es das kleine Fenster. Im echten Chromium geprüft (Live → Kalender).
  Zugleiste (Nutzer 13.12.2026: „hat die Buttons für das Brett nicht, dass man vor- und zurückspielen kann“): unter
  dem Brett in `/stream` dieselbe `GameBoardNav` wie am Partiebrett (`MiniStreamBoard nav`), auch Pfeiltasten.
  Zurückgespielt bleibt das Brett stehen, darunter „Partie bei Zug N“; ⏭ folgt wieder der Partie. Nie weiter als der
  verzögerte Stand, die nächste Partie einer Serie beginnt beim neuesten Zug. Das kleine Fenster in GoTV hat sie
  bewusst nicht: seine Pfeiltasten würden das Brett der Seite dahinter mitbewegen. Brett und Leiste stehen mittig
  neben dem Video; die Schrift auf dem dunklen Grund war unlesbar (`--ink-soft` dort = `--stage-ink`).
  Werbung (Nutzer 13.12.2026: beim Verschieben startet sie neu - ein Iframe lädt beim Umzug in ein anderes Fenster
  immer neu): an der Streamkarte „In eigenem Fenster laden“ (`StreamEmbed.loadInWindow`) - der Stream startet gleich
  dort, nur einmal Werbung; blockiert der Browser, lädt er wie „Stream laden“ in der Karte.
- Falle: Beim Abbauen einer Komponente liefert Svelte noch den alten `$state` - Vergleiche dort über die einfachen Felder
  `#key`/`#element`. Vollbild im Kinomodus geht auf die ganze Seite, weil der Player nicht in der Karte liegt.
- Geprüft im echten Chromium: derselbe Iframe, 0-mal neu geladen (Live → Kalender → Nachspielen → größer → verschoben →
  zurück → Kinomodus → Kanäle). Ungeprüft: Release-Apps (Tauri), echtes Handy/iPad.

## KataGo-Training (12.12.2026)

Wunsch des Nutzers („Das soll alles unter KataGo Training“), Vorschlag ChatGPT/Claude, Plan
`docs/plan-katago-2026-12.md`. Nachspielen = einzelne Partie, KataGo-Training (`/training`, Menüpunkt neben
Nachspielen) = Lernen über viele eigene Partien:
- **Heute üben** (`ui/training/TrainingToday.svelte`): gemischt oder Eröffnung/Mittelspiel/Endspiel, drei je
  Runde, möglichst aus verschiedenen Partien (`repeatSession`). Die Übung selbst `/training?ueben=1`
  (`RepeatBoard.svelte`; `/nachspielen?wiederholen=1` leitet um), danach hervorgehoben, was die Antwort
  nahelegt („Nochmal“/„Sitzt“), und „Zur Partie“ (`onOpenGame`; „Zurück“ kommt zur Aufgabe zurück).
- **Aufgaben aus meinen Partien** (`TrainingMake.svelte`, Lauf `trainingRun.svelte.ts`): nur auf Klick, die
  letzten 20 beendeten öffentlichen eigenen Partien (`openTrainingGames`), jede einmal, 1 s Pause dazwischen,
  nach jeder Partie gespeichert, anhaltbar, läuft beim Seitenwechsel weiter, hält bei eigener laufender
  Partie an. Die 3 teuersten eigenen bestätigten Fehler werden Aufgaben (`made`, eigenes Limit 200 - von
  Hand gemerkte Stellungen verdrängen sie nie). Die Auswertung steht auch beim Nachspielen. Worker-Gruppe
  `own-games` (nicht `training…`: `cancelGroup('training')` bräche sie ab). Mit anderem Netz: „neu auswerten“.
- **Wo deine Punkte bleiben** (`TrainingStats.svelte`, `model/trainingGames.ts`, `gotv.trainingGames`, 300
  Partien, je Konto): nach Phase, Partie für Partie (Klick öffnet sie), Verlauf = typische (mittlere) von je 5
  Partien auf 19×19 mit demselben Netz. Ersetzt „Meine letzten 10 Partien mit KataGo“ im Profil (dort Link).
- **Partien auf der Platte:** beide lokalen Dienste behalten geholte SGFs mit endgültigem `RE`
  (`desktop/sgf_store.py`, Rust `sgf_store.rs`; Linux `~/.local/share/gotv/partien`, Windows
  `%LOCALAPPDATA%\GoTV\partien`, macOS `~/Library/Application Support/GoTV/partien`; ohne Löschen). „Ordner
  öffnen“ = `POST /desktop/open-sgf-folder` (nur mit lokalem Origin, nur dieser Ordner).
- **Ein Schlüssel je KGS-Partie** (`model/game/recordKey.ts`): aus Partiefenster, Besprechung und Archiv
  dieselben Lesezeichen, Varianten, Auswertung, Aufgaben (`url:/kgs-sgf/…`, gefunden über den Zeitstempel).
  Nur mit endgültigem Ergebnis, nie für eine laufende Kopie (sonst böte „Zuletzt nachgespielt“ sie mit KataGo an).
- **Release-Apps vergaßen Einstellungen:** der Rust-Dienst nahm bei jedem Start einen freien Port, der
  Browser-Speicher gehört aber zu Adresse + Port. Jetzt Port 18788, nur wenn belegt ein freier.
- Behoben: ein Klick auf eine bestimmte gemerkte Stellung übte stattdessen die fälligen (der Seitenwechsel
  beendete die gerade begonnene Runde).
- **Nach Prüfung durch ChatGPT und DeepSeek (12.12.2026, abends umgesetzt):** „Anhalten“ und der Beginn der
  eigenen Partie (`ownGameBegan`, beobachtet im Layout) brechen auch einen laufenden SGF-Abruf sofort ab, ein
  Abruf endet nach 30 s; `recentOwnGames` nimmt nur ein bestätigtes Endergebnis (`hasFinalScore`, vorher ging
  `UNKNOWN` durch - auch unter „Meine Partien auf KGS“); die Statistik zählt je Partie UND Konto; ein Netz
  wird am Inhalt erkannt (`netFingerprint`: Größe + SHA-256 dreier Proben, `kataGoNet.id`, `netId`), nicht am
  Dateinamen. Ein Lauf je Computer (Web Lock `gotv-training`), andere Fenster lesen per `storage` mit.
- **Ein Stand für alles** (`trainingEntries`: neu / ausgewertet / anderes Netz; Zugriff
  `ui/training/ownGames.svelte.ts`): Knopf immer da („Alles ausgewertet“), „18 von 20 Partien ausgewertet ·
  zuletzt heute um …“, 5/10/20 Partien (`gotv.trainingCount`), Dauer aus dem letzten Lauf mit demselben Netz
  (`gotv.trainingPace`, nicht in „Meine Daten“), „Ins Training aufnehmen“ (seit 28.12.2026 „Meine Fehler üben“, `TrainGameButton.svelte`: Nachspielen
  und Hinweis nach der eigenen Partie, auch ältere Partien), Zahl am Menüpunkt (neue Partien, sobald das
  Training benutzt wird, sonst fällige Aufgaben). Fehlgeschlagene Abrufe merkt GoTV nur für die Sitzung.
- **Was der Lauf gerade macht** (13.12.2026, Nutzer: „Das dauert so lange für drei Partien“; gemessen im echten Chromium
  mit Grafikkarte, kleines Netz: drei lange Partien 8 s, davon 2 s Pausen - bei ihm höchstens 1½ Min., Verdacht: das
  Holen von KGS): `trainingRun.phase` („wird von KGS geholt …“ / „KataGo rechnet …“), `fraction`/`done` (Balken auch
  innerhalb einer Partie, Kurve 15 %, Suchen 85 %), Restzeit in 5-s-Schritten (`estimateSeconds`,
  `ui/training/duration.ts`; das Tempo zählt das Warten auf die Partie mit). `TrainingRunProgress.svelte` für eigene und
  importierte Partien. Die nächste Partie wird geholt, während KataGo noch rechnet (nur eine voraus, nie zwei Anfragen
  zugleich, 1 s Pause dazwischen); Importe warten nicht mehr. Beide Dienste notieren je geholter Partie, wie lange KGS
  brauchte, ohne Namen: `server.log` „game record from KGS: HTTP 200, 3817 bytes in 3.2 s (connecting 0.4 s)“.
- **KataGo-Modell** (13.12.2026, Nutzer: „Stärkeres Netz laden …“ war nicht zu verstehen, wollte den Download in GoTV):
  ein Feld für Training (`TrainingModel.svelte`, eigener Kasten, klappt von selbst auf, wo b18 lohnt und fehlt) und
  Nachspielen (`KataGoSettings`): `ui/tv/KataGoModel.svelte` mit Standard (b6) / Stark (b18) / Eigene Datei, darunter
  „Aktiv: Stark (b18) · Grafikkarte · auf diesem Gerät gespeichert“. Bewusst nur dieses eine b18 (`STRONG_NET` in
  `model/kataGoNet.ts`: Adresse, Größe, SHA-256), keine Liste. Desktop: „Herunterladen und verwenden“
  (`strongNet.svelte.ts`) über `GET /desktop/katago-net` in beiden Diensten - immer diese eine Datei von
  media.katagotraining.org, nichts aus der Anfrage, nur mit Kopfzeile `X-GoTV-Net: 1`, durchgereicht ohne Ablage; die
  Seite prüft SHA-256, erst dann gilt es. Web (kein CORS) und nach einem Fehler: „1. Herunterladen / 2. Datei
  auswählen“; b18 wird am Inhalt erkannt, egal wie die Datei heißt. b18 und eigene Datei liegen nebeneinander
  (IndexedDB `gotv.katagoNetStrong` / `gotv.katagoNet`, Wahl `gotv.katagoModel`, nicht in „Meine Daten“); das
  Standardmodell zu wählen löscht nichts mehr („Vom Gerät löschen“ eigens), ein früher gespeichertes b18 zieht um.
  „N Partien mit Stark (b18) neu auswerten“ nur auf Klick und nie zurück zum kleinen. Im echten Chromium geprüft:
  Download 40 s, nach Neuladen sofort da, b18 damals im Schnitt 47 s je Partie (b6: 1,9 s; seit dem Speicher-Umbau 10,6 s, siehe unten; `STRONG_SLOWER` schätzt vor dem
  ersten Lauf). Dabei gefunden: „gespeichert“ stand da, bevor der Browser fertig geschrieben hatte - jetzt „wird
  gespeichert – Fenster offen lassen“. Release-Apps ungeprüft.
- **Grafikspeicher (13.12.2026, der Nutzer wurde beim Auswerten mit b18 aus GNOME abgemeldet):** Kernel-Log 19:37:48
  „amdgpu … Not enough memory for command submission“, `gnome-shell` stürzte ab, 45 s nach dem Start von b18. Zwei
  Fehler in der übernommenen Engine: das Modell gab Zwischenergebnisse erst nach dem ganzen Durchlauf frei (24
  Stellungen mit b18: über 3,6 GB), und TensorFlow.js behält jeden WebGPU-Puffer für immer, je Paketgröße eigene.
  Jetzt `tools/katago-worker/block-memory.patch` (jeder Block gibt sofort frei) und `buffer-budget.ts` (über 768 MB
  gibt der Worker unbenutzte Puffer zurück), gebaut über `build.sh`; ohne beide ergibt das Skript die alte Datei Byte
  für Byte. Gemessen: b18 höchstens 768 MB Puffer, auch bei „Weiterrechnen“ bis 12.800 Visits; vier Partien 42 s (10,6 s
  je Partie statt 47), b6 unverändert 1,9 s; Ergebnisse alt/neu gleich (Abweichung 0). Den Worker nie ohne die beiden
  Änderungen neu bauen (`kataGoWorker.test.ts` prüft das); große Messungen mit b18 nur mit Obergrenze, sonst
  stürzt der Desktop ab.
- **KataGo nur im Grafikspeicher, wenn es gebraucht wird (Wunsch des Nutzers 14.12.2026):** Vorher blieb der Worker bis
  zum Schließen des Fensters geladen, auch während der eigenen KGS-Partie (b18: 1,1 GB). Jetzt beendet
  `KataGoEngine._planRelease` ihn nach der letzten Antwort: 10 s ohne offene Analyse (`IDLE_RELEASE_MS`; so lange
  darf das Holen der nächsten Partie dauern), 120 s mit offener (`OPEN_RELEASE_MS`, das KataGo-Feld meldet sich mit
  `open()` an); nie mitten in einer Rechnung. Die nächste Frage startet ihn neu. Während der eigenen laufenden Partie
  gilt das Feld als geschlossen und „Weiterrechnen“ pausiert (`ownGame`). Gemessen im echten Chromium (b6): 375 MB in
  der Analyse, 50 MB 15 s nach dem Verlassen, 0,9 s bis zur Antwort nach dem Zurückkehren.
  Anlass war „GoTV scheint zu laggen“ (14.12., Partie 06:57-07:20): alle 106 Züge bestätigte KGS in unter 2 s, kein
  Abbruch; Uhr, Maus über dem Brett und Grafikschalter kosten höchstens 6 % CPU. Der Grafikprozess hatte trotzdem 375 s
  CPU verbraucht - Ursache nicht gefunden. Seitdem nennt `kgs-protocol.log` die Dauer jeder Anfrage ab 1 s.
  Nach Codex (14.12.2026, Bereich ab `561f7e5`): ein Worker, der nicht startet, wird ersetzt (vorher hing die nächste
  Frage); auch das Live-Beispiel kennt die eigene Partie; „Weiterrechnen“ behält nach der Pause die tiefere Antwort;
  ein fertiger b18-Download überschreibt keine spätere Wahl (`keepStrongNet`); ein beim Einlesen gelöschtes Modell gilt
  nicht mehr; die Brettspalte in `/stream` ist mindestens 250 px breit. Bewusst offen: `/desktop/katago-net` verlangt
  eine Größenangabe vom Modellserver (er schickt sie).
  Codex' zweite und dritte Runde: „Weiterrechnen“ endet auch zwischen Gebietsvergleichen, wenn die Visits nicht mehr
  wachsen (`resumeSearch`, `getEndCount`); Löschen eines Modells verwirft nie eine gerade getroffene andere Wahl; der
  nächste Start nimmt keine ältere Datei für eine, die der Browser nicht speichern konnte (`remember`). Die letzten
  drei Korrekturen hat Codex nicht noch einmal geprüft, jede hat ihren Test.
  DeepSeek (abgenommen) nannte einen Restfall, ebenfalls offen gelassen: hängt der Worker ohne Fehlermeldung mitten in
  einer Rechnung, bleibt er geladen - eine feste Obergrenze bräche b18 auf dem Prozessor ab (dort dauert es Minuten).
- **Phase gilt für die ganze Seite** (Video 12:27): Eröffnung/Mittelspiel/Endspiel filtert auch „Partie für
  Partie“ und die Aufgabenliste; ein Klick auf den Balken wählt ebenfalls, der zweite hebt es auf.
- **Grafikkarte oder Prozessor** (`model/gpu.ts`): b18 wird nur mit echtem WebGPU-Adapter empfohlen, sonst
  „Bleib beim kleinen Netz“. Release-Apps: gleicher Code; Windows (WebView2) und macOS hängen von der WebView
  des Systems ab, Linux-Release (WebKitGTK) hat kein WebGPU - alles ungeprüft.
- **Codex-Abnahme (12.12.2026, „Nicht abnehmen“, behoben in `b2ab012`):** Für `/kgs-sgf/`-Partien entscheidet
  das Ergebnis IM SGF-Wurzelknoten (`isFinalSgfResult`, `unfinishedRecord` in `SgfReplayView`, im Trainingslauf
  und in beiden Diensten eigenschaftsweise gelesen - ein `RE[` im Kommentar zählt nicht); die Dienste löschen im
  Ordner `partien` nie etwas (ab 5000 Dateien wird nichts Neues behalten); „Meine Daten“ führt Auswertungen
  und Aufgaben zusammen, Eigenes zuerst; „Anhalten“ gibt auch einen laufenden Netz-Stapel sofort auf;
  voller Speicher oder ein ungeprüfter Zug gilt nicht als „ausgewertet“; keine Aufgaben aus Passzügen,
  unspielbare Aufgaben lassen sich überspringen; Gemerktes unter `game:kgs-<id>` zieht zur Archivpartie um
  (`moveGameData.ts`). Bewusst offen: zweite Instanz der Release-App auf anderem Port.
- **Codex, zweite Runde (12.12.2026):** eine Stelle für „ist eine KGS-Archivpartie“ und „ist beendet“
  (`isKgsRecordUrl` erkennt auch die absolute Adresse, `isFinishedRecord`: genau EIN endgültiges `RE`; beide Dienste
  prüfen gleich und verlangen eine vollständige Datei, auch beim Lesen aus dem Ordner). Die Dienste schreiben nie
  über eine vorhandene Datei (harter Link statt Umbenennen). Aufgaben tragen `finished`; ältere ohne prüft „Heute
  üben“ am Original. „Meine Daten“ verdrängt nie eigene Auswertungen oder Varianten (`mergeEvaluations`,
  `mergeProgress`). „Ausgewertet“ wird zuletzt gespeichert. „Anhalten“ beendet den Worker, wenn sonst nichts
  läuft. „Nächste Aufgabe ›“ steht immer im Kopf der Runde.
- **Codex und DeepSeek, dritte Runde (12.12.2026):** Beim Umzug auf den Archivschlüssel werden die Varianten
  beider Stände zusammengeführt (`mergeVariationEntries`, über die Züge, nicht über die Plätze im Baum);
  alles oder nichts - passt ein Zug nicht oder sind es zu viele, bleibt die Partie unverändert unter
  ihrem alten Schlüssel (`moveGameData` → false). Zwei Notizen zum selben Zug werden beide behalten („im Archiv · hier“). Sicherung einspielen: alles oder nichts bei vollem Speicher.
  „Heute üben“ verwirft späte Antworten übersprungener Aufgaben und merkt sich ein bestätigtes Partieende
  (`confirmFinished`). Beide Dienste prüfen die Klammern des ganzen SGF. Bewusst offen: zwei Fenster, die im
  selben Augenblick dieselbe Liste schreiben; ein neuer Lauf wartet auf einen alten Stapel, wenn daneben
  schon ein Auftrag vom Brett läuft (Sekunden).
- Geprüft: Übungs-KGS im echten Chromium mit Grafikkarte (12 Klassiker als eigene Partien: 29 s, 32
  Aufgaben, Übung, „Zur Partie“, zurück). An echtem KGS und in den Release-Apps noch nicht.

## KataGo-Trainingscamp (13.12.2026)

Wunsch des Nutzers: ein richtiges Trainingswerkzeug („so viele Züge durchtesten wie möglich … wenn man es gerafft
hat, das nächste Problem“), wie ein Lehrer. Vier Schritte, Plan im Gespräch vom 13.12.; Bestenliste/Wettbewerb nur
als spätere Idee (ohne Server nur lokal).
- **Schritt 1+2 (gebaut):** Nach der ersten Antwort bleibt das Brett offen (`Training.explore`): jeder weitere Zug in
  der Stellung der Aufgabe wird bewertet (`#rateAt`, dieselbe Bewertung wie die Antwort) und steht unter „Deine
  Züge“ (Punkte hinter KataGos bestem, ✓, „besser als die Partie“; Klick zeigt die Folge, `compareTry`). Gezählt
  wird nur die erste Antwort (Trefferquote, Wiederholung). KataGos bester Zug bleibt verdeckt, bis die Antwort oder
  ein Versuch ihn findet (`findsSolution`, ≤ 0,5 Punkte) oder „Lösung zeigen“; davor „Tipp: Bereich“ (7×7 um den
  besten Zug, `hintRegion`, als Rahmen auf dem Brett) und „Tipp: drei Kandidaten“ („?“, ohne Reihenfolge). Sieht ein
  Versuch besser aus als KataGos bester, rechnet GoTV beide mit vierfacher Rechentiefe nach (`#recheck`, „mit mehr
  Rechentiefe nachgeprüft“). „Zur Ausgangsstellung“, wenn das Brett woanders steht. „Nochmal“ heißt jetzt „Später
  wiederholen“. Gilt für „Heute üben“, „Züge finden“ und die vorbereiteten Aufgaben.
- **Schritt 3 (gebaut):** Lernstand je Aufgabe (`momentStatus`: Neu = nie beantwortet, Wiederholen = zuletzt „Später
  wiederholen“, Sitzt = zuletzt „Sitzt“; aus `box`, kein neuer Speicher) in „Alle Aufgaben“ mit Filter und Anzahl,
  kombinierbar mit der Spielphase, Termin „wieder am …“, „Diese N Aufgaben üben“ (`repeatSession.start` mit Liste).
  „Heute üben“ (Nutzer: „3 Aufgaben üben“ war missverständlich): sichtbar „Spielphase · die Zahlen: heute fällig“,
  „Alle Phasen“ statt „Gemischt“, ein Satz „Diese Runde: 3 fällige Aufgaben aus allen Phasen“ bzw. „… 2 fällige
  Mittelspielaufgaben“, Knopf „Übung starten“; in der Runde „Aufgabe 1 von 3 · Mittelspiel“. „Alle Phasen“ heißt
  weiter: die am längsten fälligen, aus jeder Phase - nicht eine je Phase (Entscheidung des Nutzers
  13.12.2026: Fälliges zuerst, sonst staut es sich; gezielt üben über die Phasenwahl und den Trainer-Hinweis).
- **Schritt 4 (gebaut), der Lehrer:** jede beantwortete Aufgabe bekommt einen Eintrag in `history` (die letzten 20:
  `hit` = erster Zug, `hints`, `found` = durch Ausprobieren gefunden, `revealed` = Lösung angesehen, `tries`;
  `repeatMoment(…, attempt)`, aus `TrainingPanel` über `repeat.onResult(result, attempt)`). Liste: „3× geübt · 2×
  getroffen“ (`attemptsOf`). Nach der Runde je Spielphase „Mittelspiel 1 von 2 getroffen“. In „Heute üben“ ein
  Hinweis „Trainer: Deine schwächste Spielphase ist …“ mit Sprung dorthin (`weakestPhase`: mindestens 3 Versuche in
  zwei Phasen und 20 Prozentpunkte Abstand, sonst nichts). Alte Aufgaben ohne Verlauf beginnen bei null.
- **Korrekturen nach Codex (13.12.2026):** KataGos Äste im Spielbaum und das KataGo-Feld folgen derselben Freigabe
  wie das Aufgabenfeld (`hidesSolution` in `SgfReplayView`). Geht man weiter, bevor KataGo bewertet hat, wird der
  Versuch als `rated: false` gespeichert („nicht bewertet“) und zählt weder als Treffer noch als Fehler. Der Trainer
  zählt jede Stellung einmal (letzte bewertete Antwort), mindestens 3 Stellungen je Phase: „zuletzt 2 von 7
  Stellungen auf Anhieb gelöst“.
- **Importierte Partien (13.12.2026):** Zwei getrennte Bereiche (Nutzer: „Importe und eigene Partien trennen“):
  „Meine Partien auf KGS“ (wie bisher) und „Importierte Partien“ (`ui/training/TrainingImport.svelte`, auch in der
  Web-Version): SGF-Dateien per Auswahl, Ordner (`webkitdirectory`, wo der Browser es kann) oder Ziehen; der Browser
  liest sie selbst, kein Serverweg. Vorschau „12 Dateien · 9 auswertbar · 2 schon ausgewertet · 1 doppelt · 1 ohne
  Endergebnis · 1 nicht lesbar“ (`model/trainingImport.ts`, Schlüssel = Text-Hash wie beim eingefügten SGF, nur mit
  endgültigem `RE`), pro Partie „Meine Partie – Schwarz/Weiß“ oder „Übungsmaterial – beide/Schwarz/Weiß“; GoTV erkennt
  dich an deinem KGS-Namen und an Namen, die du einmal als deine bestätigt hast (`gotv.myNames`). Derselbe Lauf
  (`trainingRun.start` mit `{file}`-Einträgen, `kind: 'import'`). Übungsmaterial: Aufgaben mit `material: true`, in
  `trainingGames` mit `material`, nie in „Wo deine Punkte bleiben“; Filter „Eigene Partien / Übungsmaterial“ in „Alle
  Aufgaben“. Noch nicht: „Zur Partie“ für importierte Aufgaben (die ganze Datei wird nicht gespeichert), Seite
  nachträglich ändern, Übungsmaterial direkt aus dem KGS-Archivdialog. Im Chromium mit echtem KataGo geprüft (zwei
  Klassiker, eine Kopie als „doppelt“ erkannt, 4 Aufgaben). Dabei behoben: eine geleerte Dateiauswahl verlor
  Dateien, die noch gelesen wurden.
  Nachgebessert (Datei des Nutzers: kampflos gewonnen, „W+Forfeit“, kein Zug): pro ausgelassener Datei der Grund
  („keine Züge“, „kein Endergebnis (RE: …)“, „doppelt“, „nicht lesbar“, „schon ausgewertet“); fehlt das Ergebnis,
  „Die Partie ist beendet – trotzdem auswerten“ (`confirmed`, der Lauf prüft dann nicht noch einmal - die Datei ist
  vom Nutzer beigebracht wie beim Nachspielen); Ergebnisse auf Chinesisch/Japanisch/Koreanisch (胜/勝/승) zählen;
  höchstens 20 Dateien je Lauf (`IMPORT_RUN_LIMIT`, Nutzer: „sonst rechnet die Grafikkarte sehr lange“), den Rest
  wählt man danach noch einmal, schon ausgewertete werden übersprungen.
  Nach Codex (13.12.2026): Doppelte werden vor der Ergebnisprüfung erkannt, der Schlüssel ignoriert Zeilenumbrüche
  und Leerraum zwischen den Eigenschaften (`normalizedSgf`); höchstens 200 Dateien je Vorschau, zu große werden
  genannt; Dateiauswahl per Tastatur erreichbar. Training: Antworten, die KataGo nicht bewerten konnte, zählen
  nirgends (`answerHit` → null), „Sitzt“/„Später wiederholen“ warten auf die Bewertung, „Gefunden“ erst nach der
  tieferen Nachprüfung, ein Zug nach „Lösung zeigen“ zählt nicht als gefunden (`afterReveal`), gespeicherte
  KataGo-Äste im Baum bleiben bis zur Lösung verborgen, der Trainer-Hinweis lässt Übungsmaterial aus. Sicherung:
  bis 4 MB je Eintrag, Ausgelassenes wird vor dem Einspielen genannt, Versuche derselben Aufgabe und `gotv.myNames`
  werden zusammengeführt; ein voller Speicher täuscht keinen Lernstand vor, ein gescheiterter Lauf nimmt seine
  Aufgaben zurück. Offen: Züge am Brett per Tastatur setzen (Befunde-Datei).
- **Nach der Auflösung (13.12.2026, Vorschlag aus einer Analyse, vom Nutzer bestellt):** „Was ändert der bessere
  Zug?“ - die gezeigte Folge (Dein Zug / Partie / KataGo / ein Versuch) Zug für Zug (‹ 2 von 8 ›, „Ganze Folge“;
  `Training.lineStep`, `stepLine`), und erst nach der Lösung „Wo bringt der bessere Zug Gebiet?“: KataGos
  Gebietskarte nach seinem besten Zug gegen die nach deiner Antwort, je aus der Stellung danach (wie „Wo gehen die
  Punkte verloren?“, `Training.toggleSwing`, `swingSquares`), rot/grün auf dem Brett. **Aufgabe fortsetzen:** Wer
  über „Zur Partie“ die Partie ansieht und zurückkommt, findet Antwort, Versuche, Tipps und die gezeigte Lösung
  wieder (`Training.snapshot/restore`, `RepeatTask.onState/resume`, `repeatSession.left`; eine noch laufende
  Bewertung kommt als „nicht bewertet“ mit „Erneut bewerten“ zurück). **„Heute üben“ aktuell:** die Fälligkeit
  rechnet mit einer Uhr, die zum nächsten fälligen Termin und beim Zurückkehren ins Fenster weiterläuft; die Runde
  steht als „Diese Runde · 2× Mittelspiel, 1× Endspiel – die am längsten fälligen zuerst“ da (`repeatSession.preview`
  = genau die Runde von „Übung starten“). Später (Idee): „Ähnliche Stellung üben“ mit von Hand vergebenen Motiven.
- **KataGo-Labor (13.12.2026, Wunsch des Nutzers: „KataGo-Training soll wie ein Labor sein“, Video 12:55):** Nach der
  ersten Antwort (gezählt wird nur sie): ein Klick in der Ausgangsstellung = Versuch (wie bisher, jetzt mit × einzeln
  entfernbar, `removeTry`), „Mit X weiterspielen“ legt einen Versuch als Zug aufs Brett (`continueTry`), ein Klick
  anderswo spielt eine Folge mit beiden Farben (`labMove`) - jeder Laborzug von KataGo bewertet wie die Antwort
  („Labor S18 (Schwarz): Gewinnchance 62 %, 17,6 Punkte hinter KataGos bestem Zug“, `Training.lab`, Bewertung über
  `#rateAt` an der Stellung davor). Laborzüge sind Varianten nur dieser Ansicht (`TrainHost.play/remove`,
  `removeNodes` in ReplayVariation.ts, nie `saveVariations`), der Hinweis „Zur Ausgangsstellung“ als Sperre entfällt,
  die Variantenleiste ist während einer Übung aus. „Zug zurück“ (letzter Zug einer Laborfolge, `undoLab`), „Aufgabe
  neu beginnen“ (Versuche, Labor, Tipps vom Brett; erste Antwort, genommene Tipps und gesehene Lösung bleiben,
  `restart`). Tipps als Schalter („Tipp ausblenden/zeigen“, `hintsShown`; gezählt bleibt gezählt); eine durch einen
  Versuch gefundene Lösung bleibt gefunden, auch wenn der Versuch entfernt wird (`foundTry`). **Blättern:** „Heute
  üben“ hat „‹ Vorige Aufgabe“ (auch nach der Runde, `repeatSession.back`); jede Aufgabe kommt zurück wie verlassen
  (Antwort, Versuche, Labor, Tipps: `repeatSession.states` je Index, Labor wird nachgespielt); ein zweites „Sitzt“
  ändert nichts, ein anderes Urteil ersetzt das erste (vom Stand davor aus, mit dem ersten Versuch), nichts zählt
  doppelt. „Züge finden“ (Schlüsselzüge) hat „‹ Vorige Aufgabe“ mit demselben Zurückkommen (`Training.prev`,
  `#taskStates`). Im echten Chromium mit echtem KataGo geprüft (EM-Finale Zug 60).
  Nach Codex (13.12.2026): Laborzüge, die einen schon vorhandenen Knoten trafen (Partiezug, Variante der Datei),
  werden nie entfernt (`created`); Laborzüge gehen nie in den SGF-Export oder gespeicherte Varianten (`withoutLab`);
  Bewertungen landen über eine eigene Kennung je Laborzug, nie am Zug, der nach „Zug zurück“ dieselbe Knotennummer
  bekam, und der Bewertungs-Cache vergisst entfernte Knoten; ein entfernter oder zurückgesetzter Versuch setzt keine
  Lösung mehr frei; der Snapshot behält alle Laborzüge (auch unbewertete); „Heute üben“ speichert den Stand je Aufgabe
  am richtigen Platz (Index im Block je Aufgabe); ein anderes Urteil behält spätere Verlaufseinträge; „Züge finden“
  verliert beim Zurückblättern keine gezählten Antworten; der Verlauf zählt alle probierten Züge (`tried`), der Knopf
  heißt „Versuche zurücksetzen“. Ideen für später: Gebietskarte im
  Labor nach der Lösung, Stellung aus dem Labor als neue Aufgabe merken, Notiz/Motiv zur Aufgabe.
- **Importordner und Verwaltung (13.12.2026, Wunsch des Nutzers nach dem Import der Partie gegen Kylie):** Jede
  importierte Datei bekommt eine Kopie - Desktop im sichtbaren Ordner `~/.local/share/gotv/importierte-partien/`
  (Windows `%LOCALAPPDATA%\GoTV\importierte-partien`, macOS `~/Library/Application Support/GoTV/importierte-partien`),
  getrennt vom Ordner `partien` der geholten KGS-Partien; Web-Version im Browser (IndexedDB). Dienste:
  `desktop/import_store.py` + `/desktop/imports` in `goTV_local.py`, Rust `import_store.rs` + `Route::Imports`:
  `GET /desktop/imports` (Liste), `GET …/file?name=`, `POST /desktop/imports?name=` (Kopie, nie überschreiben,
  sonst „x (2).sgf“), `POST …/remove?name=`, `POST …/open`; POST nur mit lokalem Origin und `X-GoTV-Import: 1`; ein
  Name ist genau ein Dateiname im Ordner (kein „/“, „..“, keine versteckten Dateien, keine Verknüpfungen); nur
  ganze SGF-Bäume bis 1 MB. App: `model/importedGames.ts` (beide Speicher), `ui/training/importLibrary.svelte.ts`
  (gemeinsame Liste, bis 200 neueste). Unter „Importierte Partien“: „Importordner öffnen“, Vorschau mit „N Partien
  auswerten“ (legt erst die Kopien ab) oder „Nur übernehmen“, darunter die Liste „Importierte Partien (N)“
  (`ImportedGamesList.svelte`): Spieler, Datum, „Eigene Partie (Schwarz) · SGF-Import“ / „Übungsmaterial ·
  SGF-Import“ / „Noch nicht ausgewertet“, Dateiname, Anzahl Aufgaben; „Ansehen“ (`app.openSgfText` → Nachspielen
  mit der Kopie, Schlüssel wie eingefügter Text, also mit der Auswertung), „SGF speichern“, getrennt „Aus dem
  Training entfernen …“ (Statistik-Eintrag, die erzeugten Aufgaben samt Lernstand, Auswertung - von Hand gemerkte
  Stellungen, Kopie und Originaldatei bleiben; `removeFromTraining`) und „SGF-Kopie löschen …“ (nur die Kopie, das
  Training bleibt). Selbst in den Ordner kopierte Dateien erscheinen in der Liste, „N noch nicht ausgewertete
  auswerten …“ holt sie in die Vorschau. Eine früher ausgewertete Datei ohne Kopie steht als „keine Kopie in GoTV“
  da; wählt man sie noch einmal aus, kommt die Kopie dazu, die Auswertung bleibt. Doppelte erkennt GoTV am
  Fingerabdruck (`normalizedSgf`), der Auswertungsschlüssel bleibt der Texthash wie beim Nachspielen. Löschen trifft nur
  die Kopie, die die Liste zeigte (Desktop: Größe und Zeitstempel, `remove?name=&size=&modified=`; Web: `id` je
  Kopie); eine nicht lesbare Liste gilt nicht als „schon gelöscht“; angemeldet zeigt die Liste nur das eigene Konto,
  abgemeldet alle; „Ansehen“ sperrt KataGo für jede Kopie ohne Endergebnis, die nie ausgewertet wurde (`finished`,
  nicht der Vorschaustatus); Python sucht Dateien über den geöffneten Ordner (`dir_fd`), Rust öffnet unter Windows
  den Link selbst und lehnt ihn ab; kaputte Prozentfolgen im Namen → 400 in beiden Diensten. Die Zuordnung
  (eigene Partie/Farbe, Übungsmaterial) merkt `gotv.importChoices` je Fingerabdruck. Kennzeichnung „SGF-Import“
  auch in „Partie für Partie“ und an den Aufgaben; „Zur Partie“ geht jetzt auch für Aufgaben aus importierten
  Partien (aus der Kopie). Nachspielen: eine Datei aus „Downloads“ (oder eingefügter Text) zeigt
  „In importierte Partien übernehmen“ (`AdoptImport.svelte`: Meine Partie mit Farbe / Übungsmaterial, vorgewählt
  nach deinen Namen), schon vorhandene „Bereits importiert (Name)“ mit Sprung zur Liste.
  Nach Codex (13.12.2026): Web-Kopien vergeben Namen in einer IndexedDB-Transaktion mit der Liste (`update`), zwei
  Importe zugleich überschreiben sich nicht; „Aus dem Training entfernen“ gilt je Konto (`removeFromTraining(key, me)`),
  Aufgaben und Auswertung gehen erst mit der letzten Auswertung der Partie; Löschen/Ordner öffnen melden Fehlschläge,
  „Nur übernehmen“ behält nicht abgelegte Dateien in der Vorschau; „Ansehen“ einer Kopie ohne Endergebnis, die nie
  ausgewertet wurde, sperrt KataGo (`openSgfText(…, {blocked})`); „Zur Partie“ aus einer Aufgabe zählt als „Lösung
  angesehen“. Dienste: Dateien werden ohne Folgen von Verknüpfungen geöffnet und am offenen Handle geprüft, begrenzt
  gelesen, temporäre Dateien exklusiv angelegt, halbe Kopien entfernt; Windows-Namen (CON, COM1 …) bekommen „_“,
  Namen höchstens 200 Byte; kaputte Prozentfolgen/Längen → 400; „+“ in Rust wie in Python ein Leerzeichen; Rust
  verlangt einen nicht leeren Origin. Stream: `/stream` gibt die KGS-Verbindung an ein neues Hauptfenster ab wie
  `/partie`; TV-Bretter und Fensteransichten melden eine Partie erst ab, wenn keiner sie mehr zeigt
  (`TvGameSubscriptions` mit `viewed`, `_releaseGame` fragt `observes`); auch Verzögerung 0 reist mit, das Brett
  erscheint im Stream-Fenster erst mit dem Video; „In eigenem Fenster laden“ beendet einen Stream in der Seite.
  Training: Pfeiltasten im Baum springen nicht in verborgene KataGo-Äste, eine nicht bewertbare Antwort sagt
  „deine eigene Einschätzung“, ein voller Speicher nimmt auch die Kurve zurück und die Runde nennt nicht
  gespeicherte Antworten; „Heute üben“ plant die Uhr nach einem gekappten Timer neu und startet genau die gezeigte Runde.
- **Steuerung der Übung (15.12.2026, Video und Worte des Nutzers):** Ablauf „KataGo wertet meine Partien aus → Aufgaben →
  mein Zug → Dein Zug/Partie/KataGo vergleichen und weiter probieren → „Sitzt“ oder „Später wiederholen“ → nächste
  Aufgabe“. Nach der Antwort gibt es nur diese zwei Knöpfe („Weiter zur nächsten Aufgabe – der Zug:“, am Ende „Runde
  abschließen“); „Nächste Aufgabe ›“ im Kopf verwarf die Antwort, dort steht jetzt „Überspringen“ nur vor der Antwort
  (und solange KataGo noch bewertet), „Nächste Aufgabe ›“ nur bei schon beurteilten (`repeatSession.judging/judged`).
  **„Sitzt“ = erledigt** (`dueMoments` lässt es aus, kein 1/3/7/21/60-Tage-Plan mehr; üben weiter über „Alle Aufgaben“).
  Treffer bis 1,0 Punkte (`KATAGO_HIT`, wie angezeigt gerundet), `beatsGame` (≥ 1 Punkt besser als der Partiezug) ohne
  Rot; Zähler über die Runde im Kopf (`repeatSession.hits`); Baum bei der Aufgabe `snug` (von selbst so hoch wie seine
  Reihen, eigene gespeicherte Höhe `gotv.treeBoxExercise`). **Der Griff ↕ bleibt überall** (Nutzer 15.12.: „die Funktion
  möchte ich wieder drin haben“ - er fehlte einen Commit lang); „Analyse“ in der Übung ist dasselbe Werkzeug mit
  derselben Höhe wie beim Nachspielen - dort nichts wegnehmen. Rotes KGS-Band beim Üben nicht, wenn KGS seit dem Start nie geantwortet hat
  (`clientState.heard`, alte Anmeldung abgelaufen); ein echter Abbruch meldet sich weiter.
  **„Analyse“ in der Übung** (Nutzer: „bleibt ausgegraut, das war der Fehler“): nach der bewerteten Antwort offen
  (`canAnalyse`, `analysing`, `exercising` in `SgfReplayView`), KataGo geht dafür von selbst an (`KataGoPanel wanted`, der
  gespeicherte Schalter bleibt), zählt als „Lösung angesehen“, „Züge finden“ führt zurück; ohne „Ganze Partie auswerten“
  (`partOnly`: die Aufgabe enthält nur die Partie bis zum Fehler). „Sitzt“/„Später wiederholen“ in `RepeatVerdict.svelte`
  über den Reitern, in beiden Ansichten an derselben Stelle.
  Nach Codex (Steuerung geprüft, Befunde im Code nachgeprüft): illegaler Punkt ist keine Antwort; während der Bewertung
  kein Versuch/Laborzug; Zugleiste bei offener Frage gesperrt (`BoardNav disabled`), bei gezeigter Folge spielt sie samt
  Pfeiltasten die Folge (`lineShown`, `setLineStep`), eine Folge springt zur Ausgangsstellung; Rückkehr zu einer Aufgabe
  mit Brett, Folge und Schritt (`snapshot.view`); derselbe Versuch zweimal weitergespielt blieb als „Partiezug“ im
  SGF-Export; alte Suche überschrieb einen neuen Versuch am selben Punkt; „Erneut bewerten“ kommt in den Lernstand;
  nicht Gespeichertes speichert dasselbe Urteil noch einmal. Codex' Vorschlag „Nächste Aufgabe“ als einziger Knopf mit
  automatischem Urteil bewusst nicht: der Nutzer will selbst „Sitzt“ oder „Wiederholen“ sagen.
- Später (Idee des Nutzers): Bestenliste / Wettbewerb, „ein Spiel im Spiel“ - ohne Server nur lokal (eigene
  Bestwerte, Serien) oder über die Sicherungsdatei.

## KataGo-Training: Aufbau der Seite (28.12.2026)

Nutzer: „Meine Partien, das ist das Wichtigste beim KataGo-Training. Das sollte eigentlich immer ganz nach oben.“ Oben über
die ganze Breite ein Kasten „Meine Partien“ (`TrainingGames.svelte`): eine Zeile zum Auswerten (`TrainingMake`), darunter Üben
(`TrainingToday`): Alle Phasen, Eröffnung, Mittelspiel, Endspiel, Zählen - immer sichtbar, auch ohne Aufgaben. Darunter „Wo deine
Punkte bleiben“ mit dem KataGo-Modell und Importierte Partien. Neues auf der Seite nie über „Meine Partien“ setzen; neue
Übungsarten kommen als Wahl neben „Zählen“, nicht als eigener Kasten.

**Links wählen, rechts lösen (Video des Nutzers 28.12.2026 abends: links oben leer, jeder Klick sprang aufs große Brett):** Links
„Partien und Aufgaben“ (`ExercisePicker.svelte`, Daten `model/exerciseGames.ts`), so hoch wie das Brett, scrollt in sich. Sie
ersetzt „Partie für Partie“ und „Alle Aufgaben“ (`KeptMomentsList`), alles daraus steckt darin.
- Partie anklicken: Aufgaben klappen auf, die erste offene steht auf dem kleinen Brett. Aufgabe anklicken: genau diese
  (`repeatSession.open`; eine Antwort ohne Urteil bleibt erhalten). **Kein Klick in der Liste verlässt die Seite.** Aufs große
  Brett nur über „Brett vergrößern“, in die Analyse nur über „Ganze Partie analysieren“.
- Fortschritt: je Partie „1 von 3 sitzt“, je Aufgabe Neu / Versucht / Wiederholen / Sitzt (`momentStatus`). „Versucht“ =
  beantwortet ohne Urteil, gespeichert mit der ersten Antwort (`KeptMoment.tried`).
- „Zählen“ nimmt die gewählte Partie (`repeatSession.countIn`, `chosenCountGame`), ohne Wahl irgendeine.
- Bis 900 px Breite zeigt die Liste nur die gewählte Partie, das Brett steht direkt darunter („Andere Partie wählen (N)“).

**Größe zum Ziehen (Nutzer 29.12.2026: „dass man das so vergrößern kann wie beim großen Brett“, „nach unten auch … auf eine
Maximalgröße“) - die Griffe nicht entfernen:** ↔ neben und ↕ unter dem kleinen Brett (`SmallBoard.svelte`, `BoardGrip.svelte`; für
Aufgaben und Zählen, dieselbe Größe), ↔ zwischen Liste und Brett (`TrainingToday.svelte`). Alle Maße rechnet `desk.svelte.ts`: Das
Brett geht vor und wächst bis zur Fensterhöhe (minus 60 px); dafür wird erst die Seite breiter als 1440 px (`app.pageWidth`), dann
weicht die Liste (nie unter 300 px; der Text nie unter rund 190 px). In schmaleren Fenstern begrenzt die Breite. Am unteren
Fensterrand scrollt die Seite beim Ziehen mit. Gemerkt als Anteile (`gotv.trainingBoardHeight`, `gotv.trainingListShare`), beides
wächst mit dem Fenster. Schmale Fenster ohne Griffe: das Brett nimmt die ganze Breite. Falle: `--board` ist die Farbe des Holzes.

**Kleines Brett (Nutzer 28.12.2026: „das kleine Brett gehört wieder dazu“, „dann muss man nicht immer hin und her schalten“) -
nicht wieder wegbauen:** Ohne Wahl steht die erste fällige Aufgabe da, ein Klick ist die Antwort (`PracticeBoard.svelte` =
Runde, `PracticeExercise.svelte` = eine Aufgabe). Dieselbe `Training`-Logik und dieselbe Runde (`repeatSession`) wie auf dem
großen Brett: weitere Versuche, Lösung, Folgen, KataGos Züge (Kasten darunter), „Sitzt“/„Später wiederholen“; Tipps, Labor und
ganze Analyse nur groß. „Brett
vergrößern“ (`?ueben=1`) und „Brett verkleinern“ machen am selben Stand weiter. Eine andere Phase beginnt eine neue Runde
(`roundPhase`). KataGo rechnet erst nach der ersten Antwort; während der eigenen Partie ist das Brett weg. Alte Aufgaben ohne
Stellung oder ohne geprüftes Partieende gehen nur groß. „Zählen“ ebenso klein (`CountPractice small`), Übergabe über
`handedOver`. `TrainingResult.svelte` = Urteil und Bewertung, für beide Bretter.

## Zählen üben (28.12.2026)

Idee von MiniMax/DeepSeek, vom Nutzer gewählt. KataGo-Training → Meine Partien → Üben → „Zählen“ (klein auf der Seite, groß `/training?zaehlen=1`): drei Stellen einer
beendeten Partie, je eine Farbe und eine Punktzahl; erst nach der Antwort KataGos Vorsprung, seine Gebietskarte und der Abstand.
- `model/countPractice.ts`: Stellen ab Zug 60 bzw. 40 % der Partie (19×19, kleinere Bretter anteilig), eine je Drittel; Partien
  unter 100 Zügen nicht. Bis 3 Punkte daneben „Sehr gut gezählt“, bis 8 „Gut geschätzt“. Runden in `gotv.countRounds` (50, auch
  in „Meine Daten“), bei der Wahl „Zählen“ der Schnitt der letzten 5 Runden gegen die 5 davor.
- `ui/training/countGames.ts` wählt zufällig: eigene KGS-Partien (letzte 20 und ausgewertete, nur Desktop, höchstens 3 Versuche
  je Partie-Wahl) oder importierte, sonst ein Klassiker mit angegebenem Komi. `/kgs-sgf/` nur mit endgültigem Ergebnis im SGF.
- `ui/training/CountPractice.svelte`: KataGo rechnet (400 Visits, Gruppe `count-practice`), sobald die Stelle erscheint; ohne
  Grafikkarte knapp 8 s (gemessen, b6, zwei Seiten zugleich). Beginnt die eigene KGS-Partie, endet die Übung sofort.
- Eigene Seite statt dritter Reiter beim Nachspielen: das Analyse-Werkzeug bleibt, wie es ist. An echtem KGS ungeprüft.

## Go lernen (15.12.2026)

Wunsch des Nutzers: Regeln, Gebiet, Leben und Tod, Einfluss interaktiv lernen, „für Jung und Alt“; nach jedem Zug erklärt ein
„Skript“, warum er gut oder schlecht war. Entwurf mit allen Entscheidungen: `docs/plan-go-lernen.md`. Seite `/lernen`
(`?a=<Aufgabe>`), Logik `app/src/lib/model/learn/`, Ansichten `app/src/lib/ui/learn/` (je Aufgabenart eine).
- **Wahrheitsregel:** kein Satz darf falsch sein. Sätze über die Zukunft („ist tot“, „lebt“) nur aus `lifeSolver.ts` (alle
  Züge im abgeschlossenen Bereich, höchstens 9 Punkte, Ko zweimal gerechnet) oder `chase.ts` (Atari-Verfolgung). KataGos
  bester Zug taugt dafür nicht (zeigt oft woanders hin), seine Gebietskarte schon - immer mit „etwa“/„ungefähr“.
- **Jede Aufgabe ist ein Test** (`judge.test.ts`): jeder Punkt jeder Aufgabe bekommt genau einen Grund, der auf dem Brett
  danach stimmt; Antworten und Zahlen in den Texten werden nachgerechnet; kein Fachwort, bevor es erklärt ist (`words`).
  Neue Aufgaben brauchen dieselbe Prüfung.
- KataGo nur in 4-4, 5-2, 5-3, nie während der eigenen KGS-Partie (4-4 zählt dann selbst, `endgame.ts`). Kein Spiel gegen
  KataGo; die Übungspartie (Weg B) ist eine offene Entscheidung des Nutzers.
- Maskottchen-Entwürfe A/B/C: `docs/mockups/maskottchen/` - der Nutzer wählt noch.
- **4-4 (Partie zu Ende spielen), Befund des Nutzers 18.12.2026:** Weiß passte, obwohl Schwarz auf G8 schneiden konnte (E9 F9
  gegen F8 G9) - alle Flächen hatten einen Besitzer, die Grenze galt als zu. Jetzt `cutPoints` in `endgame.ts`: sind die
  Flächen verteilt, ist ein Punkt, an dem ein nicht sofort schlagbarer Stein eine Kette des anderen ins Atari setzt, noch
  offen; die Zählhilfe füllt den, der die meisten eigenen Steine verbindet (G8, nicht H9). Danach verschenkte KataGo Steine:
  es spielt auf Gewinnchance, und nach dem Schnitt stand Schwarz bei 99 %. Jetzt wählt `pickAnswer` den Vorschlag mit den
  meisten Punkten für Weiß (nur Züge mit mindestens 10 % der Visits des besten), Antwort mit 800 statt 200 Visits (bei 200
  sah H9 so gut aus wie J6 und kostete einen Stein).

### Go lernen – Ausbau (18.12.2026)

Plan `docs/plan-go-lernen-ausbau.md` (vom Nutzer freigegeben), Bauplan `docs/superpowers/plans/2026-12-18-go-lernen-ausbau.md`
mit 24 Korrekturen aus Codex, DeepSeek und MiniMax. 37 Aufgaben (`NEW_TASKS` = die neun neuen, in der Übersicht „Neu“ für
wer schon etwas gelöst hat).
- Kapitel 3: `3-1a` (Gruppe mit einem Auge fangen, `StepsTask.early` zählt die Außenfreiheiten, `glowLiberties`), `3-1b`
  (beide Augen verboten; erklärt jetzt „lebt“), `3-3a` (drei Gruppen, Weiß am Zug; das falsche Auge grenzt an zwei
  abgetrennte Steine - mit einem wäre es ein Ko).
- Kapitel 4: Aufgabenart `fill` (`fill.ts`, `FillLesson`, `PrisonerStones`): tote Steine antippen, Gefangene einlegen,
  zählen; das Gebiet wird einmal nach dem Abräumen festgelegt (ein eingelegter Stein machte es sonst für `areasOf` zu
  niemandes). Japanische Zählung: ein toter Stein bringt seinen Punkt und einen Gefangenen. `4-3a`, `4-5a`.
- Kapitel 6 „Jetzt selbst“: `6-1` (Fangen oder retten), `6-2` (zwei Augen, zweites Brett über `MoveTask.then`), `6-3`
  (Art `pick`), `6-4` Abschlussprüfung (Art `exam`, `exam.ts`): zwei offene Stellen, feste Antworten von Weiß (Tabelle mit
  `needs`), jede Reihenfolge im Test bis zur Wertung; nicht vorgesehene Züge werden genannt und zurückgenommen; danach
  `fill` auf dem Endstand. Kein KataGo, geht offline und während der eigenen KGS-Partie.
- „Alles gemischt“ (`/lernen?runde=easy|medium|hard`, `MixedRound`): 26 Stellungen (`pool.ts`, aus Kursbrettern gedreht/
  gespiegelt/verschoben, keine doppelten), `round.ts` zieht fünf (verpasst → ungesehen → gelöst, höchstens eine
  Zählaufgabe), `gotv.learn.results` je Stellung (`saveResult`, `mergeLearned` nimmt das neuere). Zählt nicht zum Kurs.
- `withoutDead` (`territory.ts`): Zählen und „vorbei?“ mit toten Steinen.
- KataGo-Gegenprobe (`tools/learn-katago-check.mjs`, `kataGoCheck.json`, `kataGoCheck.test.ts`): alle Bretter (auch zweite
  Bretter, Auswahlbretter, Endstände der Prüfung, Vorrat), Aussagen je Art, jeder richtige Zug und jede feste Antwort von
  Weiß höchstens 1 Punkt hinter KataGos bestem (darüber vierfach tiefer nachgerechnet; Ausnahmen benannt: 1-1 und
  Fang-Übungen toter Steine). Ablauf im Kopf des Skripts (Dev-Server, Chrome mit WebGPU, b18-Datei).
- Fallen beim Bau: eine Variable `state`/`props` neben den Runen macht `$state`/`$props` zu einem Store-Abo; im Worktree
  meldet `npm run check`/eslint in `routes/+layout.svelte` einen Fehler (`./$types`), weil SvelteKit 3 die Typen über das
  verknüpfte `node_modules` des Hauptordners auflöst - im Hauptordner sauber.

Maskottchen (Entwurf A „Das Logo lebt“, vom Nutzer am 15.12.2026 gewählt): `ui/learn/Mascot.svelte`, vier Stimmungen
(`Mood`: geschafft, noch nicht, Tipp/KataGo rechnet, ruhig), spricht in einer Sprechblase neben dem Brett; reine Zierde
(`aria-hidden`), die Bedeutung steht immer im Text. Entwürfe: `docs/mockups/maskottchen/`.

Menüpunkt abwählbar (Nutzer 15.12.2026: „wenn man die Regeln schon kennt“): Einstellungen → „Menü-Anordnung“ → „Go lernen“ im
Menü zeigen (`ui/learnMenu.svelte.ts`, `gotv.learnMenu`, Vorgabe an, überall, auch ohne Anmeldung); `/lernen` und der
Fortschritt bleiben.

## Nicht beendete Partien öffnen und schließen (12.12.2026)

Video des Nutzers 11:29 (`kgs-protocol.log` 11:30-11:31): Er öffnet eine nicht beendete Partie, um zu sehen, ob
der Gegner da ist (KGS benachrichtigt ihn), und schließt sie sonst wieder. Drei Fehler in GoTV, KGS antwortete
immer richtig und bekam jedes Schließen mit (`UNJOIN_REQUEST`):
- „KGS konnte die Partie nicht laden“, obwohl KGS nicht gefragt war: Bei laufender automatischer Gegnersuche
  galt die geladene Partie als gefundener Gegner, die Ladeanfrage blieb 30 s offen, die nächste wurde als
  „busy“ abgelehnt (und so angezeigt). Jetzt prüft `onReceiveServerMessages` zuerst auf die geladene Partie
  (während der Suche nur per Zeitstempel); „busy“ hat seinen eigenen Text (`loadBusy`).
- „Partie vertagt … Fortsetzen“ auch dann, wenn die Partie schon geladen war und nur der Gegner fehlte
  (Fortsetzen → `CANT_PLAY_TWICE`). Jetzt `loadedGames` im Zustand (`GAME_LOADED`): „Warte auf NAME …“ mit
  „Partie schließen …“ → Zurück zur Partie / Aufgeben / Verlassen. „Fortsetzen“ nur noch nach einem
  Verbindungsabbruch. Der Hinweis steht in der Seitenspalte, nicht mehr über der obersten Brettreihe.
- Nach „Verlassen“ im GoTV-Dialog fragte der Browser noch einmal (`unloadWithoutAsking`). Beim X fragt nur der
  Browser (eigener Text ist nicht möglich, und nur nach einem Klick im Fenster); bei einer vertagten Partie
  steht dahinter der GoTV-Dialog für den, der dort abbricht - nie bei laufender Partie (Bedenkzeit).

## Meine Mannschaft (01.12.2026)

Wunsch des Nutzers (Go-Bundesliga): Eine Mannschaft sind VIER persönliche KGS-Konten (er und drei
Mitspieler; kein Mannschaftskonto, jeder meldet sich selbst an). Am Spieltag kommen die Partien der
Mitspieler von selbst in die Brettübersicht, das eigene Brett als Vorschau dazu (`gotv.boardsOwnGame`).
Abends umgebaut (Nutzer: der Kasten unter Beobachten störte):
- Einstellungen → „Meine Mannschaft“ (`ui/user/MyTeamSettings.svelte`): Haken „Mannschaftsfunktion
  aktivieren“, darunter 4 Namensfelder (`MY_TEAM_MAX = 4`, gültige KGS-Namen, `cleanPlayers`), auch
  für Mitspieler, die nicht online sind. Speichert sofort wie alle Einstellungen. Aus = alles zur
  Mannschaft unsichtbar, die Namen bleiben (`gotv.myTeam {enabled, players, matchDay}`; alte Einträge
  ohne `enabled` gelten mit Namen als an).
- Spielerprofil (`UserDetailsModal`, öffnet sich beim Klick auf jeden Namen in jeder Liste): bei
  aktiver Funktion „In meine Mannschaft aufnehmen“ / „Aus meiner Mannschaft entfernen“, speichert
  sofort; bei vier Namen erscheint „Aufnehmen“ nicht mehr. Ein Spielermenü mit „Herausfordern“ gibt
  es in GoTV nicht (das war CGoban) - deshalb im Profil. Dazu im Dialog „Herausforderung“ (Klick
  auf eine Herausforderung unter Spielen, `ProposalForm`): „NAME in meine Mannschaft aufnehmen“ für
  den anderen Spieler (nie für dich selbst). Gemeinsamer Knopf `ui/user/TeamButton.svelte`.
  In den Einstellungen steht eine Anleitung „So funktioniert es“ (4 Schritte, auch bei
  ausgeschaltetem Haken).
- Schalter „Spieltag“ ebenfalls in den Einstellungen unter den Namen (zuerst eine Zeile unter
  Beobachten; Nutzer: gehört zum Mannschaftskampf, also dorthin). Gilt nur für den Tag des
  Einschaltens (`matchDay: 'YYYY-MM-DD'`); Hinweis, wenn das angemeldete Konto nicht zur Mannschaft
  gehört. Unter Beobachten steht nichts mehr zur Mannschaft (`MyTeamPanel.svelte` entfernt 05.12.).
- `MyTeamWatcher` (Hauptfenster, Layout) holt nur, wenn Funktion an UND Spieltag UND das angemeldete
  Konto einer der vier Namen ist (`bringsGamesFor`) - unter einem anderen Konto passiert nichts. Jede
  laufende, nicht private, nicht beendete Partie eines Mitspielers (`findTeamGames(…, me)`: die eigene
  Partie nie, sie ist die Vorschau) einmal je Spieltag (`handled` - nach × nicht wieder): ist die
  Übersicht offen, direkt dazu (`addToOpenBoards`); sonst wartet sie (`pending`) mit Hinweis oben
  „Deine Mannschaft spielt: N neue Bretter – In die Brettübersicht“ (`MyTeamBanner`, ein Klick =
  `bringToBoards` für alle) und Browser-Benachrichtigung. Braucht „Partien in eigenem Fenster öffnen“.
Tests: `model/myTeam.test.ts`, `MyTeamWatcher.svelte.test.ts`, `MyTeamSettings.svelte.test.ts`
(Einstellungen, Spieltag, Hinweis), `UserDetailsModal.svelte.test.ts`. An echtem KGS noch nicht
geprüft.

## Spieltag in der Brettübersicht (05.12.2026)

Aus der Ideenliste vom 01.12., vom Nutzer freigegeben (`model/matchDay.ts`, `routes/bretter`):
- Mannschaftsstand oben in der Brettübersicht: „Mannschaft 2 : 1 · 1 Partie läuft“ - nur bei aktiver
  Mannschaftsfunktion und wenn mindestens eine Partie eines Mitspielers auf den Brettern (oder die
  eigene Partie) liegt. `teamColor` (Farbe des Mitspielers; zwei Mitspieler gegeneinander zählen
  nicht), `teamScore` (gewonnen/verloren nach `getWinningColor`, ohne Sieger = offen, laufend). Die
  eigene Partie zählt auch nach ihrem Ende weiter (`lastOwnId`, ihre Vorschau verschwindet dann).
- „N beendete Partien speichern (ZIP)“: die beendeten Partien der Bretter (und die eigene) als SGF
  (`writeSgf`, ohne Netz - die Bretter haben den ganzen Baum) in einem Ordner „Spieltag JJJJ-MM-TT“,
  Dateien „Brett 1 Weiß - Schwarz.sgf“, dazu „Ergebnisse.txt“. Laufende Partien nie.
- Nur Ergebnisse und beendete Partien - nichts hilft einer laufenden Partie (Bundesliga-Regel).
Tests: `model/matchDay.test.ts`, `routes/bretter/page.svelte.test.ts`. An echtem KGS noch nicht geprüft.

## Verbindungsbericht (01.12.2026)

Wunsch des Nutzers (nach der Log-Auswertung vom 30.11.): selbst sehen, ob GoTV ruhig läuft, auch in
den Desktop-Apps ohne Protokoll-Log. `model/connectionLog.ts`, `gotv.connectionLog` (nur im Browser,
30 Tage, max. 300 Einträge, nur Zeit und Art - keine Namen, keine Kanäle). `AppActions` notiert jedes
`LOGOUT` von KGS (`classifyLogout`: Unknown channel / anderer Internal error / „closed
unexpectedly“ / ohne Grund = anderswo angemeldet), nie die Antwort auf „Abmelden“ (15 s nach
`onLogout`), dazu Netzunterbrechungen ab 3 s mit Dauer (`_noteNetwork` in `onClientStateChange`);
gelingt die automatische Neuanmeldung, bekommt die letzte Abmeldung „✓ neu angemeldet“
(`markRelogin`). Einstellungen → „Verbindung zu KGS“ (`ui/ConnectionReport.svelte`): heute / 7 Tage
(anderswo angemeldet zählt nicht), je Grund, die letzten 10, „Bericht leeren“. Nicht in der
Web-Version. Tests: `model/connectionLog.test.ts`.

## Beendete Partien: nie beitreten, sofort verlassen (30.11.2026)

Befund aus `kgs-protocol.log` (Nutzer: „analysiere auch mal die Logs“): am 30.11. 13 Abmeldungen durch
KGS, jede von der automatischen Neuanmeldung aufgefangen (3 s später `LOGIN`), zwei Muster:
- „Unknown channel X“ (7×): X war eine gerade BEENDETE Partie (`GAME_OVER`), die GoTV als Zuschauer
  noch offen hatte; die Abmeldung kam 2-25 s danach, als der letzte andere Mensch den Kanal verließ -
  ohne Anfrage von GoTV, einmal sogar nach `UNJOIN` + `CLOSE` von KGS selbst. Passt auch zum Befund
  vom 29.11. (13:51).
- „NullPointerException“ (6×): `JOIN_REQUEST` für eine inzwischen beendete Partie (noch in der
  Liste, oft eine Kachel oder ein Fenster nach der Neuanmeldung) - KGS antwortet `JOIN_COMPLETE` und
  `UNJOIN` zugleich und meldet ab; das Neu-Beitreten für das Fenster wiederholte es.
Gegenmaßnahmen (`AppActions`): `_joinsFinishedGame` im Sende-Tor lässt kein `JOIN_REQUEST` für eine
Partie mit `over` durch (Besprechungen/Vorführungen ausgenommen, `isReviewGame`), `_joinForViews`
versucht es gar nicht; `_leaveFinishedGame` verlässt bei `GAME_OVER` jede nur beobachtete Partie
sofort (nicht die eigene - Ergebnis, „Mit Gegner besprechen“), das Brett behält die letzte Stellung,
danach kein Partiechat mehr. `KgsClient`: ein `LOGOUT` im Abruf beendet die Sitzung auch für die
Sende-Schlange - vorher gingen danach bis zu 14 Anfragen an die tote Sitzung (HTTP 404). Tests:
`gameViews.test.ts`, `KgsClient.test.ts`. Beim Klick auf eine beendete Partie entscheidet
`app.watchGame`: Kennt GoTV das Brett schon, öffnet sich Nachspielen mit KataGo
(`suggestGameReplay`). Andernfalls öffnet sich das
Profil des schwarzen Spielers mit dem Archiv („In GoTV nachspielen“) - die Partieliste von KGS hat
keinen Zeitstempel zum Laden.

## Web-Version: 500 beim Öffnen eines Streams (01.12.2026)

Befund des Nutzers (Web-Version am PC und auf dem Handy, die Desktop-App lief): „500 Internal Error“
beim Öffnen einer Übertragung; Konsole: `TypeError: Cannot read properties of undefined (reading
'some')` in `isOnList` (Ignorierliste im Partiechat, `ChatMessages`). Ursache: `AppStore.
restoreSavedState` setzte den im Browser gespeicherten Zustand (IndexedDB `savedAppState`) als
GANZEN Zustand - Felder, die eine neuere GoTV-Version dazubekam (hier `friends`, 25.11.), fehlten
dann ganz. Jetzt wird der gespeicherte Stand über den vollständigen aktuellen Zustand gelegt (als
`undefined` gespeicherte Werte zählen nicht, auch in `RESTORE_APP_STATE`), und `isOnList` nimmt eine
fehlende Liste als leer. Test: `model/restoreState.test.ts`. Dazu (`src/hooks.client.ts`,
`lib/util/staleApp.ts`): scheitert nach einer Neuveröffentlichung das Nachladen eines alten
Programmteils, lädt die Seite einmal neu (höchstens alle 30 s); `version.pollInterval` 10 Min. in
`vite.config.ts` - nach einem Update lädt der nächste Seitenwechsel die neue Version ganz.

## Anmeldung hing am Formular (01.12.2026)

Befund des Nutzers (Linux-Skriptinstallation): KGS meldete an (`LOGIN_SUCCESS` im Protokoll), GoTV
blieb am Formular; jeder neue Versuch warf die vorige Sitzung raus (`RECONNECT`). Seit 01.12. früh,
letzte gute Sitzung 30.11. 23:24. Ursache: beim Abmelden kam ein Zug (`GAME_UPDATE`) für eine schon
verlassene Partie; daraus wurde ein Partie-Eintrag OHNE `players` in `gamesById`/`activeGames`, der
mit dem Zustand gespeichert wurde. Bei jeder Anmeldung brach `getUnfinishedGames` an
`Object.keys(undefined)` ab, die ganze Antwort wurde verworfen. Behoben: `activeGames` nur mit
`players` (eine von KGS gelistete Partie hat immer Spieler), `getGamePlayerRole`/`OtherRole` nehmen
fehlende Spieler als keine. Test `model/game/strayGame.test.ts`; nachgeprüft mit einer Kopie des
App-Profils des Nutzers gegen das Übungs-KGS (Playwright, Anfragen an 8788 auf 8797 umgeleitet).

## Codex-Review 01.12.2026 (abends)

Read-only-Review des Tagesstands durch Codex, Befunde im Code nachgeprüft und behoben:
(1) Eine gewartete Anfrage wird direkt vor dem Senden noch einmal geprüft (`KgsClient.sendCheck`,
gesetzt in `AppActions`: kein Kanal, den KGS inzwischen geschlossen hat, kein Beitritt zu einer
inzwischen beendeten Partie). (2) `GAME_OVER` setzt im Zustand `over` (vorher erst ein späterer
Partiestand) - kam `UNJOIN` im selben Paket, trat ein offenes Fenster der beendeten Partie wieder bei.
(3) `MyTeamWatcher` nur bei `clientState.status === 'loggedIn'`. (4) Mannschaft folgt Änderungen aus
anderen Fenstern (`storage`-Ereignis). (5) Volle Brettübersicht: Mannschaftspartie wartet statt zu
verschwinden. (7) Archiv-Zusammenfassungen behalten Zeitregeln, falls KGS sie schickt. (8) KataGo-
Bericht: eigene Fehler werden vor dem Kürzen ausgewählt (`ownMistakeCandidates`). (9) `/kgs-sgf/`:
Python antwortet POST/HEAD mit 405 (vorher Startseite mit 200), Rust nimmt als dritten Namensteil
nur eine Zahl wie Python. (6) „Auf Stream abstimmen“ bei Videoverzögerung größer als der
Zugabstand: „Anderer Zug …“ mit den letzten 5 Zügen.

## AlphaGo und Klassiker unter Nachspielen (06.12.2026)

Wunsch des Nutzers: große asiatische Turniere nachspielbar - dafür gibt es keine erlaubte Quelle
(`docs/asien-quellen.md`; Anfrage an den koreanischen Verband als Entwurf beim Nutzer). Stattdessen
unter Nachspielen, unter den Turnierpartien des Kalenders: „AlphaGo (2015–2017)“ (Fan Hui, Lee Sedol
1-5, Ke Jie 1-3, AlphaGo Master gegen Zero aus DeepMinds Nature-Veröffentlichung) und „Klassiker der
Edo-Zeit“ (Dosaku 1682 zweimal, davon die Partie aus „Hikaru no Go“, Jowa–Intetsu 1835
„Blutspuck-Partie“, Shusaku–Gennan 1846 „Partie der roten Ohren“, Shusaku 1849 Burgpartie, Ota–Shusaku
1853). 16 Dateien in `public/tv/klassiker/` (mitgeliefert, offline im Service Worker), nur Züge und
Kopfangaben, Kommentare entfernt; Herkunft je Datei in `public/tv/klassiker/NOTICE.txt` (Sammlung
Andries Brouwer, CWI, einmal von Hand geladen). Moderne japanische Titelpartien derselben Sammlung
bewusst nicht (Nihon Ki-in). Liste `model/classicGames.ts`, Anzeige `ui/tv/ClassicGames.svelte`, ohne
Ergebnis (kein Spoiler); Knöpfe „Zug 37“, „Zug 78“ (Lee Sedol 2 und 4), „Zug 127“ (Ohrenrot-Zug)
öffnen dort. Tests prüfen die Dateien (Spieler, Datum, keine Kommentare) und die drei Züge (P10, L11,
K11). Reihenfolge der Seite: Turnierpartien, AlphaGo, Klassiker, Zuletzt nachgespielt, Gemerkt.

## Spielbaum, Prüfbericht-Korrekturen, Lernmomente (05.12.2026)

Gebaut in den Worktrees `shinkgs-baum` (`feature/katago-baum`) und darauf `shinkgs-lernen`
(`feature/lernmomente`); Anlass: Bilder des Nutzers von CGoban und Fox, zwei Prüfberichte
(`docs/analyse-prompt-katago.md`, Bericht `docs/analyse-katago-2026-12-05-deepseek.md`).
- **Spielbaum** unter dem Brett beim Nachspielen (`ui/tv/GameTreeView.svelte`,
  `model/treeLayout.ts`): Partie oben, jede Variante eine Reihe darunter ab ihrem Zug, Zugnummern
  in den Steinen, gezeigter Zug rot umrandet und im Blick, Klick springt. KataGos Vorschläge als
  farbige Äste an der gezeigten Stellung (Farben wie auf dem Brett; Zeigen = Vorschau, Klick legt
  die Folge bis dahin, `followLine` folgt den Punkten, nicht dem ersten Kind). Gelegte
  KataGo-Varianten gestrichelt blau. Markierungen: bestätigte Fehler roter Ring, Kommentar blauer
  Punkt, Lesezeichen gelbes Fähnchen (an der Partie-Zugnummer). Tab hinein, ↑/↓ Nachbar-Variante
  an derselben Zugnummer. Höhe ziehbar (`gotv.treeHeight`, feste Höhe, auch ohne KataGo), Steine
  zoombar (− / +, Strg+Mausrad, `gotv.treeZoom`, Vorgabe 1,25 - Nutzer: zu klein auf 14 Zoll).
- **Korrekturen aus den Prüfberichten:** Drill vergleicht Listenzüge mit KataGos bestem Zug
  (`pointsBehind`, nicht `pointsLost`); Pass bleibt in der Liste und als Bezug (`KataGoMove.pass`,
  `formatPoint` → „Passen“, nie aufs Brett, kein Ast); Vorschläge nach KataGos `order`
  sortiert; SGF `PL` (Prop `TO_PLAY`, auch beim Export) und RU-Schreibweisen (NZ, Korean →
  Japanisch, Ing → Chinesisch, `parseRuleSet`); Texte nennen die echte Zahl geprüfter Züge
  („Bestätigte Fehler (KataGo hat die N auffälligsten Züge …)“, „Unter den N geprüften Zügen …“);
  Bild ↑/↓ auf der Gewinnkurve nur ±10 Züge.
- **Ergebnisse merken, an das Netz gebunden** (`model/kataGoCache.ts`, max. 300): Zurückblättern
  zeigt eine gerechnete Stellung sofort (gemessen 20 ms). Schlüssel: Netz, Visits, Bereich,
  Stellung (`positionKeyOf`); unfertige (Zeitlimit) Suchen nicht. Späte Antworten eines anderen
  Netzes / einer anderen Stellung werden verworfen, Bewertungen beim Netzwechsel vergessen. Tests
  leeren den Speicher (`model/kataGoCacheTestSetup.ts` in `setupFiles`).
- **Drei Lernmomente** (`model/learningMoments.ts`, `ui/tv/keptMoments.svelte.ts`,
  `ui/tv/KeptMomentsList.svelte`): nach „Ganze Partie auswerten“ Knöpfe Schwarz/Weiß/Beide → die 3
  teuersten bestätigten Fehler in Partiereihenfolge als Drill (`drill.list`, `drill.moments`),
  nach der Antwort „Partie zeigen“ / „KataGo zeigen“ (Folgen als nummerierte Steine an der
  Stellung vor dem Fehler, `onCompare` → `comparison` in `SgfReplayView`), „Zum Wiederholen
  merken“ (`gotv.reviewMoments`, max. 100, nur dieser Browser). Gemerkte Stellungen im KataGo-Feld
  der Partie und unter Nachspielen („Zum Wiederholen gemerkt“, öffnet Partien mit Adresse am Zug,
  `app.openReplay(url, move)`).
- Offen (Befund): eigene Varianten prüfen Selbstschlag nicht nach Regelwerk
  (`docs/agent-befunde.md`).

## Züge finden – ein Trainingswerkzeug (05.12.2026)

Nutzer: „Nächsten Zug raten“ und „Finde den Profizug“ waren zweimal Raten – „ein Werkzeug wäre
besser“; die EM-Spieler sind Europas Spitze, keine Profis (kein „Profi“ in den Texten); KataGo soll
den EIGENEN Zug immer bewerten, er kann KataGos Zug sein und besser als der Partiezug. Bedienung nach
Codex-Vorschlag. Ein Feld „Züge finden“ unter KataGo (`ui/tv/TrainingPanel.svelte`, Ablauf
`ui/tv/training.svelte.ts` `Training`, Logik `model/training.ts`, Einstellungen `gotv.training`):
- Modus *Jeden Zug* (die Gegenseite und Passen ziehen nach 700 ms selbst; „Ab hier üben“ / „Von
  vorn üben“) oder *Schlüsselzüge* („Aufgaben suchen“: `KataGoEngine.findStrongMoves` im
  Hintergrund ab Zug 10, 60 Visits, max. 12, die erste Aufgabe kommt sofort, `keyMoveTask`: ein Zug
  ≥ 3 Punkte besser als jeder andere geprüfte; Ziel „KataGo“ nimmt auch Fehler der Partie, ein
  Passen auf Platz 1 lässt die Stellung aus). *Treffer zählt bei* Partiezug / KataGos Zug (≤ 0,5
  Punkte hinter seinem besten) / einem von beiden. *Seite* (vor der Suche gefiltert), *Abschnitt*
  wie `myGames.gamePhase` nach der Nummer des zu ratenden Zugs (`phaseMoves`, eine kurze Partie hat
  evtl. kein Endspiel → Hinweis).
- Jede Antwort bleibt stehen bis „Weiter“: das Brett zeigt deinen Zug als durchscheinenden Stein
  mit Gewinnchance und Vorsprung (Ring in der Farbe wie die Vorschlagskreise, `Board` Label `own`),
  den Partiezug violett umrandet, KataGos besten Zug blau; Text: Gewinnchance (Prozentpunkte
  weniger), Punkte hinter KataGos bestem, Punkte besser/schlechter als der Partiezug. „Folge
  zeigen“ (Dein Zug / Partie / KataGo), „Zum Wiederholen merken“ (Lernmomente-Liste),
  „Überspringen“, „Erneut bewerten“ nach einem Fehler.
- Bewertung (`Training.#rate`): KataGos Liste der Stellung (aus der Aufgabe oder dem KataGo-Feld,
  sonst eigene Suche), eigener Zug und Partiezug per `evaluateMove`, wenn nicht darin. Jede Antwort
  eine eigene Worker-Gruppe (`training-rating-N`), die Aufgabensuche `training-search` - in einer
  Gruppe bricht die neueste Anfrage die vorige ab (Codex-Befund). Werte aus getrennten Suchen,
  das steht dabei.
- Solange eine Frage offen ist oder die Gegenseite zieht, steht das Brett (Pfeile, Spielbaum,
  Fehlerliste, Lesezeichen: `userJump`), alles Verratende ist verdeckt (Kreise, Gebietskarte,
  Vorschau, KataGo-Äste, „Weiter mit“, KataGo-Feld `concealed`). Ein Klick aufs Brett ist nur die
  Antwort.
- Einstieg bei der Automatik-Gegnerwahl: „Züge finden · EM-Finale 2026“ (`?training=zuege`):
  Schlüsselzüge, Ziel Partiezug, **16 vorbereitete Aufgaben** (`model/trainingPresets.ts`, einmal mit
  KataGo im Browser gesucht, 189 s) - die erste steht nach 1,6 s da, die Bewertung nach ~6 s
  (gemessen, WASM). Vorbereitete Aufgaben kommen in zufälliger Reihenfolge, schon beantwortete oder
  übersprungene zuletzt (Nutzer 06.12.2026: nach dem Schließen fing es immer mit derselben an;
  `orderPrepared`, `gotv.trainingDone` je Partie, 30 Partien; sind alle erledigt, zählen alle wieder
  als neu). **Beginnt die eigene Partie, endet das Training sofort** (Eingaben aus, Timer
  aus, KataGo-Aufträge des Trainings abgebrochen, `Training.pause`).
- Der Knopf „Züge finden · EM-Finale 2026“ unter Automatische Gegnerwahl steht seit 06.12.2026
  immer da (Nutzer), „Während du wartest:“ nur bei laufender Suche; die Suche bleibt davon unberührt.
- Ersetzt `GuessPanel`/`guessMoves.ts` und `ProMovesPanel`/`proMoves.ts` (entfernt).

## Alte Partien analysieren (06.12.2026)

Videos des Nutzers: eine beendete Archivpartie („W+Aufgabe“) über „Partie laden“ als KGS-Besprechung
geöffnet, dann „Lokal betrachten“ → GoTV meldete „läuft auf KGS noch“, KataGo und „Züge finden“
gesperrt. Analyse mit Codex, dann gebaut:
- **Ergebnis mitnehmen:** `onLoadGame(timestamp, room, private, score)` merkt das Archivergebnis; kommt
  die geladene Partie (`_isLoadedGame`), legt `ARCHIVE_RESULT` es unter `archiveResults[Kanal]` ab
  (Zustand, an alle Fenster gespiegelt). `isRunningMatch(game, archiveScore)` (`fairPlay.ts`) gibt
  eine Besprechung damit frei; „Nicht beendet“ (`UNFINISHED`) nie - die Partie kann fortgesetzt werden.
  Beide Wege ins Nachspielen fragen dieselbe Regel (`openLocalCopy` und der direkte Weg über
  `tvReplayGameId`: dort ist KataGo bei einer laufenden Partie jetzt gesperrt statt nur aus).
- **`CANT_PLAY_TWICE`** (KGS-Antwort ohne Kanal auf `ROOM_LOAD_GAME`, z. B. während eine fortgesetzte
  eigene Partie offen ist; im Protokoll des Nutzers 4×) beendet die Ladeanzeige mit Grund
  (`loadFailedReason`). Vorher drehte sie ewig.
- **Archiv-Dialog** (`UserGameSummary`): beendet → „Mit KataGo analysieren“ (Desktop: direkt über
  `/kgs-sgf/…` aus KGS' öffentlichem SGF-Archiv, kein KGS-Raum; privat/Web: wie bisher private
  Besprechung) und „Auf KGS besprechen“; nicht beendet → Hinweis „kann fortgesetzt werden, deshalb ohne
  KataGo“, „Auf KGS fortsetzen“.
- Partie-/Besprechungsfenster: Knopf „Mit KataGo analysieren“ unter der Navigation, sobald die Partie
  beendet ist (nicht in der Brettübersicht, nicht neben dem eigenen Nachspiel-Vorschlag).
- Nachspielen: „Partiechat (N)“ zum Aufklappen (alle Chatzeilen der Partielinie, Klick springt) und
  ein Balken über dem Brett: Schwarz/Weiß in Prozent und wer mit wie vielen Punkten führt (KataGos
  bester Zug der gezeigten Stellung; beim Üben verdeckt, nicht bei gewähltem Bereich).
- `kgs-protocol.log` nennt bei `GAME_JOIN` das mitgeschickte Ergebnis (`score=`, `summary.score=`,
  „summary ohne score“) - ob KGS es bei geladenen Besprechungen schickt, war ungeprüft.

### Codex-Prüfung und neue Oberfläche des Nachspielens (06.12.2026)

Codex las den Stand gegen (Befunde behoben):
- Das Archivergebnis bindet sich nicht mehr an irgendeinen Join, sondern an die Besprechung, die der
  Archiv-Dialog öffnet (`onArchiveReviewOpened`: offene Anfrage, gleicher Zeitstempel, Weiß und
  Schwarz wie im Archiv), danach ist die Anfrage erledigt; vergessen bei `CLOSE`/`UNJOIN` des Kanals,
  `LOGIN_SUCCESS`, `LOGOUT`.
- `UNFINISHED` (Kanal oder Zusammenfassung) und `adjourned` sperren KataGo immer, auch mit Archivergebnis.
- Wird KataGo im offenen Feld nachträglich gesperrt, stoppt es sofort (Suche, Übung, Brett, Training).
- Ein Laden zur Zeit (`busy`, `CANT_PLAY_TWICE` nennt keine Partie); Fehler nur im Dialog seiner Partie.
- Eigene nicht beendete Partie im Profil-Archiv: „Auf KGS fortsetzen“ (`me`).
- Training: Partiechat und Gewinnkurve während der ganzen Runde verdeckt, Kommentar bis zur Antwort.

Oberfläche nach Codex' Vorschlägen (Bilder geprüft, Modern/Classic/Tablet):
- Reiter **„Analyse | Züge finden“** oben in der rechten Spalte (Tablet: direkt unter dem Brett,
  `gotv.replayMode`; während einer Runde fest auf Training).
- KataGo-Feld: Antwort zuerst - Vorschläge als Spalten (Zug, Gewinnchance, Punkte, Visits, Folge
  darunter), dann „Klick aufs Brett“, dann **„Einstellungen (Visits, Netz, Anzeige)“ eingeklappt**
  (`gotv.foldKataGoOptions`, auch am Desktop), dann Gesamtauswertung.
- Prozentzeile: Zahlen außerhalb der Farbflächen, Vorsprung extra, feste Zeile solange KataGo an ist
  (`onEnabled`), Platzhalter beim Rechnen - das Brett springt nicht.
- Brett, Gewinnkurve und Spielbaum als EIN Block in der linken Spalte (Codex-Empfehlung, vom Nutzer
  am 06.12.2026 gewählt, nachdem Kurve und Baum einen Tag rechts standen; Nutzer: „die Kästchen mit
  dem Brett kompakt zusammen“): das Brett behält seine Größe, Kurve und Baum dürfen unter den
  Fensterrand reichen; rechts Spieler, Werkzeuge, Reiter, KataGo, Kommentar. Der Baumkasten ist nur
  so hoch wie sein Inhalt (`gotv.treeHeight` = Obergrenze, `max-height`), große Bäume scrollen innen.
  Tablet unverändert einspaltig.
- Muster 06.12.2026 (Nutzer, nach Video angesehen): der Spielbaum steht IM KataGo-Kasten rechts neben
  den Vorschlägen (`KataGoPanel` Prop `treeView`, ab 820 px Kastenbreite zweispaltig, sonst darunter;
  auch bei ausgeschaltetem KataGo und gesperrter Analyse), die Kurve bleibt unter dem Brett. Statt
  „Variante legen“ je Zeile ist „1 K6“ (Ziffer + Punkt) ein Knopf, der die Folge legt („Variante zu K6
  legen“); der Rest der Zeile zeigt nur die Folge (Codex: Lesen legt nie aus Versehen). Im Training
  steht der Baum unter dem Trainingsfeld und fehlt, solange eine Frage offen ist (ebenso im Fehler-Drill,
  dort auch „Weiter mit“: `onDrillOpen`).
  Griff und Höhe (Video des Nutzers 06.12.2026, Codex-Analyse): Höhe und Steingröße sind zwei Regler.
  Der Griff ↕ unter dem Baum stellt die Höhe; Vorgabe „bündig“: der Baumkasten endet auf der Unterkante
  des Brettkastens (`SgfReplayView` misst `.board-side` und `.tree`/`.tree-bar` per ResizeObserver →
  `GameTreeView fitHeight`), in 12 px Nähe rastet er dort wieder ein; Pfeile ±26 px, Pos1 = 60 px, Ende =
  bündig; gespeichert `gotv.treeBox` ('auto' oder px; das alte `gotv.treeHeight` wird nicht mehr
  gelesen). Steingröße: eigener Schieber 80-300 % ohne Stufen, dazu − / + und Strg+Mausrad
  (`gotv.treeZoom`). Griffe sichtbar: Kapsel ↕ am Baum, Kapsel ↔ an der Trennkante neben dem Brett
  (`Splitter.svelte`, auch im Partiefenster), Hover/Fokus in Akzentfarbe, Classic erhaben/eingedrückt,
  Hinweis beim Darüberfahren. Werkzeuge (Klick aufs Brett, Einstellungen, Gesamtauswertung) stehen
  links unter der Liste. Bei gesperrtem KataGo (Partie läuft doch) blendet der Baum gelegte KataGo-Äste
  aus und „Weiter mit“ nennt keine (`hideKataGoLines`, Fair Play). „1 K6“ zeigt die Folge auch bei
  Tastaturfokus. Schilder an den KataGo-Ästen (Nutzer 06.12.2026: bei gleichen Werten haben alle Äste
  dieselbe Farbe, man sah nicht, welcher Ast welcher Vorschlag ist): hinter dem letzten Stein jedes
  Asts die Nummer der Liste in der Farbe ihres Kreises und „R16 · 51 % · +0,9“ (Seite am Zug); mit
  Ästen scrollt der Baum den gezeigten Zug ins linke Viertel, damit Äste und Schilder Platz haben.
  Tastaturfokus. Liste und Baum teilt im Kasten ein verschiebbarer Teiler ↔ (Nutzer 06.12.2026,
  `KataGoPanel` `.box-split`, 30-75 % für die Liste, Pfeile ±5 %, `gotv.katagoSplit`; Spalten als
  ganze `fr`-Zahlen - Anteile unter 1 fr verteilt CSS-Grid nicht ganz). Der Baum zentriert den
  gezeigten Zug nach jeder Größenänderung neu. Tablet: die Kurve (nach der Gesamtauswertung) steht
  direkt unter dem Brett vor den Reitern - so folgt die Tastatur der sichtbaren Reihenfolge (Codex).
- Live-Beispiel (EM-Finale) „mit KataGo analysieren“: dieselbe Ansicht in voller Fensterbreite
  (`app.wideViews`, die Live-Seite ist sonst auf 1440 px begrenzt), ohne eigenen Rahmen um das
  Nachspielen, beginnt immer im Reiter „Analyse“ (eingebettet wird `gotv.replayMode` nicht gelesen),
  Ladehinweis auch eingebettet. Der Kinomodus behält die Analyse (vorher baute er sie ab und lud die
  Partie neu - laufende Gesamtauswertung abgebrochen, Stelle in einer Variante verloren). Mit Video
  bleibt es bei Player links, Brett rechts ohne KataGo (Codex: der Twitch-Kanal zeigt beim Beispiel
  sein aktuelles Programm, nicht diese Partie). Offen (Codex-Vorschlag 4): „Finalpartie analysieren“
  direkt, ohne erst den Player zu laden. KataGo-Äste im Baum per Haken „KataGo-Vorschläge
  im Baum“ (`gotv.treeKataGo`, Vorgabe an seit 06.12.2026 - Nutzer; nur ein gespeichertes „0“ schaltet ab).
- Kopfleiste: Ergebnis schätzen, SGF, Link, Lesezeichen, **„Andere Partie …“** (klappt den Lader auf).

## Eigene Partien analysieren (09.12.2026)

Video des Nutzers: eigene beendete Partie („S+Aufgabe“) über „Auf KGS besprechen“ → „Lokal betrachten“
→ KataGo gesperrt („läuft noch“). Ursache (`kgs-protocol.log` 21:58:30): KGS schickt für die geladene
Besprechung einer BEENDETEN Archivpartie `summary.score=UNFINISHED`; `isRunningMatch` prüfte das vor dem
Archivergebnis. Jetzt gilt bei einer Besprechung das endgültige Archivergebnis (`archiveResults`, nur
für die vom Archiv-Dialog geladene Besprechung derselben Partie) vor diesem `UNFINISHED`. Weiter
gesperrt: `UNFINISHED` im Kanal selbst, vertagte Partien, Archivergebnis „Nicht beendet“, Kopien.
Zwei getrennte Wege (Nutzer): **Nachspielen → „Meine Partien auf KGS“** (`ui/tv/MyKgsGames.svelte`,
die 5 jüngsten beendeten, öffentlichen eigenen Partien aus dem schon geladenen eigenen Archiv,
`recentOwnGames`; Klick öffnet `/kgs-sgf/…` im Analysewerkzeug; „Alle Partien“ öffnet das eigene
Profil; nur Desktop und angemeldet) - dort **ohne Chat**: `SgfReplayView noChat` blendet bei
`/kgs-sgf/`-Adressen die Kommentare der Partielinie (= Chat der Spieler) und „Partiechat (N)“ aus,
Kommentare eigener Varianten bleiben. **Profil → Partie → „Auf KGS besprechen“** = Besprechung mit Chat.
Nachgebessert am selben Abend (Video des Nutzers 23:42): KataGo hat eine eigene Farbe - Bernstein mit
zwei kleinen Go-Steinen (`--katago*`-Tokens, `.button-katago`, `.panel-katago`, `.katago-stones` in
`app.css`) an allen drei Knöpfen „Mit KataGo analysieren/auswerten“ und am Panel „Meine Partien auf
KGS“ (in Classic sah der Navy-Knopf wie eine Titelleiste aus). Das Panel zeigt die 10 jüngsten Partien,
„Alle Partien (N)“ klappt die übrigen dort auf (scrollbar, kein Umweg übers Profil). Zwischen Klick und
Brett blitzten Lader und Listen von Nachspielen auf: jetzt nur „Partie wird geladen …“ mit den Steinen
(`SgfReplayView bind:loading`, die Seite blendet die Listen solange aus).

## Fehler wiederholen, gemerkte Auswertung, Punkteverlust (07.12.2026)

Aus zwei Prüfberichten (DeepSeek, Codex), vom Nutzer so beauftragt, gebaut im Worktree
`shinkgs-lernen2` (`feature/fehler-wiederholen`):
- **Aufgeteilt** (reine Umstellung, Stile vorher/nachher per Playwright verglichen):
  `SgfReplayView` 2243 → ~1400 Zeilen (`ReplayInfo`, `ReplayNavigation`, `ReplayComments`,
  `ReplayToolbar`, `ReplayProgress`, `ReplaySources`, `ReplayWinRow`, `ReplayModeTabs`,
  `ReplayTreeBox`, Helfer `replayView.ts`), `KataGoPanel` 1709 → ~1000 (`KataGoMoveList`,
  `KataGoDrill`, `KataGoToolRow`, `KataGoSettings`, `KataGoGameReport`, `kataGoPanel.ts`,
  `kataGoText.ts`, `ratedMoves.svelte.ts`). Tablet-`order` für ausgelagerte Teile per
  `.side > :global(...)`.
- **Meine Fehler wiederholen:** „Zum Wiederholen merken“ speichert die Stellung selbst
  (`model/positionSgf.ts`: Partielinie bis zum Partiezug danach, ohne Kommentare/Varianten,
  ~2 KB) - auch KGS-Partien ohne Adresse öffnen wieder. Unter Nachspielen „Heute üben“
  (`?wiederholen=1`, `ui/tv/repeatSession.svelte.ts`, `RepeatHeader.svelte`): die fälligen
  Stellungen, drei nacheinander, als Frage im Trainingsfeld (`Training.practise`, gesucht ist
  KataGos Zug, keine Suche nach weiteren Aufgaben, nichts gespeichert außer dem Ergebnis), danach
  „Nochmal“ (in 10 Min. wieder) oder „Sitzt“ (Kasten hoch: 1, 3, 7, 21, 60 Tage;
  `repeatMoment` in `learningMoments.ts`). Ein Klick auf eine Stellung ohne Adresse übt nur sie.
  Alte Einträge ohne beides bleiben gesperrt. Ein Klick auf eine gemerkte Stellung übt sie immer
  (Codex: derselbe Knopf öffnete mal die Partie, mal die Übung).
- **Letzte Auswertung merken** (`model/savedEvaluations.ts`, `gotv.gameEvaluations`, 20 Partien):
  „Ganze Partie auswerten“ wird je Partie (Fortschritts-Schlüssel) nach Zugnummern gespeichert,
  mit der Partielinie als Kennung (anderer Inhalt unter demselben Schlüssel zählt nicht); beim
  Öffnen sofort da mit „Auswertung vom … · Netz: …“ und „Neu auswerten“. Nie bei gesperrtem KataGo.
- **Wo gehen die Punkte verloren?** (`model/swing.ts`, Haken unter KataGos Vergleich mit dem
  Partiezug, `gotv.katagoSwing`, Vorgabe aus): KataGos Gebietskarte nach seinem besten Zug gegen
  die nach dem Partiezug, je die Stellung DANACH gerechnet (mit `allowMoves` liefert der Worker die
  Karte der Ausgangsstellung - ausprobiert), eigene Worker-Gruppen `swing-best`/`swing-game`.
  Rot = hier kostet der Partiezug Gebiet, grün = hier gewinnt er (Seite am Zug; `Board swing`).
  Ohne eigene Punktzahl (Codex: zwei Suchen ergaben 4,9 und 6,3 - die Zahl steht im Vergleich darüber).
  Mit „Weiterrechnen“ (Video des Nutzers 07.12.2026: „vergleicht die Gebiete …“ ohne Ende) wartet
  die nächste Stufe, bis der Vergleich geantwortet hat (`swingPending`, `pausedSearch.reason`);
  findet die tiefere Suche einen anderen besten Zug, bleibt die alte Karte stehen, bis die neue da
  ist („wird mit der tieferen Suche aktualisiert …“).
  Verglichen wird auch ein Zug, den du bewertest (Video des Nutzers 07.12.2026, „Zug bewerten“):
  ein neu bewerteter Zug wird zum Vergleichszug (`swingChoice`), Knöpfe „Vergleichen mit KataGos
  bestem Zug: Partie N7 · C3 · L16“ schalten um (`swingOptions`); beide Stellungen werden per
  `playVariationMove` gebaut, also auch in Varianten ohne Partiezug. Nicht gebaut (Codex-Idee):
  „Diesen Zug vergleichen“ für einen gesetzten Variantenzug.
- Bereich (Codex 07.12.2026): über dem Brett statt der Prozentzeile „Nur Bereich A1–P11 ·
  Bereich aufheben ×“ (auch in der Werkzeugzeile so benannt, vorher „Ganzes Brett“); wechselt der
  Bereich, verschwindet die alte Liste sofort („Bereich wird analysiert …“, `analysedRegion`).
  Nicht beim Üben vor der Antwort, nicht für einen Bereich, nie bei gesperrtem KataGo.
- „Züge finden“ entschlackt (Video des Nutzers 07.12.2026, „nicht überfrachten“): „Abschnitt“
  (Eröffnung/Mittelspiel/Endspiel) entfernt - es sprang nicht dorthin, „Ab hier üben“ startet
  ohnehin überall; „Treffer zählt bei“ eingeklappt (Zeile „Treffer zählt bei: Partiezug“, offen,
  wenn nicht der Partiezug gewählt ist). Sichtbar bleiben Modus und Seite.
- „Bereich wählen“ ging nie im echten Worker: der Bereich kam als Svelte-Proxy an `postMessage`
  („could not be cloned“) - jetzt eine einfache Kopie; die Tests ersetzen den Worker, der
  Test-Worker klont jetzt wie ein echter (`structuredClone`).
- Bereich aktiv = orange (Nutzer 07.12.2026, „damit man das nicht übersieht“): „Nur Bereich …“ und
  „Bereich aufheben ×“ am Brett und in der Werkzeugzeile (`--region-line/-bg/-ink`, dunkle Fassung
  in `app.css`). „Visits“ erklärt (Nutzer: „sonst weiß man nicht, worum es geht“): in den
  Einstellungen „(Rechentiefe: so viele Stellungen rechnet KataGo durch – mehr ist genauer, dauert
  länger)“, Kopfzeile „100 Visits = Rechentiefe“, je Vorschlag als Hinweis beim Darüberfahren.
- Web-Version zeigte nach einem Update bis zu 10 Min. die alte App, auch nach F5 (Video des Nutzers
  07.12.2026): GitHub Pages schickt Seiten mit `max-age=600`, der Service Worker holte die Seite
  über den Browser-Cache. Jetzt fragt er Seiten mit `cache: 'no-cache'` (`fetchFresh`; unverändert
  = kurze 304). Nachgestellt mit einem lokalen Server mit denselben Kopfzeilen: alte Fassung zeigt
  nach dem Neuladen die alte Seite, neue die neue.
- Weiterrechnen pausiert, solange GoTV im Hintergrund ist (`visibilitychange`), und rechnet
  weiter, sobald es wieder zu sehen ist. `ownershipTotals` (ungenutzt) entfernt.

## Brett-Zoom auf Handy und Tablet (08.12.2026)

Wunsch des Nutzers (Punkte auf dem 19×19-Brett am Handy treffen, KataGos Zahlen lesen), Bedienung nach
Codex' Vorschlag, gebaut im Worktree `shinkgs-zoom` (`feature/brett-zoom`):
- `Board zoomable` (BoardContainer: eigene Partie, Beobachten, TV-Bretter; Nachspielen): zwei Finger
  vergrößern nur das Brett um den Punkt zwischen den Fingern (bis 4×, `model/boardZoom.ts`, nur die
  `viewBox` ändert sich - Steine, KataGo-Kreise, Gebietskarte zoomen mit), ein Finger verschiebt das
  vergrößerte Brett, Knopf „1×“ oben rechts im Ausschnitt zeigt wieder alles. Der Ausschnitt bleibt
  beim Blättern; eine andere Brettgröße zeigt das ganze Brett. Eine Geste setzt nie einen Zug und gibt
  keine Trainingsantwort (der Klick danach wird 500 ms geschluckt, „1×“ ausgenommen). Touch-Ereignisse
  mit `passive: false`; `touch-action: pan-x pan-y` (eine Hand scrollt die Seite weiter), vergrößert
  `none`. Desktop unverändert. KataGo-Vorschläge wie bisher: erster Tipp Folge, zweiter Variante.
- Eigene laufende KGS-Partie auf Touch (`media.coarse`): erster Tipp zeigt einen Vorschau-Stein mit
  Ring (`Board ghostPoint`), Hinweis „Nochmal auf denselben Punkt tippen …“ unten am Brett, der zweite
  Tipp auf denselben Punkt spielt; ein anderer Punkt verschiebt die Vorschau (`GameScreen tapPoint`,
  gilt nur für die Stellung, an der getippt wurde). Beim Nachspielen setzt ein Tipp direkt (eine
  Variante lässt sich löschen).
- Geprüft: Tests (`Board.svelte.test.ts` mit TouchEvents, `GameScreen.svelte.test.ts`,
  `boardZoom.test.ts`) und Playwright mit echten Touch-Ereignissen (CDP, 390×844): Seite zoomt und
  scrollt dabei nicht. Auf einem echten Handy/Tablet noch nicht geprüft.

## Tablet, Codex-Gegenprüfung vor 0.4.5 (05.12.2026)

- **Tablet** (`ui/media.svelte.ts`: `narrow` = bis 900 px, `coarse` = Touch; in Tests aus, Tests
  setzen es selbst): Nachspielen einspaltig in der Reihenfolge Titel, Brett mit Navigation, „Weiter
  mit“, KataGo, Spielbaum, Kurve, Raten, Rest - nur per CSS `order` mit `display: contents` auf den
  Spalten, nichts doppelt. Brett so breit wie der Bildschirm, höchstens 75 % der Höhe. Spielbaum und
  KataGo-Einstellungen eingeklappt (`gotv.foldTree`, `gotv.foldKataGoOptions`). Touch: erster Tipp
  auf einen Vorschlag zeigt die Folge, zweiter setzt den Zug (Vergleich über die Koordinaten).
  Gemessen 820 × 1180: KataGo-Feld bei y = 982 statt 1168 (vorher unter dem Baum).
- **Fair Play / KGS-Klone:** „Lokal betrachten“ einer Besprechung oder Vorführung erlaubt KataGo nur
  mit endgültigem Ergebnis (`model/game/fairPlay.ts`, `isRunningMatch`, `hasFinalScore`) - so ein
  Kanal kann ein Klon („Spiel kopieren in …“) einer laufenden Partie sein, dem KGS die Züge
  weiterreicht.
- Weitere Korrekturen aus der Gegenprüfung: Antworten an Bereich gebunden (eine verspätete
  Bereichsantwort überdeckt nicht „Ganzes Brett“), Schlüssel enthält das Regelwerk, Netz mit
  `revision` (gleichnamige Dateien), Netzwahl-Wettlauf beim Speichern, Nachprüfung wiederholt
  abgebrochene Suchen (3×) und zählt nur gerechnete, Netzwechsel beendet die Gesamtauswertung,
  Bewertungen nach Stellung statt Knoten (`ratedMoves` mit `positionKeyOf`), neue Partie beendet
  das Raten, `zug=0`, Bild ↑/↓ ohne Ziel scrollt, eigene Partie zählt im Mannschaftsstand auch ohne
  Vorschau.
- Asiatische Turniere: keine erlaubte SGF-Quelle gefunden, `docs/asien-quellen.md`.

## Punktekurve (05.12.2026)

- **Nächsten Zug raten**: aufgegangen in „Züge finden“ (Abschnitt oben).
- **Punktekurve** (`GameGraph`, „Gewinnchance | Punkte“, `gotv.graphMode`): Schwarz' Vorsprung,
  Skala ±10 … ±60, gemittelt über je zwei Stellungen (das Netz ohne Suche überschätzt in Kämpfen
  die Seite am Zug - roh springen die Werte Zug um Zug), Legende sagt das.

## DeepSeek-Analyse 05.12.2026, umgesetzt

Analyse: `docs/analyse-features-2026-12-05-deepseek.md` (15 Vorschläge), gegen den Code geprüft.
Gebaut (Nutzer: Reihenfolge 4, 3, 2):
- Vorschaukarte für geteilte Links: OpenGraph-/Twitter-Angaben in `app/src/app.html` (absolute
  Adressen der Web-Version) und `app/static/og-image.png` (1200 × 630, Nachspielen mit KataGo auf
  Englisch, aus der Web-Version aufgenommen). Test `lib/ogCard.test.ts`.
- `CONVO_NO_SUCH_USER` (Privatchat mit unbekanntem Namen): Unterhaltung bekommt `status:
  'userNotFound'` (über den `callbackKey`), `UserChat` zeigt „KGS kennt keinen Spieler …“ ÜBER den
  Nachrichten - die Kopfzeile ist unter 736 px ausgeblendet. Tests `conversationNoSuchUser.test.ts`,
  `UserChat.svelte.test.ts`.
- Uhren auf den Turnierbrettern unter Live (`BoardPreviewGrid`): `GameClock small`, zählt wie am
  großen Brett herunter, Spieler am Zug fett; nicht bei beendeten Partien. Nur Zeit, keine
  Bewertung. Test `BoardPreviewGrid.svelte.test.ts` (Uhren per DOM geprüft - im Kachel-Knopf sind
  Rollen für Bildschirmleser nicht sichtbar).
Nicht gebaut: Nr. 1 (altes TODO beim Wiederherstellen - eine tote Sitzung erkennt GoTV schon, KGS
antwortet mit Fehler → abgemeldet; die Begründung „Anmeldung hing am Formular“ war falsch).
Festgestellt: `TOURN_NOTIFY` steht nicht in der KGS-Doku (alte unbelegte Angabe).

## Sprachen (01.12.2026)

Wunsch des Nutzers (CGoban hat rund 30 Sprachen + „Systemstandard“), gewählt: wichtige Go-Sprachen.
`app/src/lib/i18n/`: Deutsch (`de/`, Quelle der Wahrheit) und Englisch (`en/`, Typ `Translation` -
gleiche Schlüssel Pflicht) wie bisher; dazu maschinelle Übersetzungen aus dem Englischen (je ein
Agent, NICHT gegengelesen): `fr es it pl ru uk ja zh ko`, je acht Abschnittsdateien wie `en/`, Typ
`PartialTranslation` (Schlüssel optional, unbekannte sind Typfehler). Fehlt ein Text, zeigt `t()` den
englischen (mit englischer Mehrzahlregel). **Neue Texte brauchen nur `de` und `en`**; die anderen
Sprachen bekommen sie bei Gelegenheit nachgetragen. Mehrzahl über `Intl.PluralRules` der Sprache
(`Plural` hat optional `few`/`many`/…; pl/ru/uk nutzen sie), fehlende Form → `other`.
Sprachwahl in Einstellungen als Liste (wie CGoban), oben „Systemstandard (…)“ = `gotv.language:
'system'` bzw. ohne Eintrag; `language.choice` (Wahl) und `language.current` (wirksame Sprache).
`languageFromBrowser` nimmt den Sprachteil („zh-TW“ → zh), Unbekanntes → Englisch. Bei maschinellen
Sprachen Hinweis „maschinell übersetzt … Verbesserungen über GitHub“ (`isMachineTranslated`). Datum und
Zahlen über `locale()` (z. B. Komi im Herausforderungsdialog, Update-Datum - vorher fest de/en).
Überschrift der Sprachwahl immer „<eigenes Wort> / Language“. Ergebnisse bleiben „Farbe+Ergebnis“
(SGF-Schreibweise), auch auf Chinesisch/Japanisch. Tests: `i18n.test.ts` (je Sprache: nur bekannte
Schlüssel, englische Platzhalter, Mehrzahl-Form, keine leeren Texte; Rückfall; Mehrzahlregeln).

## Übungs-KGS (27.11.2026)

Wunsch des Nutzers: ausprobieren, wie eine eigene Partie mit drei laufenden Partien daneben
aussieht, ohne echtes KGS. `tools/fake_kgs.py` (nur Standardbibliothek, NICHT Teil einer
App-Version) liefert `build-desktop/` aus (wie `goTV_local.py`, dessen Handler er erweitert)
und beantwortet `/json/access` selbst: jeder Name meldet sich an, "Beobachten" zeigt drei
Partien, die das EM-Finale nachspielen (alle 3-6 s ein Zug, versetzt begonnen), und die eigene
Partie gegen "Uebungsgegner" (antwortet mit zufälligen erlaubten Zügen, schreibt alle 60 s im
Partiechat). Er meldet jede JOIN-/UNJOIN-Anfrage, auf die der echte KGS mit "Unknown channel"
abmelden würde (`--strict`: meldet dann ab wie KGS). Start: `sh tools/uebung.sh` (Port 8799,
eigenes Chromium-Profil `~/.local/share/gotv/uebung-profile`, die echte App bleibt unberührt).
Tests: `tools/test_fake_kgs.py`. Gefunden damit: eine doppelte Nutzerliste (Spieler zugleich
Beobachter) ließ das Partiefenster abstürzen (`each_key_duplicate`) - Namen werden jetzt beim
Einlesen und in `GameScreen` je einmal geführt.

## KGS-Besprechungen und Archiv wie in CGoban (27.11.2026)

Anlass: Video des Nutzers - eine alte Partie ließ sich nicht laden und analysieren; Wunsch: alles
aus der kostenlosen KGS-Version nachbauen (KGS Plus nicht). Grundlage: die offizielle
JSON-Doku (gokgs.com/json, upstream/downstream/dataTypes) Nachricht für Nachricht gegen den Code
abgeglichen; offen gelassen: Admin/Moderation, Registrierung, Avatar-Upload, Vorlesungen.
Wie Bearbeiten im Protokoll aussieht (Knotennummern), steht nicht in der Doku: abgelesen am
offenen Client GoUniverse (LGPL, nur das Protokoll übernommen, kein Code; den dekompilierten
CGoban-Code in "kgs-mod" bewusst nicht angesehen).

- Archivpartie, die KGS noch als `inPlay` führt (gerade beendet): öffnete per Zeitstempel ein
  Partiefenster ins Leere. Beendete Partien öffnen jetzt immer den Ladedialog
  (`UserDetailsModal.selectGame`); `moveNewOwnGameOut` öffnet Fenster nur für Kanalnummern.
- Besprechung einer EIGENEN Partie (Partie laden) öffnete "Spielen" (wir sind white/black darin):
  `onJoinGame` behandelt nur laufende Partien (`isGamePlaying`) als eigene.
- Bearbeiten (`model/game/review.ts`, `ReviewTools.svelte`): Kontrolle = Aktion `EDIT` im
  GAME_STATE. Zug = `KGS_SGF_CHANGE` [CHILD_ADDED (kleinste freie Knotennummer, `position` =
  Anzahl Kinder, also Variante hinten an), ACTIVATED, PROP_ADDED MOVE]; vorhandene Fortsetzung
  = nur ACTIVATED; Ko/Selbstmord wie Nachspielen (`getMoveError`). Blättern = ACTIVATED für alle.
  Das Brett ändert sich erst mit der Antwort (GAME_UPDATE), eine Änderung zur Zeit (3 s Frist).
  Markierungen TRIANGLE/SQUARE/CIRCLE/CROSS/LABEL (A, B, C … je Knoten), zweiter Klick nimmt sie
  weg (PROP_REMOVED). Besitzer (`players.owner`): Kontrolle geben/zurücknehmen
  (`GAME_SET_ROLES {owner: name}`), "Im KGS-Archiv speichern" (`GAME_LIST_ENTRY_SET_FLAGS
  {saved: true}`).
- "Mit Gegner besprechen" nach eigener Partie: `GAME_START_REVIEW`; KGS antwortet `GAME_REVIEW
  {originalId, review}`: Reducer übernimmt den Baum in den neuen Kanal, `movedGames[alt] = neu`
  (Partiefenster lädt sich mit neuer id), Kanal-Schranke zählt den alten Kanal als geschlossen.
- "Spiel kommentieren" (`TAG_GAME`, max. 50 Zeichen, `model/tags.ts`), Reiter "Kommentierte
  Spiele" (`JOIN_TAG_ARCHIVE_REQUEST` → `TAG_ARCHIVE_JOIN`, einmal gelesen und verlassen).
  "SGF herunterladen" (files.gokgs.com, öffentlich, ohne CORS - daher nur als Link; nicht für
  private Partien; geht auch ohne Raum).
- Übungs-KGS kann all das (Archiv, Laden als Besprechung, Bearbeiten mit Prüfung der
  Knotennummern, Kontrolle, Speichern, Besprechung nach Aufgeben, Tags) und betritt nach der
  Anmeldung den Übungsraum wie KGS. Im Browser durchgespielt (Playwright gegen das Übungs-KGS,
  keine Warnung). An einer echten KGS-Sitzung NOCH NICHT geprüft.
- Prüfbericht 27.11.2026 (Desktop 0.4.2 zurückgehalten, behoben): (1) Eine Besprechungsänderung
  gilt erst als erledigt, wenn KGS genau sie zurückschickt (`confirmsChange`), sonst nach 10 s;
  gesendete Knotennummern bleiben vergeben (`_reviewNodeIds`, `nextNodeId(tree, reserved)`) -
  vorher konnte nach 3 s eine zweite Änderung dieselbe Nummer bekommen, ein strenger Server meldet
  dann ab. (2) Kommentar und Besprechung-Speichern melden den echten Stand (`saveStatus` im
  Zustand: saving/saved/failed, Besprechung "failed" auch ohne `saved`-Flag nach 10 s), mit
  erneutem Versuch. (3) Ein GAME_JOIN zählt nur als geladene Partie, wenn sein gameSummary-
  Zeitstempel der angeforderte ist (ohne gameSummary: keine Partie, die KGS schon als laufend
  führte). Dazu: ACTIVATED auf einen Knoten außerhalb der gezeigten Linie zeigt jetzt diese Linie
  (vorher "Zug 0" bei Sprüngen in Varianten). Übungs-KGS: `--review-delay SEKUNDEN` (langsamer
  Server), zusammen mit `--strict` geprüft.
- Rengo-/Simul-Herausforderungen: zurückgestellt (30.11.2026, weiter "Noch nicht verfügbar").

## Steine fehlten auf dem Brett: WebKit und der Schatten-Filter (14.12.2026)

Befund des Nutzers (Notebook mit dem `.deb` 0.4.16, Vorgabepartie nachgespielt): D4, Q4 und ein Zug fehlten. Ein Bericht
von dort vermutete falsch gerechnete Stellungen (`parse.ts`). Nachgestellt im WebKit-Container: Die Stellung stimmte, die
Steine standen im Dokument, WebKit zeichnete sie nur nicht. Ursache war der SVG-Filter (`feDropShadow`) um die Gruppe aller
Steine; ein fester Filterbereich (`userSpaceOnUse`) half nicht, ohne Filter fehlte keiner. Betroffen war alles auf WebKit:
Linux-Release-App, Safari, iPad, vermutlich macOS-App; nicht Chromium (Skriptinstallation, Windows). Jetzt zeichnet
`Board.svelte` je Stein einen weichen Schattenkreis (`radialGradient`), optisch gleich in beiden Designs. **Nie wieder einen
Filter um die Steine legen;** `boardPaint.svelte.test.ts` prüft die Bildpunkte (schlägt mit dem Filter in WebKit fehl).
Aus demselben Bericht, echte Fehler, aber nicht die Ursache: `PROP_CHANGED` wurde nie übernommen (`filter` statt `map`), nach
`PROP_REMOVED`/`PROP_CHANGED` blieb das alte Brett stehen (auch eine entfernte Markierung in Besprechungen), und andere
Varianten wurden nie neu gerechnet (`refreshStates`). Auf dem Notebook selbst noch nicht geprüft.

## Steinoptik (26.11.2026)

Weiß wie Muschelsteine (gedämpftes Elfenbein statt Reinweiß, feine Wachstumslinien, 8 Varianten,
Nachbarn nie gleich), Schwarz wie matter Schiefer; Weiß 2 % kleiner wie bei echten Go-Sets (helle
Steine wirken größer). Vom Nutzer aus drei Entwürfen gewählt, gilt für beide Designs.
`app/src/lib/ui/board/stoneLook.ts`, gezeichnet in `Board.svelte` (Linien einmal in `<defs>`,
pro Stein ein `<use>`; Schiefer-Korn als Muster-Kachel, nicht als Filter pro Stein).
README-Screenshots `docs/screenshots/app/nachspielen-katago.png` und `einstellungen.png` am
26.11.2026 neu aufgenommen (Playwright gegen den Dev-Server auf Port 5199, 1280x800,
`gotv.design` per localStorage); `live.png`, `kalender.png`, `kanaele-classic.png` zeigen keine
Steine und sind unverändert. README um die Funktionen vom 25./26.11. ergänzt.

## CGoban-Funktionen aus den Videos des Nutzers (25.11.2026, abends)

- Beobachten, "Mehr": "Ergebnis schätzen" (`model/scoreEstimate.ts`: Zufallspartien mit
  Atari-Regel, tote Gruppen nach mittlerem Besitz, geschlossene Gebiete exakt - KEINE KI).
  Seit 27.11.2026 überall, wo eine Partie offen ist (Nutzer: "alles Partienanalysen"):
  Partiefenster, Brettübersicht, TV-Bretter (KGS und OGS), Besprechungen und Nachspielen (Knopf
  bei "Als SGF speichern"; Komi aus dem SGF). Nie in der eigenen laufenden Partie
  (`GameMoreMenu`: `isGamePlaying` und ich bin Spieler; das Spielen-Menü hat es ohnehin nicht).
  Verbessert 27.11.2026 (Nutzer: "Was ist mit den anderen Gebieten? … optisch nicht so gut"):
  offene Punkte nach Zufallspartien UND Einfluss der lebenden Steine (1, 1/2, 1/4, 1/8 nach
  Abstand), offene Flächen zählen nur anteilig, keine Selbst-Atari-Züge von Gruppen in den
  Zufallspartien; Anzeige wie CGoban mit kleinen Steinen (`Board territoryStones`), tote Steine
  blass mit kleinem Stein des Besitzers. Gemessen gegen KataGo b18 (lokal, nur als Messlatte,
  42 Stellungen aus EM-Finale, AlphaGo-Lee 1, Takao-So 13x13, Yasuda-Ito): sichere Punkte
  72 → 97,5 % richtig, markierte offene Punkte 14 → 81 %, Führender 28 → 33 von 42, mittlerer
  Fehler 17,7 → 13,9 Punkte. Schwach bleibt Leben und Tod großer Gruppen (EM-Finale ab Zug 120:
  ein toter weißer Drache gilt als lebendig) - das kann ohne KI kaum besser werden.
  Weiter: "Lokal betrachten"
  (`app.openLocalCopy`: Kopie auf Nachspielen ab dem aktuellen Zug; KataGo gesperrt,
  solange die Partie auf KGS läuft - `KataGoPanel blocked`), "Spiel kopieren in …"
  (`ROOM_CLONE_GAME`, die Kopie öffnet sich unter Beobachten).
- Konto: Nachrichten (Postfach `MESSAGES`, "Gelesen – löschen" = `MESSAGE_DELETE`,
  "Nachricht hinterlassen" = `MESSAGE_CREATE`), Freunde/Ignorierliste/Fanliste
  (`FRIEND_ADD`/`FRIEND_REMOVE`, buddy/censored/fan; Liste aus `LOGIN_SUCCESS.friends`),
  "Keine Unterhaltungen" (`gotv.noChats`; neue Privatchats werden mit `CONVO_NO_CHATS`
  abgelehnt und geschlossen), Server-Statistik (`REQUEST_SERVER_STATS`).
  Modell: `model/community.ts`. Chat von Spielern auf der Ignorierliste blendet GoTV aus.
  Spielerprofil: Knöpfe Freund/Fan/Ignorieren, "Nachricht hinterlassen" bei Offline.
  Reiter "Rang" (`ui/user/UserRankGraph.svelte`, 28.11.2026 nach CGoban-Vorbild aus dem Video des
  Nutzers detaillierter): dünne, ungeglättete Linie, Linie je Rang plus Viertelrang-Linien (bis vier
  Ränge Spannweite), Überschrift "Ranggraph für NAME (von bis)", Jahreszahl unter dem ersten Monat
  und jedem Januar; im Design Classic schwarze Fläche mit grüner Linie wie CGoban.
  Die Fanliste von KGS ist getrennt von GoTVs "Spielern folgen" (lokal).
  Reiter „Statistik“ (01.12.2026, `model/archiveStats.ts`, `ui/user/UserArchiveStats.svelte`): aus
  dem KGS-Archiv des Profils (keine weitere Anfrage) Siege/Niederlagen gesamt, nach Farbe, Gegner
  stärker/gleich/schwächer (Ränge zur Zeit der Partie, 1k direkt unter 1d), gewertet/andere,
  Brettgröße, Tempo (`getGameTimeSpeed`, nur mit Zeitsystem), Ende (Aufgabe/Punkte/Zeit/kampflos)
  und „Zuletzt“ (10 Partien S/N). Ohne laufende Partien, Besprechungen und Partien ohne Ergebnis.
  „Meine letzten 10 Partien mit KataGo“ (01.12.2026, nur im eigenen Profil, nicht in der Web-Version;
  `model/myGames.ts`, `ui/user/MyGamesKataGo.svelte`): die letzten 10 beendeten eigenen Partien
  (gewertet/frei/Turnier/Lehrpartie, nicht privat) holt GoTV als SGF von files.gokgs.com - dort
  ohne CORS, daher über die lokalen Server: `/kgs-sgf/games/JJJJ/M/T/weiß-schwarz(-N).sgf` in
  `goTV_local.py` (`SGF_PATH_RE`) und im Rust-`gotv-server` (`routing::kgs_sgf_path`,
  `Proxy::fetch_sgf`, `Config.files_url`), nur GET, nur genau dieses Muster, max. 2 MB, im
  Entwicklungsserver per Vite-Proxy. Je Partie wie „Ganze Partie auswerten“, aber nur die eigenen
  Fehler nachgerechnet; Bericht: Fehler und Punkte je Eröffnung (bis Zug 50) / Mittelspiel (bis 150)
  / Endspiel (auf kleineren Brettern anteilig kürzer), „die meisten Punkte verlierst du im …“, die
  drei teuersten Fehler mit „Ansehen“ (Nachspielen `?sgf=/kgs-sgf/…&zug=N`). Abbrechbar. Tests:
  `myGames.test.ts`, `MyGamesKataGo.svelte.test.ts`, `tools/test_local_sgf.py`, Rust
  `routes_only_exact_kgs_game_records`, `fetches_kgs_game_records_and_nothing_else`. Mit echten
  KGS-Dateien noch nicht geprüft; in den Desktop-Apps erst ab dem nächsten Release.
- Brettgröße wie CGoban (26.11.2026): die Trennkante merkt sich den ANTEIL der Seitenspalte an
  der Breite (`gotv.gameSideShare`, 0,12-0,55, Vorgabe 0,3, mindestens 280 px), das Brett nimmt
  den Rest bis zur Fensterhöhe und wächst/schrumpft mit dem Fenster. Vorher feste Pixel: eine
  feste Brettbreite blieb im maximierten Fenster klein, eine feste Spaltenbreite (im großen
  Fenster gezogen) drückte das Brett im halben Fenster auf Briefmarkengröße. Alte Werte
  `gotv.gameBoardWidth`/`gotv.gameSideWidth` werden ignoriert. Die vergrößerte Ansicht der Brettübersicht steht direkt
  unter `main` und ist `wideBoard`, damit sie wie ein Partiefenster das ganze Fenster füllt.
- KGS-Brett immer "ans Fenster angepasst" (Nutzer, 25.11.2026): die Wahl "Mit Scrollen
  vergrößern" (Brett über die Fensterhöhe, seitlich scrollen) ist gestrichen - beim Spielen
  muss das ganze Brett sichtbar sein, CGoban hat das auch nicht. Größe nur über die
  Trennkante. Ein alter Wert `gotv.gameBoardMode` wird ignoriert.
- Chat, Raumliste: "Neuen Raum erstellen" (`CREATE_ROOM_REQUEST`, nur TEMPORARY).
- Nicht gebaut: "Nachricht des Tages" (die JSON-Schnittstelle hat dafür keine Nachricht),
  KGS-Plus-Vorlesungen und KGS-AI (Entscheidungen oben).
- Alle neuen KGS-Abläufe sind nach der Protokoll-Doku gebaut, aber NOCH NICHT an einer
  echten KGS-Sitzung geprüft.
