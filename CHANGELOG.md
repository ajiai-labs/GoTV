# Change Log

## Desktop 0.4.23 (01.01.2027)

Änderungen seit `desktop-v0.4.22`:

- **KataGo-Training: KataGo neben dem Übungsbrett.** Nach deiner Antwort zeigt ein Kasten KataGos fünf Züge mit Gewinnchance
  und Punkten, deine Züge eingerahmt dazwischen, mit Platz und Verlust in Punkten und Prozent. Ein Klick auf einen weiteren
  freien Punkt wird bewertet und einsortiert. Bis du den besten Zug findest oder „Lösung zeigen“ drückst, bleiben KataGos Züge
  verdeckt; ein Haken zeigt sie immer gleich nach der Antwort. In schmalen Fenstern steht der Kasten unter dem Brett.
- **Genauer rechnen:** KataGos Züge und deine werden einzeln mit der vierfachen Rechentiefe gerechnet und neu geordnet.
- **Gebietsvergleich am Übungsbrett:** Rot und Grün zeigen, wo dein Zug gegenüber KataGos bestem Gebiet kostet oder bringt.
- **Weiterspielen am Übungsbrett:** von jedem Zug der Liste aus mit beiden Farben, KataGo bewertet jeden Stein.
- **Fehlerart merken:** zum Beispiel „Falsche Richtung“ oder „Schnitt übersehen“, danach nur diese Aufgaben üben.
- **KataGo-Analyse: dein eigener Zug in der Rangfolge.** Setz einen Stein aufs Brett: KataGo bewertet ihn, über der Liste steht
  sein Platz („Eigener Zug K10 · Platz 5 · …“), einen Zug zurück steht er eingerahmt zwischen KataGos Vorschlägen. Mit eigenem
  Zug ist die Liste nach Punkten geordnet; KataGos Nummern bleiben.
- Partiechat: Nach dem Ende einer Partie steht jede Zeile nur noch einmal da. KGS schickt dann den ganzen Chat noch einmal,
  GoTV hängte ihn an.

## Desktop 0.4.22 (29.12.2026)

Änderungen seit `desktop-v0.4.21`:

- **KataGo-Training: Übungsbrett direkt auf der Seite.** Links Partie oder Aufgabe wählen, rechts lösen – auch Zählen. Nichts
  springt mehr von selbst aufs große Brett; dorthin führt „Brett vergrößern“, zurück „Brett verkleinern“, am selben Stand.
- **Übungsbrett in der Größe verstellbar:** am Griff ↔ daneben oder ↕ darunter ziehen, bis zur Höhe des Fensters. Ein
  weiterer Griff teilt Liste und Brett. GoTV merkt sich beides.
- **Lernfortschritt sichtbar:** je Partie „1 von 3 sitzt“, je Aufgabe Neu, Versucht, Wiederholen oder Sitzt.
- Meldet KGS dich mitten in der Partie ab, öffnet sich deine laufende Partie nach dem Anmelden von Hand wieder. Hat der
  Gegner die Verbindung verloren, sagt GoTV das und wartet auf ihn.
- **KataGo rechnet nie, während du selbst auf KGS spielst** – jetzt auch nicht beim Nachspielen. Danach geht es weiter.
- Eine beendete Partie gilt nach dem Neuladen nicht mehr als laufend. Das hielt KataGo und Updates auf.
- Eine Antwort ohne „Sitzt“ oder „Später wiederholen“ bleibt erhalten, wenn du zwischendurch eine andere Partie wählst.

## Desktop 0.4.21 (28.12.2026)

Änderungen seit `desktop-v0.4.20`:

- **KataGo-Training neu geordnet:** „Meine Partien“ steht immer oben, links auswerten, rechts üben: Alle Phasen, Eröffnung,
  Mittelspiel, Endspiel und Zählen.
- **Neu: Zählen üben.** Drei Stellen aus einer beendeten Partie: Du sagst, wer mit wie vielen Punkten vorn liegt, danach
  zeigt KataGo seinen Wert und das Gebiet.
- **Neu: „Meine Fehler üben“** direkt nach der eigenen Partie: KataGo sucht deine drei teuersten Fehler, die erste Aufgabe
  steht gleich da.
- **Neu im Kalender: „In der Nähe“.** Stadt eingeben, Turniere für 3, 6 oder 12 Monate nach Entfernung sehen, mit Route in
  Google Maps.
- Kalender-Abos brauchen je nur noch eine Zeile, die Länderauswahl ist hübscher.
- Ein laufender Stream bleibt an, wenn die Übertragung seines Kanals beginnt oder endet – ohne neue Werbung.
- Alle Texte bis 0.4.20 gibt es jetzt in allen elf Sprachen; ganz neue erscheinen außer auf Deutsch vorerst auf Englisch.

## Desktop 0.4.20 (19.12.2026)

Änderungen seit `desktop-v0.4.19`:

- Turniere in den eigenen Kalender (Google, Kalenderdatei, Abo) und Länderauswahl im Kalender.
- Partien anderer Spieler aus dem KGS-Archiv als Studienmaterial ins Training übernehmen.

- **Go lernen, ausgebaut (37 statt 28 Aufgaben):**
  - Kapitel 3: eine Gruppe mit nur einem Auge selbst fangen (zu früh ins Auge ist verboten, GoTV sagt warum), bei zwei
    Augen beide Augen ausprobieren, drei Gruppen auf einen Blick beurteilen.
  - Kapitel 4: Gefangene ins Gebiet des anderen legen und am echten Brett zählen – tote Steine weg, Gefangene einlegen,
    Komi.
  - Neues Kapitel 6 „Jetzt selbst“: drei Karten zum Lösen und eine Abschlussprüfung (eine fast fertige 9×9-Partie bis
    zum Ergebnis).
  - „Alles gemischt“: Runden mit fünf Stellungen aus allem, leicht, mittel oder schwer; zählt nicht zum Fortschritt.
  - „Zeig es mir“ spielt in den neuen Aufgaben einen Zug pro Tippen. Neue Aufgaben sind in der Übersicht als „Neu“
    markiert.
- **Go lernen, korrigiert:** In 4-1 und 4-3 waren die schwarzen Gebiete nicht sicher (Weiß hätte zuerst setzend eine
  Ecke töten bzw. ein Ko machen können); neue Stellungen. Jede Stellung des Kurses ist jetzt mit KataGo b18
  durchgerechnet, ein Test prüft jede Aussage dagegen. In 4-4 passt Weiß nicht mehr, solange ein Schnitt offen ist, und
  verschenkt keine Steine mehr.

## Desktop 0.4.19 (17.12.2026)

Änderungen seit `desktop-v0.4.18`:

- **Neu: Go lernen.** Ein Kurs für alle, die noch nie Go gespielt haben: 28 kurze Aufgaben in fünf Kapiteln (Steine und
  Freiheiten, Verbinden und Ko, Leben und Tod, Gebiet und Zählen, Gebiet und Einfluss). Du setzt einen Stein, Weiß
  antwortet, und ein Satz sagt, warum der Zug gut oder schlecht war. Ohne Anmeldung, auch im Browser und offline. Das GoTV-Maskottchen begleitet dich.
- **Go lernen abwählbar:** Einstellungen → „Menü-Anordnung“ → „Go lernen“ im Menü zeigen. Der Fortschritt bleibt.
- Go lernen gibt es auf Deutsch und Englisch; in den neun anderen Sprachen erscheint der Kurs vorerst auf Englisch.

## Desktop 0.4.18 (15.12.2026)

Änderungen seit `desktop-v0.4.17`:

- **Heute üben:** Nach deiner Antwort geht es nur noch mit „Sitzt“ oder „Später wiederholen“ weiter. Vorher verwarf
  „Nächste Aufgabe“ die Antwort. Überspringen kannst du eine Aufgabe, solange du noch nicht geantwortet hast.
- **Heute üben: „Analyse“ geht nach deiner Antwort auf** (blieb vorher grau) und zeigt KataGos ganze Analyse der
  Stellung. „Sitzt“ und „Später wiederholen“ stehen immer an derselben Stelle, auch dort.
- Die Pfeiltasten und die Zugleiste spielen eine gezeigte Folge („Dein Zug“, „Partie“, „KataGo“) Zug für Zug. Beim
  Zurückblättern zu einer Aufgabe steht das Brett so da, wie du es verlassen hast.
- **Was sitzt, kommt nicht wieder.** Bisher legte GoTV es nach 1, 3, 7 … Tagen erneut vor. Unter „Alle Aufgaben“ →
  „Sitzt“ kannst du es weiter üben.
- Bis 1 Punkt hinter KataGos bestem Zug zählt als Treffer (bisher 0,5). Ein Zug, der nicht trifft, aber besser ist als
  der Partiezug, steht nicht mehr rot da.
- Die Treffer zählen über die ganze Runde, der Spielbaum ist bei der Aufgabe nur so hoch wie nötig (am Griff ↕ ziehst du ihn größer), und eine alte,
  abgelaufene KGS-Anmeldung zeigt dort kein rotes Band mehr.

## Desktop 0.4.17 (15.12.2026)

Änderungen seit `desktop-v0.4.16`:

- **Behoben: fehlende Steine auf dem Brett** in der Linux-App (.deb/AppImage), in Safari und auf dem iPad. Vor allem in der
  unteren Bretthälfte wurden Steine nicht gezeichnet, am deutlichsten am Anfang einer Vorgabepartie.
- KGS-Partien: Nimmt KGS später etwas zurück oder ändert es, stimmt das Brett jetzt auch danach und in allen Varianten.
- Alle Texte gibt es jetzt auch in den neun maschinell übersetzten Sprachen (267 je Sprache fehlten und erschienen auf
  Englisch, vor allem KataGo-Training, Importe und Modellwahl).

## Desktop 0.4.16 (14.12.2026)

Änderungen seit `desktop-v0.4.15`:

- KataGo liegt nur noch im Grafikspeicher, solange du analysierst, übst oder Partien auswertest. Danach wird er nach
  10 Sekunden frei (mit offener Analyse nach 2 Minuten ohne neue Frage); beim nächsten Zug startet KataGo von selbst
  wieder. „Weiterrechnen“ pausiert, solange deine eigene KGS-Partie läuft.
- Das KGS-Protokoll der Skriptinstallation nennt, wie lange eine langsame Anfrage gedauert hat.
- KataGo-Modell: Wählst du während des b18-Downloads ein anderes Modell, bleibt deine Wahl. Ein Modell, das du löschst,
  während GoTV es noch lädt, wird nicht mehr benutzt.
- Stream in eigenem Fenster: In einem flachen Fenster passen alle Knöpfe unter das Brett.

## Desktop 0.4.15 (13.12.2026)

Änderungen seit `desktop-v0.4.14`:

- **KataGo-Training:** Nach deiner Antwort probierst du beliebig viele weitere Züge, KataGo bewertet jeden. Die
  Lösung bleibt verdeckt, bis du sie findest oder „Lösung zeigen“ klickst, vorher gibt es zwei Tipps. Gezählt wird
  nur die erste Antwort. „Nochmal“ heißt jetzt „Später wiederholen“.
- **KataGo-Training:** Jede Aufgabe zeigt ihren Lernstand (Neu, Wiederholen, Sitzt), filterbar und als Auswahl
  zu üben. „Heute üben“ sagt jetzt, was in der Runde ist („3 fällige Mittelspielaufgaben“).
- **KataGo-Training als Lehrer:** GoTV merkt sich jeden Versuch („3× geübt · 2× getroffen“), sagt nach der Runde,
  wie es je Spielphase lief, und nennt deine schwächste Spielphase.
- **Neu: Importierte Partien.** SGF-Dateien von OGS, Fox, dem Verein – oder eine fremde KGS-Partie – auswerten
  lassen. Pro Partie: deine Partie (zählt in deiner Statistik) oder Übungsmaterial (nur Aufgaben). Getrennt von
  deinen KGS-Partien, auch in der Web-Version.
- **Neu: Stream in eigenem Fenster.** Ein Knopf öffnet den Livestream mit dem Brett in einem echten Fenster, das
  du auf einen zweiten Bildschirm schieben kannst.
  Wechselst du oben in der Leiste die Seite, geht der Stream jetzt von selbst in dieses Fenster (Einstellungen →
  „Livestream beim Seitenwechsel“, umschaltbar auf das kleine Fenster in GoTV).
- Importierte Partien: GoTV sagt, warum eine Datei ausgelassen wird, und wertet höchstens 20 auf einmal aus.
- **Neu: Importordner.** Importierte Partien liegen auf dem Desktop in einem eigenen Ordner; unter „Importierte
  Partien“ siehst du jede mit Herkunft („SGF-Import“), kannst sie ansehen, aus dem Training nehmen oder die Kopie
  löschen. Eine im Nachspielen geöffnete Datei lässt sich direkt übernehmen.
- Streams lassen sich gleich im eigenen Fenster laden – die Werbung läuft dann nur einmal.
- Stream in eigenem Fenster: Unter dem Brett stehen jetzt die Knöpfe zum Vor- und Zurückspielen (auch Pfeiltasten).
- **Neu: KataGo-Labor.** Nach deiner Antwort spielst du ganze Folgen mit beiden Farben, KataGo bewertet jeden Zug;
  Versuche lassen sich einzeln entfernen, Züge zurücknehmen, die Aufgabe neu beginnen, Tipps ein- und ausblenden. In
  „Heute üben“ und „Züge finden“ blätterst du zur vorigen Aufgabe zurück, sie ist so, wie du sie verlassen hast.
- KataGo-Training: nach der Lösung die Folgen Zug für Zug und „Wo bringt der bessere Zug Gebiet?“; nach „Zur Partie“
  geht die Aufgabe dort weiter, wo du warst; „Heute üben“ nennt die Runde („2× Mittelspiel, 1× Endspiel“) und
  aktualisiert sich von selbst.
- KataGo-Training: Beim Auswerten steht da, worauf GoTV wartet („wird von KGS geholt“ oder „KataGo rechnet“), der
  Balken läuft auch innerhalb einer Partie, die Restzeit steht in Sekunden. Die nächste Partie wird schon geholt,
  während KataGo noch rechnet.
- **Behoben: Absturz mit dem starken Modell.** b18 füllte den Speicher der Grafikkarte (8 GB), unter Linux endete
  damit die ganze Sitzung. KataGo braucht jetzt unter 1 GB statt mehr als 3,5 GB und wertet mit b18 rund viermal so
  schnell aus.
- **Neu: KataGo-Modell wählen.** Im Training und beim Nachspielen dasselbe Feld: Standard (b6), Stark (b18) oder eine
  eigene Datei. In der Desktop-App holt ein Knopf das starke Modell und schaltet es ein („Herunterladen und
  verwenden“, 98 MB, mit Fortschritt). Beim Wechsel bleibt es gespeichert; alte Partien wertest du auf Klick damit neu
  aus.
- **Neu:** Im kleinen Stream-Fenster steht das Brett der Übertragung neben dem Video, mit derselben
  Verzögerung wie in der Karte. Der Knopf „Brett“ blendet es aus.

## Desktop 0.4.14 (12.12.2026)

Änderungen seit `desktop-v0.4.13`:

- **Neu: „Aktualisieren“** unter Live und im Kalender: holt die Termine sofort, die Twitch-Sendepläne direkt von
  Twitch. Sonst sammelt GoTV sie einmal am Tag.
- **Neu: Livestream läuft weiter**, wenn du oben auf eine andere Seite gehst - in einem kleinen Fenster, das du
  verschieben, vergrößern und schließen kannst. „Zurück zum Stream“ bringt ihn in die Karte zurück, ohne Neustart.
- Ab 15 Minuten vor dem Start steht „Beginnt um 15:00 Uhr“ mit einer Uhr, die herunterzählt, statt „Läuft gerade“.

## Desktop 0.4.13 (12.12.2026)

Änderungen seit `desktop-v0.4.12`:

- **Neu: KataGo-Training** (eigener Menüpunkt): Aufgaben aus deinen letzten 20 KGS-Partien, Heute üben nach
  Eröffnung/Mittelspiel/Endspiel, wo deine Punkte bleiben, „Zur Partie“ und „Ordner öffnen“.
- Im Training siehst du, wie viele Partien ausgewertet sind und wie lange es dauert. Einzelne Partien nimmst
  du direkt nach dem Spiel oder beim Nachspielen auf.
- **Behoben:** Eine Partie mit unbekanntem Ergebnis konnte unter „Meine Partien auf KGS“ erscheinen.
- **Behoben:** Nicht beendete Partien ließen sich bei laufender Gegnersuche oft nicht öffnen. Fehlt dein
  Gegner, steht das jetzt da, mit „Partie schließen“ (Zurück, Aufgeben, Verlassen).
- **Behoben (Windows, macOS, Linux-Release):** Die Apps vergaßen Einstellungen und Gemerktes nach jedem Neustart.
- Jede beendete Partie wird nur einmal von KGS geholt und bleibt als SGF auf deinem Rechner.
- **KataGo auf der Grafikkarte (Linux-Skriptinstallation, AMD):** 20- bis 30-mal schneller als bisher.
- **„Mit KataGo analysieren“ rechnet sofort**, auch wenn KataGo zuletzt ausgeschaltet war.
- **Meine Partien auf KGS** zeigt, welche Partien ausgewertet sind und wie viele Fehler du gemacht hast.
- **Neu:** Hinweis auf das starke Netz b18, wenn die Grafikkarte rechnet.
- **Aufgeräumt:** Ergebnis schätzen, SGF und Link liegen beim Nachspielen unter „Mehr“.
- **Behoben:** „Link kopieren“ gab für eigene KGS-Partien einen Link, den niemand öffnen konnte.
- „Meine Daten“ einspielen führt Auswertungen, Aufgaben, Lesezeichen und Varianten zusammen. Eigenes geht
  dabei nicht verloren.
- KataGo bleibt für jede KGS-Partie gesperrt, deren Datei kein Endergebnis hat.

## Desktop 0.4.12 (12.12.2026)

Änderungen seit `desktop-v0.4.11`:

- **Behoben:** Der eigene Zug blieb grau, obwohl KGS ihn hatte und die Partie weiterlief - GoTV wartete
  bis zu zwei Minuten auf eine Verbindung, die KGS nie beantwortete. Jetzt nach 5 Sekunden ein neuer Versuch.

## Desktop 0.4.11 (09.12.2026)

Änderungen seit `desktop-v0.4.10`:

- **KataGo fällt auf:** „Mit KataGo analysieren/auswerten“ ist jetzt ein bernsteinfarbener Knopf mit
  zwei kleinen Go-Steinen (Archiv-Dialog, Partiefenster, nach der eigenen Partie). In Classic sah der
  blaue Knopf wie eine Titelleiste aus.
- **Meine Partien auf KGS:** im selben Look, zeigt die 10 jüngsten Partien; „Alle Partien (N)“
  klappt die übrigen direkt dort auf statt das Profil zu öffnen.
- **Behoben:** Zwischen Klick und Brett blitzte kurz die Seite Nachspielen mit Lader und Listen auf -
  jetzt nur „Partie wird geladen …“.

## Desktop 0.4.10 (09.12.2026)

Wichtigste Änderungen seit `desktop-v0.4.9`:

- **Eigene Partien analysieren:** Nachspielen zeigt nach der Anmeldung „Meine Partien auf KGS“ -
  die fünf jüngsten beendeten eigenen Partien; ein Klick öffnet sie direkt mit KataGo (ohne den
  Chat der Partie, der gehört zur KGS-Besprechung). „Alle Partien“ öffnet das eigene Profil.
- **Behoben:** Eine beendete Archivpartie, die als KGS-Besprechung geladen und dann „Lokal
  betrachtet“ wurde, galt als laufend - KataGo und „Züge finden“ waren gesperrt. Laufende,
  vertagte und fortsetzbare Partien bleiben weiter ohne KataGo (Fair Play).
- **Behoben:** Jede neue Partie, in der der Gegner beginnt, zeigte „Partie vertagt“.
- **Neu:** Brett mit zwei Fingern vergrößern (Handy, Tablet); in der eigenen Partie setzt ein
  erster Tipp einen Vorschaustein, der zweite spielt ihn.

## Desktop 0.4.2 (vorbereitet, noch nicht veröffentlicht)

Änderungen seit `desktop-v0.4.1`; die Web-Version hat sie schon (außer KGS-Funktionen).

### KGS
- Alte eigene Partien laden und analysieren; KGS-Besprechungen bearbeiten wie in CGoban
  (Kontrolle, Varianten, Markierungen, im Archiv speichern), „Mit Gegner besprechen“,
  Archivpartien kommentieren, SGF herunterladen.
- Besprechungsänderungen warten auf KGS (keine doppelten Knotennummern), ehrlicher
  Speicherstatus, Ladeanfragen treffen nur die angeforderte Partie.
- „Ergebnis schätzen“ überall, wo eine Partie offen ist (nie in der eigenen laufenden),
  mit Einfluss der Steine und kleinen Steinen als Gebiet wie in CGoban.
- „Jetzt auf KGS“ unter Live: Turnier- und Übertragungspartien nach Raum, auch ohne Stream.
- Beobachten: Spalten (Spieler, Zug, Zuschauer, Brett und Zeit), Suche, Filter (Größe,
  Tempo, nur Turniere), Sortierung; Raum nur bei Turnierpartien; Zeitregel in Worten.
- Uhr größer, im Byo-Yomi rot; grüner Balken beim Spieler am Zug.
- Ranggraph detaillierter (Linie je Rang, Viertelrang-Linien, Zeitraum, Jahre).

### Töne
- Steinklick aus echten Aufnahmen (KaTrain), Countdown aus Uhr-/Schalenklängen,
  Partiebeginn als Gong mit Akkord; je Ton vier Varianten zur Wahl.

### Design
- Warmer Hintergrund; Farbtöne Papier, Gelb, Rot, Blau, Grün für jedes Design; neues Design
  „Classic dunkel“.

### TV, Kalender, Kanäle
- Twitch-Sendepläne von AGA und Yunguseng Dojang, neue Videos der YouTube-Kanäle, Sieger
  der EGF-Grand-Prix-Turniere (auf Wunsch), Turnierarchiv als ZIP.

### Desktop und Sonstiges
- Update-Knopf für die Linux-Skriptinstallation („Nach Updates suchen“).
- „Über GoTV“: Datenquellen und Vorbehalt gegen KI-Training; „Meine Daten“ nennt die
  Einstellungen der Sicherung beim Namen.

### Desktop-App (GNOME, lokal)
- `desktop/goTV_local.py`: ThreadingHTTPServer (nur 127.0.0.1, Port 8788),
  liefert den Desktop-Build aus; /igs-bridge antwortet 501 (Platzhalter)
- KGS-Zugriff über lokalen Proxy `/json-cors/access` (KGS erlaubt CORS nur für
  eine Origin-Whitelist — direkter Zugriff von localhost wurde gemessen: 403);
  Cookies und Long-Polling werden durchgereicht, Origin-Header wird entfernt
- `desktop/launch-gotv`: Health-Check, Server-Start, Browser-Erkennung
  (Chromium-Familie, nativ/Flatpak/Snap), App-Fenster via --app mit eigenem
  Profil unter ~/.local/share/gotv
- `desktop/gotv.desktop`: "Go TV" mit Projekt-Icon und StartupWMClass=gotv
- `desktop/install.sh` / `uninstall.sh`: user-scoped (kein sudo), Desktop-Build
  nach build-desktop/ (getrennt vom Web-Build), saubere Deinstallation

## Unreleased (Go TV fork)

### Phase 0 — Lauffähig auf Node 24
- yarn via corepack: `packageManager: yarn@1.22.22`, Shim `~/.local/bin/yarn`
- node-sass 4.14.1 → `sass` (dart-sass) 1.77.8; SCSS kompiliert unverändert
- `NODE_OPTIONS=--openssl-legacy-provider` in start/build-Scripts (webpack 4, md4 auf OpenSSL 3)

### Phase 2 — Go TV: Live-Top-Partien
- Neuer Navigationspunkt "TV" (NavOption, isValidNav, MainNav-Tab, Main-Branch)
- `src/model/tv.js`: Live-Filter + Sortierung nach Rang des schwächeren Spielers
  (dan vor kyu, Pro vor dan, unranked ans Ende)
- `src/ui/TvScreen.js`: Live-Liste (GameList) mit Filter "Dan only";
  Klick öffnet die bestehende Beobachten-Ansicht (actions.onJoinGame)

### Phase 3 — Turnierkalender
- `public/tv/events.json` (Schema aus Tiger's Mouth, erweitert: id, name,
  date_start/date_end, platform, stream_url, video_id?, sgf_url?, notes?)
- Laden per fetch beim Öffnen des Kalender-Tabs; ungültige Einträge werden
  geloggt und übersprungen
- Gruppen "Live & Today" / "Upcoming" / "Past" (date-fns)
- Offizielle Embed-Player mit Zwei-Klick-Lösung (youtube-nocookie, player.twitch.tv
  mit parent=hostname); Fallback "Extern öffnen" (target=_blank rel=noopener)
- Unit-Tests für Sortierung, Validierung, URL-/Embed-Logik (17 Tests)
- `.eslintrc`: jest-Global `describe` ergänzt

### Phase 4 — Stream-Links im Chat
- `src/util/urls.js`: extract_urls/normalize_url aus Tiger's Mouth portiert
  (youtube.com, youtu.be, twitch.tv) + isStreamUrl
- Chat-Nachrichten (Room- und Game-Chat) zeigen bei Stream-Links zusätzlich
  "Im TV öffnen"; öffnet den Embed im TV-Tab (AppState tvStreamUrl,
  actions.onOpenTvStream/onCloseTvStream)
- autolinker.js bleibt für die Link-Darstellung zuständig; der Button ist additiv
- Unit-Tests für URL-Erkennung (5 Tests)

### Phase 5 — Nachspielen (SGF-Replay)
- `src/model/sgf.js`: SGF-Parser (Port aus Tiger's Mouth sgf.rs), erweitert um
  Varianten, Handicap (HA/AB/AW), Markierungen (LB/TR/SQ/CR/MA), Kommentare,
  Pässe; baut einen GameTree für die bestehende Brett-Komponente
- Fixtures `src/model/__fixtures__/`: AlphaGo-LeeSedol 2016 Spiel 1 (19x19,
  mit Variation), Yasuda-Ito 1840 (3-Steine-Vorgabe), Takao-So 2014 (13x13)
- Replay-Tab "Nachspielen" im TV: Datei-Upload, SGF-Textfeld, sgf_url aus
  events.json ("SGF nachspielen" im Kalender); vor/zurück/Anfang/Ende
  (BoardNav erweitert), Slider, Pfeiltasten, Zugnummer, Gefangene, Kommentare
- CORS-Fehler → klare Meldung, kein Proxy; Replay ohne Server-Interaktion
- Unit-Tests für den Parser (13 Tests)

## v0.3.0
- Challenge creation
- Challenge negotation (by challenger only for now)
- Bigger board on desktop
- Rank graph in user profile (thx Nate Eagle)
- Show accurate captures and time when navigating to past moves
- "Open in GoKibitz" under more menu
- Fix demo games not working
- Feedback dialog

## v0.2.0
- Move to shin.gokgs.com domain, remove API proxy; fixes banning issue
- Support for "Add to Home Screen" on iOS
- Tone down board colors
- Download SGF option
- Open in EidoGo option
- Various other fixes and improvements
- Contributors this release:
    - mikach
    - Paranaix
    - yishn

## v0.1.0
- Initial public release
- Game lists
- Game spectating and chat
- Room chat
- User chat (direct messaging)
- View and edit user details
- Submit challenge proposal (no negotiating)
- Basic game playing
