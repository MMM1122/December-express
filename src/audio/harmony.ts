import type { Rand } from "@/lib/random";

const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function midi(name: string): number {
  const m = /^([A-G])([#b]*)(-?\d)$/.exec(name);
  if (!m) throw new Error(`Unreadable note ${name}`);
  let p = PC[m[1]];
  for (const c of m[2]) p += c === "#" ? 1 : -1;
  return p + (Number(m[3]) + 1) * 12;
}

/** intervals: colour tones a pianist would actually play; scale: what an improviser may touch */
const QUALITY: Record<string, { tones: number[]; scale: number[] }> = {
  "": { tones: [0, 4, 7, 14], scale: [0, 2, 4, 5, 7, 9, 11] },
  "6": { tones: [4, 7, 9, 14], scale: [0, 2, 4, 5, 7, 9, 11] },
  "69": { tones: [4, 7, 9, 14], scale: [0, 2, 4, 5, 7, 9, 11] },
  maj7: { tones: [4, 7, 11, 14], scale: [0, 2, 4, 5, 7, 9, 11] },
  maj9: { tones: [4, 7, 11, 14], scale: [0, 2, 4, 6, 7, 9, 11] },
  "maj7#11": { tones: [4, 11, 14, 18], scale: [0, 2, 4, 6, 7, 9, 11] },
  m: { tones: [3, 7, 12, 14], scale: [0, 2, 3, 5, 7, 9, 10] },
  m6: { tones: [3, 7, 9, 14], scale: [0, 2, 3, 5, 7, 9, 11] },
  m7: { tones: [3, 7, 10, 14], scale: [0, 2, 3, 5, 7, 9, 10] },
  m9: { tones: [3, 7, 10, 14], scale: [0, 2, 3, 5, 7, 9, 10] },
  "7": { tones: [4, 10, 14, 21], scale: [0, 2, 4, 5, 7, 9, 10] },
  "9": { tones: [4, 10, 14, 19], scale: [0, 2, 4, 5, 7, 9, 10] },
  "13": { tones: [4, 10, 14, 21], scale: [0, 2, 4, 5, 7, 9, 10] },
  "7b9": { tones: [4, 7, 10, 13], scale: [0, 1, 4, 5, 7, 8, 10] },
  "7b13": { tones: [4, 10, 13, 20], scale: [0, 1, 4, 5, 7, 8, 10] },
  "7#5": { tones: [4, 8, 10, 14], scale: [0, 2, 4, 6, 8, 10] },
  "7#11": { tones: [4, 10, 14, 18], scale: [0, 2, 4, 6, 7, 9, 10] },
  "7sus": { tones: [5, 10, 14, 19], scale: [0, 2, 5, 7, 9, 10] },
  dim: { tones: [3, 6, 9, 12], scale: [0, 2, 3, 5, 6, 8, 9, 11] },
  m7b5: { tones: [3, 6, 10, 12], scale: [0, 1, 3, 5, 6, 8, 10] },
};

export interface Chord { root: number; bass: number; tones: number[]; scale: number[]; dur: number; at: number; name: string }

export function chord(sym: string): Omit<Chord, "dur" | "at"> {
  const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(sym);
  if (!m || !(m[2] in QUALITY)) throw new Error(`Unreadable chord ${sym}`);
  const pc = (s: string) => (((midi(s + "0") - 12) % 12) + 12) % 12;
  const root = pc(m[1]);
  return { root, bass: m[3] ? pc(m[3]) : root, tones: QUALITY[m[2]].tones, scale: QUALITY[m[2]].scale, name: sym };
}

/** "Dm7 G7 | Cmaj9" : chords split a bar evenly */
export function changes(src: string, beats: number, transpose = 0): Chord[] {
  const out: Chord[] = [];
  src.split("|").map((b) => b.trim()).filter(Boolean).forEach((bar, i) => {
    const cs = bar.split(/\s+/);
    cs.forEach((c, k) => {
      const ch = chord(c);
      out.push({ ...ch, root: (ch.root + transpose + 120) % 12, bass: (ch.bass + transpose + 120) % 12, at: i * beats + (k * beats) / cs.length, dur: beats / cs.length });
    });
  });
  return out;
}

/** Place chord tones near a centre, moving as little as possible from the previous voicing. */
export function voice(c: { root: number; tones: number[] }, centre: number, prev?: number[], count = 4): number[] {
  const pcs = c.tones.slice(0, count).map((t) => (c.root + t) % 12);
  let best: number[] = [], score = Infinity;
  for (let inv = 0; inv < pcs.length; inv++) {
    const order = [...pcs.slice(inv), ...pcs.slice(0, inv)];
    for (let base = centre - 14; base <= centre + 2; base++) {
      if (((base % 12) + 12) % 12 !== order[0]) continue;
      const v = [base];
      for (let i = 1; i < order.length; i++) {
        let nx = v[i - 1] + 1;
        while (((nx % 12) + 12) % 12 !== order[i]) nx++;
        v.push(nx);
      }
      const mean = v.reduce((a, b) => a + b, 0) / v.length;
      let s = Math.abs(mean - centre) * 0.9;
      if (prev) for (let i = 0; i < v.length; i++) s += Math.abs(v[i] - (prev[i] ?? v[i]));
      for (let i = 1; i < v.length; i++) if (v[i] - v[i - 1] === 1) s += 2.5;
      if (s < score) { score = s; best = v; }
    }
  }
  return best;
}
export const near = (pc: number, around: number) => {
  const d = ((((pc - around) % 12) + 12) % 12);
  return around + (d > 6 ? d - 12 : d);
};
export const inScale = (c: { root: number; scale: number[] }, m: number) => c.scale.includes((((m - c.root) % 12) + 12) % 12);
export const isTone = (c: { root: number; tones: number[] }, m: number) => c.tones.some((t) => (c.root + t) % 12 === ((m % 12) + 12) % 12);
export function step(c: { root: number; scale: number[] }, m: number, dir: 1 | -1, by = 1): number {
  let x = Math.round(m);
  for (let i = 0; i < by; i++) do x += dir; while (!inScale(c, x));
  return x;
}
export const chordAt = (cs: Chord[], beat: number) => { let r = cs[0]; for (const c of cs) if (c.at <= beat + 1e-6) r = c; return r; };
export type { Rand };
