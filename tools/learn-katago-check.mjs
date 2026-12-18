// Every board of "Go lernen" once through KataGo (Nutzer 18.12.2026: "die müssen alle durch KataGo
// durchgerechnet worden sein, sonst sind sie falsch"). Writes app/src/lib/model/learn/kataGoCheck.json;
// kataGoCheck.test.ts compares each task's claims (territory, dead stones, life) with it and fails
// when a board changed without a new run.
//
// Needs a browser with WebGPU on this machine (b18 on the processor takes minutes per board) and
// the dev server of the same checkout:
//   cd app && npx vite dev --port 5212 --strictPort
//   flatpak run com.google.Chrome --user-data-dir=<empty folder> --remote-debugging-port=9333 \
//     --enable-unsafe-webgpu --enable-features=Vulkan --use-angle=vulkan about:blank
//   node tools/learn-katago-check.mjs --net <kata1-b18c384nbt-…bin.gz> [--url http://127.0.0.1:5212]
//     [--cdp http://127.0.0.1:9333] [--visits 1600]
// The net is STRONG_NET of app/src/lib/model/kataGoNet.ts (checked by its SHA-256 here).
// The page is a plain file of the dev server: the app itself reloads once after start.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { chromium } = await import(
  join(root, "app/node_modules/playwright/index.mjs")
);

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .flatMap((arg, i, all) =>
      arg.startsWith("--") ? [[arg.slice(2), all[i + 1]]] : [],
    ),
);
const url = args.url ?? "http://127.0.0.1:5212";
const visits = Number(args.visits ?? 1600);
const net = readFileSync(args.net ?? "");
const SHA = "9d7a6afed8ff5b74894727e156f04f0cd36060a24824892008fbb6e0cba51f1d";
if (createHash("sha256").update(net).digest("hex") !== SHA)
  throw new Error("--net is not STRONG_NET (b18)");

const cdp = await chromium.connectOverCDP(args.cdp ?? "http://127.0.0.1:9333");
const page = await cdp.contexts()[0].newPage();
await page.route("**/__learn-check-net.bin.gz", (route) =>
  route.fulfill({ body: net, contentType: "application/octet-stream" }),
);
await page.goto(`${url}/katago/NOTICE.txt`);
const tasks = await page.evaluate(async (visits) => {
  const { TASKS } = await import("/src/lib/model/learn/tasks.ts");
  const { fromRows, toRows } = await import("/src/lib/model/learn/position.ts");
  const { examEndings } = await import("/src/lib/model/learn/exam.ts");
  const { POOL } = await import("/src/lib/model/learn/pool.ts");
  const { judge, solution } = await import("/src/lib/model/learn/judge.ts");
  const { toSgf } = await import("/src/lib/model/learn/kataGo.ts");
  const { getKataGoEngine } = await import("/src/lib/model/KataGoEngine.ts");
  const { parseSgf } = await import("/src/lib/model/sgf.ts");
  const { getMainLine } = await import("/src/lib/model/ReplayVariation.ts");
  const engine = getKataGoEngine();
  engine.setModelUrl("/__learn-check-net.bin.gz");
  const letters = "ABCDEFGHJKLMNOPQRST";
  let asked = 0;
  // Per point: X/O a living stone, x/o a dead one, +/- black's/white's
  // point, . open (ownership between -0.5 and 0.5).
  async function look(position, toPlay, komi) {
    const size = position.board.length;
    const tree = parseSgf(toSgf(position, toPlay, komi));
    const analysis = await engine.analyze(
      tree,
      getMainLine(tree)[0],
      visits,
      true,
      {
        group: `learn-check-${++asked}`,
      },
    );
    const own = analysis.ownership ?? [];
    const map = position.board.map((row, y) =>
      row
        .map((stone, x) => {
          const o = own[y * size + x] ?? 0;
          if (stone === "black") return o < -0.5 ? "x" : "X";
          if (stone === "white") return o > 0.5 ? "o" : "O";
          return o > 0.5 ? "+" : o < -0.5 ? "-" : ".";
        })
        .join(""),
    );
    const top = analysis.moves
      .slice(0, 5)
      .map(
        (m) =>
          `${m.pass ? "pass" : letters[m.x] + (size - m.y)} ${m.scoreLead.toFixed(1)}`,
      );
    return { map, top, best: analysis.moves[0]?.scoreLead ?? 0 };
  }
  // KataGo's score (black's view) for one move, and for its own best one
  // Two separate searches differ by about a point: a move more than a point
  // behind is worked out again with four times the visits, and that counts
  // (deep: true) - as the training does with a try that looks better.
  async function rate(position, toPlay, point, komi, depth = visits) {
    const tree = parseSgf(toSgf(position, toPlay, komi));
    const node = getMainLine(tree)[0];
    const best = await engine.analyze(tree, node, depth, true, {
      group: `learn-check-${++asked}`,
    });
    const move = await engine.evaluateMove(
      tree,
      node,
      point,
      depth,
      `learn-check-${++asked}`,
    );
    const rated = {
      color: toPlay,
      point,
      lead: move?.scoreLead ?? null,
      best: best.moves[0]?.scoreLead ?? null,
    };
    const loss =
      rated.lead === null || rated.best === null
        ? 0
        : toPlay === "black"
          ? rated.best - rated.lead
          : rated.lead - rated.best;
    if (loss > 1 && depth === visits)
      return {
        ...(await rate(position, toPlay, point, komi, visits * 4)),
        deep: true,
      };
    return rated;
  }
  const out = {};
  const checks = {};
  for (const task of [...TASKS, ...POOL.map((item) => item.task)]) {
    const komi = task.komi ?? task.count?.komi ?? 0;
    // every board of a task: its rows, a second board (then), both boards to pick from
    const boards = [
      ...("rows" in task ? [task.rows] : []),
      ...("then" in task && task.then ? [task.then.rows] : []),
      ...("boards" in task
        ? task.boards.flatMap((b) =>
            Array.isArray(b) ? [b] : b.rows ? [b.rows] : [],
          )
        : []),
      // the final test: every ending the fixed answers can lead to
      ...(task.kind === "exam"
        ? examEndings(task).map((e) => toRows(e.position))
        : []),
    ];
    out[task.id] = [];
    for (const rows of boards) {
      const position = fromRows(rows);
      out[task.id].push({
        rows: [...rows],
        black: await look(position, "black", komi),
        white: await look(position, "white", komi),
      });
    }
    // the moves the course calls right - the whole line with white's answers -
    // and white's fixed answers in the final test with black's block after them
    const rated = [];
    if (task.kind === "move")
      for (const board of [
        task,
        ...(task.then ? [{ ...task, ...task.then }] : []),
      ]) {
        let position = fromRows(board.rows);
        for (const p of solution(board)) {
          rated.push(await rate(position, "black", p, komi));
          const verdict = judge(board, position, p);
          if (verdict.reply) {
            rated.push(
              await rate(verdict.after, "white", verdict.reply.point, komi),
            );
            position = verdict.reply.after;
          } else if (verdict.after) position = verdict.after;
        }
      }
    if (task.kind === "pick")
      rated.push(
        await rate(
          fromRows(task.boards[task.open]),
          "black",
          task.goal.gap,
          komi,
        ),
      );
    if (task.kind === "exam")
      for (const entry of task.replies.filter((r) => !r.needs && r.white)) {
        const start = fromRows(task.rows);
        rated.push(await rate(start, "black", entry.black, komi));
        const board = start.board.map((row) => [...row]);
        board[entry.black.y][entry.black.x] = "black";
        rated.push(await rate({ board, ko: null }, "white", entry.white, komi));
        board[entry.white.y][entry.white.x] = "white";
        const block = task.replies.find(
          (r) =>
            r.needs &&
            r.needs.x === entry.white.x &&
            r.needs.y === entry.white.y,
        );
        if (block)
          rated.push(
            await rate({ board, ko: null }, "black", block.black, komi),
          );
      }
    if (rated.length) checks[task.id] = rated;
  }
  return { out, checks };
}, visits);
await page.close();
await cdp.close();

const file = join(root, "app/src/lib/model/learn/kataGoCheck.json");
const { out: boards, checks } = tasks;
const result = {
  note: "Generated by tools/learn-katago-check.mjs - do not edit by hand.",
  net: "kata1-b18c384nbt-s9996604416-d4316597426",
  visits,
  rules:
    "japanese, komi of the task or 0 (this engine scores close to area counting)",
  date: new Date().toISOString().slice(0, 10),
  tasks: boards,
  checks,
};
writeFileSync(file, `${JSON.stringify(result, null, "\t")}\n`);
console.log(`${Object.keys(boards).length} tasks -> ${file}`);
