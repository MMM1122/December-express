import type { Ornament } from "@/store/journey";
import type { Note } from "./score";
export const TREE_MODES = ["Pentatonic", "Major", "Waltz", "Music box"] as const;
const PENTA = [0, 2, 4, 7, 9], MAJOR = [0, 2, 4, 5, 7, 9, 11];
export interface TreeSong { notes: Note[]; bpm: number; beats: number; when: Record<number, number>; rows: number; row: number }
/**
 * Reads the tree like a page: four garlands of branches from the top down, each from left to right.
 * Higher ornaments sound higher, and every note is nudged on to the nearest chord or scale tone, so nothing clashes.
 */
export function treeSong(ornaments: Ornament[], mode: number): TreeSong {
  const waltz = mode === 2, row = waltz ? 6 : 8, rows = 4, step = waltz ? 1 : 0.5, notes: Note[] = [], when: Record<number, number> = {};
  const roots = waltz ? [0, 5, 7, 0] : [0, 9, 5, 7], scale = mode === 0 ? PENTA : MAJOR, taken = new Set<string>();
  const pitch = (y: number) => { const n = scale.length * 2, d = Math.round(((-y - 40) / 580) * n); return 62 + scale[((d % scale.length) + scale.length) % scale.length] + 12 * Math.floor(d / scale.length); };
  for (const o of [...ornaments].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const band = Math.max(0, Math.min(3, Math.floor((o.y + 600) / 142))), half = 0.31 * (o.y + 664) + 30, t = band * row + Math.max(0, Math.min(row / step - 1, Math.round(((o.x + half) / (2 * half)) * (row / step - 1)))) * step;
    when[o.id] = t; let m = pitch(o.y); while (taken.has(`${t}/${m}`)) m += mode === 0 ? 7 : 12; taken.add(`${t}/${m}`);
    const i: Note["i"] = o.kind === 2 ? "glock" : mode === 3 ? "musicbox" : mode === 1 ? (o.kind % 2 ? "vibes" : "celesta") : mode === 2 ? "celesta" : "vibes";
    notes.push({ t, d: waltz ? 1.8 : 1.4, m, v: 0.42 + (t % (waltz ? 3 : 2) === 0 ? 0.14 : 0), i, l: "tree" });
  }
  if (notes.length) for (let b = 0; b < rows; b++) {
    const r = 50 + roots[b] - (roots[b] > 6 ? 12 : 0), t = b * row, third = roots[b] === 9 ? 3 : 4;
    if (waltz) for (const q of [0, 3]) { notes.push({ t: t + q, d: 1, m: r - (q ? 5 : 0), v: 0.34, i: "pizz", l: "bass" }); for (const u of [1, 2]) for (const m of [r + 12, r + 12 + third, r + 19]) notes.push({ t: t + q + u, d: 0.4, m, v: 0.13, i: "pizz", l: "bass" }); }
    else if (mode === 3) [0, 7, 12 + third, 7].forEach((k, i) => notes.push({ t: t + i * 2, d: 2, m: r + 12 + k, v: 0.2, i: "musicbox", l: "bass" }));
    else { notes.push({ t, d: 3.6, m: r - 12, v: 0.36, i: "bass", l: "bass" }); notes.push({ t: t + 4, d: 3, m: r - 5, v: 0.28, i: "bass", l: "bass" }); for (const m of [r + 7, r + 12, r + 12 + third]) notes.push({ t, d: 7, m, v: 0.12, i: "strings", l: "bass" }); }
  }
  return { notes: notes.sort((a, b) => a.t - b.t), bpm: waltz ? 144 : mode === 3 ? 96 : 116, beats: row * rows, when, rows, row };
}
