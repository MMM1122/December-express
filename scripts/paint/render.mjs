// Rasterises every illustration to public/artwork and writes the manifest the site reads.
//   npm run paint             paint whatever changed
//   npm run paint -- station  only repaint names starting with "station"
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, unlinkSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join, dirname } from "node:path";
import { brushesFor, withDefs } from "./kit.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require(join(process.execPath, "../../lib/node_modules/playwright"))); }

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const out = join(root, "public/artwork");
const manifestPath = join(root, "src/lib/artwork.json");
mkdirSync(out, { recursive: true });
mkdirSync(dirname(manifestPath), { recursive: true });
const only = process.argv.slice(2);

const pieces = [];
for (const f of readdirSync(here).filter((f) => f.startsWith("art-") && f.endsWith(".mjs")).sort()) {
  const m = await import(pathToFileURL(join(here, f)).href);
  pieces.push(...m.default);
}
const old = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
const manifest = {};
const jobs = [];
for (const p of pieces) {
  const { name, x = 0, y = 0, w, h, scale = 1.2, quality = 82, file } = p;
  const { body, defs } = withDefs(p.draw());
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"><defs>${brushesFor(body + defs)}${defs}</defs>${body}</svg>`;
  const hash = createHash("sha1").update(svg + scale + quality).digest("hex").slice(0, 8);
  const fname = file ?? `${name}.${hash}.webp`;
  manifest[name] = { src: `/artwork/${fname}`, x, y, w, h };
  if (file) manifest[name].hash = hash;
  const fresh = file ? old[name]?.hash === hash && existsSync(join(root, "public", file)) : existsSync(join(out, fname));
  if (fresh || (only.length && !only.some((o) => name.startsWith(o)))) { if (!fresh && old[name]) manifest[name] = old[name]; continue; }
  jobs.push({ name, svg, w, h, scale, quality, fname, file });
}
const ff = (family, weight, style, f) => `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};src:url(data:font/woff2;base64,${readFileSync(join(root, "node_modules/@fontsource", f)).toString("base64")}) format("woff2")}`;
const css = [
  ff("Barlow Condensed", 600, "normal", "barlow-condensed/files/barlow-condensed-latin-600-normal.woff2"),
  ff("Barlow Condensed", 500, "normal", "barlow-condensed/files/barlow-condensed-latin-500-normal.woff2"),
  ff("Cormorant Garamond", 600, "normal", "cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2"),
  ff("Cormorant Garamond", 700, "normal", "cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2"),
  ff("Cormorant Garamond", 500, "italic", "cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2"),
].join("");
if (jobs.length) {
  const browser = await chromium.launch();
  const t0 = Date.now();
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (jobs.length) {
      const j = jobs.shift();
      const page = await browser.newPage({ viewport: { width: Math.ceil(j.w), height: Math.ceil(j.h) }, deviceScaleFactor: j.scale });
      await page.setContent(`<style>${css}*{margin:0}body{background:transparent;overflow:hidden}svg{display:block}</style>${j.svg}`);
      await page.evaluate(() => document.fonts.ready);
      const png = await page.screenshot({ omitBackground: true, type: "png" });
      await page.close();
      if (j.file) await sharp(png).toFile(join(root, "public", j.file));
      else await sharp(png).webp({ quality: j.quality, alphaQuality: 90, effort: 4 }).toFile(join(out, j.fname));
      console.log(`${j.name}  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    }
  }));
  await browser.close();
}
const keep = new Set(Object.values(manifest).map((m) => m.src.split("/").pop()));
if (!only.length) for (const f of readdirSync(out)) if (!keep.has(f)) unlinkSync(join(out, f));
writeFileSync(manifestPath, JSON.stringify(manifest, null, 0).replaceAll('},"', '},\n"') + "\n");
