# Prüfauftrag: Abnahme von KataGo-Training, Partien fortsetzen und Desktop-Diensten (Codex, DeepSeek)

Stand: 12.12.2026. Ordner: `~/Projekte/aktiv/shinkgs`, Branch `feature/go-tv`.
Geprüft wird alles seit dem letzten Release: `desktop-v0.4.12..ec3e376`.

Den Text ab „Du bist …“ in den prüfenden Agenten einfügen, geöffnet in diesem Ordner.

---

Du bist ein erfahrener Entwickler (TypeScript/Svelte 5, Python, Rust) und prüfst eine Änderung vor der
Veröffentlichung. Deine Aufgabe: **Kann dieser Code so abgenommen und als Desktop 0.4.13 veröffentlicht
werden?** Suche nach Gründen dagegen. Ein knappes „sieht gut aus“ hilft nicht, erfundene Mängel auch nicht.

**Nur lesen.** Ändere keine Dateien, committe und pushe nichts, setze keine Tags.

## Nicht tun

- Nicht `desktop/install.sh` ausführen, den Dienst auf Port 8788 nicht beenden oder neu starten und keine
  GoTV-Fenster schließen: Der Nutzer spielt damit echte KGS-Partien.
- Nicht bei KGS anmelden, nichts von `gokgs.com` oder `files.gokgs.com` abrufen.
- Nicht in `~/.local/share/gotv` schreiben. Für Versuche eigene temporäre Ordner und freie Ports nehmen.

## Umfang

```bash
git log --oneline desktop-v0.4.12..ec3e376
git diff --stat desktop-v0.4.12..ec3e376
git diff desktop-v0.4.12..ec3e376 -- app/src desktop tools .github
```

Lies zuerst in `AGENTS.md` die Abschnitte „Regeln“, „KataGo-Training (12.12.2026)“ und „KataGo auf der
Grafikkarte, direkter Analysestart (12.12.2026)“, danach `docs/plan-katago-2026-12.md`.

| Teil | Dateien |
|---|---|
| Auswertung vieler Partien | `app/src/lib/ui/training/trainingRun.svelte.ts`, `app/src/lib/model/trainingGames.ts` |
| Aufgaben und Wiederholung | `app/src/lib/model/learningMoments.ts`, `app/src/lib/ui/tv/repeatSession.svelte.ts`, `app/src/lib/ui/training/RepeatBoard.svelte` |
| Seite | `app/src/routes/training/+page.svelte`, `app/src/lib/ui/training/*.svelte`, `ownGames.svelte.ts`, `app/src/routes/+layout.svelte` |
| Welches Netz, welche Hardware | `app/src/lib/model/kataGoNet.ts`, `app/src/lib/ui/tv/kataGoNet.svelte.ts`, `app/src/lib/model/gpu.ts` |
| Nicht beendete Partien | `onReceiveServerMessages`, `onLoadGame`, `onLoadedGameJoined`, `_isLoadedGame` in `app/src/lib/model/AppActions.ts`, `session.ts`, `channel.ts`, `app/src/lib/ui/game/GameScreen.svelte` |
| Ein Schlüssel je KGS-Partie | `app/src/lib/model/game/recordKey.ts`, `app/src/routes/nachspielen/+page.svelte`, `applyTree` in `app/src/lib/ui/tv/SgfReplayView.svelte` |
| Sicherung | `app/src/lib/model/Backup.ts`, `app/src/lib/model/savedEvaluations.ts` |
| Dienst (Linux-Skript) | `desktop/goTV_local.py`, `desktop/sgf_store.py`, `desktop/launch-gotv` |
| Dienst (Release-Apps) | `desktop/tauri/gotv-server/src/{lib,proxy,routing,sgf_store}.rs` |

## Was du beantworten sollst

Verfolge die Abläufe im Code, nicht nur die Kommentare. Kommentare und `AGENTS.md` sind Behauptungen, die
du prüfst.

1. **Fair Play (wichtigste Regel).** KataGo darf nie eine laufende, vertagte oder fortsetzbare KGS-Partie
   bewerten. Gibt es einen Weg daran vorbei, über `katago=1`, `recordUrl`, „Zuletzt nachgespielt“,
   „Meine Partien“, die Aufgaben, eine Besprechung oder eine Kopie der Partie, oder über ein SGF auf der
   Platte? Was passiert, wenn der Nutzer eine Partie beginnt, während die Auswertung läuft?
2. **Daten des Nutzers.** Kann ein Update, ein voller `localStorage`, ein zweites Fenster, ein kaputter
   Eintrag oder das Einspielen einer Sicherung Aufgaben, Lesezeichen, Varianten oder Auswertungen löschen
   oder überschreiben? Was passiert mit Einträgen unter dem alten Schlüssel `game:kgs-<id>`?
3. **Ablauf der Auswertung.** Anhalten, Seitenwechsel, Netzwechsel mitten im Lauf, gleichzeitige Analyse
   auf dem Brett, Fehler von KataGo, fehlende oder kaputte SGF, doppelter Klick, zwei Fenster. Bleibt etwas
   hängen, wird etwas doppelt, falsch oder unvollständig gespeichert?
4. **Richtigkeit fürs Lernen.** Stimmt die Seite (Schwarz/Weiß), die Zugnummer (Stellung vor dem Fehler),
   die Einteilung in Eröffnung, Mittelspiel und Endspiel, auch auf 9×9 und 13×13 und bei Vorgabesteinen?
   Ist „typische Partie: zuletzt/davor“ ehrlich gerechnet und beschriftet? Kann ein Spieler falsch belehrt
   werden?
5. **Sicherheit der lokalen Dienste.** `/kgs-sgf/` und `POST /desktop/open-sgf-folder`: Pfade, Schreiben
   auf die Platte, fremde Webseiten, DNS-Rebinding, Starten des Dateimanagers unter Windows, macOS und
   Linux. Ist der feste Port 18788 ein Nachteil? Verhalten sich Python und Rust gleich?
6. **Start der Release-Apps.** Fester Port, kurzes Warten, sonst ein freier: Was passiert bei zwei
   Instanzen, sofortigem Neustart, belegtem Port, besonders unter Windows?
7. **Grafikkarten-Schalter in `launch-gotv`.** Kann GoTV damit auf einem AMD-Rechner gar nicht mehr oder
   mit schwarzem Fenster starten? Reicht der Ausweg `GOTV_GPU=0` für einen normalen Nutzer?
8. **Rückschritte.** „Meine letzten 10 Partien mit KataGo“ wurde entfernt, „Heute üben“ ist umgezogen, drei
   Knöpfe liegen jetzt unter „Mehr“. Ging dabei eine Funktion oder ein Weg verloren, auch in der
   Web-Version ohne KGS und auf Handy und Tablet?
9. **Nicht beendete Partien.** Öffnen, auf den Gegner warten, schließen (Zurück/Aufgeben/Verlassen, X des
   Fensters), auch bei laufender automatischer Gegnersuche: Kann eine geladene Partie mit einem gefundenen
   Gegner verwechselt werden oder umgekehrt? Erfährt KGS jedes Schließen? Was zeigt GoTV, wenn der Gegner
   doch kommt, wieder geht oder die eigene Verbindung abbricht?
10. **Tests.** Welche wichtige Aussage oben ist nicht durch einen Test gedeckt? Welcher Test würde auch mit
   kaputtem Code grün bleiben?

## Nachrechnen

Wenn du Befehle ausführen kannst, lass das laufen und nenne die echten Ergebnisse. Nicht ausgeführt heißt
„nicht geprüft“, nicht „grün“.

```bash
cd app && npm run check && npm run lint && npm test
cd .. && python3 -m unittest tools.test_local_sgf tools.test_launch_gotv tools.test_script_update
cd desktop/tauri && CARGO_TARGET_DIR=$(mktemp -d) nix shell nixpkgs#cargo nixpkgs#rustc nixpkgs#gcc -c cargo test -p gotv-server --locked
```

`npm run build` schreibt nach `app/build/` und ist erlaubt. Einen Verdacht belegst du am besten mit einem
kleinen Versuch außerhalb des Repos.

## Schon gefunden und behoben - prüfe, ob die Behebung stimmt

Aus der ersten Runde (ChatGPT, DeepSeek): „Anhalten“ wartete auf den SGF-Abruf, der auch keine Frist hatte; die
Statistik überschrieb sich zwischen zwei Konten; Partien mit Ergebnis `UNKNOWN` galten als beendet; zwei Netze
mit gleichem Dateinamen galten als dasselbe. Melde hier nur, was noch falsch ist oder neu kaputtging.

## Bekannt, kein Befund

- Den Text der Browserfrage beim X eines Fensters kann eine Seite nicht ändern, und Chromium zeigt sie nur,
  wenn im Fenster schon geklickt wurde.
- Fehlgeschlagene Abrufe merkt GoTV nur für die Sitzung.

- Noch nicht geprüft: echtes KGS-Konto, die Release-Apps unter Windows und macOS, Tablets. Nenne es nur,
  wenn der Code dort aus einem bestimmten Grund scheitern wird.
- Kein Spielmodus gegen KataGo (Entscheidung des Nutzers).
- „Ergebnis schätzen“ bei fremden laufenden Partien ist erlaubt (keine KI).
- Ein SGF, das jemand selbst von einer laufenden Partie besorgt, kann GoTV nicht erkennen.
- `files.gokgs.com/robots.txt` sperrt `/games/` für Crawler. Deshalb nur auf Klick, nur eigene Partien,
  höchstens 20, jede einmal.
- Die Werte des kleinen Netzes schwanken. Neue Texte gibt es nur auf Deutsch und Englisch, andere Sprachen
  zeigen Englisch.
- Die eine Warnung von `npm run check` zu `Modal.svelte` ist alt.

## Antwortformat (auf Deutsch, kurze Sätze)

1. **Urteil in der ersten Zeile:** „Abnehmen“, „Abnehmen mit Auflagen“ oder „Nicht abnehmen“, dazu ein Satz
   warum.
2. **Befunde**, die schlimmsten zuerst, je Befund:
   - Schwere: *blockiert* (Fair Play, Datenverlust, Sicherheit, App startet nicht) / *vorher beheben* /
     *später*
   - Datei und Zeile
   - Auslöser Schritt für Schritt und was der Nutzer dann sieht
   - belegt (Versuch oder Codestelle) oder vermutet
   - kleinster sinnvoller Fix in ein bis zwei Sätzen
3. **Antworten auf die Fragen 1 bis 10**, je ein bis drei Sätze, auch wenn es nichts zu beanstanden gibt:
   Was hast du angesehen, was nicht?
4. **Ausgeführte Befehle** mit Ergebnis.

Stil, Benennung und Umbauwünsche gehören nicht in die Befunde, außer sie verursachen einen Fehler.
