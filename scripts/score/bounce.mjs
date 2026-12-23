// Renders the programme offline: npm run score [-- ids...]  ->  public/audio/*.mp3 plus a level report
import { build } from "esbuild";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url), root = join(dirname(fileURLToPath(import.meta.url)), "../..");
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require(join(process.execPath, "../../lib/node_modules/playwright"))); }
const { outputFiles } = await build({ stdin: { contents: `export { bounce } from "./src/audio/engine"; export { SCORES } from "./src/audio/scores";`, resolveDir: root, loader: "ts" }, bundle: true, write: false, format: "iife", globalName: "DE", platform: "browser", tsconfig: join(root, "tsconfig.json"), define: { "import.meta.url": '"http://x/"' }, logLevel: "error" });
const want = process.argv.slice(2).filter((a) => !a.startsWith("--")), check = process.argv.includes("--check");
const LEN = { ticket: 90, aboard: 76, cocoa: 132, lights: 100, penguins: 106, toys: 96, midnight: 100, wonderful: 92, village: 66, "midnight-waltz": 62, "mechanical-box": 46, mathematics: 42 };
const ids = want.length ? want : Object.keys(LEN);
const browser = await chromium.launch();
await Promise.all([0, 1, 2, 3].map(async (w) => {
  const page = await browser.newPage(); await page.goto("about:blank"); await page.addScriptTag({ content: outputFiles[0].text });
  for (let i = w; i < ids.length; i += 4) {
    const id = ids[i];
    const res = await page.evaluate(async ([id, secs]) => {
      const b = await DE.bounce(id, secs, 2), L = b.getChannelData(0), R = b.getChannelData(1), out = new Int16Array(L.length * 2), fade = 4 * 44100;
      let pk = 0, sq = 0, clip = 0;
      const win = []; let acc = 0;
      for (let i = 0; i < L.length; i++) { const f = Math.min(1, (L.length - i) / fade), l = L[i] * f, r = R[i] * f; pk = Math.max(pk, Math.abs(l), Math.abs(r)); if (Math.abs(l) > 0.99 || Math.abs(r) > 0.99) clip++; sq += (l * l + r * r) / 2; acc += (l * l + r * r) / 2; if (i % 22050 === 22049) { win.push(Math.round(10 * Math.log10(acc / 22050 + 1e-9))); acc = 0; } out[2 * i] = Math.max(-1, Math.min(1, l)) * 32767; out[2 * i + 1] = Math.max(-1, Math.min(1, r)) * 32767; }
      // rough brightness: zero crossings per second
      let zc = 0; for (let i = 1; i < L.length; i++) if (L[i] > 0 !== L[i - 1] > 0) zc++;
      const u = new Uint8Array(out.buffer); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
      return { pcm: btoa(s), pk: pk.toFixed(2), rms: (10 * Math.log10(sq / L.length)).toFixed(1), clip, zc: Math.round(zc / secs / 2), win: win.filter((_, i) => i % 6 === 0).join(" ") };
    }, [id, LEN[id]]);
    console.log(id.padEnd(16), `peak ${res.pk} rms ${res.rms}dB clipped ${res.clip} brightness ${res.zc}Hz | ${res.win}`);
    if (!check) spawnSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "s16le", "-ar", "44100", "-ac", "2", "-i", "-", "-b:a", "112k", join(root, `public/audio/${id}.mp3`)], { input: Buffer.from(res.pcm, "base64") });
  }
}));
await browser.close();
