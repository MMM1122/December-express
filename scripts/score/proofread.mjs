// Reads every score for unintended semitone clashes: npm run proofread
import { build } from "esbuild";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const out = join(mkdtempSync(join(tmpdir(), "score-")), "s.mjs");
const r = await build({ stdin: { contents: `export * from "./src/audio/scores"; export {isHit} from "./src/audio/dsp"`, resolveDir: process.cwd(), loader: "ts" }, bundle: true, write: false, format: "esm", platform: "node", tsconfig: "tsconfig.json" });
writeFileSync(out, r.outputFiles[0].text);
const { SCORES, isHit, orchestraDials } = await import(pathToFileURL(out).href);
const N = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"], nm = (m) => N[m % 12] + (Math.floor(m / 12) - 1);
const jobs = Object.values(SCORES).flatMap((s) => s.id === "penguins" ? ["dignified", "mischief", "snowbound"].map((m) => [s, m]) : [[s]]);
for (const [s, mood] of jobs) for (const pass of [0, 1]) {
  if (mood) orchestraDials.mood = mood;
  const { notes, bars } = s.compose(pass, 2026), t = notes.filter((n) => !isHit(n.i)).sort((a, b) => a.t - b.t), bad = [];
  for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length && t[j].t < t[i].t + t[i].d; j++) {
    const ov = Math.min(t[i].t + t[i].d, t[j].t + t[j].d) - t[j].t, iv = Math.abs(t[i].m - t[j].m);
    if ((iv === 1 || iv === 13) && ov > 0.45 && Math.min(t[i].v, t[j].v) > 0.2 && t[i].l !== t[j].l) bad.push(`${(t[j].t / s.beats + 1).toFixed(2)}:${t[i].i}/${nm(t[i].m)}~${t[j].i}/${nm(t[j].m)}`);
  }
  const range = {}; for (const n of t) (range[n.i] ??= [200, 0]), (range[n.i] = [Math.min(range[n.i][0], n.m), Math.max(range[n.i][1], n.m)]);
  console.log(`\n${s.id}${mood ? "/" + mood : ""} pass ${pass}: ${bars} bars, ${notes.length} notes, ${bad.length} clashes`, Object.entries(range).map(([k, v]) => `${k} ${nm(v[0])}-${nm(v[1])}`).join(", "));
  if (process.argv.includes("-v")) console.log("  ", bad.slice(0, 24).join("  "));
}
