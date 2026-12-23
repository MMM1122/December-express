import type { Rand } from "@/lib/random";
import { type Chord, chordAt, inScale, isTone, near, step, voice } from "./harmony";
import type { Note, Voice } from "./score";

/** Walking bass: root, colour, colour, and a lean into whatever comes next. */
export function walk(cs: Chord[], r: Rand, { from = 0, to, l = "bass", v = 0.72, two = false }: { from?: number; to: number; l?: string; v?: number; two?: boolean }): Note[] {
  const out: Note[] = [];
  let prev = 41;
  const put = (t: number, m: number, d: number, vv = v) => { out.push({ t, d, m, v: vv, i: "bass", l }); prev = m; };
  const clampLow = (m: number) => { while (m > 55) m -= 12; while (m < 31) m += 12; return m; };
  for (let b = from; b < to; b += 1) {
    const c = chordAt(cs, b), next = chordAt(cs, b + 1), last = next !== c || b + 1 >= to;
    const pos = Math.round(b - c.at);
    if (two && pos % 2) { if (last && r() > 0.7) put(b + 0.5, near(next.bass, prev) + (r() > 0.5 ? 1 : -1), 0.4, v * 0.6); continue; }
    if (pos === 0) put(b, clampLow(near(c.bass, prev)), two ? 1.8 : 0.92, v * 1.06);
    else if (last) {
      const target = clampLow(near(next.bass, prev)), side = r() > 0.4 ? (prev < target ? -1 : 1) : (prev < target ? 1 : -1);
      put(b, clampLow(target + side * (r() > 0.25 ? 1 : 2)), 0.9);
    } else if (two) put(b, clampLow(near((c.root + 7) % 12, prev)), 1.8, v * 0.92);
    else {
      const dir = prev > 48 ? -1 : prev < 36 ? 1 : r() > 0.5 ? 1 : -1;
      let m = step(c, prev, dir as 1 | -1, r() > 0.45 ? 2 : 1);
      if (r() > 0.6) m = near((c.root + r.pick(c.tones.filter((x) => x < 12))) % 12, m);
      if (m === prev) m = step(c, prev, dir as 1 | -1, 1);
      put(b, clampLow(m), 0.92);
    }
    if (!two && r() > 0.88) out.push({ t: b + 0.5, d: 0.3, m: prev, v: v * 0.42, i: "bass", l });
  }
  return out;
}

const COMPS: [number, number][][] = [
  [[0, 0.9], [1.5, 0.4]], [[0.5, 0.4], [2, 0.8]], [[1.5, 0.45], [3.5, 0.5]], [[0, 0.35], [2.5, 0.9]], [[1, 0.35], [2.5, 0.4]], [[1.5, 1.5]], [[0, 1.6]], [[0.5, 0.35], [1.5, 0.35], [3, 0.6]], [],
];
/** Chords placed like conversation: short, syncopated, and now and then not at all. */
export function comp(cs: Chord[], r: Rand, { from = 0, to, i = "piano" as Voice, l = "piano", v = 0.42, centre = 61, busy = 0.8 }: { from?: number; to: number; i?: Voice; l?: string; v?: number; centre?: number; busy?: number }): Note[] {
  const out: Note[] = [];
  let prev: number[] | undefined;
  for (let b = from; b < to; b += 4) {
    if (r() > busy + 0.15) continue;
    for (const [t, d] of r.pick(COMPS)) {
      const c = chordAt(cs, b + t + (t % 1 ? 0.5 : 0));
      const vo = voice(c, centre, prev);
      prev = vo;
      vo.forEach((m, k) => out.push({ t: b + t + k * 0.012, d, m, v: v * (k === vo.length - 1 ? 1.12 : 0.92) * r.range(0.86, 1.08), i, l }));
    }
  }
  return out;
}
export function stride(cs: Chord[], { from = 0, to, l = "piano", v = 0.42, centre = 60 }: { from?: number; to: number; l?: string; v?: number; centre?: number }): Note[] {
  const out: Note[] = []; let prev: number[] | undefined;
  for (let b = from; b < to; b++) {
    const c = chordAt(cs, b);
    if (b % 2 === 0) { const m = near(b % 4 ? (c.root + 7) % 12 : c.bass, 43); out.push({ t: b, d: 0.6, m, v, i: "piano", l }); }
    else { prev = voice(c, centre, prev, 3); prev.forEach((m, k) => out.push({ t: b + k * 0.01, d: 0.32, m, v: v * 0.8, i: "piano", l })); }
  }
  return out;
}
export function swingKit(r: Rand, { from = 0, to, l = "drums", v = 0.5, wild = 0.2, kit = "ride" }: { from?: number; to: number; l?: string; v?: number; wild?: number; kit?: "ride" | "brush" }): Note[] {
  const out: Note[] = [];
  const hit = (i: Voice, t: number, vv: number) => out.push({ t, d: 0.4, m: 60, v: vv, i, l });
  for (let b = from; b < to; b += 4) {
    const fill = (b + 4 - from) % 32 === 0 || ((b + 4 - from) % 16 === 0 && r() < 0.45 + wild);
    for (const t of [0, 1, 1.5, 2, 3, 3.5]) { if (fill && t >= 2) continue; hit(kit === "ride" ? "ride" : "brush", b + t, v * (t % 1 ? 0.5 : t % 2 ? 0.92 : 0.72) * r.range(0.9, 1.1)); }
    hit("hat", b + 1, v * 0.62); hit("hat", b + 3, v * 0.62);
    for (const t of [0, 1, 2, 3]) hit("kick", b + t, v * 0.26);
    if (r() < 0.35 + wild) hit("snare", b + r.pick([1.5, 2.5, 3.5]), v * r.range(0.22, 0.42));
    if (r() < 0.18 + wild) hit("kick", b + r.pick([2.5, 3.5]), v * 0.62);
    if (fill) {
      const pat = r.pick([[2, 2.5, 3, 3.33, 3.66], [2, 2.33, 2.66, 3, 3.5], [2.5, 3, 3.5], [2, 2.25, 2.5, 2.75, 3, 3.5]]);
      pat.forEach((t, k) => hit(k % 3 === 2 ? "kick" : "snare", b + t, v * (0.45 + (k / pat.length) * 0.55)));
      if (r() > 0.5) hit("crash", b + 4 - 0.001, v * 0.5);
    }
  }
  return out;
}

const CELLS: [number, number][][] = [
  [[0, 0.5], [0.5, 0.5], [1, 0.5], [1.5, 1]], [[0.5, 0.5], [1, 0.5], [1.5, 0.5], [2, 0.5], [2.5, 1.2]], [[0, 1], [1, 0.5], [1.5, 0.5], [2, 1.5]],
  [[0, 0.33], [0.33, 0.33], [0.66, 0.34], [1, 0.5], [1.5, 1.4]], [[0.5, 0.5], [1, 1], [2.5, 0.5], [3, 0.5]], [[0, 0.5], [0.5, 0.5], [1, 0.5], [1.5, 0.5], [2, 0.5], [2.5, 0.5], [3, 0.8]], [[1.5, 0.5], [2, 0.5], [2.5, 0.5], [3, 0.5], [3.5, 1]], [[0, 2.4]],
];
/** A solo that breathes: two-bar thoughts, question then answer, chord tones on strong beats, and sometimes the train's own tune. */
export function solo(cs: Chord[], r: Rand, { from, to, i, l, v = 0.58, lo = 62, hi = 86, fire = 0.5 }: { from: number; to: number; i: Voice; l: string; v?: number; lo?: number; hi?: number; fire?: number }): Note[] {
  const out: Note[] = [];
  let m = Math.round((lo + hi) / 2), dir: 1 | -1 = 1, idea: [number, number][][] = [];
  for (let b = from, k = 0; b < to; b += 8, k++) {
    if (k % 2 === 0) idea = [r.pick(CELLS), r() < 0.35 + fire * 0.5 ? r.pick(CELLS) : []];
    if (k % 4 === 1 && r() < 0.4) { // quote the leitmotif over the changes
      const c = chordAt(cs, b), root = near(c.root, 72);
      ([[0, -5, 1], [1, 0, 0.5], [1.5, 2, 0.5], [2, 7, 1.5], [4, 6, 0.5], [4.5, 4, 0.5], [5, 0, 0.5], [5.5, 2, 1.6]] as const).forEach(([t, iv, d]) => { const cc = chordAt(cs, b + t); let x = root + iv; if (t >= 4 && !inScale(cc, x)) x = step(cc, x, -1); out.push({ t: b + t, d: d * 0.9, m: x, v: v * (t === 2 ? 1.15 : 0.95), i, l }); m = x; });
      continue;
    }
    idea.forEach((cell, half) => cell.forEach(([t, d], j) => {
      const at = b + half * 4 + t;
      if (at >= to) return;
      const c = chordAt(cs, at), strong = at % 1 === 0;
      if (m > hi - 3) dir = -1; else if (m < lo + 3) dir = 1; else if (r() < 0.22) dir = -dir as 1 | -1;
      let x = r() < 0.2 + fire * 0.15 ? m + dir * r.pick([3, 4, 5, 7]) : step(c, Math.round(m), dir, 1);
      if (!inScale(c, x)) x = step(c, x, dir);
      if (strong || j === cell.length - 1) { let g = 0; while (!isTone(c, x) && g++ < 5) x = step(c, x, dir); }
      if (x === out.at(-1)?.m) x = step(c, x, dir);
      if (d >= 0.5 && !strong && r() < fire * 0.22) { out.push({ t: at - 0.12, d: 0.1, m: x - 1, v: v * 0.45, i, l }); }
      out.push({ t: at, d: d * (d <= 0.5 ? 0.86 : 0.95), m: x, v: v * (strong ? 0.92 : 1.06) * r.range(0.85, 1.12), i, l });
      m = x;
    }));
  }
  return out;
}
export function pad(cs: Chord[], { from = 0, to, i = "strings" as Voice, l = "strings", v = 0.3, centre = 62, count = 4 }: { from?: number; to: number; i?: Voice; l?: string; v?: number; centre?: number; count?: number }): Note[] {
  const out: Note[] = []; let prev: number[] | undefined;
  for (const c of cs) { if (c.at < from - 0.01 || c.at >= to) continue; prev = voice(c, centre, prev, count); for (const m of prev) out.push({ t: c.at, d: c.dur * 1.02, m, v, i, l }); }
  return out;
}
/** Broken chords; shape indexes into bass + voicing */
export function arp(cs: Chord[], { from = 0, to, i, l, v = 0.36, centre = 64, shape, every = 0.5, ring = 1.6, bassAt = 48 }: { from?: number; to: number; i: Voice; l: string; v?: number; centre?: number; shape: number[]; every?: number; ring?: number; bassAt?: number }): Note[] {
  const out: Note[] = []; let prev: number[] | undefined, cur: Chord | undefined;
  for (let t = from, k = 0; t < to - 0.01; t += every, k++) {
    const c = chordAt(cs, t);
    if (c !== cur) { cur = c; prev = voice(c, centre, prev); k = 0; }
    const s = shape[k % shape.length];
    if (s < 0) continue;
    const all = [near(c.bass, bassAt), ...prev!, prev![0] + 12, prev![1] + 12];
    // lift the pedal when the harmony moves
    out.push({ t, d: Math.min(ring, Math.max(every, c.at + c.dur - t + 0.05)), m: all[s], v: v * (s === 0 ? 1.1 : k % 4 === 0 ? 1 : 0.82), i, l });
  }
  return out;
}
