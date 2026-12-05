# Prüfauftrag: Was kann GoTV noch besser machen? (für DeepSeek)

Stand: 05.12.2026. Gedacht für DeepSeek V3 über Aider (`ai-ds`) im Projektordner,
im Frage-Modus, damit nichts geändert wird:

```bash
cd ~/Projekte/aktiv/shinkgs
ai-ds --read AGENTS.md --read README.md --read docs/neubau-regeln.md
```

In Aider zuerst `/ask` eingeben, dann den Text unten ab „Du bist …“ einfügen.
Dateien, die DeepSeek zusätzlich lesen soll, mit `/read-only <pfad>` dazugeben.

---

Du bist ein erfahrener Produktentwickler und Go-Spieler (Baduk/Weiqi). Analysiere das Projekt
GoTV in diesem Ordner und schlage vor, was man noch verbessern oder einbauen könnte.
**Ändere keine Dateien** und schreibe keinen Code, nur die Analyse.

## Was GoTV ist

GoTV zeigt laufende Go-Turniere mit dem offiziellen YouTube-/Twitch-Player und den Brettern
daneben (OGS und KGS), dazu Turnierkalender, Go-Kanäle, Nachspielen mit KataGo im Browser und
einen inoffiziellen KGS-Client. Web-Version (GitHub Pages, ohne KGS), Desktop-Apps (Tauri:
Windows, macOS, Linux) und eine Linux-Skriptinstallation. Oberfläche: Svelte 5 + TypeScript in
`app/`, lokale Server in `desktop/` (Python und Rust). Status: experimentell, aber recht stabil.
Alles Wichtige steht in `AGENTS.md` (Deutsch) und `README.md`.

## Feste Grenzen - schlage nichts davon vor

- **Fair Play:** keine KI-Hilfe (KataGo) bei laufenden Partien, auch nicht verzögert oder als
  Option. „Ergebnis schätzen“ beim Beobachten (auch in der Brettübersicht/im Mannschaftskampf)
  ist dagegen **erlaubt und gewollt** - keine KI, dieselbe Zählhilfe wie bei KGS/CGoban; sie
  fehlt nur in der eigenen laufenden Partie. Das ist kein Befund.
- Kein eigener Server: alles läuft im Browser, in den lokalen Desktop-Servern oder in
  GitHub Actions. Keine Konten, kein Tracking, keine Werbung.
- KGS liefert ein Brett nur an Zuschauer, und jeder Zuschauer steht namentlich in der
  Zuschauerliste. Deshalb tritt GoTV keiner Partie automatisch bei (die Kacheln mit
  Brettvorschau unter Beobachten wurden deshalb gestrichen). Keine Vorschläge, die viele
  KGS-Partien gleichzeitig beobachten.
- Spielern folgen nur auf KGS; OGS ist nur Quelle für Übertragungen.
- Keine KGS-Vorlesungen/Aufzeichnungen, keine Admin-Funktionen.
- Streams nur über die offiziellen Player, nach Klick (Zwei-Klick-Lösung); kein Scraping,
  kein Re-Streaming.
- Nicht als offizieller KGS-Client auftreten.
- IGS und Fox: blockiert bzw. ohne offene Schnittstelle.
- Zurückgestellt (nicht abgelehnt): Rengo/Simul.

## Was ich wissen will

1. **Funktionen, die Zuschauern von Go-Übertragungen noch fehlen** (Live, Kalender, Kanäle).
2. **Funktionen für Spieler** (KGS-Client, Nachspielen, KataGo, Mannschaftskampf/Go-Bundesliga).
3. **Bedienung:** Was ist für neue Nutzer unklar oder umständlich? Wo fehlt eine Erklärung?
4. **Stabilität und Fehlerquellen:** Stellen im Code, die bei echtem Betrieb brechen könnten
   (KGS-Verbindung, mehrere Fenster, gespeicherter Zustand alter Versionen, Offline).
5. **Reichweite:** Was würde GoTV in der Go-Gemeinde bekannter machen (README, Web-Version,
   Mitmachen, Turnierveranstalter)?
6. **Aufräumen:** Code, der zu groß, doppelt oder schwer wartbar ist (Dateien über 800 Zeilen,
   Funktionen über 50 Zeilen).

## Form der Antwort (auf Deutsch)

- Höchstens 15 Vorschläge, nach Nutzen geordnet, das Wichtigste zuerst.
- Je Vorschlag: **Was** (ein Satz), **Warum** (Nutzen für wen), **Aufwand** (Stunden grob),
  **Risiko**, **betroffene Dateien** (Pfade).
- Kennzeichne bei jeder Aussage über den Code, ob du die Datei **gelesen** hast oder nur
  **vermutest**. Keine Behauptung über Code, den du nicht gesehen hast.
- Prüfe vor jedem Vorschlag, ob es ihn schon gibt (README/AGENTS.md durchsuchen). Schon
  Vorhandenes nicht als neu vorschlagen.
- Keine Vorschläge, die gegen die festen Grenzen oben verstoßen.
- Am Ende: die drei Vorschläge, mit denen du anfangen würdest, und warum.
