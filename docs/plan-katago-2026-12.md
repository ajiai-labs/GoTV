# KataGo-Ausbau, Plan vom 12.12.2026

Aus drei Analysen (Claude, ChatGPT, DeepSeek), am Code geprüft. Der Nutzer will die Vorschläge von
Claude und ChatGPT umsetzen; kein Spielmodus gegen KataGo (gespielt wird auf KGS).

## Erledigt (12.12.2026)
1. Grafikkarte unter Linux (`desktop/launch-gotv`), Anzeige „Grafikkarte“/„Prozessor“.
2. „Mit KataGo analysieren“ und „Meine Partien auf KGS“ rechnen sofort (`?katago=1`).
3. Ausgewertete Partien in der Liste markiert („✓ ausgewertet · 3 Fehler von dir“), 50 statt 20 gemerkt.
4. Hinweis auf das starke Netz b18, nur wenn die Grafikkarte rechnet.
5. Kopf beim Nachspielen: zwei Knöpfe und „Mehr“. Dabei behoben: „Link kopieren“ gab für eigene
   KGS-Partien einen Link, den niemand öffnen kann.

## Als Nächstes, in dieser Reihenfolge
6. „Diesen Zug vergleichen“ für einen gesetzten Variantenzug (ChatGPT): Stellung vor dem Zug, dein
   Zug neben KataGos Empfehlung.
7. Ein Speicherschlüssel je KGS-Partie (ChatGPT): Partiefenster (`game:kgs-<id>`) und Archiv
   (`url:/kgs-sgf/…`) sollen Lesezeichen, Varianten und Auswertung teilen.
8. „Meine letzten 10 Partien“ merken, Verlauf über Wochen, teuerste Fehler in „Heute üben“
   (Claude, DeepSeek). Braucht Punkt 7.
9. Handy/Tablet: „Voriger/Nächster Fehler“ direkt unter dem Brett (ChatGPT).
10. Steuerung der Rechenaufträge aus `KataGoPanel` lösen (`kataGoSession.svelte.ts`; ChatGPT, DeepSeek).

## Später oder klein (DeepSeek)
Übertragung nach Partieende direkt nachspielen; Zeitkurve aus `BL`/`WL` (der SGF-Leser überliest sie
heute); Brett als Bild kopieren; Tenuki-Wert.

## Nicht
- Gegen KataGo spielen (Nutzer, 12.12.2026).
- KataGo in laufenden KGS-Besprechungen: die Besprechung kann die Kopie einer laufenden Partie sein (Fair Play).
- „Weiterrechnen im Hintergrund anhalten“ (DeepSeek): gibt es seit dem 07.12.2026.
