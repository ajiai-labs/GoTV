# Windows-Signatur über die SignPath Foundation – Antrag

Stand 29.11.2026. Anlass: Smart App Control (Windows 11) blockiert die unsignierte GoTV-App auf
dem Notebook des Nutzers ohne „Trotzdem ausführen“. Entscheidung des Nutzers: Weg 1, kostenlose
Signatur über die SignPath Foundation (Herausgeber im Zertifikat: „SignPath Foundation“, nicht
der Klarname). Microsofts Artifact Signing nimmt Einzelentwickler nur aus den USA und Kanada.

Bedingungen gelesen am 29.11.2026 auf https://signpath.org/terms (dort selbst als „Draft“
markiert). Das Antragsformular (https://signpath.org/apply.html) wird per JavaScript geladen und
war automatisch nicht lesbar - die Felder unten sind deshalb die Angaben, die die Bedingungen
verlangen, nicht das Formular selbst.

**Antrag abgeschickt am 29.11.2026** (vom Nutzer, Formular auf signpath.org/apply.html; Name des
Projekts dort: „GoTV – Go broadcasts and KGS client“, Download-URL = README-Abschnitt „Download the
desktop app“, der SignPath Foundation ausdrücklich nennt). Antwort steht aus.

## Schon erledigt (im Repo)

- `CODE_SIGNING_POLICY.md`: Pflichtsatz „Free code signing provided by SignPath.io, certificate
  by SignPath Foundation“, was signiert wird, Rollen (Committers/Reviewers, Approvers),
  Verweis auf die Datenschutzseite, Installation/Deinstallation. Mit Statuszeile „Antrag läuft,
  bis dahin unsigniert“.
- `PRIVACY.md`: alle Netzverbindungen. Der Kurzsatz von SignPath („überträgt nichts ohne Anfrage“)
  stimmt für GoTV nicht ganz - Kalender und Update-Prüfung holen von selbst von GitHub - daher
  eine echte Datenschutzseite (laut Bedingungen erlaubt).
- Der Begriff „Code signing policy“ steht auf den Download-Seiten: README („Download the desktop
  app“), `desktop/tauri/README.md` und im Text jedes neuen Releases (`desktop.yml`).

## Vom Nutzer zu tun

1. **Zwei-Faktor-Anmeldung prüfen** (Pflicht für alle im Team): GitHub-Konto `diebugger-tech`
   → Settings → Password and authentication → „Two-factor authentication“ muss an sein.
   Claude konnte das nicht prüfen (dem Zugang fehlt die Berechtigung). Später auch beim
   SignPath-Konto einschalten.
2. **Eigentümer der Organisation prüfen:** `CODE_SIGNING_POLICY.md` nennt als Approvers die
   „Owners“ von `ajiai-labs`. Sichtbares Mitglied ist `diebugger-tech`.
3. **Antrag stellen:** https://signpath.org/apply.html im Browser öffnen und ausfüllen
   (Angaben unten).
4. Bescheid geben, wenn SignPath antwortet: Zusage oder Rückfragen.

## Angaben für den Antrag

| Feld | Angabe |
|---|---|
| Projekt | GoTV |
| Repository | https://github.com/ajiai-labs/GoTV (öffentlich) |
| Startseite | https://github.com/ajiai-labs/GoTV (README), Web-Version https://ajiai-labs.github.io/GoTV/ |
| Lizenz | MIT (`LICENSE.txt`) |
| Beschreibung | Go-Übertragungen mit Brett neben dem Stream, Turnierkalender, Go-Kanäle, Nachspielen mit KataGo im Browser und ein vollständiger Client für den KGS Go Server. Desktop-App mit Tauri 2 für Windows, macOS und Linux. |
| Download-Seite | https://github.com/ajiai-labs/GoTV/releases/latest |
| Code signing policy | https://github.com/ajiai-labs/GoTV/blob/master/CODE_SIGNING_POLICY.md |
| Privacy policy | https://github.com/ajiai-labs/GoTV/blob/master/PRIVACY.md |
| Build | GitHub Actions, `.github/workflows/desktop.yml`, ausgelöst durch Tag `desktop-vX.Y.Z`; Rust (Tauri 2) + Svelte 5/TypeScript; Installer NSIS (`.exe`) und WiX (`.msi`) |
| Zu signieren | `gotv.exe`, `GoTV-windows-x64-setup.exe`, `GoTV-windows-x64.msi` |
| Bisherige Releases | desktop-v0.1.0 bis desktop-v0.4.2 (24.-29.11.2026) |
| Team | ein Maintainer (`diebugger-tech`, Organisation `ajiai-labs`) |

## Ehrliche Risiken - was zur Ablehnung oder zu Rückfragen führen kann

1. **Bekanntheit:** Für herunterladbare Programme verlangt SignPath „a certain verifiable
   reputation“. GoTV ist zwei Wochen alt, hat 0 Sterne und 0 Forks. Das ist der
   wahrscheinlichste Ablehnungsgrund. Hilft: Nutzer, Sterne, Erwähnungen (z. B. in Go-Foren),
   und ehrlich angeben, dass es aus dem älteren Open-Source-Client Shin KGS (jkk/shinkgs)
   entstanden ist.
2. **KataGo-Netz unter CC0:** Die Bedingungen verlangen eine OSI-Lizenz für alle Bestandteile.
   Das mitgelieferte Netz (g170 b6c96) ist gemeinfrei (CC0), das ist keine OSI-Lizenz, sondern
   ein Verzicht auf Rechte; es sind Daten, kein Programmcode. Falls SignPath fragt: so erklären.
   Alle anderen Teile: MIT, Apache-2.0 (TensorFlow.js), SIL OFL (Schrift), Tauri MIT/Apache.
3. **WebView2:** Tauri nutzt die WebView2-Laufzeit von Microsoft (Teil von Windows 11, der
   Installer lädt sie auf alten Windows-10-Ständen nach). Sie wird nicht mitsigniert.
4. **Der lokale KGS-Proxy entfernt den Origin-Header:** SignPath schließt Werkzeuge aus, die
   Schutzmaßnahmen umgehen. Begründung für Rückfragen: GoTV nutzt den regulären KGS-Endpunkt
   für Programme außerhalb des Browsers (`/json/access`, wie andere KGS-Clients); KGS prüft dort
   den Origin nur, wenn einer gesendet wird. Nachgemessen und dokumentiert in `AGENTS.md`,
   „Proxy-Begründung“.

## Nach der Zusage (Claude baut es ein)

- Im Repo bei GitHub als Secret: SignPath-API-Token; dazu Organisations-ID, Projekt- und
  Signing-Policy-Name aus SignPath.
- `desktop.yml`: die Windows-Dateien unsigniert bauen, über die offizielle SignPath-Action
  einreichen, auf die Freigabe von Hand warten, signierte Dateien hochladen. Offene Frage für
  den Einbau: Smart App Control prüft jede ausführbare Datei, also auch `gotv.exe` IN den
  Installern - die muss signiert sein, bevor NSIS/WiX sie einpacken (Tauri bietet dafür
  `bundle.windows.signCommand`). Aufwand geschätzt ein halber bis ein ganzer Tag.
- Pflicht laut Bedingungen: Produktname „GoTV“ und gleiche Version in allen signierten Dateien
  (setzt Tauri), jede Signatur wird von einem Approver freigegeben.
- Danach in `CODE_SIGNING_POLICY.md` die Statuszeile ändern und in der README „not signed“
  für Windows streichen.
- Auch signiert kann Smart App Control eine ganz neue App eine Zeit lang blockieren, bis Microsoft
  genug Installationen gesehen hat (Berichte in Microsofts Q&A) - das ist keine Garantie.
