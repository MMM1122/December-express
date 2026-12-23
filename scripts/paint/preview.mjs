// node scripts/paint/preview.mjs out.jpg name[@x,y[,scale]] ...   composite painted pieces for review
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const sharp = createRequire(import.meta.url)("sharp");
const man = JSON.parse(readFileSync("src/lib/artwork.json", "utf8"));
const [, , out, ...names] = process.argv;
const comps = [];
for (const a of names) {
  const [name, pos] = a.split("@");
  const m = man[name];
  const [px, py, s = 1] = pos ? pos.split(",").map(Number) : [m.x, m.y];
  const img = await sharp("public" + m.src).resize(Math.round(m.w * s), Math.round(m.h * s), { fit: "fill" }).png().toBuffer();
  let left = Math.round(px), top = Math.round(py);
  const meta = { width: Math.round(m.w * s), height: Math.round(m.h * s) };
  const cl = Math.max(0, -left), ct = Math.max(0, -top);
  const cw = Math.min(meta.width - cl, 1600 - Math.max(0, left)), ch = Math.min(meta.height - ct, 900 - Math.max(0, top));
  if (cw <= 0 || ch <= 0) continue;
  comps.push({ input: await sharp(img).extract({ left: cl, top: ct, width: cw, height: ch }).toBuffer(), left: Math.max(0, left), top: Math.max(0, top) });
}
await sharp({ create: { width: 1600, height: 900, channels: 3, background: "#20242c" } }).composite(comps).jpeg({ quality: 88 }).toFile(out);
