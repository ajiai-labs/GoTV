<p align="center">
  <img src="./desktop/icons/png/gotv-512.png" width="240" alt="GoTV app icon: a Go board as a TV screen">
</p>

<h1 align="center">GoTV</h1>

GoTV is a Go TV app: live Go broadcasts with the game board next to the
stream, a tournament calendar, Go channels, game replay with KataGo
analysis, and training from your own games. It runs in the browser, on a tablet,
and as a desktop app for Windows, macOS and Linux, and it is also a full client
for the [KGS Go Server](http://www.gokgs.com/).

<p align="center">
  <a href="https://ajiai-labs.github.io/GoTV/"><b>▶ Open GoTV in your browser</b></a>
  &nbsp;·&nbsp;
  <a href="#download-the-desktop-app"><b>⬇ Download the desktop app</b></a><br>
  <sub>The browser version needs no installation and works on desktop, tablet and phone,
  offline too for games you have opened - everything except KGS, which only answers its
  own website. The desktop app for Windows, macOS and Linux adds KGS: watching,
  playing, chat.</sub>
</p>

## Download the desktop app

| System | Download |
|---|---|
| Windows | [Installer (.exe)](https://github.com/ajiai-labs/GoTV/releases/latest/download/GoTV-windows-x64-setup.exe) · [.msi](https://github.com/ajiai-labs/GoTV/releases/latest/download/GoTV-windows-x64.msi) |
| macOS (Apple Silicon and Intel) | [.dmg](https://github.com/ajiai-labs/GoTV/releases/latest/download/GoTV-macos-universal.dmg) |
| Linux | [AppImage](https://github.com/ajiai-labs/GoTV/releases/latest/download/GoTV-linux-x86_64.AppImage) · [.deb](https://github.com/ajiai-labs/GoTV/releases/latest/download/GoTV-linux-amd64.deb) |

GoTV is still **experimental**: the worst bugs are fixed and it runs fairly stable, but
expect rough edges - please report them as an issue.

The apps are free and not signed yet, so Windows and macOS warn on the first start:

- **Windows:** "Windows protected your PC" → **More info → Run anyway**.
- **macOS:** in the Finder **right-click GoTV → Open → Open** (or *System Settings → Privacy &
  Security → Open Anyway*). The macOS app is untested - there is no Mac here; reports welcome.

Details for every system: [`desktop/tauri/README.md`](desktop/tauri/README.md). Code signing of the
Windows apps (applied for): free code signing provided by [SignPath.io](https://about.signpath.io),
certificate by [SignPath Foundation](https://signpath.org) -
[Code signing policy](CODE_SIGNING_POLICY.md) · [Privacy policy](PRIVACY.md). All versions:
[Releases](https://github.com/ajiai-labs/GoTV/releases). iPad and iPhone: use the
browser version and "Add to Home Screen" (Apple allows no apps outside the App
Store). On Linux the script install below works as well.

**Look and language:** the designs Modern and Classic, each light and dark, five background
tones and three fonts; German and English plus nine machine-translated languages - all in the
settings. GoTV is built with Svelte 5 + TypeScript (`app/`).

**Desktop downloads and updates:** the files above always point to the latest
release. A new release is built only when a version tag `desktop-vX.Y.Z` is pushed
(`.github/workflows/desktop.yml`), so the desktop apps can be behind the browser
version, which updates with every change on `master`. From version 0.3.0 the desktop
app says at start when a newer version is out ("Update herunterladen" opens the
download); "Einstellungen → Über GoTV" shows the version and checks by hand.

**Stones missing on the board? Fixed in 0.4.17.** In the Linux app (`.deb` and AppImage),
in Safari and on the iPad some stones were not drawn, most visibly at the start of a
handicap game; the position itself was always right. If you use the Linux app in version
0.4.16 or older, please download the new version above. The browser version is already up
to date. What changed in each version: [CHANGELOG.md](CHANGELOG.md) (in German).

## What GoTV does

- **Live:** tournaments that are running right now - with the official
  YouTube/Twitch player where a stream exists, and with the game boards
  next to it. Tournaments without a stream are listed by their boards.
- **Boards from KGS and OGS:** KGS broadcast games (after login) and games
  on [online-go.com](https://online-go.com) (no account needed). OGS moves,
  clocks and chat arrive in real time; each board is labelled KGS or OGS.
- **Follows a match by itself:** name the OGS players of an event, or paste
  one OGS game link at the card ("OGS-Partielink zuordnen") - after each
  game the next game of the same players appears automatically. For the
  Speed Go Championship GoTV knows the players' OGS accounts, so the board
  appears next to the stream as soon as a game starts.
- **Several boards at once:** a team match shows small live boards with
  players, ranks and move number; a click brings one up next to the stream.
- **Jetzt auf KGS:** running KGS tournament games and games KGS broadcasts appear
  on Live grouped by room - also without a calendar entry or stream; a room's games
  go to the board overview with one click.
- **Kinomodus:** stream and board fill the window side by side, with an
  adjustable split and a collapsible chat. The split between stream and board
  can be dragged in the normal view too.
- **Brett-Verzögerung:** delay the boards by 0-120 s (slider or ±5 s
  buttons) so moves never get ahead of the video commentary; GoTV
  remembers the delay per channel. Or let GoTV measure it: click **"Im Video
  jetzt: Zug N"** the moment the stream shows that move, and the delay is set
  to the time between. If the video lags more than one move, "Anderer Zug …"
  offers the last five moves to choose from.
- **Watch without a KGS login:** Live, Kalender, Kanäle and Nachspielen work
  without an account; KGS (Beobachten, Spielen, Chat) asks for the login.
- **Playing on KGS:** challenges, your own games with clocks, undo, scoring -
  and, new in GoTV, **automatic opponent selection** ("Automatische Gegnerwahl",
  as in CGoban: humans/bots, ranked/free, speed, max. rank difference). Resigning
  asks once more, so a mistaken tap on the tablet does not end the game. The
  edge between board and side column can be dragged to make the board bigger.
  While a board is open (own game, watching, replay) the menu bar is hidden, as
  in a separate game window; the small GoTV logo leads back. Leaving your own
  running game asks first: back to the game, resign or leave.
- **Games in their own windows, as in CGoban:** a clicked game opens in a window of
  its own (an open one comes to the front); the main window keeps lists and chats.
  Your own game opens in its own window too, also when it starts by itself
  (automatch, accepted challenge). All windows share one KGS connection - a second
  tab says where KGS runs. The board grows with the window, as in CGoban.
- **Brettübersicht (board overview, team matches):** up to six games in one calm
  window apart from your own game - see [below](#brettübersicht-board-overview).
- **Stones like a real set:** white like clam shell (muted ivory with fine
  growth lines, every stone different), black like matte slate; white is
  drawn 2 % smaller, as in real Go sets, because light stones look bigger.
- **Watching, as in CGoban:** "Ergebnis schätzen" (score estimate - random
  playouts together with the influence of the stones, no AI; territory shown as
  small stones as in CGoban; wherever a game is open - watched games, the board
  overview, TV boards, reviews, Nachspielen - but never in your own running game),
  "Lokal betrachten" (a copy to step through on your own; KataGo stays off while
  the game runs on KGS) and "Spiel kopieren in …" (into one of your rooms).
- **Finding a game to watch:** Beobachten lists the games in columns - players,
  move, observers, board and time ("19×19 · 30 Min. + 5×30 Sek. · Japanisch") -
  with a search for players and rooms, filters for board size, pace and tournament
  games, and sorting by strength, observers or "just started". The room is shown
  for tournament games. A ★ marks players you follow. Clicking a running game
  opens it as an observer. Finished games lead to replay or to the player's archive.
- **The clock:** big digits, red once the main time is over (byo-yomi), a green bar
  on the player to move.
- **Sounds while playing:** a stone click on every move, a sound when your game
  starts, a tick for each of the last 10 seconds on your clock and a sound for a
  chat message to you - so you hear it away from the screen. Each comes in four
  variants (e.g. stone on a kaya, thick or table board; gong, singing bowl, bass
  pulse) and can be switched off in the settings.
- **Designs:** Modern and Classic, each light and dark, in five background tones
  (warm paper, yellow, red, blue, green), and the font (Noto Sans, Bricolage or
  the classic Tahoma) - chosen in the settings.
- **Changed challenge terms:** if the challenge's creator answers with other
  terms, GoTV shows them with the changes highlighted to accept or decline.
- **Unfinished and archived games:** all unfinished games of yours are listed
  as in CGoban, games whose opponent is waiting first and in bold; "Auf KGS
  fortsetzen" loads one into a room and KGS lets your opponent know. While nobody
  comes, GoTV says who it waits for, and "Partie schließen" offers: back, resign
  or leave. A finished game from a player's archive opens in Nachspielen ("Mit
  KataGo analysieren"), or as a KGS review with chat ("Auf KGS besprechen");
  "SGF herunterladen" saves the file from the KGS archive,
  and "Spiel kommentieren" gives it a short comment, listed under
  "Kommentierte Spiele" in the profile.
- **KGS reviews as in CGoban:** whoever has the control places stones,
  variations and marks (triangle, square, circle, cross, letters) and moves
  through the game for everyone in the review; the owner gives the control to
  someone else, takes it back and saves the review in the KGS archive. After
  your own game, "Mit Gegner besprechen" turns it into a review with your
  opponent.
- **KGS community:** friends, ignore and fan lists, messages for offline
  players and your mailbox, "Keine Unterhaltungen" (decline private chats),
  creating a room and the KGS server statistics. A player's rank graph shows the
  daily ups and downs with a line for every rank, as in CGoban.
- **Player statistics:** the "Statistik" tab of a profile counts the KGS archive -
  wins and losses in all, by colour, against stronger/equal/weaker players, ranked
  or not, by board size, pace and how games ended, and the last ten results.
- **KataGo-Training (learn from your own games):** one click lets KataGo go through
  your latest 5, 10 or 20 finished KGS games. Your costliest mistakes become
  exercises, and the page shows where your points go -
  see [below](#katago-training).
- **Connection report:** Settings → "Verbindung zu KGS" shows how often KGS ended
  the session today and in the last 7 days, and why (time and kind only, kept in
  this browser). After a KGS-side "Internal error" GoTV logs in again by itself if
  the password is saved.
- **Follow KGS players:** "Folgen" in a player's profile; "Gefolgte Spieler"
  shows who plays right now with a link to the game, and GoTV notifies you
  when one starts a game (while GoTV is open). Favourite KGS rooms are joined
  automatically after login.
- **After your own game:** "Mit KataGo auswerten" opens it in Nachspielen with
  KataGo on, "Meine Fehler üben" finds your three costliest mistakes and starts with
  the first one as an exercise - only once the game is over, never during a game.
- **Your own KGS games in Nachspielen (desktop apps):** after login, "Meine
  Partien auf KGS" lists your ten latest finished games ("Alle Partien" opens the
  rest); a click starts the analysis right away. Evaluated games are marked with the
  number of your mistakes. The players' chat stays with the KGS review ("Auf KGS
  besprechen" in the profile).
- **Share a game:** "Link kopieren" in Nachspielen gives a link that opens the
  same game at the same move in the browser version.
- **Languages:** German and English, plus machine translations (not yet proofread)
  into French, Spanish, Italian, Polish, Russian, Ukrainian, Japanese, Chinese
  (simplified) and Korean - a missing text shows in English. "System default"
  follows the browser's language; any language can be chosen in the settings.
  Corrections by native speakers are welcome as pull requests
  (`app/src/lib/i18n/<code>/`).
- **The livestream goes on:** go to another page and it continues in a small window that
  can be moved, resized and closed, with the broadcast's board beside the video (with the
  card's delay); "Zurück zum Stream" puts it back into its card without starting again.
- **Kalender** and **Nachspielen:** a tournament calendar that refreshes
  daily (DGoB, EGF Grand Prix, the Twitch schedules of the EGF, the AGA and
  Yunguseng Dojang, and the Speed Go Championship bracket, whose OGS games are
  linked automatically) - "Aktualisieren" gets new dates at once, the Twitch schedules
  straight from Twitch -, and SGF replay move by move - including the finished OGS
  games of tournaments from the last three months. A finished Grand Prix
  tournament names its winner - only on request, so replaying spoils nothing.
- **Tournament archive:** "Alle Partien herunterladen (ZIP)" saves all finished
  OGS games of a calendar tournament as SGF files with a list of the games.
- **In any browser, also on a tablet:** https://ajiai-labs.github.io/GoTV/
  (open it and choose "Add to home screen"). This web version has
  everything except KGS boards, KGS chat and the KGS login - KGS answers
  only its own website; for those, use the desktop app below.
- **Whole-game review:** "Ganze Partie auswerten" draws the win-chance
  curve of the game and lists the game-deciding mistakes, checked with a
  KataGo search; a click jumps to the position before the mistake.
  **"Fehler als Aufgaben üben"** turns them into exercises: GoTV shows the
  position before each mistake without KataGo's suggestions, you place a move,
  and KataGo judges it against the game's move and its own.
- **KataGo analysis in the browser:** while replaying, switch on
  "KataGo-Analyse" for the win chance, the score and KataGo's five best
  moves on the board, and how the game's move compares ("Die Partie
  spielte F3: laut KataGo 1,2 Punkte schlechter als C17"). It runs on the graphics
  card (WebGPU) or the processor (WASM), on any device and without a server; the
  panel says which. It takes graphics memory only while it is needed and frees it shortly after. The strong b18 model comes with one click in the desktop apps ("KataGo-Modell"), in the web version from a file - GoTV
  recommends it only where a graphics card computes. More tools: territory map, "Zug
  bewerten", search in one region, "Wo gehen die Punkte verloren?" and a game tree.
  Engine: [Web KaTrain](https://github.com/Sir-Teo/web-katrain)
  (MIT), see `public/katago/NOTICE.txt`.
- **Go lernen (learn Go):** a course for people who have never played, young or old -
  28 short tasks on 7×7, 9×9 and 13×13: liberties and capturing, connecting and ko, life
  and death, territory and counting, influence. You place a stone, White answers, and one
  sentence says why the move was good or bad. Life and death is worked out exactly, so
  no reason is a guess; KataGo shows territory and influence. The GoTV mascot stands
  beside the board and says it. No login, also in the browser version and offline. Know
  the rules already? Settings → "Menü-Anordnung" hides it from the menu.
- **One analysis tool you size yourself:** KataGo's suggestions and the game tree stand
  side by side in one box. Pull the **grip ↕** below the tree and the whole box grows with
  it, as far down as you like; pull the **divider ↔** to share the width between list and
  tree, and the one beside the board to make the board bigger. GoTV remembers all three.
  It is the same tool everywhere - in Nachspielen and behind "Analyse" in an exercise of
  KataGo-Training. *For contributors: this is a core feature of the interface. Please do not
  remove, hide or limit the grips when changing the layout; tests in
  `GameTreeView.svelte.test.ts` and `SgfReplayView.svelte.test.ts` guard the grip ↕.*
- **Nachspielen, your way:** click the board to try your own moves (a side
  line; "Zurück zur Partie" returns), lay KataGo's expected line as a
  variation (a click on its move in the list) and step through it, switch between game
  and variations where they part, delete a variation, keep variations
  for next time and save everything as an SGF file ("Als SGF speichern"), continue a game where you stopped,
  and set bookmarks with a note. The result stays hidden until the game's
  last move.
- **Offline on the tablet:** the web version keeps itself and KataGo on the
  device. Without a connection you can still open it, replay games you
  have opened before (also tournament games) and analyse them with KataGo.
- **Meine Daten:** save stars, replays (with bookmarks and variations) and
  settings as one file and load it on another device - desktop to tablet
  and back. Loading only adds; nothing already there is deleted.
- **Mein GoTV:** star channels and tournaments (☆). Starred channels sit at
  the top of the Kanäle tab; at the top of Live, "Mein GoTV" lists what is
  on now and what comes next, with an optional browser reminder ten
  minutes before (while GoTV is open). Stars stay in this browser.
- **Kanäle:** internet channels of players (e.g. JuppTube) and of
  federations and tournaments, kept apart from the tournament calendar.
  A channel with fixed weekly air times shows them, is marked "läuft
  gerade (geplant)" while one runs, and is then also named under Live.
  A week plan shows all fixed air times; each channel links straight to
  its live page on YouTube/Twitch (chat, likes), and Twitch chats can be
  opened inside GoTV. "Neue Videos der Kanäle" lists the newest videos of the
  YouTube channels - round recordings, lectures, announced live streams - from
  the channels' official feeds, playable inside GoTV.

Streams are embedded only through the official players, and only after a
click (two-click solution).

## Screenshots

**Live** - a broadcast with the official player and the board next to it (here the
example: the EGF channel and the bundled EM 2026 final), design "Modern":

<img src="./docs/screenshots/app/live.png" width="800" alt="Live: Twitch player of the EGF next to the board of the EM 2026 final">

**Nachspielen with KataGo** - win chance, score and the five best moves on the
board, clam shell and slate stones, design "Modern dunkel":

<img src="./docs/screenshots/app/nachspielen-katago.png" width="800" alt="Replay of the EM 2026 final at move 88 with KataGo's five best moves">

**KataGo-Training** - what is due today, the KataGo model, where your points go and all
exercises (for the picture, the five games Lee Sedol – AlphaGo 2016 imported as "my games"):

<img src="./docs/screenshots/app/training.png" width="800" alt="KataGo training: exercises due, model choice, points lost by part of the game and game by game, list of exercises">

**An exercise** - the position before the mistake. After your move KataGo compares it with
the game move and, once you ask for the solution, its own best move; then "Got it" or
"Repeat later":

<img src="./docs/screenshots/app/training-aufgabe.png" width="800" alt="Exercise on the board: your move, the game move and KataGo's best move with win chance and points, buttons Got it and Repeat later">

**Go lernen** - the course for beginners: five chapters, your progress, "Go on learning":

<img src="./docs/screenshots/app/lernen.png" width="800" alt="Learn Go overview with the mascot, 9 of 28 tasks done and the chapters">

**A task** - you capture, White's stone comes off, and the mascot says why:

<img src="./docs/screenshots/app/lernen-aufgabe.png" width="800" alt="Learn Go task on a 7x7 board: the white stone is captured, the mascot explains in a speech bubble">

**Kalender** - tournaments as a month sheet (or a list by region), ▶ marks games to
replay; background tone "Warmes Papier":

<img src="./docs/screenshots/app/kalender.png" width="800" alt="Calendar month November 2026 with tournaments as bars">

**In der Nähe** (near you): enter your town and see the tournaments on site by distance, for 3 or 6 months
or the whole year, each with a link to the way there in Google Maps. Your town stays in your browser.

**Kanäle** - week plan of fixed air times and the newest videos of the channels,
design "Classic":

<img src="./docs/screenshots/app/kanaele-classic.png" width="800" alt="Channels page with week plan in the Classic design">

**Beobachten** - running KGS games in columns with search, filters and sorting (names
from the practice server `tools/fake_kgs.py`):

<img src="./docs/screenshots/app/beobachten.png" width="800" alt="Watch page: game list in columns with filters for size, tournaments and sorting">

**Brettübersicht** - several games in one window, e.g. a Go-Bundesliga team match (names
and positions made up for the picture):

<img src="./docs/screenshots/app/brettuebersicht.png" width="800" alt="Board overview with three live KGS games">

**Einstellungen** - menu order, sounds while playing (four variants each to choose from
and listen to) and the team for match days; further down designs, tones and fonts:

<img src="./docs/screenshots/app/einstellungen.png" width="800" alt="Settings: menu order, sounds while playing and team">

## KataGo-Training

Nachspielen is for one game, KataGo-Training for learning over many of your own. It needs
the desktop app (the games come from your KGS archive); positions you kept while replaying
can be practised in the browser version too.

1. **Make exercises:** choose 5, 10 or 20 games and click "Aufgaben aus meinen Partien
   erstellen". KataGo looks for your mistakes; the costliest become exercises, at most
   three per game. Nothing starts by itself, each game is fetched and evaluated once, and
   you can stop at any time. Later the button says "2 neue Partien auswerten".
2. **Practise:** choose on the left, solve on the right. The list shows your games with
   their exercises and how far you are ("1 von 3 sitzt"; each one new, tried, to repeat or
   done). A click puts the position on the small board beside it; without a choice, what is
   due is there. Drag the ↔ beside or the ↕ below the board to make it bigger or smaller.
   "Brett vergrößern" goes on at the same point on the big board. You see the position before your mistake and look for
   a better move; up to one point behind KataGo's best counts as a hit. Only your first
   answer counts - after it the board stays open like a lab: try more moves, play a line
   with both colours, compare "Dein Zug", "Partie" and "KataGo" move by move, open
   "Analyse" for KataGo's full view. "Ganze Partie analysieren" opens the whole game.
3. **Decide:** after your answer it goes on only with "Sitzt" (done, it does not come
   again - the list still has it) or "Später wiederholen" (comes back soon).
4. **Imported games:** SGF files from OGS, Fox or the club – or another player's KGS game
   as study material – go through the same evaluation ("Importierte Partien"). Your own
   count in your statistics, study material only gives exercises.
5. **See where your points go:** by part of the game, and per game in the list, with the loss of a
   typical game lately against before.

6. **Practise counting:** "Zählen" beside the parts of the game shows three places from one of your finished games
   (or a classic one). You say who is ahead and by how many points, then KataGo shows its
   value and the territory, and GoTV how far off you were. Works in the browser version too.

**Tip:** with a graphics card, get the strong b18 model first ("KataGo-Modell" → "Herunterladen und verwenden"). On
the processor stay with the small one. "Ordner öffnen" shows the fetched games as SGF files;
GoTV never deletes anything there.

**Fair play:** KataGo never looks at a game that still runs or can be resumed, and your own
game ends a running evaluation at once.

## Brettübersicht (board overview)

For a team match (e.g. the Go-Bundesliga, four boards on KGS) or any games you want to
follow side by side - in a window of its own, so your own game stays undisturbed.

- **Bring games in:** in *Beobachten* tick **"Partien in die Brettübersicht holen"** -
  while it is ticked, every game you click goes to the overview. Or use **"Zur
  Brettübersicht"** in a watched game's *Mehr* menu, or in a player's profile when the
  player is playing right now (e.g. a team mate).
- **Fills the window:** one board alone, two side by side, three or four two by two,
  five or six three by two; the
  boards grow and shrink with the window. Each board shows the latest position, the
  last move, both players and the move number - and the result once the game is over.
- **One board big:** a click on a board shows it with the full game screen (players,
  clocks, move navigation, chat, observers, more menu), **"‹ Alle Bretter"** or Esc goes
  back. **"Eigenes Fenster"** moves it to a window of its own.
- **Your own game** shows first, framed ("Deine Partie") - a click brings back your game
  window, you play only there. Untick "Eigene Partie zeigen" if it distracts you.
- **Calm:** new moves never bring the window to the front, and the boards make no stone
  sounds. No analysis anywhere - outside help during a team match is not allowed.
- **Remove:** × takes one board off, **"Alle entfernen"** all of them; closing the window
  ends the overview - the next game you bring in starts an empty one. Logging out of KGS
  closes it too.
- **Match day:** with "Meine Mannschaft" on, the top of the overview shows the team score
  ("Mannschaft 2 : 1 · 1 Partie läuft"); afterwards "beendete Partien speichern (ZIP)" saves the
  finished games as SGF files with a list of the results - never a game that still runs.
- Up to six boards (a team of four in the Go-Bundesliga, a tournament broadcast with
  several boards); with all six taken, a clicked game opens in its own window and
  *Beobachten* says why.

### Meine Mannschaft (match day)

A Go-Bundesliga team is four personal KGS accounts - yours and your three mates'.
Settings → **"Meine Mannschaft"**:

1. Tick **"Mannschaftsfunktion aktivieren"**.
2. Take players in: click a challenge under *Spielen* → "NAME in meine Mannschaft
   aufnehmen", or click any name (profile) → "In meine Mannschaft aufnehmen". Mates
   who are not online go in by hand. Four names, yours included.
3. On match day tick **"Spieltag"** (it holds for that day only). Every game a mate
   starts comes into the board overview by itself; if the overview is closed, one
   click on the notice at the top brings them in. This happens only while you are
   logged in with one of the four names - with another account of yours nothing
   moves.

## KGS client

Logged in to KGS, GoTV is a complete KGS client: game lists, watching games with
chat, room chat, direct messages, user details, challenges (create, propose,
negotiate, changed terms), automatic opponent selection, resuming unfinished games,
games in their own windows and the board overview,
playing, score estimate, local copies, copying a game into a room, friend/ignore/fan
lists, messages and mailbox, declining private chats, creating rooms and server
statistics, KGS reviews with control, marks and saving in the archive, comments on
archive games and SGF download, player statistics from the archive, a team for match
days and a connection report. Not available: rengo/simul, recorded KGS lectures (the KGS interface
GoTV uses carries no sound for them) and admin tools.

## Rebuilt interface (Svelte 5)

Until 25.11.2026 GoTV ran on the React app taken over from Shin KGS. It has been
rebuilt in [`app/`](app/) with Svelte 5, SvelteKit and TypeScript, with every
function of the old app; the old app has been removed. How it went:
[`docs/umbau-svelte.md`](docs/umbau-svelte.md), developer notes:
[`app/README.md`](app/README.md).

## Contributing

Pull requests are welcome at [ajiai-labs/GoTV](https://github.com/ajiai-labs/GoTV).
The easiest start is a calendar entry or a channel in `public/tv/events.json` - see
"Events eintragen" below. Every pull request runs the full CI (type check, lint,
tests in Chromium and WebKit, build, the Python tools and the desktop server).

## Desktop-Installation (Linux, GNOME)

**Linux only** (tested on Ubuntu/GNOME); on other systems use the
[web version](https://ajiai-labs.github.io/GoTV/). GoTV can be installed
as a local desktop app: a Go-board-themed icon in the app grid opens the
login screen in its own window (no browser chrome).

Prerequisites:

- Node.js 20 or newer (npm comes with it)
- Python 3 (standard library only), `curl`
- A Chromium-family browser (chromium, google-chrome, brave or
  microsoft-edge; native, Flatpak or Snap are all detected automatically).
  With an AMD card KataGo runs on it; `GOTV_GPU=1` tries it with another card,
  `GOTV_GPU=0` switches it off (close all GoTV windows first)
- `inkscape` or ImageMagick (`convert`/`magick`), only if you need to
  regenerate `desktop/icons/png/` from `desktop/icons/gotv.svg` - the
  rendered PNGs are committed, so a plain install doesn't need either

### Quick start: GoTV on your Linux desktop

<img src="./desktop/icons/png/gotv-64.png" width="48" align="right" alt="GoTV icon">

You need Node.js 20 or newer, Python 3 and curl. The installer runs
`npm ci` in `app/` itself.

```bash
git clone https://github.com/ajiai-labs/GoTV.git
cd GoTV
sh desktop/install.sh
```

That installs the app for your user only (no sudo). Open the app grid
(Super key), type "GoTV" and start it. Right-click the icon in the dock
and choose "Pin to Dash" / "Zu Favoriten hinzufügen" to keep it there.

The icon comes from `desktop/icons/gotv.svg`; the rendered sizes are in
`desktop/icons/png/`.

### Icon on the desktop itself

To start GoTV from an icon on the desktop surface, copy the installed
launcher there and allow it to run:

```
cp ~/.local/share/applications/gotv.desktop "$(xdg-user-dir DESKTOP)/"
chmod +x "$(xdg-user-dir DESKTOP)/gotv.desktop"
gio set "$(xdg-user-dir DESKTOP)/gotv.desktop" metadata::trusted true
```

The last line does the same as right-click → "Allow Launching" /
"Starten erlauben". Desktop icons need a desktop that shows them: Ubuntu
does out of the box (Desktop Icons NG); plain GNOME does not - use the
app grid or the dock there. Run `sh desktop/install.sh` first, the
launcher file does not exist before.

### Details

Install (no sudo, user-scoped only):

```
sh desktop/install.sh
```

Then launch "GoTV" from the app grid. The installer builds the app
(`app/`, `VITE_API_URL=/json/access`). The app serves the production
build from `build-desktop/` on `127.0.0.1:8788` only; KGS traffic is proxied
through the local server at `/json/access` (KGS only allows a whitelist
of CORS origins, so direct browser access from localhost is rejected).

Uninstall:

```
sh desktop/uninstall.sh
```

Browser profile and server log live in `~/.local/share/gotv/` and are left
in place by the uninstaller. `kgs-protocol.log` there lists every request to KGS and
every answer, one line each (type and channel - never a password, of chat lines and
other texts only the length), to find out what led to a lost connection. `partien/` holds
the finished KGS games GoTV fetched, as SGF files.
`server.log` holds only errors, starts and restarts of the local server, each with date and
time (successful requests are left out); above 1 MB it moves to `server.log.1`, so it never
takes more than 2 MB. `kgs-protocol.log` is capped the same way at 5 MB.

Updating: GoTV looks for new commits on GitHub at start and every hour and says so
in a one-line notice ("Update verfügbar: GoTV 0.4.1+45 · 2 neue Funktionen"). Under
Einstellungen → "Über GoTV" you see your version ("0.4.1+40" = 40 changes after release
0.4.1, with date and commit), the new one and what is new; "Jetzt aktualisieren" pulls
and reinstalls (`git pull --ff-only` and `desktop/install.sh`, run by the local GoTV
service; not with changes of your own in the GoTV folder) and shows the steps as a bar.
While your own KGS game runs, GoTV neither updates nor restarts nor reloads - the
connection to KGS stays. By hand: `git pull` and `sh desktop/install.sh`.

### Fehlerbehebung

- **Icon fehlt in der App-Auswahl:** `sh desktop/install.sh` erneut
  ausführen, dann `gtk-update-icon-cache -f -t ~/.local/share/icons/hicolor`
  (macht `install.sh` bereits selbst, falls vorhanden) - hilft das nicht,
  einmal ab- und wieder anmelden (manche Desktop-Umgebungen aktualisieren
  die Icon-Auswahl sonst nicht sofort).
- **Desktop-App zeigt einen alten Stand:** `sh desktop/install.sh` erneut
  ausführen - baut `build-desktop/` neu und aktualisiert Icon/Launcher.

## Events eintragen

The GoTV calendar (`public/tv/events.json`) is loaded from
[`ajiai-labs/GoTV`](https://github.com/ajiai-labs/GoTV) on
GitHub first, falling back to the bundled local copy when offline or
unreachable (`fetchTvEvents()` in `app/src/lib/model/tv.ts`, cached for an hour).
To add or update an event, edit `public/tv/events.json` in this repo and
open a pull request.

Each entry:

| Field | Required | Description |
|---|---|---|
| `id` | yes | Stable, unique string (used as the React key). |
| `name` | yes | Event name shown in the calendar. |
| `date_start` | yes | `YYYY-MM-DD`. The event is "live" from the start of this day. |
| `date_end` | no | `YYYY-MM-DD`. Defaults to `date_start` for single-day events. |
| `platform` | yes | `"youtube"`, `"twitch"`, or `"other"` (link only, no embed). |
| `stream_url` | yes | Channel or video page; used for "Extern öffnen" and as a fallback embed source. |
| `video_id` | no | A specific YouTube or Twitch video id - embeds that exact recording and wins over everything else. |
| `channel` | no | `{"platform": "youtube"\|"twitch", "id": "..."}`. Used only while the event is live (today) and no `video_id` is set, to embed whatever that channel is currently streaming. YouTube needs the channel *id* (`UC...`), not the `@handle`; Twitch takes the channel login. |
| `sgf_url` | no | Link to a recorded SGF. Shows a "SGF nachspielen" shortcut and keeps the event from disappearing after 14 days (see below). |
| `notes` | no | Short free-text shown under the name. |
| `start` | no | Exact start time (ISO 8601 with offset). The event then counts as live from 15 minutes before until `duration_minutes` after (default 240). |
| `kgs_room` / `kgs_players` | no | KGS room name and/or KGS player names whose broadcast games belong to this event. |
| `ogs_game_id` | no | Number of one game on online-go.com (`https://online-go.com/game/<id>`) to show as the board. |
| `ogs_players` | no | OGS user names of the players. The board is the game between exactly these players that started during the event; a series moves on to the next game by itself. |
| `ogs_game_ids` | no | Numbers of finished OGS games of this event (e.g. from the tournament page), for replay when the players' OGS names are unknown. |

Finished OGS games of an event (`ogs_game_ids`, or found through
`ogs_players`) can be replayed: "Partien nachspielen" on the card, and
"Turnierpartien der letzten 3 Monate" in the Nachspielen tab. The list
shows players and start time only - no results, nothing is spoiled.

An event appears under **Live** while it runs and there is something to
watch: a YouTube/Twitch stream, a linked board (`kgs_*`/`ogs_*`), or both.
An event with neither stays in the calendar only.

Example entry for a tournament broadcast on a known channel, embedding
whatever that channel streams while the event is live:

```json
{
  "id": "example-cup-2027",
  "name": "Example Cup 2027",
  "date_start": "2027-03-01",
  "date_end": "2027-03-03",
  "platform": "youtube",
  "stream_url": "https://www.youtube.com/@ExampleGoChannel",
  "channel": { "platform": "youtube", "id": "UCxxxxxxxxxxxxxxxxxxxxxx" },
  "notes": "Example only - replace with a real, confirmed broadcast."
}
```

Past events are shown for 14 days after they end, then dropped from the
calendar - unless they have a `video_id` or `sgf_url`, in which case they
move to an "Archiv" section instead of disappearing.

### Kanäle eintragen

Alongside the date-bound events above, `public/tv/events.json` has a
second, standing list: `channels`. A channel has no event date - it
always shows up in the "Kanäle" tab, apart from the tournament calendar:
players' channels under "Spieler", the rest under "Verbände und
Turniere".

Each entry:

| Field | Required | Description |
|---|---|---|
| `id` | yes | Stable, unique string (used as the React key). |
| `name` | yes | Channel name shown in the Kanäle tab. |
| `platform` | yes | `"youtube"` or `"twitch"` (no `"other"` - both need a known, official embed shape). |
| `url` | yes | The channel's page; used for "Extern öffnen" and as the starting point to find a YouTube `channel_id` (see below). |
| `channel_id` | yes | YouTube: the `UC...` channel id, *not* the `@handle`. Twitch: the channel login (the last path segment of its URL). |
| `notes` | no | Short free-text shown under the name. |
| `kind` | no | `"player"` for a player's own channel; `"organization"` (the default) for federations and tournaments. |
| `schedule` | no | Fixed weekly air times in German time (Europe/Berlin): a list of `{"weekday": 1-7 (1 = Monday, 7 = Sunday), "time": "HH:MM", "duration_minutes": 120}`; `duration_minutes` defaults to 120. While one runs, the card says "läuft gerade (geplant)" and Live names the channel. |

Example entry:

```json
{
  "id": "example-channel",
  "name": "Example Go Channel",
  "platform": "youtube",
  "url": "https://www.youtube.com/@ExampleGoChannel",
  "channel_id": "UCxxxxxxxxxxxxxxxxxxxxxx",
  "notes": "Example only - replace with a real channel.",
  "kind": "player",
  "schedule": [{ "weekday": 7, "time": "10:30", "duration_minutes": 150 }]
}
```

Finding a YouTube channel's `UC...` id from its `@handle` URL: open
the channel page, view its page source (`Strg`+`U` in the browser, or
`curl <url>`), and search for `"externalId"` - the value right after
it is the channel id. A Twitch `channel_id` needs no lookup: it's
just the channel's login, the last segment of `twitch.tv/<login>`.

Each channel entry always tries to embed the channel's current live
stream (`youtube-nocookie.com/embed/live_stream?channel=...` /
`player.twitch.tv/?channel=...` - the same official embeds Events use
for their `channel` field). There is no way to know in advance,
without an API key, whether a channel is actually broadcasting right
now; if it isn't, the official player itself shows its own "offline"
state once loaded ("Gerade keine Übertragung"), and "Extern öffnen"
stays available either way. A `schedule` is therefore a plan, not a
live check - hence "(geplant)".

## Code Overview

How the parts fit together (interface, local server, KataGo, storage), in German:
[`docs/architektur.md`](docs/architektur.md).

The app in [`app/`](app/) uses Svelte 5, SvelteKit (static, no server), TypeScript
and Vite. State is managed with a Redux-like pattern taken over from Shin KGS: a single
source of truth for the app state (`app/src/lib/model`), messages from KGS and from the
interface are dispatched and handlers produce the next state; components read it from
`app.state` and call `app.actions`. Desktop apps: Tauri 2 in `desktop/tauri/`;
calendar importers: Python in `tools/`.

## Development Setup

You'll need [Node.js](https://nodejs.org/en/) 24 (npm comes with it).

```
cd app
npm ci
npm run dev           # dev server; KGS requests go through its proxy
```

Before pushing, the same checks as the CI:

```
cd app && npm run check && npm run lint && npm test && npm run build
python3 -m unittest tools.test_update_events tools.test_check_links tools.test_refresh_tv_events \
  tools.test_speedgo tools.test_fake_kgs tools.test_script_update tools.test_youtube_videos tools.test_kgs_log \
  tools.test_server_log tools.test_local_sgf tools.test_launch_gotv
```

Check the exit codes, not only the last line of output (`npm run lint | tail -1`
hides a failing lint).

More in [`app/README.md`](app/README.md).

## Deployment

- **Web version:** every push to `master` runs the CI (`.github/workflows/ci.yml`)
  and publishes https://ajiai-labs.github.io/GoTV/ (guest TV only,
  `VITE_GUEST_ONLY=true BASE_PATH=/GoTV`). The old addresses `/GoTV/neu/` and
  `/GoTV/tv` lead there.
- **Calendar data:** a daily workflow imports new events, the Twitch schedules, the
  newest YouTube videos of the channels and the Grand Prix winners into
  `public/tv/events.json`; the web version loads that file at runtime.
- **Desktop apps:** pushing a tag `desktop-vX.Y.Z` builds Windows, macOS and Linux
  and publishes a release (`.github/workflows/desktop.yml`); on Linux
  `desktop/install.sh` also builds and installs it locally (see above).

## References

* [KGS API Docs](https://www.gokgs.com/json/protocol.html)
* [KGS API Download](https://www.gokgs.com/help/protocol.html)
* [KGS Client Coding Google Group](https://groups.google.com/forum/#!forum/kgs-client-coding)

## Similar Projects

* [Go Universe](https://github.com/IlyaKirillov/GoUniverse)
* [KGS Leben](https://github.com/stephenmartindale/kgs-leben)

## Data sources and AI training

GoTV shows tournament dates, games and videos of others: KGS, OGS (online-go.com), the
European Go Federation, the Deutscher Go-Bund, the Speed Go Championship, YouTube and Twitch.
GoTV links to them; the rights stay with them, and GoTV grants none.

The towns behind "In der Nähe" (`public/tv/towns.tsv`) come from [GeoNames](https://www.geonames.org),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), selected and shortened by `tools/make_towns.py`.

**Text and data mining of GoTV and its calendar file (`public/tv/events.json`) for training AI
models is not permitted** – reservation of rights under Art. 4 of EU Directive 2019/790
(§ 44b UrhG). Every page says so machine-readably (`<meta name="tdm-reservation" content="1">`,
`<meta name="robots" content="noai, noimageai">`), the calendar file in its `notice` field. The
MIT license below covers the program code, not data of third parties.

## Origin and license

GoTV is an independent project. It started from the code of
[jkk/shinkgs](https://github.com/jkk/shinkgs) (Shin KGS by Justin Kramer, no longer
maintained since 2023); that code stays under its MIT license, see `LICENSE.txt`.
GoTV is not the official Shin KGS client, it is not operated by or affiliated with
KGS Go Server, and it uses no KGS logos or trademarks.
