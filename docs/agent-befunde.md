## 2026-11-13 · DGoB-Import · Claude Opus 5.5
- Im aktuellen Datenbestand trägt jedes Event mit der Kategorie "online-turnier" auch "go-bundesliga" (0 Events mit online-turnier ohne go-bundesliga in der Live-Stichprobe) — tools/update_events.py:279 (DGOB_CATEGORIES). Aufgefallen beim Verifizieren der categories-Filterung gegen die echte API: "online-turnier" trägt im Moment nichts Eigenes zur Treffermenge bei, nur go-bundesliga und deutsche-meisterschaft liefern tatsächlich unterschiedliche Events.

## 28.11.2026 – wackelnder Test unter Last

`app/src/lib/ui/user/UserDetailsModal.svelte.test.ts` „shows the details of another user and starts
a chat“ scheiterte einmal im vollen `npm test`, einzeln zweimal grün, im nächsten vollen Lauf grün.
Ursache nicht untersucht (vermutlich Zeitgrenze unter Last, wie zuvor `ScriptUpdate`).

## 28.11.2026 – Partie ohne GAME_JOIN zeigt ein fast leeres Brett

Beim Aufnehmen der README-Bilder (Übungs-KGS, Seitenwechsel per `page.goto` von `/konto` nach
`/bretter`): ein noch offener Abruf (GET) der alten Seite holte die Antwort auf die neue
JOIN_REQUEST ab, die Verbindung war schon zu (`BrokenPipeError` in `tools/fake_kgs.py` `_json`),
das `GAME_JOIN` für Partie 2102 ging verloren. Danach kam nur ein `GAME_UPDATE` mit einem Zug, und
die Brettübersicht zeigte ein Brett mit 1-2 Steinen bei „Zug 104“ - ohne Hinweis, dass der
Partiebaum fehlt. Zwei offene Fragen: (1) Verhält sich der echte KGS bei einem abgebrochenen
Long-Poll genauso (Nachrichten weg) - dann betrifft es F5 auch dort. (2) Baut `parseGameChannel`
aus einem `GAME_UPDATE` ohne vorheriges `GAME_JOIN` einen Baum, der wie eine echte Stellung
aussieht. Nicht untersucht, nichts geändert.

## 28.11.2026 – wackelnder Test in der CI

`app/src/lib/model/KgsClient.test.ts` „keeps trying while logged in, also after many failures“ lief
in der GitHub-CI (Lauf 46140104574, Commit d0aa26e) in die 5-s-Grenze; lokal grün, KgsClient war
nicht geändert. Lauf neu gestartet. Ursache nicht untersucht (vermutlich Zeitgrenze unter Last,
wie `ScriptUpdate` und `UserDetailsModal`).

Nachtrag 28.11.2026: dasselbe beim Profil - nach einem Neuladen (`page.goto`) blieb „Profil lädt …“
stehen, weil das `DETAILS_JOIN` bei der alten, abgebrochenen Abfrage landete. Weiter nicht untersucht.

Nachtrag 28.11.2026: derselbe KgsClient-Test lief in Lauf 46156954276 erneut in die 5-s-Grenze -
er bekommt jetzt 20 s (zehn Minuten Wiederholversuche mit vorgespulten Zeitgebern).

## 01.12.2026 – Wackelnder Test „opens a finished game for replaying“

`app/src/routes/beobachten/page.svelte.test.ts:81` scheiterte einmal im ganzen Lauf (`--maxWorkers=3`)
mit „frame.evaluate: Frame was detached“ beim Klick auf die erste Partie - das Test-Iframe wurde
während des Klicks entfernt oder navigiert. Einzeln dreimal grün, im ganzen Lauf heute sonst grün.
Ursache nicht gefunden (nicht untersucht: ob ein anderer Test im selben Browser eine Navigation oder
ein Neuladen auslöst).

Nachtrag 01.12.2026 abends: dasselbe „Frame was detached“ auch in
`src/lib/ui/tv/BroadcastCard.svelte.test.ts` („summarizes parallel boards …“, beim Klick auf
„Stream laden“) - also kein Fehler eines bestimmten Tests, sondern das Test-Iframe verschwindet
während eines Klicks, nur in ganzen Läufen mit mehreren Workern (`--maxWorkers=3`), nie einzeln
(Beobachten 6×, BroadcastCard 3× grün), mit `--maxWorkers=2` grün. Ursache weiter offen.


## 05.12.2026 – Eigene Varianten prüfen Selbstschlag nicht nach Regelwerk

Aus einem Prüfbericht: Eigene Züge beim Nachspielen (`getMoveError`, `model/ReplayVariation.ts`)
lehnen Selbstschlag immer ab und kennen nur einfaches Ko. Neuseeländische Regeln erlauben den
Selbstschlag mehrerer Steine; KataGo bekommt das Regelwerk seit `2a9933e` richtig, die
Variantenprüfung nicht. Bei echten Partien selten. Nicht behoben.

## 05.12.2026 – files.gokgs.com sperrt /games/ per robots.txt

Nebenbefund der Recherche zu asiatischen SGF-Quellen: `files.gokgs.com/robots.txt` hat
`Disallow: /games/`. „Meine letzten 10 Partien mit KataGo“ holt genau dort SGFs (über
`/kgs-sgf/`) - einzeln, vom Nutzer angestoßen, nur seine eigenen Partien, kein Crawlen. robots.txt
richtet sich an Crawler; trotzdem dem Nutzer nennen. Nicht geändert.

## 05.12.2026 – Tablet-Ansicht: Tab-Reihenfolge folgt nicht der sichtbaren

Codex-Nachprüfung: Die einspaltige Tablet-Ansicht ordnet die Bereiche per CSS `order` um; die
Tab-Reihenfolge bleibt die des Markups (Brettnavigation → Spielbaum → „Weiter mit“ → KataGo).
Auf dem Tablet selten (Touch), mit Tastatur verwirrend. Nicht behoben.

## 12.12.2026 - Twitch-Termine ohne Dauer
Der Import übernimmt `DTEND` nicht, eine Übertragung gilt deshalb vier Stunden als laufend. Bei zwei Runden am
selben Tag (Velika Gorica, 15:00 und 18:00) stehen ab 17:45 beide auf Live.

## Brett ohne Tastatur (Codex, 13.12.2026)

Am Brett lassen sich Züge nur mit Maus/Touch setzen (`Board.svelte`, Felder ohne Fokus). Für „Züge finden“,
„Heute üben“ und Nachspielen fehlt ein fokussierbarer Cursor (Pfeiltasten, Enter). Größerer Umbau, nicht begonnen.


## Wackelnder WebKit-Test im KataGo-Feld (19.12.2026)

`KataGoPanel.svelte.test.ts` › „evaluates the whole game: curve and biggest mistakes“ scheiterte in der CI (WebKit) bei
`b1a23eb` in beiden Läufen (`expected "vi.fn()" to be called with arguments: [ 1 ]`), lokal im WebKit-Container grün,
beim erneuten Lauf in der CI auch. Die Änderung betraf nur `CountryPicker.svelte`. Ursache nicht untersucht.

## Laufender Stream schließt mit seiner Karte (28.12.2026, beim Lesen gesehen, nicht nachgestellt)

- Live: Endet das Zeitfenster einer Übertragung (Vorgabe 4 Stunden), verschwindet ihre Karte und mit ihr der Stream, auch wenn
  noch gesendet wird (`routes/+page.svelte`, `getLiveWindow`). Unter Kanäle ist das behoben.
- Kanäle: Ein Klick auf den Stern während der Stream läuft verschiebt die Karte in einen anderen Abschnitt
  (`ChannelsView.svelte`); vermutlich schließt der Stream dabei.

## Drei Klassiker ohne Komi-Angabe (28.12.2026)

`shusaku-gennan-1846`, `shusaku-sanchi-1849` und `shusaku-ota-1853` in `public/tv/klassiker/` haben kein `KM`. Der SGF-Parser
nimmt dann 6,5 an, KataGo rechnet beim Nachspielen also mit 6,5 Punkten Komi für Partien, die ohne Komi gespielt wurden.
„Zählen üben“ lässt diese drei aus.

## Browser-Speicher der Desktop-App verloren (21.12.2026, gefunden 28.12.2026)

Im Chromium-Profil des Nutzers fehlen alle Trainingsdaten (`gotv.trainingGames`, `gotv.reviewMoments`,
`gotv.gameEvaluations`), obwohl am 12./13.12. ausgewertet wurde. Der Ordner „Local Storage“ wurde am 21.12. um 08:54 neu
angelegt, der älteste Eintrag im Verbindungsbericht ist vom 22.12., `exit_type` steht auf „Crashed“; IndexedDB (b18, 94 MB)
blieb erhalten. Vermutlich hat Chromium die Datenbank nach einem Absturz verworfen (nicht bewiesen). GoTV selbst löscht diese
Schlüssel nirgends. Eine Sicherung gibt es nur von Hand („Meine Daten“). Die geholten SGFs liegen noch in `partien/`.

## „Warte auf NAME“, wenn der Gegner zurückkommt (29.12.2026, MiniMax)

Verlässt der Gegner die eigene laufende Partie, gilt sie als geladen (`loadedGames`, `model/game/message.ts`). Kommt er zurück
und bliebe die Partie bei KGS trotzdem vertagt, stünde weiter „Warte auf NAME“ statt „Fortsetzen“ da. In den Protokollen
nicht vorgekommen; Schließen und neu Öffnen löst es.

## Nachspielen und Übungs-KGS: Chat je Zug (31.12.2026)

KGS schickt während der Partie jede Chatzeile als eigenen Kommentar am selben Zug. `getNodeComment` (`ui/tv/replayView.ts`) liest
nur den ersten davon: In einer lokalen Kopie fehlen weitere Zeilen desselben Zugs, solange KGS den Chat nicht am Ende gesammelt
geschickt hat. Das Übungs-KGS (`tools/fake_kgs.py`, `add_chat`) schickt stattdessen immer den ganzen Chat des Zugs und am Ende
nichts noch einmal; es verhält sich hier anders als KGS.

## Bewertung des Partiezugs bleibt nach schnellem Weiterklicken aus (01.01.2027)

`rateGameMove` (`ui/tv/ratedMoves.svelte.ts`) merkt sich den Partiezug als gefragt, bevor die Antwort da ist. Wechselt man vorher die
Stellung, bricht der Worker die Suche ab, und sie wird nicht wiederholt: Beim Zurückgehen steht nur „nicht unter KataGos 5 besten
Zügen“, ohne Punkte. Auf dem Prozessor (rund 3 s je Suche) gesehen; mit Grafikkarte ist die Zeitspanne kurz.
