# Go lernen – Bauplan, Schritt 1 und 2 (Skript und Kapitel 1)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** `/lernen` mit Kapitel 1 (sechs Aufgaben auf 7×7) und dem Zug-Erklärer, der zu jedem Zug genau einen wahren Grund nennt.

**Architecture:** Reine Logik in `app/src/lib/model/learn/` (Stellung, Tatsachen, zwei Rechner, Erklärer, Aufgaben, Fortschritt), darüber eine
dünne Seite. Der Erklärer liefert Textschlüssel und Punkte, nie fertige Sätze; Sätze über die Zukunft verlangen ein bewiesenes Ergebnis als Typ.

**Tech Stack:** Svelte 5, TypeScript, Vitest (Unit: Node, Komponenten: Chromium + WebKit). Keine neue Abhängigkeit.

**Spec:** `docs/plan-go-lernen.md`

## Global Constraints
- Kein Satz sagt etwas Unbewiesenes; „unklar“/„außerhalb“ → Grund Nr. 6.
- Fachwörter nur, wenn sie bis zur Aufgabe erklärt sind (`words`).
- Texte über `t()`, Schlüssel `learn.*`, de und en Pflicht; Bretttext ohne Koordinaten, stattdessen leuchtende Punkte.
- Nur Variablen aus `app.css`, alle vier Designs; 390 × 844 ohne Scrollen.
- Analyse-Werkzeug, Griffe, Nachspielen bleiben unberührt. Nichts auf `master`, bevor der Nutzer Kapitel 1 ausprobiert hat.

## Review Focus
- Doppelklick, während die Antwort des Gegners kommt → kein zweiter Zug (Task 5).
- Klick auf einen besetzten oder verbotenen Punkt → Hinweis, Aufgabe bleibt stehen (Task 3, 5).
- Seite verlassen während „Zeig es mir“ → keine Nachzügler in der nächsten Aufgabe (Task 5).
- Kaputter oder voller Browser-Speicher → Kurs geht, Fortschritt fehlt (Task 4).
- Unbekannte Aufgabe in der Adresse (`?a=9-9`) → Übersicht (Task 5).

## Dateien
| Datei | Aufgabe |
|---|---|
| `model/learn/position.ts` | Stellung aus Text, Gruppen mit verschiedenen Freiheiten, Zug mit Schlagen/Selbstmord/Ko |
| `model/learn/lifeSolver.ts` | Leben und Tod im abgeschlossenen Bereich |
| `model/learn/chase.ts` | Verfolgung: gefangen / entkommen / unklar |
| `model/learn/facts.ts` | Tatsachen eines Zugs |
| `model/learn/tasks.ts` | Aufgabenarten, Kapitel 1, Wörter |
| `model/learn/judge.ts` | Urteil, ein Grund, Gegenantwort, Lösung |
| `model/learn/progress.ts` | `gotv.learn` |
| `ui/learn/LessonTask.svelte`, `ui/learn/CourseOverview.svelte`, `routes/lernen/+page.svelte` | Seite |
| `ui/Board.svelte` | nur neu: `glow` (leuchtende Punkte) |
| `i18n/{de,en}/learn.ts`, Menü in `routes/+layout.svelte`, `Backup.ts` | Einbau |

### Task 1: Stellung und Tatsachen
**Interfaces (Produces):**
`type Position = { board: BoardState; ko: Point | null }`, `fromRows(rows: string[]): Position` (`X` schwarz, `O` weiß, `.` leer),
`groupAt(board, p): { color; stones: Point[]; liberties: Point[] } | null`,
`play(pos, p, color): { ok: true; position; captured: Point[] } | { ok: false; error: 'taken' | 'suicide' | 'ko' }`,
`moveFacts(before, p, color): MoveFacts` mit `captured`, `atari`, `rescued {from,to}`, `selfAtari`, `missedAtari`, `connected`, `filledEye`.
- [ ] Tests: zwei Steine mit gemeinsamer Freiheit zählen sie einmal; Ecke 2, Rand 3, Mitte 4; Schlagen; Selbstmord verboten, beim Schlagen erlaubt;
  Ko sofort verboten, nach einem Zug woanders erlaubt; je Tatsache ein Fall, der sie hat, und einer, der sie nicht hat
- [ ] Rot sehen, bauen, grün, Commit

### Task 2: Die beiden Rechner
**Produces:** `solveLife({ board, region: Point[], target: Point, toPlay }): { status: 'lives'|'dead'|'ko'|'seki'|'unclear'; line: Move[] }`,
`lifeAfter(problem, move): … | { status: 'outside' }`, `solveChase(pos, target, toPlay): { status: 'captured'|'escaped'|'unclear'; line: Move[] }`.
Suche: Minimax mit Passen; Ko je einmal zugunsten beider Seiten gerechnet, verschieden → `ko`; Ergebnisse, die an einer Wiederholung hängen,
werden nicht zwischengespeichert; Knotengrenze → `unclear`.
- [ ] Fixtures `learn/shapes.fixtures.ts`: die 24 Stellungen mit KataGos Wert als Kommentar, dazu Viererblock, T, geknickter Vierer, gerader Fünfer
- [ ] Tests: Zweier tot; Dreier lebt nur mit der Mitte; gerader und geknickter Vierer leben auch, wenn Weiß beginnt; Viererblock tot, auch wenn
  Schwarz beginnt; T entscheidet, wer beginnt; Ko-Stellung ergibt `ko` und ohne Ko-Regel etwas anderes; offener Bereich → `unclear`; Zug außerhalb →
  `outside`; jede `line` ist spielbar; Vergleich mit einer einfachen Vollsuche auf zufälligen kleinen Bereichen
- [ ] Verfolgung: Treppe gefangen, Treppe mit Brecher entkommen, drei Freiheiten entkommen
- [ ] Commit

### Task 3: Aufgaben und Erklärer
**Produces:** `type Task = MoveTask | ShowTask`, `CHAPTERS`, `taskById(id)`, `judge(task, position, p): Verdict`,
`Verdict = { result: 'done'|'more'|'no'|'illegal'; reason: { key; params }; glow: Point[]; reply: Move | null }`, `solution(task): Move[]`.
- [ ] Tests über **alle** Aufgaben und **alle** Punkte: genau ein Grund, Text vorhanden (de, en), nur erklärte Wörter, Lösung führt zu `done`,
  Antwort des Gegners ist spielbar
- [ ] Commit

### Task 4: Fortschritt
**Produces:** `loadLearned(): string[]`, `markLearned(id)`, `mergeLearned(own, file)` in „Meine Daten“.
- [ ] Tests: kaputter Eintrag → leer; voller Speicher wirft nicht; Zusammenführen vereinigt; Commit

### Task 5: Seite
- [ ] Tests (Browser): Übersicht zeigt Kapitel 1 offen, 2–5 „kommt noch“; falscher Zug → Grund, Gegenzug, „Nochmal“ ist Hauptknopf; richtiger Zug →
  „Weiter“; „Zeig es mir“ spielt vor und kehrt zurück; Zeigen-Aufgabe; alle Zeilen aus Review Focus; Fortschritt bleibt
- [ ] Bauen, Bilder in vier Designs und 390 × 844 ansehen, WebKit, `check`/`lint`/`test`/`build`, Commit
- [ ] **Halt:** Der Nutzer probiert Kapitel 1 aus.
