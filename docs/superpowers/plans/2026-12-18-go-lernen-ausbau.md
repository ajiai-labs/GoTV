# Go lernen – Ausbau: Bauplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Den Kurs um fünf Aufgaben (ein Auge fangen, zwei Augen ausprobieren, drei Gruppen beurteilen, Gefangene
einräumen, am echten Brett zählen), ein Kapitel 6 „Jetzt selbst“ mit vier Karten samt Abschlussprüfung und eine
Mischrunde aus einem geprüften Vorrat erweitern – jede Aussage bewiesen und von KataGo gegengerechnet.

**Architecture:** Aufgaben bleiben Daten in `tasks.ts`, je Aufgabenart ein Modell (reine Funktionen, getestet) und eine
Ansicht in `ui/learn/`. Neue Arten: `fill` (Gefangene einräumen und zählen), `pick` (welches Brett braucht noch einen
Zug), `exam` (Abschlusspartie mit festen Antworten von Weiß). Bestehende Arten bekommen kleine, abwärtsverträgliche
Felder. Die Mischrunde ist ein eigener Vorrat (`pool.ts`) mit Ziehlogik (`round.ts`) und eigenem Fortschritt.

**Tech Stack:** Svelte 5 (Runes), TypeScript, Vitest (Node + Chromium), KataGo b18 im Browser für die Gegenprobe.

**Spec:** `docs/plan-go-lernen-ausbau.md` (vom Nutzer freigegeben am 18.12.2026); Grundregeln des Kurses:
`docs/plan-go-lernen.md`.

## Global Constraints

- Wahrheitsregel: kein Satz darf falsch sein. Aussagen über Leben und Tod nur aus `lifeSolver.ts` (Bereich höchstens 9
  Punkte) oder `chase.ts`, sonst als fester, im Test durchgespielter Ablauf.
- Jede Aufgabe und jede Vorrats-Stellung ist ein Test in `judge.test.ts` bzw. einem Test ihrer Art: jeder Punkt bekommt
  genau einen Grund, jede Zahl im Text wird nachgerechnet, kein Fachwort vor seiner Erklärung (`words`, `USES`).
- Jede neue Stellung steht in `kataGoCheck.json` (b18, 1600 Visits, `tools/learn-katago-check.mjs`), und
  `kataGoCheck.test.ts` prüft ihre Aussagen dagegen.
- Kennungen der 28 alten Aufgaben bleiben; Fortschritt `gotv.learn` bleibt lesbar (`{done}` ohne neues Feld gilt).
- Japanische Zählung wie im Kurs: Gebiet plus Gefangene; Komi 6,5 nur, wo die Aufgabe es nennt.
- Abschlussprüfung ohne KataGo (feste Antworten von Weiß) – geht offline und während der eigenen KGS-Partie.
- Texte nur `de` und `en`; Ton freundlich, nie „falsch!“; „Zeig es mir“ in neuen Aufgaben Zug für Zug per Tippen.
- Keine neue Abhängigkeit. Svelte 5 Runes. Analyse-Werkzeug und seine Griffe unberührt.
- Nach jedem Task grün: `cd app && npm run check && npm run lint && npm test && npm run build`.

## Review Focus

1. Alter Fortschritt `{"done":[…]}` ohne Ergebnisse der Mischrunde, kaputte Werte darin → Kurs öffnet, nichts geht
   verloren (Test in Task 7).
2. Beim Einräumen derselbe Punkt zweimal, ein Punkt im eigenen Gebiet oder ein Stein-Punkt → abgelehnt mit Grund,
   Zähler ändert sich nicht (Test in Task 3).
3. In der Prüfung ein Zug ins eigene Gebiet, auf einen neutralen Punkt oder einer, der eigene Steine ins Atari setzt →
   Hinweis mit „Zurücknehmen“, kein Absturz der festen Antworten (Test in Task 6).
4. Mischrunde, wenn in einer Stufe weniger als 5 ungelöste Stellungen übrig sind oder alle gelöst sind → trotzdem 5
   Stellungen, Verpasstes zuerst, höchstens eine Zählaufgabe (Test in Task 7).
5. „Meine Daten“ mit widersprüchlichen Zeitpunkten oder Müll in `results` → je Stellung das neuere gültige Ergebnis
   (Test in Task 7).

---

### Task 1: Kapitel 3 – A „Ein Auge reicht nicht“ und B „Zwei Augen: kein Weg hinein“

**Files:**
- Modify: `app/src/lib/model/learn/tasks.ts` (StepsTask-Schritt, zwei neue Aufgaben nach 3-1)
- Modify: `app/src/lib/model/learn/judge.ts` (`judgeStep`)
- Modify: `app/src/lib/ui/learn/StepsLesson.svelte` (Leuchtpunkte, Fangen anzeigen)
- Modify: `app/src/lib/i18n/de/learn.ts`, `app/src/lib/i18n/en/learn.ts`
- Test: `app/src/lib/model/learn/judge.test.ts`, `app/src/routes/lernen/page.svelte.test.ts`

**Interfaces:**
- Produces (Typ in `tasks.ts`, Schritt von `StepsTask`):
  `early?: { at: Point; group: Point; key: MessageKey }` – ein zu früher Zug auf `at` (verboten, Selbstmord) bekommt
  `key` mit `{ count }` = Freiheiten der Gruppe `group` außer `at`;
  `other?: true` – der Punkt muss ein anderer sein als der des vorigen Schritts;
  `glowLiberties?: Point` – die Ansicht lässt die Freiheiten dieser Gruppe leuchten.
- Neue Aufgaben-Kennungen: `3-1a` (A), `3-1b` (B), im Kapitel direkt nach `3-1`.

- [ ] **Step 1: Tests schreiben** – in `judge.test.ts`:
  `it('3-1a: the eye too early is refused with the outside liberties counted')`: Zug ins Auge zuerst →
  `result: 'wrong'`, `reason.key: 'learn.3-1a.early'`, `params.count === 2`; nach einer Außenfreiheit `count === 1`;
  nach beiden Außenfreiheiten ist der Augenpunkt `done` und `after` hat die ganze weiße Gruppe vom Brett
  (`groupAt(after.board, gruppe) === null`).
  `it('3-1b: both eyes refused, the same eye twice is not the other one')`: Auge 1 → `done`, im nächsten Schritt Auge 1 →
  `wrong`, Auge 2 → `done`; `solveLife({ …, toPlay: 'black' }).status === 'lives'` für die weiße Gruppe (bewiesen).
- [ ] **Step 2: Laufen lassen, scheitern sehen** – `npx vitest run --project unit src/lib/model/learn/judge.test.ts -t "3-1a|3-1b"` → FAIL (Aufgaben fehlen).
- [ ] **Step 3: Stellungen und `judgeStep` bauen** – 7×7, weiße Gruppe am Rand mit genau einem Auge und zwei Außenfreiheiten
  (A) bzw. dieselbe Form mit zwei getrennten Augen, außen alles zu (B); Schwarz umgibt sie sicher. `judgeStep`: bei
  `early` und `play(...).error === 'suicide'` auf `early.at` → `wrong` mit Zähl-Satz; bei `other` den Punkt des vorigen
  Schritts ablehnen (`wrong`, eigener Text `learn.3-1b.same`). Texte (de/en): `ask`, `intro` (führt kein neues Wort
  ein: `eye` ist seit 3-1 bekannt), `tip`, Schritt-Texte, `early` („Zu früh: Dein Stein hätte dort keine Freiheit, und
  die weißen Steine haben außen noch {count}.“ mit Mehrzahl), `end` („Ein Auge ist am Schluss nur noch eine Freiheit.
  Wer sie füllt, fängt die Gruppe.“ bzw. „In jedes Auge allein darfst du nicht, und beide auf einmal geht nicht. Deshalb
  lebt die Gruppe für immer.“).
- [ ] **Step 4: Ansicht** – `StepsLesson` lässt bei `glowLiberties` die verbliebenen Freiheiten leuchten (`glow`) und
  zeigt nach dem letzten Schritt die gefangenen Steine neben dem Brett (vorhandene Gefangenen-Anzeige von `LessonFrame`).
  Seiten-Test: `it('3-1a: fill the outside first, then the eye takes the group')` (Zahl im Text, Gruppe weg).
- [ ] **Step 5: Grün** – `npx vitest run src/lib/model/learn src/routes/lernen` → PASS; volle Prüfkette.
- [ ] **Step 6: Commit** – `feat(learn): chapter 3 - capture a group with one eye, try both eyes of a living group`

### Task 2: Kapitel 3 – C „Lebt sie?“ (drei Gruppen, je eine Antwort)

**Files:**
- Modify: `tasks.ts` (ChooseTask-Frage), `ChooseLesson.svelte`, i18n de/en
- Test: `judge.test.ts`, `page.svelte.test.ts`

**Interfaces:**
- Produces: Frage von `ChooseTask` bekommt `glow?: ReadonlyArray<Point>` (überschreibt das `glow` der Aufgabe für diese
  Frage) und `line?: ReadonlyArray<Move>` (das Fangen dieser Gruppe); `ChooseTask` bekommt `stepwise?: true`
  („Zeig es mir“ Zug für Zug mit „Nächster Zug ›“).
- Neue Kennung: `3-3a` (C), im Kapitel nach `3-3`.

- [ ] **Step 1: Tests** – `it('3-3a: each group is proved for the side to move the question names')`: für jede der drei
  Fragen `solveLife({ board, region, target, toPlay })` mit der in der Frage genannten Seite ergibt `lives` bei der
  Antwort „lebt“ und `dead` bei „ist tot“ (Regionen ≤ 9 Punkte); jede `line` ist spielbar und nimmt die Gruppe vom Brett.
- [ ] **Step 2: scheitern sehen** (`-t "3-3a"`).
- [ ] **Step 3: Stellung** – 9×9 oder 7×7 mit drei getrennten kleinen Gruppen am Rand bzw. in der Ecke: zwei echte Augen /
  ein Auge / ein echtes und ein falsches Auge; Frage-Text nennt „Weiß ist am Zug“. Texte de/en.
- [ ] **Step 4: Ansicht** – `ChooseLesson` nimmt `question.glow` und `question.line`; bei `stepwise` spielt „Zeig es mir“
  einen Zug je Tippen auf „Nächster Zug ›“ (`learn.nextMove`). Seiten-Test für das schrittweise Vorspielen.
- [ ] **Step 5: Grün + Step 6: Commit** – `feat(learn): chapter 3 - three groups at a glance, each answer proved`

### Task 3: Kapitel 4 – Aufgabenart `fill` (D „Wohin mit den Gefangenen?“, E „So zählt man am echten Brett“)

**Files:**
- Create: `app/src/lib/model/learn/fill.ts`, `app/src/lib/model/learn/fill.test.ts`
- Create: `app/src/lib/ui/learn/FillLesson.svelte`
- Modify: `tasks.ts` (Typ `FillTask`, Aufgaben `4-3a` nach 4-3 und `4-5a` nach 4-5), `LessonTask.svelte`, i18n de/en
- Test: `page.svelte.test.ts`

**Interfaces:**
- Produces (`tasks.ts`):
  `FillTask = TaskBase & { kind: 'fill'; rows: Rows; prisoners: { black: number; white: number }; dead?: ReadonlyArray<Point>; komi?: number }`
- Produces (`fill.ts`):
  `type FillState = { board: BoardState; prisoners: { black: number; white: number }; dead: Array<Point>; placed: { black: number; white: number }; phase: 'dead' | 'fill' | 'count' | 'done' }`
  `startFill(task: FillTask): FillState`
  `tapDead(state: FillState, p: Point): { state: FillState; reason: Reason }` – nur Punkte aus `task.dead`; der Stein geht
  vom Brett, `prisoners` der anderen Farbe +1
  `placePrisoner(state: FillState, p: Point): { state: FillState; reason: Reason }` – zuerst Schwarz' Gefangene
  (weiße Steine) in Weiß' Gebiet, dann Weiß' Gefangene in Schwarz' Gebiet; nur freie Punkte im Gebiet der richtigen
  Farbe (`territory`), sonst Grund `learn.fill.notTheirs` / `learn.fill.taken`
  `fillCount(state: FillState): { black: number; white: number }` – freie Gebietspunkte nach dem Einräumen
  `leadByPrisoners(task: FillTask): number` – Vorsprung nach „Gebiet plus Gefangene“ (wie 4-5), Schwarz' Sicht, mit Komi

- [ ] **Step 1: Tests (`fill.test.ts`)** –
  `it('places each prisoner on a free point of the other territory, refusing anything else')` (Review Focus 2: derselbe
  Punkt zweimal → `learn.fill.taken`, eigener Gebietspunkt → `learn.fill.notTheirs`, Steinpunkt → `taken`, Zähler
  unverändert);
  `it('a dead stone tapped becomes a prisoner of the other side')`;
  `it('filling and counting gives the same lead as territory plus prisoners')` – für `4-3a` und `4-5a`:
  `fillCount` Schwarz − Weiß − Komi === `leadByPrisoners(task)`.
- [ ] **Step 2: scheitern sehen.**
- [ ] **Step 3: `fill.ts` und die zwei Stellungen** – D: fertige 9×9-Stellung (sichere Gruppen wie im neuen 4-1, je eine
  Gruppe um zwei Gebiete), Schwarz hat 3 Gefangene; E: Endstellung mit je einem toten Stein in beiden Gebieten,
  Gefangene auf beiden Seiten, Komi 6,5. Texte de/en („Weiß: {count} Punkte Gebiet“, Sieger mit Komi, Schluss: dieselbe
  Rechnung wie in 4-5).
- [ ] **Step 4: `FillLesson.svelte`** – Gefangene als kleine Steine neben dem Brett (wie `LessonFrame`), Zähler
  schrumpft je Stein, nach dem Einräumen eine Frage nach der Punktzahl/dem Sieger (Optionen wie `ChooseTask`), danach die
  Rechnung aus 4-5 daneben. In `LessonTask` einhängen. Seiten-Test D.
- [ ] **Step 5: Grün + Step 6: Commit** – `feat(learn): chapter 4 - put the prisoners into the other territory and count`

### Task 4: Gebiet mit toten Steinen in `endgame.ts`

**Files:**
- Modify: `app/src/lib/model/learn/endgame.ts`, `app/src/lib/model/learn/territory.ts`
- Test: `judge.test.ts` (oder `endgame.test.ts`, neu)

**Interfaces:**
- Produces: `withoutDead(board: BoardState, dead: ReadonlyArray<Point>): BoardState` (in `territory.ts`);
  `openPoints(position, dead = [])`, `isOver(position, dead = [])` rechnen auf `withoutDead(...)`.

- [ ] **Step 1: Test** – `it('an area with a dead stone in it is the owner’s, once the stone is named dead')`: Stellung
  mit einem toten weißen Stein in Schwarz' Gebiet: `isOver(p)` false, `isOver(p, [stein])` true; `territory` nach
  `withoutDead` zählt den Punkt des Steins mit.
- [ ] **Step 2: scheitern sehen. Step 3: bauen** (Vorgabe `dead = []` lässt 4-4 unverändert). **Step 4: Grün.**
- [ ] **Step 5: Commit** – `feat(learn): count an area with dead stones in it`

### Task 5: Kapitel 6 „Jetzt selbst“ – Übersicht und Karten 1–3

**Files:**
- Modify: `tasks.ts` (`Chapter['id']` um `6`, MoveTask-Feld `then`, neuer Typ `PickTask`, Aufgaben `6-1`, `6-2`, `6-3`)
- Modify: `judge.ts` (zweites Brett von `then`), `MoveLesson.svelte`, `CourseOverview.svelte`, `LessonTask.svelte`
- Create: `app/src/lib/ui/learn/PickLesson.svelte`
- Modify: i18n de/en (`learn.chapter.6` „Jetzt selbst“, Karten-Texte, „Neu“)
- Test: `judge.test.ts`, `page.svelte.test.ts`

**Interfaces:**
- Produces: `MoveTask.then?: { rows: Rows; goal: Goal; hint: ReadonlyArray<Point> }` – nach dem gelösten ersten Brett
  dasselbe Ziel auf dem zweiten; `PickTask = TaskBase & { kind: 'pick'; boards: readonly [Rows, Rows]; open: 0 | 1; goal: Extract<Goal, { type: 'close' }> }`
  – erst das Brett mit der Lücke wählen (`open`), dann dort schließen (wie 4-2).
- `NEW_TASKS: ReadonlyArray<string>` in `tasks.ts` – die neun neuen Kennungen; `CourseOverview` zeigt bei ihnen „Neu“,
  solange sie offen sind und mindestens eine alte Aufgabe gelöst ist.

- [ ] **Step 1: Tests** – 6-1 (Fangen oder retten, Weiß antwortet: `solution` vorhanden, jeder andere Punkt mit Grund);
  6-2 beide Bretter je `solveLife` `lives` mit Schwarz' Zug und `dead` mit Weiß' Zug, das zweite gedreht und am Rand,
  nicht in der Ecke; 6-3 das Brett ohne Lücke ist `isOver`, das andere nicht, die Lücke ist der einzige rettende Zug.
  Übersicht: `it('chapter 6 shows four cards with open/solved, 28 of 37 for an old learner')`.
- [ ] **Step 2: scheitern sehen.** **Step 3: Stellungen, Typen, `judge`** für `then`. **Step 4: Ansichten** (`MoveLesson`
  zweites Brett; `PickLesson` zwei kleine Bretter zur Wahl, dann groß; `CourseOverview` Kapitel 6 als vier Karten mit
  kleiner Brettvorschau und „Offen“/„Gelöst“, darunter „Alles gemischt“ – auf dem Handy untereinander).
- [ ] **Step 5: Grün + Step 6: Commit** – `feat(learn): chapter 6 - three cards to solve alone`

### Task 6: Abschlussprüfung (Karte 4, Art `exam`)

**Files:**
- Create: `app/src/lib/model/learn/exam.ts`, `app/src/lib/model/learn/exam.test.ts`, `app/src/lib/ui/learn/ExamLesson.svelte`
- Modify: `tasks.ts` (Typ `ExamTask`, Aufgabe `6-4`), `LessonTask.svelte`, i18n de/en

**Interfaces:**
- Produces: `ExamTask = TaskBase & { kind: 'exam'; rows: Rows; prisoners: { black: number; white: number }; komi: number; replies: ReadonlyArray<{ black: Point; white: Point | null }>; dead: ReadonlyArray<Point> }`
  – `replies`: zu jedem Schließzug von Schwarz der feste Zug von Weiß (`null` = passt); Grenzen in beliebiger Reihenfolge.
- `examMove(task: ExamTask, position: Position, p: Point): { result: 'ok' | 'waste' | 'illegal'; reason: Reason; after: Position; reply: Point | null }`
  – `waste`: ein erlaubter Zug ins eigene Gebiet, auf einen neutralen Punkt oder einer, der eigene Steine ins Atari setzt
  (Hinweis + „Zurücknehmen“).
- `examEndings(task: ExamTask): Array<Position>` – alle Endstände über alle Reihenfolgen der Schließzüge.
- Danach dieselben Schritte wie `fill` (tote Steine, einräumen, zählen, Sieger mit Komi) über `fill.ts` auf dem echten
  Endstand (ein unterwegs gefangener Stein ist schon bei den Gefangenen).

- [ ] **Step 1: Tests (`exam.test.ts`)** – `it('every order of closing ends settled, counted after removing the dead')`:
  für jede Position aus `examEndings` gilt `isOver(p, dead)` und `fillCount` − Komi ergibt denselben Sieger und dieselbe
  Zahl wie `leadByPrisoners`; `it('a wasteful move is told and can be taken back')` (Review Focus 3); `it('no reply is
  ever illegal')`.
- [ ] **Step 2: scheitern sehen.** **Step 3: `exam.ts`** und eine fast fertige 9×9-Partie mit zwei bis drei offenen
  Grenzen und je einem toten Stein. **Step 4: `ExamLesson.svelte`** (Phasen: spielen → beide passen → tote Steine →
  einräumen → zählen → Sieger; Maskottchen sagt, ob es ohne Tipp ging).
- [ ] **Step 5: Grün + Step 6: Commit** – `feat(learn): final test - an almost finished 9x9 game to the result`

### Task 7: Vorrat, Ziehen der Mischrunde, Fortschritt

**Files:**
- Create: `app/src/lib/model/learn/pool.ts`, `app/src/lib/model/learn/round.ts`, `app/src/lib/model/learn/round.test.ts`
- Modify: `app/src/lib/model/learn/progress.ts` (+ Test `progress.test.ts`), Backup-Zusammenführung, wo `mergeLearned`
  aufgerufen wird

**Interfaces:**
- Produces (`pool.ts`): `type Level = 'easy' | 'medium' | 'hard'`;
  `type Theme = 'capture' | 'save' | 'connect' | 'cut' | 'live' | 'kill' | 'close' | 'count'`;
  `type PoolItem = { id: string; level: Level; theme: Theme; task: MoveTask | ChooseTask | FillTask }`;
  `POOL: ReadonlyArray<PoolItem>` (etwa 30, je Stufe mindestens 8; leicht 7×7 ein Zug, mittel Weiß antwortet, schwer 9×9
  Leben und Tod; Zählaufgaben: leicht eine Farbe, mittel mit Gefangenen, schwer mit Gefangenen und Komi).
- Produces (`round.ts`): `type RoundResult = { solved: boolean; tip: boolean; at: number }`;
  `drawRound(level: Level, results: Readonly<Record<string, RoundResult>>, random: () => number): Array<string>` –
  5 Kennungen derselben Stufe, zuerst die verpassten (`solved: false`), höchstens eine `count`, keine doppelt.
- Produces (`progress.ts`): `gotv.learn` = `{ done: string[]; results?: Record<string, RoundResult> }`;
  `loadResults(): Record<string, RoundResult>`, `saveResult(id: string, result: RoundResult): void`;
  `mergeLearned(own, incoming)` vereinigt `done` und nimmt je Kennung das gültige Ergebnis mit dem größeren `at`.

- [ ] **Step 1: Tests** – `round.test.ts`: `it('draws five of one level, the missed first, at most one counting task')`;
  `it('still draws five when fewer than five are open or all are solved')` (Review Focus 4). `progress.test.ts`:
  `it('reads an old entry without results')`, `it('drops broken results')` (Review Focus 1),
  `it('merges per position the newer valid result')` (Review Focus 5). Je Vorrats-Stellung ein Test wie bei den Kapiteln
  (`it.each(POOL)`: Lösung bewiesen bzw. fester Ablauf, jeder Punkt mit Grund, Zahlen nachgerechnet).
- [ ] **Step 2: scheitern sehen.** **Step 3: bauen** (Stellungen zuerst aus vorhandenen Mustern ableiten, jede mit
  `lifeSolver`/`chase` bewiesen). **Step 4: Grün.**
- [ ] **Step 5: Commit** – `feat(learn): a pool of proved positions and how a mixed round is drawn`

### Task 8: Mischrunde – Ansicht und Zusammenfassung

**Files:**
- Create: `app/src/lib/ui/learn/MixedRound.svelte`
- Modify: `routes/lernen/+page.svelte` (`?runde=easy|medium|hard`), `CourseOverview.svelte` („Alles gemischt“ mit
  Stufenwahl, Vorgabe leicht), Lesson-Komponenten (`onTip?: () => void`, `onShowMe?: () => void` als Rückmeldung),
  i18n de/en
- Test: `page.svelte.test.ts`

**Interfaces:**
- Consumes: `drawRound`, `saveResult`, `POOL`; Lesson-Komponenten rufen `onTip`/`onShowMe`, wenn benutzt.
- Gelöst = richtige Antwort ohne „Zeig es mir“ (auch nach Fehlversuch/mit Tipp); verpasst = verlassen oder „Zeig es mir“.

- [ ] **Step 1: Seiten-Tests** – `it('a round of five, then "4 of 5, 3 without a hint" and the missed ones to look at
  again')`; `it('"Noch eine Runde" draws new ones, the missed first')`; die Runde zählt nicht zum Kursfortschritt
  (`done` unverändert).
- [ ] **Step 2: scheitern sehen.** **Step 3: bauen** (Zusammenfassung mit „Nochmal ansehen“ und „So geht es weiter“:
  Klassiker unter Nachspielen, Spielen auf KGS; kein Zertifikat). **Step 4: Grün** inkl. `npm run test:webkit` im
  Hauptordner nach dem Zusammenführen (Oberfläche, Speicher).
- [ ] **Step 5: Commit** – `feat(learn): "Alles gemischt" - rounds of five with a summary`

### Task 9: KataGo-Gegenprobe für alle neuen Stellungen

**Files:**
- Modify: `tools/learn-katago-check.mjs` (auch `POOL`, alle Bretter von `then`/`pick`/`exam`, Endstände der Prüfung),
  `app/src/lib/model/learn/kataGoCheck.json` (neu erzeugt), `kataGoCheck.test.ts`

**Interfaces:**
- Consumes: `TASKS`, `POOL`, `examEndings`.

- [ ] **Step 1: Tests erweitern** – Aussagen je Art allgemein: `life`/`kill`-Ziele wie 3-4/3-5 (Schwarz zuerst lebt bzw.
  tötet, Weiß zuerst umgekehrt), `fill`/`exam`-Endstände: Gebiet wie gezählt, genau die `dead` klein geschrieben, A tot
  mit Schwarz am Zug, B lebt mit beiden, C je Gruppe wie beantwortet (mit der genannten Seite am Zug); Bretter gleich der
  Aufgabe.
- [ ] **Step 2: Skript laufen lassen** (Ablauf im Kopf des Skripts), Fixture neu. **Step 3:** Weicht KataGo ab oder nennt es
  einen Zug, den die Aufgabe nicht kennt (wie G8 in 4-4): die Aufgabe ändern, nie den Test. **Step 4: Grün.**
- [ ] **Step 5: Commit** – `test(learn): every new board checked with KataGo b18`

### Task 10: Abschluss

- [ ] Doku: `AGENTS.md` (Abschnitt „Go lernen“, To-do), `CHANGELOG.md`, Status in `docs/plan-go-lernen-ausbau.md`.
- [ ] Gegenlesen: Codex (`codex:codex-rescue`, read-only, nur temp-Ordner) und DeepSeek (`hermes -z …`) auf den Bereich
  des Branches; Befunde im Code nachprüfen, beheben, mit Test.
- [ ] Zusammenführen in `feature/go-tv` (nach `npm run test:webkit` im Hauptordner), pushen auf `feature/go-tv` und
  `master`, `gh run list --workflow ci.yml` ansehen. Kein Tag ohne ausdrückliches OK des Nutzers.
- [ ] Dem Nutzer zum Ausprobieren geben (am besten mit jemandem, der noch nie gespielt hat).

---

## Korrekturen nach Codex und DeepSeek (18.12.2026) – verbindlich, gehen den Tasks oben vor

Beide haben den Plan gegen Spezifikation und Code gelesen; jeder Punkt unten ist im Code nachgeprüft.

**Reihenfolge:** Task 4 (tote Steine) kommt vor Task 3 (`fill`). Die Zahl „28 von 37“ und alle neun „Neu“-Marker
kommen mit Task 6 (dann gibt es 37), nicht mit Task 5. Jeder Task passt den Kapitelzähler-Test
(`judge.test.ts`, `CHAPTERS.map(...length)`) und `kataGoCheck.json` gleich mit an – das Skript läuft je Task (rund
2 Minuten), damit jeder Zwischenstand grün ist.

1. **Mauer sicher (beide, HIGH).** `solveLife` hält jeden Angreiferstein außerhalb der Region für uneinnehmbar – genau
   das machte 4-1/4-3 falsch. Für jede Leben-und-Tod-Region (A, B, C, 6-2, Vorrat) gilt zusätzlich eins von beiden, im
   Test geprüft: (a) `wallsSafe(board, region, attacker)` (neu, `lifeSolver.ts`): jede an die Region grenzende Gruppe
   des Angreifers umschließt außerhalb der Region mindestens zwei getrennte eigene Gebiete; oder (b) in
   `kataGoCheck.json` bleibt jeder Mauerstein mit beiden Farben am Zug groß geschrieben (lebt). Jede Lösungsfolge wird mit
   `play()` nachgespielt.
2. **Prüfung als Zustandsmaschine (beide, HIGH).** `ExamState = { position, prisoners, passes, dead, history }`,
   `examStep(task, state, action)` mit `action` = Zug, Passen, Zurücknehmen – dieselbe Funktion für Ansicht und Test.
   Schwarz darf nur die hinterlegten Schließpunkte spielen (Schlüssel von `replies`); jeder andere erlaubte Zug ist
   `waste` mit Hinweis und Zurücknehmen und kommt nie in einen Endstand. Höchstens drei Grenzen. Der Test erzeugt jede
   Reihenfolge selbst (n! Stück, Anzahl geprüft) und spielt jede bis zur Wertung; unterwegs Geschlagenes wandert zu den
   Gefangenen, `dead` gilt nur für die Steine, die am Ende noch liegen.
3. **Einräumen zählt nicht neu (Codex, HIGH).** Ein eingelegter Stein macht ein Gebiet für `areasOf` zu „niemandes“
   (4-1: Weiß fiele von 32 auf 8). `fill.ts` bestimmt die Gebietspunkte einmal nach dem Abräumen (`fields`) und führt
   eingelegte Steine getrennt (`placed: Array<Point>`); gezählt wird `fields − placed`. Test: mehrere
   Einräum-Reihenfolgen ergeben dasselbe wie `score()`.
4. **Tote Steine ohne Sonderweg (Codex, MEDIUM).** Statt `dead`-Parameter an `openPoints`/`isOver`: der Endtest bekommt das
   abgeräumte Brett (`withoutDead`) durch den bestehenden Pfad inkl. `cutPoints`. Test: toter Stein plus offener Schnitt
   ist nicht fertig.
5. **Gefangenen-Steine neben dem Brett (DeepSeek, HIGH)** gibt es noch nicht: neues `ui/learn/PrisonerStones.svelte`
   (Task 3), benutzt von Fill, Exam und Steps (A).
6. **A und B (beide, MEDIUM/LOW).** A: `early: { eye: Point; group: Point; key }` und `glowLiberties: Point` auf der
   Aufgabe (nicht am Schritt); `judgeStep` prüft `early` vor dem allgemeinen „wrong“, die Zahl kommt aus der aktuellen
   Stellung. B: zwei feste Schritte mit je einem Auge, kein `other`. B erklärt „lebt“ (`words: ['alive']` wandert von 3-2
   nach B; der Einleitungssatz von 3-2 wird Wiederholung).
7. **Fortschritt (beide, MEDIUM).** `markLearned` und `saveResult` erhalten das jeweils andere Feld; `mergeLearned` führt
   `results` je Kennung nach `at` zusammen; der bestehende `restoreBackup`-Test (`Backup.ts`) bekommt Zeitkonflikte,
   ungültige Ergebnisse und einen Kursabschluss danach.
8. **„Zeig es mir“ Zug für Zug in allen neuen Aufgaben (Codex, MEDIUM)** – Move, Steps, Choose, Fill, Exam und alle
   Rundentypen: ein Tipp auf „Nächster Zug ›“ = genau ein Zug (Test). Bei C auch eine tote Gruppe vor der letzten Frage.
9. **Mischrunde (beide, MEDIUM/LOW).** Gewertet wird je Stellung genau einmal, beim Lösen oder beim Verlassen (auch
   Zurück-Navigation, Stufenwechsel). „Zeig es mir“ = verpasst, auch wenn danach gelöst; Fehlversuch mit Tipp = gelöst.
   Reihenfolge beim Ziehen: verpasst → nie gesehen → gelöst (älteste zuerst). Vorrats-Invariante je Stufe: mindestens 5
   Stellungen, davon mindestens 4 keine Zählaufgabe (Test). Pool-Kennungen kollidieren nicht mit Kurskennungen und
   führen kein neues Wort ein (Test).
10. **6-1: Weiß antwortet auch nach dem Treffer (Codex, MEDIUM).** `MoveTask.replyAfter?: true` – `judge` gibt dann im
    Erfolgszweig die Antwort von Weiß mit; Seiten-Test: sie steht vor „Weiter“ auf dem Brett.
11. **KataGo-Gegenprobe je Zug (Codex, HIGH).** Das Skript speichert außer den Ausgangsbrettern je Aufgabe die richtigen
    Züge und die festen Antworten von Weiß, bewertet mit `evaluateMove` (Komi der Aufgabe); der Test verlangt höchstens 1
    Punkt Abstand zu KataGos bestem Zug – Ausnahmen nur in einer benannten Liste mit Grund (Fang-Übungen 1-3, 1-4, 2-4:
    die Steine sind ohnehin tot, KataGo spielt zuerst woanders). Leer bleibt nur 5-1 (Umzäunen, kein Go-Brett).
12. **Kleinigkeiten:** `tapDead` auf einen lebenden Stein → `learn.fill.notDead` (Test); `withoutDead` bricht
    `kataGoAnswer`/`movesLeft` in 4-4 nicht (Test); die Runde schreibt nie `done` (Test).

## Korrekturen nach MiniMax (18.12.2026) – ebenfalls verbindlich

13. **Tote Steine in der japanischen Zählung (HIGH).** Ein abgeräumter toter Stein bringt dem anderen seinen Punkt als
    Gebiet UND einen Gefangenen. `leadByPrisoners` = Gebiet auf `withoutDead` + Gefangene + die toten Steine der
    Gegenseite (− Komi). Test mit je einem toten Stein auf beiden Seiten. Text in E sagt es genau so (ein gefangener
    Stein ist ein Punkt; ein toter Stein bringt seinen Punkt und kommt zu den Gefangenen) – nie „zählt doppelt“.
14. **Antworten von Weiß in jeder Reihenfolge legal (HIGH).** Der Prüfungstest stellt für jede Reihenfolge fest, dass jede
    feste Antwort erlaubt ist, nichts verschenkt und zum selben Endstand führt; sonst wird die Stellung geändert.
15. **Wörter im Vorrat (HIGH).** `wordsAt(id)` liefert für Vorratskennungen alle Wörter (der Vorrat setzt den ganzen
    Kurs voraus); `USES` bekommt die Vorratskennungen; die Wort-Prüfung aus `judge.test.ts` wird für die neuen Tests
    exportiert (eigene Hilfsdatei `learnText.testHelpers.ts`).
16. **„Verschenkt“ und „schließt“ in der Prüfung** werden auf `withoutDead` beurteilt, sonst gilt ein echter Schließzug
    neben einem toten Stein als verschenkt.
17. **Genug Platz zum Einräumen.** Test für D, E, Prüfung und Zählaufgaben im Vorrat: das Gebiet jeder Seite hat
    mindestens so viele freie Punkte wie Steine hineinkommen.
18. **`then` ohne Änderung an `judge`:** das zweite Brett ist `{ ...task, rows, goal, hint }` und eine zweite
    `MoveLesson`.
19. **Komi im KataGo-Abgleich:** `toSgf(position, toPlay, komi = 6.5)`; Skript und Test geben das Komi der Aufgabe weiter
    (ohne Komi 0).
20. **`ChooseLesson` je Frage:** Stellung je Frage zurücksetzen, `question.line` nach jeder Antwort spielbar, der
    Zähltext nach Aufgabenkennung statt fest `learn.4-5.count`.
21. **6-3 auch ohne Schnitt:** nach dem richtigen Zug `cutPoints(after)` leer, das andere Brett `isOver`.
22. **Verlassen der Runde:** `MixedRound` hat ein eigenes „Weiter“ (nie `nextTask` mit einer Vorratskennung) und wertet die
    offene Stellung beim Verlassen (`onDestroy`/`beforeNavigate`) als verpasst.
23. **Kein Seki, kein Ko** in neuen Endständen: Test, dass kein neutrales Gebiet größer als ein Punkt bleibt und kein
    Ko-Punkt offen ist.
24. **Übersicht:** zweiter Link-Bauer für `?runde=`; „Neu“ bleibt an die Bedingung „mindestens eine Aufgabe gelöst“
    gebunden (für ganz Neue ist alles neu, ein Marker an jeder Karte sagt nichts).
