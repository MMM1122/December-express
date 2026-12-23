import type { Crystal } from "@/audio/scores";
import { rand } from "@/lib/random";
/** Crystals grown in one wedge, mirrored, then turned about the centre. Unit radius is 100. */
export interface Stroke { d: string; w: number; o: number; fill?: number }
export interface Flake { fold: number; arm: Stroke[]; whole: Stroke[]; spin: number }
export const FORMS = ["Stellar", "Plate", "Fern", "Orbit"] as const;
export const FOLDS = [4, 5, 6, 7, 8, 12];
const p = (n: number) => (Math.round(n * 100) / 100).toString();
const P = (x: number, y: number) => `${p(x)} ${p(y)}`;

export function grow(c: Crystal): Flake {
  const r = rand(c.seed), n = c.symmetry, R = 58 + c.size * 40, tw = c.rotation, arm: Stroke[] = [], whole: Stroke[] = [];
  const wedge = Math.PI / n;
  // the arm points up (-y); every side twig is mirrored so the sixfold promise is kept
  const twig = (x: number, y: number, a: number, len: number, depth: number, w: number) => {
    const ex = x + Math.sin(a) * len, ey = y - Math.cos(a) * len;
    arm.push({ d: `M${P(x, y)}L${P(ex, ey)}M${P(-x, y)}L${P(-ex, ey)}`, w, o: 0.55 + 0.4 * Math.min(1, w / 2.4) });
    if (depth <= 0 || len < 4) { if (c.complexity > 0.3) arm.push({ d: `M${P(ex, ey - 1.7)}l1.5 1.7l-1.5 1.7l-1.5 -1.7ZM${P(-ex, ey - 1.7)}l1.5 1.7l-1.5 1.7l-1.5 -1.7Z`, w: 0.3, o: 0.9, fill: 0.9 }); return; }
    const k = 1 + Math.round(c.complexity * 2);
    for (let i = 1; i <= k; i++) {
      const t = i / (k + 0.6), nx = x + (ex - x) * t, ny = y + (ey - y) * t, l = len * (0.5 - 0.1 * i) * (0.8 + 0.3 * c.complexity);
      twig(nx, ny, a - wedge * 1.9 + tw * 0.2, l, depth - 1, w * 0.66);
      twig(nx, ny, a + wedge * 1.9 + tw * 0.2, l, depth - 1, w * 0.66);
    }
  };
  const polar = (f: (t: number) => number, steps = 360) => { let d = ""; for (let i = 0; i <= steps; i++) { const t = (i / steps) * Math.PI * 2, q = f(t); d += `${i ? "L" : "M"}${P(q * Math.sin(t), -q * Math.cos(t))}`; } return d + "Z"; };
  if (c.form !== 3) {
    arm.push({ d: `M0 0V${p(-R)}`, w: 2.8, o: 1 });
    const pairs = 2 + Math.round(c.complexity * 4) + (c.form === 2 ? 3 : 0), from = c.form === 1 ? 0.52 : 0.24;
    for (let i = 0; i < pairs; i++) {
      const t = from + (0.93 - from) * (i / Math.max(1, pairs - 1)), swell = c.form === 2 ? 1 - Math.abs(t - 0.45) : Math.sin(Math.PI * Math.min(1, t * 0.98)) + (i === 0 ? 0.12 : 0);
      const len = Math.min(R * t * Math.tan(wedge) * 1.35 + 4, R * (0.2 + 0.34 * swell) * r.range(0.72, 1.1));
      twig(0, -R * t, wedge * 2 + tw * 0.32, len, Math.max(0, c.depth - 2 - (c.form === 2 ? 1 : 0)), 2 - t * 0.7);
    }
    if (c.form === 1 || c.depth < 4) {
      const w = Math.tan(wedge) * R * 0.5, y = -R * 0.5;
      arm.push({ d: `M0 ${p(y - R * 0.16)}L${P(w * 0.92, y * 0.92)}L${P(w * 0.5, y * 0.4)}L0 ${p(y * 0.24)}L${P(-w * 0.5, y * 0.4)}L${P(-w * 0.92, y * 0.92)}Z`, w: 1.6, o: 0.9, fill: 0.16 });
      arm.push({ d: `M0 ${p(y - R * 0.05)}L${P(w * 0.6, y * 0.86)}L0 ${p(y * 0.46)}L${P(-w * 0.6, y * 0.86)}Z`, w: 0.9, o: 0.7, fill: 0.14 });
    }
    if (c.form === 1) arm.push({ d: `M${P(-R * 0.16, -R * 0.94)}L0 ${p(-R * 1.08)}L${P(R * 0.16, -R * 0.94)}L0 ${p(-R * 0.8)}Z`, w: 1.5, o: 0.95, fill: 0.22 });
    const ring = (q: number, b: number) => polar((t) => q * (1 + b * Math.cos(n * t)));
    whole.push({ d: ring(R * 0.17, 0.16), w: 1.6, o: 0.9, fill: 0.22 });
    if (c.complexity > 0.25) whole.push({ d: ring(R * 0.31, -0.12), w: 1, o: 0.6, fill: 0.06 });
    if (c.complexity > 0.6) whole.push({ d: polar((t) => R * (0.4 + 0.08 * Math.cos(n * t) + 0.04 * Math.cos(2 * n * t + tw))), w: 0.8, o: 0.5 });
  } else {
    // Lissajous in rotating frames: closed roses whose petals follow the fold
    const turns = 2 + Math.round(c.complexity * 3);
    for (let j = 0; j < c.depth; j++) {
      const q = R * (1 - j * 0.17), b = 0.16 + 0.3 * r(), ph = j * 0.5 + tw, m = j % 2 ? n * 2 : n;
      whole.push({ d: polar((t) => q * (0.72 + b * Math.cos(m * t) + 0.09 * Math.cos(m * turns * t + ph)), 720), w: 1.7 - j * 0.2, o: 0.95 - j * 0.1, fill: j === 0 ? 0.05 : 0.04 });
    }
    let d = ""; const a = n + 1, bb = 1; for (let i = 0; i <= 900; i++) { const t = (i / 900) * Math.PI * 2; d += `${i ? "L" : "M"}${P(R * (0.5 * Math.cos(bb * t) + 0.44 * Math.cos(a * t + 0)), R * (0.5 * Math.sin(bb * t) - 0.44 * Math.sin(a * t)))}`; }
    void d; whole.push({ d: hypo(n, R, turns, tw), w: 1, o: 0.7 });
  }
  return { fold: n, arm, whole, spin: tw * 12 };
}
function hypo(n: number, R: number, turns: number, tw: number) { // x = cos t + k cos((1-n) t): an n-pointed closed orbit
  let d = ""; for (let i = 0; i <= 1080; i++) { const t = (i / 1080) * Math.PI * 2, k = 0.62 + 0.12 * Math.cos(n * turns * t + tw * 2); d += `${i ? "L" : "M"}${P((R / 1.75) * (Math.sin(t) + k * Math.sin((1 - n) * t)), (-R / 1.75) * (Math.cos(t) + k * Math.cos((1 - n) * t)))}`; } return d + "Z";
}
const RARE: { test(c: Crystal): boolean; id: string; name: string }[] = [
  { id: "midnight-rosette", name: "The Midnight Rosette", test: (c) => c.symmetry === 12 && c.form === 3 && c.complexity > 0.7 },
  { id: "impossible-seven", name: "The Impossible Seven", test: (c) => c.symmetry === 7 && c.depth >= 5 && c.form !== 3 },
  { id: "christmas-star", name: "The Star Nobody Ordered", test: (c) => c.symmetry === 5 && c.form === 1 && Math.abs(c.rotation) < 0.05 },
  { id: "quiet-one", name: "The Quiet One", test: (c) => c.symmetry === 4 && c.complexity < 0.05 && c.depth <= 1 },
];
export const rarity = (c: Crystal) => RARE.find((x) => x.test(c)) ?? null;
export function crystalName(c: Crystal) {
  const rare = rarity(c); if (rare) return rare.name;
  const r = rand(c.seed + c.symmetry * 97 + c.depth * 13 + c.form * 7 + Math.round(c.complexity * 50));
  const a = ["Reluctant", "Ceremonial", "Slightly Late", "Unhurried", "Overdressed", "Celebrated", "Half-Asleep", "Diplomatic", "Suspicious", "Well-Travelled", "Left-Handed", "Tuesday"], b = [["Comet", "Duchess", "Lantern", "Admiral"], ["Teacup", "Window", "Doily", "Compass"], ["Feather", "Fern", "Moustache", "Forest"], ["Carousel", "Waltz", "Merry-Go-Round", "Halo"]][c.form];
  return `The ${r.pick(a)} ${r.pick(b)}`;
}
