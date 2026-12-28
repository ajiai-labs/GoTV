# Privacy policy

GoTV has no server of its own, no user accounts, no analytics, no tracking and no ads. It does
not collect personal data.

## What stays on your device

Settings, favourites, followed players, your team ("Meine Mannschaft"), replay positions,
variations, bookmarks, KataGo's evaluations, your exercises and training statistics, and the connection report (only the time and kind of each break) are stored in
the browser storage of GoTV (in the desktop apps: the app's own profile folder). If you tick
"Passwort in diesem Browser speichern", your KGS password is stored there as well. "Meine Daten"
can export all of this as a file; nothing is uploaded.

The desktop apps keep finished KGS games they fetched as SGF files in a folder of their own
("Ordner öffnen" under KataGo-Training shows it), so each game is downloaded only once. KataGo runs
on your device; no game is sent anywhere for the analysis.

## Network connections

Like any web request, each connection below shows the other side your IP address and the
browser or app version. GoTV sends no other personal data to these services, except what you
type into KGS yourself.

| Service | When | What |
|---|---|---|
| GitHub (`raw.githubusercontent.com`) | at start and from time to time | downloads the tournament calendar (`events.json`) |
| GitHub (`api.github.com`) | desktop apps: at start and when you check for updates | reads the number of the latest release |
| KGS Go Server (`www.gokgs.com`) | only after you log in | your login name, password, games, moves and chat go to KGS - that is the KGS client. The desktop apps connect through a small server of their own on `127.0.0.1` (your computer only). |
| KGS game archive (`files.gokgs.com`) | desktop apps: only when you click - to analyse a KGS game or to make exercises from your latest games | downloads the game records (SGF) of those games, each once, through the app's own server on `127.0.0.1`; the files are public, no login is sent |
| KataGo project (`media.katagotraining.org`) | only when you click "Herunterladen und verwenden" under "KataGo-Modell" | downloads the strong KataGo model (98 MB), in the desktop apps through the app's own server on `127.0.0.1`; it stays on your device |
| OGS (`online-go.com`) | when a broadcast, tournament or replay shows games played on OGS | reads those games anonymously (no login) |
| Twitch (`api.twitch.tv`) | only when you click "Aktualisieren" on Live or in the calendar | reads the public stream schedules of three Go channels; no login |
| YouTube (`youtube-nocookie.com`), Twitch (`player.twitch.tv`) | only after you click to load a stream, a video or a chat | the official players of YouTube and Twitch; their privacy policies apply from then on |
| Addresses you enter | when you open an SGF file by its address | downloads that file |
| Google Calendar (`calendar.google.com`) | only when you click "In Google Kalender" at a tournament or "In Google Kalender abonnieren" | opens Google Calendar in your browser with the tournament's name, time and notes filled in, or with the address of GoTV's tournament calendar; nothing is saved until you save it there |
| Google Maps (`www.google.com/maps`) | only when you click "Route in Google Maps" at a tournament | opens Google Maps in your browser with the tournament's place as the destination; not your town |

Links in GoTV (tournament pages, results, "open on YouTube/Twitch", downloads) open in your
browser. The Linux script installation additionally asks GitHub for new versions (`git fetch`)
when you check for updates.

"Kalenderdatei (.ics)" is made in GoTV itself and saved on your device. A calendar you subscribe
to ("Alle Turniere in deinem Kalender") is fetched by your calendar app from GitHub
(`raw.githubusercontent.com/…/turniere.ics`), not by GoTV.

The town you enter under "In der Nähe" in the calendar stays in your browser: the list of towns
ships with GoTV, and the distances are worked out on your device.

The privacy policies of these services apply to what they receive: GitHub, KGS, OGS, YouTube
(Google), Google Calendar, Google Maps and Twitch.

## Questions

https://github.com/ajiai-labs/GoTV/issues
