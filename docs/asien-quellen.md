# Asiatische Profiturniere: gibt es erlaubte SGF-Quellen? (05.12.2026)

Anlass: Kommentar auf Reddit (asiatische Turniere an einem Ort). Regel der App: ein Turnier steht nur
im Kalender, wenn man die Partien danach nachspielen kann. Live-Bretter von Fox/Tygem/Yike gibt es
nicht (keine offene Schnittstelle). Recherche durch einen Hilfsagenten (wenige gezielte Abrufe,
robots.txt und Nutzungsbedingungen wörtlich), Ergebnis:

| Quelle | SGF frei? | Erlaubt? |
|---|---|---|
| Korea Baduk Association (baduk.or.kr, Dateien auf open.cyberoro.com) | ja, noch am selben Tag (Cyberoro-Dialekt, CP949) | **nein für automatischen Abruf**: robots.txt `Disallow: /gibo`, Weitergabe nur mit Zustimmung (Nutzungsbedingungen Art. 24 Abs. 3), kein CORS |
| go4go.net | Download nur mit Konto/Abo | **nein ohne Vereinbarung**; sie bieten Vereinbarungen/APIs ausdrücklich an |
| Nihon Ki-in | – | **nein**: „棋譜は著作物です“, Veröffentlichen ohne Zustimmung nicht erlaubt |
| Chinese Weiqi Association | API nur vom chinesischen Festland | nicht nutzbar (Geoblock) |
| gokifu.com | ja, aber veraltet (Juli 2026), nur http | unklar (fremde Uploads), ungeeignet |
| homepages.cwi.nl/~aeb/go | Archiv japanischer Partien | unklar, eher nicht (Quelle Nihon Ki-in) |
| OGS / KGS | keine Relays asiatischer Profipartien gefunden | – |

**Entscheidung offen (Nutzer):** ohne Zustimmung keine asiatischen Turniere als „nachspielbar“.
Möglich wären: (1) nur verlinken (bricht die Regel „nur mit Nachspielen“), (2) go4go oder den
koreanischen Verband (webmaster@baduk.or.kr) um Erlaubnis fragen.
Quellen: go4go.net/go/help, baduk.or.kr/member/provision.asp, nihonkiin.or.jp/sitepolicy/link.html.
