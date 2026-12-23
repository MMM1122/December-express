/** Fireworks are drawn, not scattered: each is one closed curve, opened by a small explosion. */
export type Bloom = "rose" | "lissajous" | "astroid" | "crystal" | "spirograph" | "epicycle";
export const BLOOMS: Bloom[] = ["rose", "spirograph", "crystal", "lissajous", "epicycle", "astroid"];
const TAU = Math.PI * 2;
/** n points of a curve inside the unit disc. `k` picks the family member. */
export function bloom(kind: Bloom, k: number, n: number): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU, polar = (r: number, t = a): [number, number] => [r * Math.cos(t), r * Math.sin(t)];
    switch (kind) {
      case "rose": return polar(0.16 + 0.84 * Math.abs(Math.cos(((k % 4) + 3) * a * 0.5)), a);
      case "lissajous": { const [p, q] = [[3, 2], [5, 4], [3, 4], [5, 6]][k % 4]; return [Math.sin(p * a + Math.PI / 4), Math.sin(q * a)]; }
      case "astroid": { const m = 4 + (k % 4); return [((m - 1) * Math.cos(a) + Math.cos((m - 1) * a)) / m, ((m - 1) * Math.sin(a) - Math.sin((m - 1) * a)) / m]; }
      case "crystal": { const u = ((a / TAU) * 6) % 1, tip = 1 - Math.abs(2 * u - 1); return polar(0.24 + 0.76 * Math.pow(tip, 1.7) + 0.13 * Math.sin(tip * 9), a); }
      case "spirograph": { const m = 5 + (k % 3) * 2, d = 0.62; return [(1 - d) * Math.cos(2 * a) + d * Math.cos(-(m - 2) * a), (1 - d) * Math.sin(2 * a) + d * Math.sin(-(m - 2) * a)]; }
      case "epicycle": { const m = 6 + (k % 3) * 2; return polar(0.74 + 0.26 * Math.cos(m * a), a + 0.09 * Math.sin(m * a)); }
    }
  });
}
