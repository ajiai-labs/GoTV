# GoTV – Was kann noch besser werden? (DeepSeek, 05.12.2026)

Auftrag: `docs/analyse-prompt-features.md` (Frage-Modus, read-only). Modell: DeepSeek V4.
Stand-Pin: HEAD `1015ffb` (Arbeitsbaum sauber). Quellen: `AGENTS.md`, `README.md`,
`docs/neubau-regeln.md`, Code unter `app/`, `desktop/`, `tools/`; je Vorschlag ist
gekennzeichnet, was **gelesen** und was nur **vermutet** ist. Vorhandene Ideensammlung
(`docs/analyse-turnier-features.md`, 28.11.2026) wurde gelesen, um nichts doppelt vorzuschlagen;
die Vorschläge daraus, die noch offen sind, erscheinen unten nur, wenn sie die Prüfung heute
bestanden haben (einer ist dabei durchgefallen, siehe „Geprüft und verworfen“).

Alle Prüfungen gegen die festen Grenzen des Auftrags gelaufen (keine KI bei laufenden Partien,
kein eigener Server, kein automatischer Beitritt zu vielen Partien, nur offizielle Player, kein
offizielles KGS-Branding, IGS/Fox außen vor). Höchstens 15 Vorschläge, nach Nutzen geordnet.

---

## 1. Gespeicherte Sitzung nach langer Pause nicht blind fortsetzen

- **Was:** Beim Wiederherstellen des gespeicherten Zustands (F5, neuer Tab, App nach
  Standby) prüfen, wie alt die Sitzung ist; ist sie älter als ein paar Minuten, nicht
  `poll()` auf die alte Verbindung starten, sondern sauber neu anmelden (bzw. das
  Anmeldeformular zeigen, wenn kein Passwort gespeichert ist).
- **Warum:** Rechner zugeklappt über Nacht → gespeicherter Zustand sagt `loggedIn`, die
  KGS-Sitzung ist längst tot. GoTV pollt ins Leere, bis KGS mit einem LOGOUT („closed
  unexpectedly“) antwortet; ohne gespeichertes Passwort bleibt der Nutzer am Formular
  hängen. Genau diese Fehlerklasse („Anmeldung hing am Formular“, 01.12.) ist für den
  Nutzer oberste Priorität. Das TODO stammt aus Shin KGS und ist nie angefasst worden.
- **Aufwand:** 2–3 h. **Risiko:** mittel – Anmeldepfade sind empfindlich, aber durch die
  vorhandenen Tests (`restoreState.test.ts`, `autoRelogin.test.ts`, `KgsClient.test.ts`)
  abgedeckt. **Dateien:** `app/src/lib/model/AppActions.ts` (gelesen: 195–219, TODO
  Zeile 211), `app/src/lib/model/appState.ts` (grep: `prepareSavedAppState` Zeile 64),
  `app/src/lib/model/KgsClient.ts` (gelesen: 198, „detect bad request“).
- **Belegt:** TODO und Ablauf gelesen. **Vermutet:** der genaue Fehlerverlauf am echten
  KGS (Sitzungsfrist ist nicht dokumentiert).

## 2. Uhren und „am Zug“ auf den Kacheln einer Übertragung

- **Was:** Die Mini-Bretter (`BoardPreviewGrid`, Turnierübertragung mit mehreren
  Brettern) zeigen zusätzlich die Restzeit beider Spieler und markieren, wer am Zug ist.
- **Warum:** Bei Mannschaftsübertragungen ist genau das die entscheidende Information –
  heute erscheint sie erst nach dem Klick ins große Brett. Auf Beamer und Tablet will man
  alle Bretter auf einen Blick verfolgen. In der Ideensammlung vom 28.11. als offen
  festgehalten, Daten sind vorhanden.
- **Aufwand:** 1–2 h. **Risiko:** niedrig (reine Anzeige; die Kacheln bekommen laut
  AGENTS.md bereits dieselben verzögerten Schnappschüsse wie das große Brett, die Uhren
  laufen also nicht voraus). **Dateien:** `app/src/lib/ui/tv/BoardPreviewGrid.svelte`
  (gelesen: 105–116 zeigt nur Zugnummer/„beendet“), `app/src/lib/model/types.ts`
  (grep: `clocks` je Farbe, Zeile 346).
- **Belegt:** Kachel-Inhalt und Uhren-Feld gelesen. **Vermutet:** „am Zug“ lässt sich aus
  den Uhren ableiten wie im großen Brett (TvGamePanel nicht im Detail gelesen).

## 3. „Nachricht hinterlassen“ an unbekannten Namen meldet nichts

- **Was:** Antwortet KGS `CONVO_NO_SUCH_USER` (Name gibt es nicht/Tippfehler), zeigt GoTV
  einen Hinweis („Diesen Namen gibt es nicht“) statt still nichts zu tun.
- **Warum:** Ein Klick, der nie eine Wirkung zeigt, wirkt kaputt – gelebte Befundklasse
  „toter Knopf“. Betrifft jeden Tippfehler beim Nachrichtenschreiben.
- **Aufwand:** 1 h (Zustandsfeld + i18n + Hinweis, Test). **Risiko:** niedrig.
  **Dateien:** `app/src/lib/model/conversation.ts` (gelesen: 171–172, leerer Handler,
  `// TODO`), `app/src/lib/model/types.ts`, `app/src/lib/ui/chat/*`,
  `app/src/lib/i18n/de|en/`.
- **Belegt:** grep über `app/src` – `CONVO_NO_SUCH_USER` kommt außerhalb des leeren
  Handlers nirgends vor, es gibt also keine Rückmeldung.

## 4. Link-Vorschau für die Web-Version (OpenGraph/Twitter-Karte)

- **Was:** `og:title`, `og:description`, `og:image` (und `twitter:card`) in `app.html`;
  das Bild liegt als `app/static/icons/gotv-512.png` schon bereit.
- **Warum:** Links zu ajiai-labs.github.io/GoTV zeigen in Discord, WhatsApp, Reddit und X
  bisher keine Vorschau – nur den kahlen Titel. Mit dem vorbereiteten r/baduk-Beitrag
  wirkt der Link sofort deutlich besser und wird öfter geklickt. Kleinster Aufwand im
  ganzen Katalog.
- **Aufwand:** 0,5 h. **Risiko:** keins. **Dateien:** `app/src/app.html` (gelesen: nur
  `description`, Zeilen 19–22).
- **Belegt:** app.html gelesen, Icons per `ls` geprüft. **Vermutet:** Standard-Verhalten
  der Plattformen (nutzen die Tags).

## 5. GoTV in Verzeichnisse der Go-Gemeinde eintragen

- **Was:** GoTV auf Sensei's Library eintragen (Seite „Go servers“, Abschnitt KGS-Web-
  Clients) und in r/baduk-Ressourcenlisten; kein offizielles KGS-Branding, rein
  community-seitig.
- **Warum:** Sensei's Library nennt unter KGS die Web-Clients „Shin KGS, KGS Leben und
  GoUniverse“ – GoTV fehlt. Genau dort suchen Spieler nach Clients; der Eintrag ist
  kostenlos und dauerhaft sichtbar. Ergänzt den Reddit-Beitrag um den Ort, an dem
  Interessenten später wieder hinfinden.
- **Aufwand:** 1 h (Wiki-Eintrag; Sensei's Library ist editierbar). **Risiko:** keins.
  **Dateien:** keine (externes Wiki).
- **Belegt:** Abruf von https://senseis.xmp.net/?GoServers am 05.12.2026 – GoTV dort nicht
  gelistet.

## 6. Kalendertermin exportieren (ICS)

- **Was:** An jeder Turnierkarte ein Knopf „In Kalender übernehmen“ – lädt eine ICS-Datei
  mit Start, Dauer und Link/Ort herunter, erzeugt rein lokal im Browser.
- **Warum:** Teilnehmer und Zuschauer planen Turniere im eigenen Kalenderprogramm;
  Veranstalter geben den Termin mit einem Klick weiter. Kein Konto, kein Server, passt
  zur bisherigen „Meine Daten“-Philosophie. In der Ideensammlung vom 28.11. als „klein
  und nützlich“ bewertet, nicht gebaut.
- **Aufwand:** 1–2 h (kleiner ICS-Text ohne Bibliothek, Muster: der ZIP-Writer
  `util/zip.ts`). **Risiko:** niedrig – Zeitzonen sauber behandeln (Events tragen
  ISO-Offset, Kanäle Europe/Berlin). **Dateien:** `app/src/lib/util/ics.ts` (neu),
  `app/src/lib/ui/tv/BroadcastCard.svelte`, `app/src/routes/kalender/+page.svelte`, i18n.
- **Belegt:** grep über `app/src` – kein Treffer für `ICS`/`.ics` (Feature fehlt);
  Schema-Felder `start`/`duration_minutes` im README gelesen.

## 7. Filter „nur gefolgte Spieler“ in der Partieliste

- **Was:** Unter Beobachten/Spielen ein zusätzlicher Filter, der nur Partien gefolgter
  Spieler zeigt (die Liste markiert sie bereits mit ★).
- **Warum:** Mannschaftskampf und Clubabend – man will die Partien der eigenen Leute
  sehen, ohne jeden Namen einzeln zu suchen. Ergänzt die vorhandene Suche um einen
  Ein-Klick-Filter; die Datenbasis (laufende Partien + Folgen-Liste) ist bereits da,
  keine zusätzlichen Anfragen.
- **Aufwand:** 1–2 h. **Risiko:** niedrig. **Dateien:** `app/src/lib/model/game/filter.ts`
  (gelesen: 46–69 – Filter heute: Raum, Bots, Größe, Tempo, Turniere, Suche),
  `app/src/lib/ui/game/GameListFilter.svelte`, `app/src/lib/model/types.ts`
  (`GameFilter`), Tests.
- **Belegt:** Filterlogik gelesen; kein Gefolgt-Filter vorhanden.

## 8. „Turnier fehlt?“ – Einstieg zum Mitmachen im Kalender

- **Was:** Unter dem Kalender eine Zeile „Fehlt ein Turnier? So trägst du es ein“ mit
  Link auf die GitHub-Datei und den README-Abschnitt „Events eintragen“.
- **Warum:** Der Kalender ist gemeinschaftlich gepflegt (events.json per PR), aber kein
  Zuschauer weiß das – Veranstalter tragen ihre Turniere selbst ein, wenn der Weg
  sichtbar ist. Senkt zugleich die Hürde für PRs, die der Pflege am meisten helfen.
- **Aufwand:** 0,5–1 h. **Risiko:** keins. **Dateien:**
  `app/src/routes/kalender/+page.svelte`, `app/src/lib/i18n/de|en/`.
- **Belegt:** grep über i18n – kein Text „Fehlt ein Turnier“ o. ä.; README-Abschnitt
  existiert (gelesen). Ein Feedback-Modal mit GitHub-Link gibt es bereits, es ist aber
  nicht kalenderspezifisch.

## 9. GitHub-Issue-Formulare (Fehler, Wunsch, Turnier eintragen)

- **Was:** Drei Issue-Vorlagen als yaml-Formulare: Fehlerbericht (App, System, Version),
  Funktionswunsch und „Turnier/Kanal eintragen“ (Felder wie im README-Abschnitt).
- **Warum:** Strukturierte Meldungen aus der Go-Gemeinde sparen Rückfragen („welche
  Version, welches System?“); das Event-Formular macht aus einer Handnotiz einen fast
  fertigen events.json-Eintrag. Heute landet alles im Freitext.
- **Aufwand:** 1 h. **Risiko:** keins. **Dateien:** `.github/ISSUE_TEMPLATE/*.yml` (neu).
- **Belegt:** `ls .github` – nur `workflows/`, keine Vorlagen.

## 10. Standardraum wählbar statt fest „English Game Room“

- **Was:** Der nach der Anmeldung angezeigte Raum-Chat ist hartkodiert der „English Game
  Room“ (aus Shin KGS übernommen). Stattdessen den zuletzt genutzten Raum merken (oder
  einen Lieblingsraum nehmen), „erster Raum“ nur als Fallback.
- **Warum:** Für deutsch- und anderssprachige Nutzer ist der englische Raum als Erstes
  unpassend; Lieblingsräume werden ohnehin automatisch betreten – nur der angezeigte
  Chat ist fest verdrahtet. Kleine, aber sichtbare Bedienungsreparatur.
- **Aufwand:** 1–2 h. **Risiko:** mittel (Join-Logik; das Verhalten ändert sich für
  Bestandsnutzer). **Dateien:** `app/src/lib/model/room.ts` (gelesen: 6–7 und 70–74,
  FIXME-Hack), `app/src/lib/model/AppActions.ts`, Tests.
- **Belegt:** Hack gelesen; Favoriten-Mechanik existiert (`ui/chat/favoriteRooms.svelte.ts`).

## 11. Nachspielen automatisch abspielen

- **Was:** Knopf „Abspielen“ im Nachspielen: Züge laufen automatisch ab (Tempo wählbar,
  z. B. 1–5 Züge/s), stoppt am Ende; Blättern und KataGo bleiben unverändert.
- **Warum:** Partien wie ein Video anschauen – Beamer im Club, lange Profipartien –
  ohne jeden Zug einzeln zu klicken. Reine Navigation, kein neuer Mechanismus.
- **Aufwand:** 2–3 h. **Risiko:** niedrig. **Dateien:**
  `app/src/lib/ui/tv/SgfReplayView.svelte` (gelesen), `app/src/lib/ui/BoardNav.svelte`.
- **Belegt:** kein Timer in SgfReplayView (grep `setInterval`/`setTimeout` in `ui/`:
  nur ScriptUpdate/HomeScreenHint/closeOnSessionEnd). **Vermutet:** Autoplay ist reine
  Navigation.

## 12. Große Dateien etappenweise zerlegen

- **Was:** `AppActions.ts` (1613 Zeilen) nach Bereichen aufteilen (TV/Chat/Spiel/Konto);
  `BroadcastCard.svelte` (1339) in Teilkomponenten (Trennkante, Delay-Steuerung,
  StreamSync, OGS-Status); `update_events.py` (1189) Quellen je Modul. Etappenweise, ein
  Bereich pro Commit, die Tests als Netz.
- **Warum:** Der größte Wartungsblocker ist die Einstiegshürde für Mitwirkende – ein
  1600-Zeilen-Reducer und ein 1300-Zeilen-Svelte-File schrecken Contributors ab und
  machen jeden Fix riskanter. Aufräumen ist hier zugleich Reichweitenarbeit.
- **Aufwand:** 2–4 h je Datei, gesamt mehrere Tage. **Risiko:** mittel – reines
  Refactoring, aber die CI (check/lint/Tests) und die großen Testdateien
  (`tv.test.ts` 1359 Zeilen) fangen Fehler; kein Release nötig, die Web-Version
  aktualisiert sich ohnehin. **Dateien:** gemessen heute (wc): `AppActions.ts` 1613,
  `BroadcastCard.svelte` 1339, `SgfReplayView.svelte` 1282, `tv.ts` 1190,
  `GameScreen.svelte` 1019, `OgsTvSource.ts` 810, `KataGoPanel.svelte` 802,
  `tools/update_events.py` 1189. Einzige verifizierte Funktion über 50 Zeilen:
  `validateTvEvent` (`tv.ts`:86–289, ~200 Zeilen; die Messung deckt Klassen-Methoden
  nicht zuverlässig ab – vermutet, dass auch AppActions lange Methoden enthält).
- **Belegt:** Zeilenzahlen gemessen, `validateTvEvent` gelesen.

## 13. Regelwerk der Brettlogik tatsächlich anwenden

- **Was:** `applyPropsToBoard` erhält ein `ruleset`, nutzt es aber nicht (nur
  Existenzprüfung); Auto-Capture für Regelwerke, die es verlangen, fehlt.
- **Warum:** „Ergebnis schätzen“ und Baum-Berechnung rechnen immer nach denselben
  Regeln; bei Regelwerken mit automatischem Entfernen von Steinen kann die Schätzung
  falsch liegen. Gemessen ist die Schätzung heute gut (97,5 % richtige sichere Punkte,
  AGENTS.md) – deshalb niedrige Priorität, aber es ist die Stelle, an der ein
  ausdrücklich übergebenes Regelwerk ignoriert wird.
- **Aufwand:** 2–4 h. **Risiko:** mittel (zentrale Brettlogik). **Dateien:**
  `app/src/lib/model/game/board.ts` (gelesen: 206–209, 232), `app/src/lib/model/scoreEstimate.ts`.
- **Belegt:** TODOs gelesen. **Vermutet:** praktische Auswirkung (Randfälle).

## 14. Tester für macOS und echte Windows-Geräte einwerben

- **Was:** Ein Issue „Tester gesucht: macOS (und Windows außerhalb der VM)“ mit einer
  kurzen Prüfliste (Anmeldung, Partiefenster, Töne, Update-Hinweis); der README-Aufruf
  („reports welcome“) bekommt den Link.
- **Warum:** Die macOS-App ist bis heute an keinem Mac geprüft (README:37), Windows nur
  in der VM – Desktop-Apps gelten erst nach echter Anmeldung am echten KGS als geprüft
  (AGENTS.md). Freiwillige Berichte sind der einzige Weg ohne eigenen Mac und zugleich
  ein Kanal, über den neue Nutzer zu GoTV finden.
- **Aufwand:** 0,5 h. **Risiko:** keins. **Dateien:** `README.md` (gelesen: 33–37),
  Issue auf GitHub.
- **Belegt:** README-Aussage gelesen.

## 15. events.json in der CI gegen das Schema prüfen

- **Was:** Kleines Werkzeug `tools/check_events.py`, das `public/tv/events.json` gegen
  dieselben Regeln prüft wie `validateTvEvent` in der App – läuft in der CI nach dem
  täglichen Import und beim PR; ungültige Einträge brechen die Datei nicht mehr still.
- **Warum:** Die Importe schreiben die Datei täglich, und die App überspringt ungültige
  Einträge kommentarlos (`tv.ts`:85 „caller logs + skips“). Ein Hand-PR mit einem
  Tippfehler fällt heute erst dem Zuschauer auf. Ein CI-Check senkt die Hürde für
  Community-Einträge und schützt die Datei.
- **Aufwand:** 1–2 h (Port der Validierungsregeln + Workflow-Schritt; die Python-Tests
  laufen bereits in der CI). **Risiko:** niedrig. **Dateien:** `tools/check_events.py`
  (neu), `.github/workflows/ci.yml`, `app/src/lib/model/tv.ts` (gelesen: 86–289).
- **Belegt:** Validator gelesen; `ls tools/` – kein solches Werkzeug vorhanden.
  **Vermutet:** ein Hand-PR durchläuft heute keinen Schema-Check (CI prüft nur die
  Import-Tests).

---

## Geprüft und verworfen

- **Hinweis/Ton bei eigener Turnierpartie (`TOURN_NOTIFY`)** aus der Ideensammlung vom
  28.11.: Die KGS-Protokoll-Doku enthält die Nachricht nicht – Abruf von
  `gokgs.com/json/upstream.html` am 05.12.2026: kein Treffer (auch `protocol.html`).
  Die Sammlung selbst hat bei Quellen schon Erfundenes gehabt; darauf baue ich keinen
  Vorschlag. Erst am echten KGS in einem Turnier beobachten, dann entscheiden.
- **Turnierräume in der Raumliste kennzeichnen:** bereits erledigt – KGS liefert die
  Kategorie `TOURNAMENT`, `ChatRoomList.svelte` gruppiert danach (gelesen).
- **QR-Code für Übertragungslinks:** neue Bibliothek für wenig Nutzen; zurückgestellt.
- **Filter-Ideen, die automatisch vielen Partien beitreten** (Mini-Vorschau aller
  laufenden Partien o. ä.): verstoßen gegen die feste Grenze „keine Kacheln mit
  automatischem Beitritt“ – nicht vorgeschlagen.

## Die drei, mit denen ich anfangen würde

1. **Nr. 1 – Sitzung nach langer Pause nicht blind fortsetzen.** Verbindungsstabilität
   ist die erklärte oberste Priorität, und genau diese Lücke hat im Dezember schon einmal
   „Anmeldung hängt am Formular“ produziert. Das TODO ist seit Shin KGS offen; 2–3 h mit
   vorhandenem Testnetz.
2. **Nr. 2 – Uhren und „am Zug“ auf den Kacheln.** Herz des Zuschauermodus: Bei
   Mannschaftsübertragungen sieht man damit alle Bretter auf einen Blick, ohne Klick.
   Die Daten sind schon da, 1–2 h, niedriges Risiko.
3. **Nr. 4 – OpenGraph/Twitter-Karte.** Eine halbe Stunde Arbeit, die genau zum
   anstehenden r/baduk-Beitrag wirkt – aus dem kahlen Link wird eine Vorschau mit Icon
   und Beschreibung. Danach direkt Nr. 3 (eine Stunde, beseitigt einen toten Knopf).
